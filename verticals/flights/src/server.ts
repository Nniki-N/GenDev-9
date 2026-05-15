import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";

const server = new McpServer({
    name: "flights",
    version: "1.0.0",
});

const searchFlightsInput = z.object({
    departure: z.string().min(1),
    arrival: z.string().min(1),
    date: z.string().min(1),
});

const flightSchema = z.object({
    id: z.string(),
    airline: z.string(),
    departure: z.string(),
    arrival: z.string(),
    price: z.number(),
});

const searchFlightsOutput = z.object({
    flights: z.array(flightSchema),
});

const getFlightDetailsInput = z.object({
    flightId: z.string().min(1),
});

const flightDetailsOutput = z.object({
    id: z.string(),
    airline: z.string(),
    departure: z.string(),
    arrival: z.string(),
    departureTime: z.string(),
    arrivalTime: z.string(),
    price: z.number(),
    seats: z.number(),
});

const bookFlightInput = z.object({
    flightId: z.string().min(1),
    passengers: z.number().min(1),
});

const bookFlightOutput = z.object({
    bookingRef: z.string(),
    flightId: z.string(),
    passengers: z.number(),
    price: z.number(),
});

registerAppTool(
    server,
    "searchFlights",
    {
        title: "Search Flights",
        description: "Search for flights between two airports",
        inputSchema: searchFlightsInput,
        outputSchema: searchFlightsOutput,
        _meta: {},
    },
    async (args) => {
        const departure = args?.departure;
        const arrival = args?.arrival;
        if (!departure || !arrival) {
            return {
                content: [{ type: "text", text: "Missing departure or arrival" }],
            };
        }

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        flights: [
                            { id: "f1", airline: "Lufthansa", departure, arrival, price: 150 },
                            { id: "f2", airline: "Ryanair", departure, arrival, price: 80 },
                        ],
                    }),
                },
            ],
        };
    }
);

registerAppTool(
    server,
    "getFlightDetails",
    {
        title: "Get Flight Details",
        description: "Get details about a specific flight",
        inputSchema: getFlightDetailsInput,
        outputSchema: flightDetailsOutput,
        _meta: {},
    },
    async (args) => {
        const flightId = args?.flightId;
        if (!flightId) {
            return {
                content: [{ type: "text", text: "Missing flightId" }],
            };
        }

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        id: flightId,
                        airline: "Lufthansa",
                        departure: "Munich",
                        arrival: "Berlin",
                        departureTime: "10:30",
                        arrivalTime: "12:00",
                        price: 150,
                        seats: 45,
                    }),
                },
            ],
        };
    }
);

registerAppTool(
    server,
    "bookFlight",
    {
        title: "Book Flight",
        description: "Book a flight for passengers",
        inputSchema: bookFlightInput,
        outputSchema: bookFlightOutput,
        _meta: {},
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
        const price = passengers * 150;

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        bookingRef,
                        flightId,
                        passengers,
                        price,
                    }),
                },
            ],
        };
    }
);

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("flights vertical started");
}

main().catch(console.error);
