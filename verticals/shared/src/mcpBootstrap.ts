import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

interface PackageJsonShape {
    name: string;
    version: string;
    minProxyVersion?: string;
    dependencies?: Record<string, string>;
}

interface VerticalMetadata {
    name: string;
    version: string;
}

interface BootstrapOptions {
    port: number;
    packageJson: unknown;
    createServerInstance: (meta: VerticalMetadata) => McpServer;
}

// MCPs should be independent and unique (probably), but I was lazy to rewrite
// same changes again and again so here is bootstrap
export function startMcpServer({
    port,
    packageJson,
    createServerInstance,
}: BootstrapOptions) {
    const pkg = packageJson as PackageJsonShape;

    const VERTICAL_NAME = pkg.name.replace("-vertical", "");
    const VERTICAL_VERSION = pkg.version;
    const MIN_PROXY_VERSION = pkg.minProxyVersion ?? "1.0.0";
    const SDK_VERSION =
        pkg.dependencies?.["@modelcontextprotocol/sdk"]?.replace(/^\D+/, "") ??
        "unknown";

    const MCP_PATH = "/mcp";
    const MCP_METHODS = new Set(["POST", "GET", "DELETE"]);

    const httpServer = createServer(async (req, res) => {
        if (!req.url) {
            res.writeHead(400).end("Missing URL");
            return;
        }

        const url = new URL(
            req.url,
            `http://${req.headers.host ?? "localhost"}`,
        );

        if (req.method === "OPTIONS" && url.pathname === MCP_PATH) {
            res.writeHead(204, {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
                "Access-Control-Allow-Headers": "content-type, mcp-session-id",
                "Access-Control-Expose-Headers": "Mcp-Session-Id",
            });
            res.end();
            return;
        }

        if (
            url.pathname === MCP_PATH &&
            req.method &&
            MCP_METHODS.has(req.method)
        ) {
            res.setHeader("Access-Control-Allow-Origin", "*");
            res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");

            const server = createServerInstance({
                name: VERTICAL_NAME,
                version: VERTICAL_VERSION,
            });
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
                console.error(
                    `[${VERTICAL_NAME}] error handling MCP request:`,
                    error,
                );
                if (!res.headersSent) {
                    res.writeHead(500).end("Internal server error");
                }
            }
            return;
        }

        if (url.pathname === "/health") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(
                JSON.stringify({
                    status: "ok",
                    name: VERTICAL_NAME,
                    version: VERTICAL_VERSION,
                }),
            );
            return;
        }

        if (url.pathname === "/manifest") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(
                JSON.stringify({
                    name: VERTICAL_NAME,
                    version: VERTICAL_VERSION,
                    sdkVersion: SDK_VERSION,
                    minProxyVersion: MIN_PROXY_VERSION,
                }),
            );
            return;
        }

        res.writeHead(404).end("Not Found");
    });

    httpServer.listen(port, () => {
        console.log(
            `${VERTICAL_NAME} vertical listening on http://localhost:${port}${MCP_PATH}`,
        );
    });
}
