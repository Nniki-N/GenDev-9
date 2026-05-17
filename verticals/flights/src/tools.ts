import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import {
    bookFlightInputSchema,
    bookFlightOutputSchema,
    flightDetailsOutputSchema,
    getAvailableSeatsInputSchema,
    getAvailableSeatsOutputSchema,
    getFlightDetailsInputSchema,
    searchFlightsInputSchema,
    searchFlightsOutputSchema,
} from "./schemas.js";
import {
    MOCK_FLIGHT_BOOKINGS,
    MOCK_FLIGHTS,
    MOCK_SEAT_MAPS,
} from "./mock_data.js";

export function registerFlightsTools(server: McpServer) {
    registerAppTool(
        server,
        "searchFlights",
        {
            title: "Search Flights",
            description:
                "Use this when users ask to query flight connections between cities or require route timing pricing summaries.",
            inputSchema: searchFlightsInputSchema,
            outputSchema: searchFlightsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const departure = args?.departure as string;
            const arrival = args?.arrival as string;

            const filtered = MOCK_FLIGHTS.filter(
                (f) =>
                    f.departure.toLowerCase() === departure.toLowerCase() &&
                    f.arrival.toLowerCase() === arrival.toLowerCase(),
            );

            const result = { flights: filtered };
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
            description:
                "Use this when a passenger wants explicit descriptions of aircraft variants, duration vectors, or baggage thresholds.",
            inputSchema: getFlightDetailsInputSchema,
            outputSchema: flightDetailsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const flight = MOCK_FLIGHTS.find((f) => f.id === args?.flightId);
            if (!flight) {
                const failureResult = {
                    success: false,
                    error: `Flight entry not found for ID: "${args?.flightId}".`,
                };
                return {
                    content: [
                        { type: "text", text: `Error: ${failureResult.error}` },
                    ],
                    structuredContent: failureResult,
                };
            }

            const result = {
                success: true,
                id: flight.id,
                airline: flight.airline,
                aircraft: flight.aircraft,
                departure: flight.departure,
                arrival: flight.arrival,
                departureTime: flight.departureTime,
                arrivalTime: flight.arrivalTime,
                duration: flight.duration,
                price: flight.price,
                baggageAllowance: flight.baggageAllowance,
            };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );

    registerAppTool(
        server,
        "getAvailableSeats",
        {
            title: "Get Available Seats",
            description:
                "Use this when a traveler needs to inspect open seating diagrams or verify empty window/aisle seats.",
            inputSchema: getAvailableSeatsInputSchema,
            outputSchema: getAvailableSeatsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const flightId = args?.flightId as string;
            const seats = MOCK_SEAT_MAPS[flightId] || ["14A", "14B", "15C"];
            const result = { flightId, availableSeats: seats };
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
            title: "Book Flight Ticket",
            description:
                "Use this when confirmation intent to book seats is verified. This transaction commits structural records and reserves billing totals.",
            inputSchema: bookFlightInputSchema,
            outputSchema: bookFlightOutputSchema,
            _meta: {
                readOnlyHint: false,
                openWorldHint: false,
                destructiveHint: true,
            },
        },
        async (args) => {
            const flight =
                MOCK_FLIGHTS.find((f) => f.id === args?.flightId) ||
                MOCK_FLIGHTS[0];
            const passengers = (args?.passengers as number) || 1;
            const bookingRef = `BK${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
            const totalPrice = flight.price * passengers;

            const result = {
                bookingRef,
                flightId: flight.id,
                passengerName: args?.passengerName as string,
                passengers,
                price: totalPrice,
                status: "Ticket Formally Issued",
            };

            MOCK_FLIGHT_BOOKINGS[bookingRef] = result;
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );
}
