import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import {
    ListToolsRequestSchema,
    CallToolRequestSchema,
    type Tool,
    type CallToolResult,
} from "@modelcontextprotocol/sdk/types.js";

interface VerticalConfig {
    name: string;
    url: string;
    enabled: boolean;
}

interface ConformanceIssue {
    code: string;
    severity: "error" | "warning";
    message: string;
    suggestion: string;
}

interface AggregatedTool {
    proxiedName: string;
    originalName: string;
    verticalName: string;
    definition: Tool;
    client: Client;
}

interface FeedbackReport {
    verticalName: string;
    generatedAt: string;
    summary: {
        total: number;
        approved: number;
        rejected: number;
        warnings: number;
    };
    tools: Array<{
        originalName: string;
        proxiedName: string | null;
        status: "approved" | "rejected" | "approved_with_warnings";
        issues: ConformanceIssue[];
    }>;
}

const PROXY_VERSION = "1.0.0";

const VERTICALS: VerticalConfig[] = [
    {
        name: "hotels",
        url: process.env.VERTICAL_HOTELS_URL ?? "http://localhost:3001/mcp",
        enabled: true,
    },
    {
        name: "flights",
        url: process.env.VERTICAL_FLIGHTS_URL ?? "http://localhost:3002/mcp",
        enabled: true,
    },
    {
        name: "simcards",
        url: process.env.VERTICAL_SIMCARDS_URL ?? "http://localhost:3003/mcp",
        enabled: true,
    },
];

const MUTATION_VERBS = ["book", "cancel", "delete", "remove", "update", "create", "submit", "purchase"];

function checkConformance(tool: Tool): { valid: boolean; issues: ConformanceIssue[] } {
    const issues: ConformanceIssue[] = [];

    if (!/^[a-zA-Z0-9_]+$/.test(tool.name)) {
        issues.push({
            code: "INVALID_NAME_FORMAT",
            severity: "error",
            message: `Tool name "${tool.name}" contains invalid characters.`,
            suggestion: `Rename to: "${tool.name.replace(/[^a-zA-Z0-9_]/g, "_")}"`,
        });
    }

    if (tool.name.length > 64) {
        issues.push({
            code: "NAME_TOO_LONG",
            severity: "error",
            message: `Tool name "${tool.name}" is ${tool.name.length} chars. Max is 64.`,
            suggestion: "Shorten to verb + noun, e.g. searchFlights.",
        });
    }

    if (!tool.description || tool.description.trim().length === 0) {
        issues.push({
            code: "MISSING_DESCRIPTION",
            severity: "error",
            message: `Tool "${tool.name}" has no description.`,
            suggestion: `Add a description starting with "Use this to..."`,
        });
    }

    if (tool.description && tool.description.length > 1024) {
        issues.push({
            code: "DESCRIPTION_TOO_LONG",
            severity: "error",
            message: `Tool "${tool.name}" description is ${tool.description.length} chars. Max is 1024.`,
            suggestion: "Trim to 1-2 sentences.",
        });
    }

    if (tool.name.startsWith("_") || tool.name.toLowerCase().startsWith("internal")) {
        issues.push({
            code: "INTERNAL_TOOL",
            severity: "error",
            message: `Tool "${tool.name}" appears internal and will not be exposed.`,
            suggestion: "Remove from your MCP server or rename without the internal prefix.",
        });
    }

    const looksDestructive = MUTATION_VERBS.some((v) => tool.name.toLowerCase().includes(v));

    if (looksDestructive) {
        issues.push({
            code: "UNSAFE_MISSING_DESTRUCTIVE_HINT",
            severity: "warning",
            message: `Tool "${tool.name}" looks like a write action. Consider adding destructiveHint: true.`,
            suggestion: "This prompts ChatGPT to ask for user confirmation.",
        });
    }

    return {
        valid: !issues.some((i) => i.severity === "error"),
        issues,
    };
}

let aggregatedTools: AggregatedTool[] = [];
const feedbackReports = new Map<string, FeedbackReport>();
const connectedClients = new Map<string, Client>();

async function connectToVertical(config: VerticalConfig): Promise<void> {
    console.log(`[proxy] connecting to ${config.name} at ${config.url}...`);

    const transport = new StreamableHTTPClientTransport(new URL(config.url));
    const client = new Client({ name: "check24-proxy", version: PROXY_VERSION });

    await client.connect(transport);
    connectedClients.set(config.name, client);

    const { tools: rawTools } = await client.listTools();
    console.log(`[proxy] ${config.name}: discovered ${rawTools.length} tools`);

    const report: FeedbackReport = {
        verticalName: config.name,
        generatedAt: new Date().toISOString(),
        summary: { total: rawTools.length, approved: 0, rejected: 0, warnings: 0 },
        tools: [],
    };

    for (const tool of rawTools) {
        const { valid, issues } = checkConformance(tool);
        const proxiedName = `${config.name}_${tool.name}`;
        const hasWarnings = issues.some((i) => i.severity === "warning");

        if (valid) {
            aggregatedTools.push({
                proxiedName,
                originalName: tool.name,
                verticalName: config.name,
                definition: tool,
                client,
            });

            report.summary.approved++;

            if (hasWarnings) {
                report.summary.warnings++;
            }

            report.tools.push({
                originalName: tool.name,
                proxiedName,
                status: hasWarnings ? "approved_with_warnings" : "approved",
                issues,
            });
        } else {
            report.summary.rejected++;

            const errorCodes = issues
                .filter((i) => i.severity === "error")
                .map((i) => i.code)
                .join(", ");

            console.warn(`[proxy] ${config.name}/${tool.name}: REJECTED — ${errorCodes}`);

            report.tools.push({
                originalName: tool.name,
                proxiedName: null,
                status: "rejected",
                issues,
            });
        }
    }

    feedbackReports.set(config.name, report);

    console.log(
        `[proxy] ${config.name}: ${report.summary.approved} approved, ${report.summary.rejected} rejected`
    );
}

function createProxyMcpServer(scopeVertical?: string): McpServer {
    const mcpServer = new McpServer(
        { name: "check24-proxy", version: PROXY_VERSION },
        { capabilities: { tools: {} } }
    );

    mcpServer.server.setRequestHandler(ListToolsRequestSchema, async () => {
        const tools = aggregatedTools
            .filter((t) => !scopeVertical || t.verticalName === scopeVertical)
            .map((t) => ({
                name: t.proxiedName,
                description: `[${t.verticalName}] ${t.definition.description ?? ""}`,
                inputSchema: t.definition.inputSchema,
            }));

        return { tools };
    });

    mcpServer.server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name: proxiedName, arguments: args = {} } = request.params;

        const tool = aggregatedTools.find(
            (t) =>
                t.proxiedName === proxiedName &&
                (!scopeVertical || t.verticalName === scopeVertical)
        );

        if (!tool) {
            return {
                content: [{ type: "text", text: `Tool not found: ${proxiedName}` }],
                isError: true,
            } satisfies CallToolResult;
        }

        console.log(`[proxy] routing ${proxiedName} → ${tool.verticalName}/${tool.originalName}`);

        try {
            const result = await tool.client.callTool({
                name: tool.originalName,
                arguments: args,
            });

            return result as CallToolResult;
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);

            return {
                content: [{ type: "text", text: `Error calling ${proxiedName}: ${message}` }],
                isError: true,
            } satisfies CallToolResult;
        }
    });

    return mcpServer;
}

const port = parseInt(process.env.PORT ?? "3000");
const MCP_PATH = "/mcp";

async function main() {
    await Promise.allSettled(
        VERTICALS.filter((v) => v.enabled).map(connectToVertical)
    );

    console.log(`[proxy] ready — ${aggregatedTools.length} total approved tools`);

    const httpServer = createServer(async (req, res) => {
        if (!req.url) {
            res.writeHead(400).end("Missing URL");
            return;
        }

        const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);

        if (req.method === "OPTIONS" && url.pathname.startsWith(MCP_PATH)) {
            res.writeHead(204, {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
                "Access-Control-Allow-Headers": "content-type, mcp-session-id",
                "Access-Control-Expose-Headers": "Mcp-Session-Id",
            });
            res.end();
            return;
        }

        if (url.pathname === "/api/health") {
            const health = {
                proxyVersion: PROXY_VERSION,
                checkedAt: new Date().toISOString(),
                totalApprovedTools: aggregatedTools.length,
                verticals: VERTICALS.map((v) => {
                    const report = feedbackReports.get(v.name);
                    return {
                        name: v.name,
                        connected: connectedClients.has(v.name),
                        approved: report?.summary.approved ?? 0,
                        rejected: report?.summary.rejected ?? 0,
                        warnings: report?.summary.warnings ?? 0,
                    };
                }),
            };
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(health, null, 2));
            return;
        }

        if (url.pathname === "/api/feedback") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(Object.fromEntries(feedbackReports), null, 2));
            return;
        }

        const feedbackMatch = url.pathname.match(/^\/api\/feedback\/([a-z0-9-]+)$/);

        if (feedbackMatch) {
            const report = feedbackReports.get(feedbackMatch[1]);
            if (!report) {
                res.writeHead(404).end("Vertical not found");
                return;
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(report, null, 2));
            return;
        }

        let scopeVertical: string | undefined;
        let isMcpPath = false;

        if (url.pathname === MCP_PATH) {
            isMcpPath = true;
        }

        const scopeMatch = url.pathname.match(/^\/mcp\/scope\/([a-z0-9-]+)$/);

        if (scopeMatch) {
            isMcpPath = true;
            scopeVertical = scopeMatch[1];
        }

        const MCP_METHODS = new Set(["POST", "GET", "DELETE"]);

        if (isMcpPath && req.method && MCP_METHODS.has(req.method)) {
            res.setHeader("Access-Control-Allow-Origin", "*");
            res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");

            const mcpServer = createProxyMcpServer(scopeVertical);
            const transport = new StreamableHTTPServerTransport({
                sessionIdGenerator: undefined,
                enableJsonResponse: true,
            });

            res.on("close", () => {
                transport.close();
                mcpServer.close();
            });

            try {
                await mcpServer.connect(transport);
                await transport.handleRequest(req, res);
            } catch (error) {
                console.error("[proxy] error handling MCP request:", error);
                if (!res.headersSent) {
                    res.writeHead(500).end("Internal server error");
                }
            }

            return;
        }

        res.writeHead(404).end("Not Found");
    });

    httpServer.listen(port, () => {
        console.log(`[proxy] listening on http://localhost:${port}`);
        console.log(`       MCP (all):    http://localhost:${port}/mcp`);
        console.log(`       MCP (scoped): http://localhost:${port}/mcp/scope/hotels`);
        console.log(`       Health:       http://localhost:${port}/api/health`);
        console.log(`       Feedback:     http://localhost:${port}/api/feedback`);
    });

    process.on("SIGTERM", () => httpServer.close(() => process.exit(0)));
}

main().catch(console.error);
