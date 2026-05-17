import { createServer, type IncomingHttpHeaders } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
    ListToolsRequestSchema,
    CallToolRequestSchema,
    ListResourcesRequestSchema,
    ReadResourceRequestSchema,
    type CallToolResult,
} from "@modelcontextprotocol/sdk/types.js";
import {
    PROXY_NAME,
    PROXY_VERSION,
    loadVerticalConfigs,
    getVerticalQAKey,
} from "./config.js";
import { ToolRegistry } from "./registry.js";
import { HealthMonitor } from "./health.js";
import { serveDashboard } from "./dashboardServer.js";
import { logStartupBanner } from "./startupLog.js";

const PORT = parseInt(process.env.PORT ?? "3000");
const MCP_PATH = "/mcp";

const registry = new ToolRegistry();
const healthMonitor = new HealthMonitor(registry, 30000);

function extractQAKey(headers: IncomingHttpHeaders): string | undefined {
    const auth = headers["authorization"];
    if (typeof auth === "string" && auth.startsWith("Bearer ")) {
        return auth.slice(7);
    }
    const xKey = headers["x-qa-key"];
    if (typeof xKey === "string") {
        return xKey;
    }
    return undefined;
}

async function createProxyMcpServer(
    scopeVertical?: string,
): Promise<McpServer> {
    const mcpServer = new McpServer(
        { name: PROXY_NAME, version: PROXY_VERSION },
        {
            capabilities: {
                tools: {},
                resources: {},
            },
        },
    );

    mcpServer.server.setRequestHandler(ListToolsRequestSchema, async () => {
        const tools = registry
            .getTools()
            .filter((t) => !scopeVertical || t.verticalName === scopeVertical)
            .map((t) => {
                const def = t.definition;
                return {
                    name: t.proxiedName,
                    description: `[${t.verticalName}] ${def.description ?? ""}`,
                    inputSchema: def.inputSchema,
                    ...(def.outputSchema !== undefined && {
                        outputSchema: def.outputSchema,
                    }),
                    ...(def._meta !== undefined && { _meta: def._meta }),
                };
            });

        return { tools };
    });

    mcpServer.server.setRequestHandler(
        CallToolRequestSchema,
        async (request) => {
            const { name: proxiedName, arguments: args = {} } = request.params;

            const result = await registry.callTool(
                proxiedName,
                args as Record<string, unknown>,
            );

            return result as CallToolResult;
        },
    );

    mcpServer.server.setRequestHandler(ListResourcesRequestSchema, async () => {
        const resources = registry
            .getResources()
            .filter((r) => !scopeVertical || r.verticalName === scopeVertical)
            .map((r) => r.resource);

        return { resources };
    });

    mcpServer.server.setRequestHandler(
        ReadResourceRequestSchema,
        async (request) => {
            const { uri } = request.params;

            try {
                const result = await registry.readResource(uri);
                return result as { contents: unknown[] };
            } catch (err) {
                const message =
                    err instanceof Error ? err.message : String(err);
                throw new Error(`Failed to read resource "${uri}": ${message}`);
            }
        },
    );

    return mcpServer;
}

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

    if (url.pathname.startsWith("/dashboard")) {
        serveDashboard(req, res);
        return;
    }

    if (url.pathname === "/api/health") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
            JSON.stringify(healthMonitor.getHealth(PROXY_VERSION), null, 2),
        );
        return;
    }

    if (url.pathname === "/api/versions") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(registry.getVersionsReport(), null, 2));
        return;
    }

    if (url.pathname === "/api/feedback") {
        const reports = Object.fromEntries(registry.getAllFeedbackReports());
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(reports, null, 2));
        return;
    }

    const feedbackMatch = url.pathname.match(/^\/api\/feedback\/([a-z0-9-]+)$/);
    if (feedbackMatch) {
        const report = registry.getFeedbackReport(feedbackMatch[1]);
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

        const requiredKey = getVerticalQAKey(scopeVertical);
        const providedKey = extractQAKey(req.headers);
        if (requiredKey && providedKey !== requiredKey) {
            res.writeHead(401, {
                "WWW-Authenticate": 'Bearer realm="vertical-qa"',
                "Content-Type": "text/plain",
            }).end(
                "Unauthorized: provide Authorization: Bearer <key> or x-qa-key: <key>",
            );
            return;
        }
    }

    const MCP_METHODS = new Set(["POST", "GET", "DELETE"]);

    if (isMcpPath && req.method && MCP_METHODS.has(req.method)) {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");

        const server = await createProxyMcpServer(scopeVertical);
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined,
            enableJsonResponse: true,
        });

        res.on("close", () => {
            transport.close();
            server.close();
        });

        try {
            await server.connect(transport);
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

async function main() {
    try {
        console.log("[proxy] starting");

        const configs = loadVerticalConfigs();
        await registry.connectVerticals(configs);

        const stats = registry.getConnectionStats();
        const statusLine =
            stats.disabled > 0
                ? `${stats.connected}/${stats.total} connected, ${stats.disabled} disabled`
                : `${stats.connected}/${stats.total} connected`;

        console.log(
            `[proxy] ready: ${statusLine}, ${stats.tools} tools, ${stats.resources} resources`,
        );

        healthMonitor.start();

        // prettier-ignore
        httpServer.listen(PORT, () => {
            logStartupBanner(PORT, configs);
        });

        process.on("SIGTERM", () => {
            healthMonitor.stop();
            httpServer.close(() => process.exit(0));
        });
    } catch (error) {
        console.error("[proxy] error:", error);
        process.exit(1);
    }
}

main();
