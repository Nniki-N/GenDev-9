import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";

const searchHotelsInputSchema = {
    city: z.string().min(1),
    maxPrice: z.number().optional(),
};

const searchHotelsOutputSchema = {
    city: z.string(),
    hotels: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            price: z.number(),
            rating: z.number().optional(),
        })
    ),
};

const getHotelDetailsInputSchema = {
    hotelId: z.string().min(1),
};

const hotelDetailsOutputSchema = {
    id: z.string(),
    name: z.string(),
    rating: z.number(),
    address: z.string(),
};

const cancelBookingInputSchema = {
    bookingId: z.string().min(1),
};

const cancelBookingOutputSchema = {
    success: z.boolean(),
    message: z.string(),
};

function createHotelsServer() {
    const server = new McpServer({
        name: "hotels",
        version: "1.0.0",
    });

    registerAppTool(
        server,
        "searchHotels",
        {
            title: "Search Hotels",
            description: "Search for hotels in a city",
            inputSchema: searchHotelsInputSchema,
            outputSchema: searchHotelsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const city = args?.city;
            const maxPrice = args?.maxPrice;

            let hotels = [
                { id: "h1", name: "Hotel A", price: 100, rating: 4.5 },
                { id: "h2", name: "Hotel B", price: 150, rating: 4.0 },
                { id: "h3", name: "Hotel C", price: 80, rating: 3.8 },
            ];

            if (maxPrice !== undefined) {
                hotels = hotels.filter((h) => h.price <= maxPrice);
            }

            const result = { city, hotels };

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
        "getHotelDetails",
        {
            title: "Get Hotel Details",
            description: "Get details about a specific hotel",
            inputSchema: getHotelDetailsInputSchema,
            outputSchema: hotelDetailsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {

            const hotelId = args?.hotelId;

            if (!hotelId) {
                return {
                    content: [{ type: "text", text: "Missing hotelId parameter" }],
                };
            }

            const result = {
                id: hotelId,
                name: "Sample Hotel",
                rating: 4.5,
                address: "123 Main St, Munich",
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

    // Intentionally broken tool to test conformance INVALID_NAME_FORMAT
    registerAppTool(
        server,
        "get hotel price estimate",
        {
            title: "Get Price Estimate",
            description: "Get a price estimate for a hotel stay",
            inputSchema: { hotelId: z.string().min(1) },
            outputSchema: { estimate: z.number() },
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const result = { estimate: 120 };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        }
    );
 
    // Intentionally missed "destructiveHint: true" to test 
    // conformance UNSAFE_MISSING_DESTRUCTIVE_HINT
    registerAppTool(
        server,
        "cancelBooking",
        {
            title: "Cancel Booking",
            description: "Cancel a hotel booking by ID",
            inputSchema: cancelBookingInputSchema,
            outputSchema: cancelBookingOutputSchema,
            _meta: {
                readOnlyHint: false,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const result = {
                success: true,
                message: `Booking ${args?.bookingId} cancelled`,
            };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        }
    );

    return server;
}

const port = parseInt(process.env.PORT ?? "3001");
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

        const server = createHotelsServer();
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
            console.error("[hotels] error handling MCP request:", error);
            if (!res.headersSent) {
                res.writeHead(500).end("Internal server error");
            }
        }

        return;
    }

    res.writeHead(404).end("Not Found");
});

httpServer.listen(port, () => {
    console.log(`hotels vertical listening on http://localhost:${port}${MCP_PATH}`);
});
