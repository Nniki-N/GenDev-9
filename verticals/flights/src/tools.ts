import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import {
    bookFlightInputSchema,
    bookFlightOutputSchema,
    flightDetailsOutputSchema,
    getFlightDetailsInputSchema,
    searchFlightsInputSchema,
    searchFlightsOutputSchema,
} from "./schemas.js";

export function registerFlightsTools(server: McpServer) {
    registerAppTool(
        server,
        "searchFlights",
        {
            title: "Search Flights",
            description:
                "Search for flights between airports on a specific date",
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
                    {
                        id: "f1",
                        airline: "Lufthansa",
                        departure,
                        arrival,
                        price: 150,
                    },
                    {
                        id: "f2",
                        airline: "Ryanair",
                        departure,
                        arrival,
                        price: 80,
                    },
                ],
            };

            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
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
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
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
                    content: [
                        {
                            type: "text",
                            text: "Missing flightId or passengers",
                        },
                    ],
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
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );
}
