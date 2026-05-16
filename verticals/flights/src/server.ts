import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";

const searchFlightsInputSchema = {
    departure: z.string().min(1),
    arrival: z.string().min(1),
    date: z.string().min(1),
};

const searchFlightsOutputSchema = {
    flights: z.array(
        z.object({
            id: z.string(),
            airline: z.string(),
            departure: z.string(),
            arrival: z.string(),
            price: z.number(),
        })
    ),
};

const getFlightDetailsInputSchema = {
    flightId: z.string().min(1),
};

const flightDetailsOutputSchema = {
    id: z.string(),
    airline: z.string(),
    departure: z.string(),
    arrival: z.string(),
    departureTime: z.string(),
    arrivalTime: z.string(),
    price: z.number(),
    seats: z.number(),
};

const bookFlightInputSchema = {
    flightId: z.string().min(1),
    passengers: z.number().min(1),
};

const bookFlightOutputSchema = {
    bookingRef: z.string(),
    flightId: z.string(),
    passengers: z.number(),
    price: z.number(),
};

function createFlightsServer() {
    const server = new McpServer({
        name: "flights",
        version: "1.0.0",
    });

    registerAppTool(
        server,
        "searchFlights",
        {
            title: "Search Flights",
            description: "Search for flights between airports on a specific date",
            inputSchema: searchFlightsInputSchema,
            outputSchema: searchFlightsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const departure = args?.departure;
            const arrival = args?.arrival;

            const result = {
                flights: [
                    { id: "f1", airline: "Lufthansa", departure, arrival, price: 150 },
                    { id: "f2", airline: "Ryanair", departure, arrival, price: 80 },
                ],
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
        "getFlightDetails",
        {
            title: "Get Flight Details",
            description: "Get details about a specific flight",
            inputSchema: getFlightDetailsInputSchema,
            outputSchema: flightDetailsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const flightId = args?.flightId;

            if (!flightId) {
                return {
                    content: [{ type: "text", text: "Missing flightId" }],
                };
            }

            const result = {
                id: flightId,
                airline: "Lufthansa",
                departure: "Munich",
                arrival: "Berlin",
                departureTime: "10:30",
                arrivalTime: "12:00",
                price: 150,
                seats: 45,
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
        "bookFlight",
        {
            title: "Book Flight",
            description: "Book a flight for passengers",
            inputSchema: bookFlightInputSchema,
            outputSchema: bookFlightOutputSchema,
            _meta: {
                readOnlyHint: false,
                openWorldHint: false,
                destructiveHint: true,
            },
        },
        async (args) => {
            const flightId = args?.flightId;
            const passengers = args?.passengers;

            if (!flightId || !passengers) {
                return {
                    content: [{ type: "text", text: "Missing flightId or passengers" }],
                };
            }

            const bookingRef = `BK${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

            const result = {
                bookingRef,
                flightId,
                passengers,
                price: passengers * 150,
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

    return server;
}

const port = parseInt(process.env.PORT ?? "3002");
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

        const server = createFlightsServer();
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
            console.error("[flights] error handling MCP request:", error);
            if (!res.headersSent) {
                res.writeHead(500).end("Internal server error");
            }
        }

        return;
    }

    res.writeHead(404).end("Not Found");
});

httpServer.listen(port, () => {
    console.log(`flights vertical listening on http://localhost:${port}${MCP_PATH}`);
});
