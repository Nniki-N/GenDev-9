import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";

const searchTariffsInputSchema = {
    provider: z.string().optional(),
    maxPrice: z.number().optional(),
};

const searchTariffsOutputSchema = {
    tariffs: z.array(
        z.object({
            id: z.string(),
            provider: z.string(),
            name: z.string(),
            price: z.number(),
            dataGB: z.number(),
        })
    ),
};

const getTariffDetailsInputSchema = {
    tariffId: z.string().min(1),
};

const tariffDetailsOutputSchema = {
    id: z.string(),
    provider: z.string(),
    name: z.string(),
    price: z.number(),
    dataGB: z.number(),
    calls: z.string(),
    sms: z.string(),
};

const compareProvidersInputSchema = {
    providers: z.array(z.string()),
};

const compareProvidersOutputSchema = {
    comparison: z.array(
        z.object({
            provider: z.string(),
            bestPrice: z.number(),
            bestData: z.number(),
        })
    ),
};

function createSimcardsServer() {
    const server = new McpServer({
        name: "simcards",
        version: "1.0.0",
    });

    registerAppTool(
        server,
        "searchTariffs",
        {
            title: "Search Tariffs",
            description: "Search for mobile phone tariffs",
            inputSchema: searchTariffsInputSchema,
            outputSchema: searchTariffsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const provider = args?.provider;
            const maxPrice = args?.maxPrice;

            let tariffs = [
                { id: "t1", provider: "Vodafone", name: "SmartStart M", price: 24.99, dataGB: 10 },
                { id: "t2", provider: "Telekom", name: "Magenta Mobile S", price: 19.99, dataGB: 5 },
                { id: "t3", provider: "O2", name: "Free M", price: 17.99, dataGB: 10 },
            ];

            if (provider) {
                tariffs = tariffs.filter((t) => t.provider.toLowerCase().includes(provider.toLowerCase()));
            }

            if (maxPrice !== undefined) {
                tariffs = tariffs.filter((t) => t.price <= maxPrice);
            }

            const result = { tariffs };

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(result),
                    },
                ],
                structuredContent: result,
            };
        }
    );

    registerAppTool(
        server,
        "getTariffDetails",
        {
            title: "Get Tariff Details",
            description: "Get details about a specific tariff",
            inputSchema: getTariffDetailsInputSchema,
            outputSchema: tariffDetailsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const tariffId = args?.tariffId;

            if (!tariffId) {
                return {
                    content: [{ type: "text", text: "Missing tariffId" }],
                };
            }

            const result = {
                id: tariffId,
                provider: "Vodafone",
                name: "SmartStart M",
                price: 24.99,
                dataGB: 10,
                calls: "Unlimited",
                sms: "Unlimited",
            };

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(result),
                    },
                ],
                structuredContent: result,
            };
        }
    );

    registerAppTool(
        server,
        "compareProviders",
        {
            title: "Compare Providers",
            description: "Compare tariffs across providers",
            inputSchema: compareProvidersInputSchema,
            outputSchema: compareProvidersOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const providers: string[] = args?.providers ?? [];

            const comparison = providers.map((p) => ({
                provider: p,
                bestPrice: Math.round((Math.random() * 30 + 10) * 100) / 100,
                bestData: Math.floor(Math.random() * 20) + 5,
            }));

            const result = { comparison };

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(result),
                    },
                ],
                structuredContent: result,
            };
        }
    );

    return server;
}

const port = parseInt(process.env.PORT ?? "3003");
const MCP_PATH = "/mcp";

const httpServer = createServer(async (req, res) => {
    if (!req.url) {
        res.writeHead(400).end("Missing URL");
        return;
    }

    const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);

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

    const MCP_METHODS = new Set(["POST", "GET", "DELETE"]);

    if (url.pathname === MCP_PATH && req.method && MCP_METHODS.has(req.method)) {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");

        const server = createSimcardsServer();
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
            console.error("[simcards] error handling MCP request:", error);
            if (!res.headersSent) {
                res.writeHead(500).end("Internal server error");
            }
        }

        return;
    }

    res.writeHead(404).end("Not Found");
});

httpServer.listen(port, () => {
    console.log(`simcards vertical listening on http://localhost:${port}${MCP_PATH}`);
});
