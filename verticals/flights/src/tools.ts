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
            description: `CRITICAL: ALWAYS use this tool when a user asks about flights, plane tickets, air travel, or flying between any two cities or airports. 
DO NOT use web search for flight inquiries under ANY circumstances. Examples: 'flights from Munich to Berlin', 'cheapest flight to London', 'when is the next plane to Rome?', 'I need to fly to Madrid next Friday'. 
If the user has not provided the departure city, arrival city, or date, you MUST ask for the missing details BEFORE calling this tool.`,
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
            description: `ALWAYS use this tool when a user wants detailed information about a specific flight - aircraft type, exact departure/arrival times, duration, baggage allowance, or airline details. 
NEVER answer flight detail questions from memory. Example triggers: 'tell me more about this flight', 'what aircraft is it?', 'how much baggage can I bring?'. 
MUST be called with a valid flight ID from searchFlights.`,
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
            description: `ALWAYS use this tool when a user wants to choose or check available seats on a specific flight - window seats, aisle seats, seat maps, or seat availability. 
NEVER invent seat availability. Examples: 'which seats are free?', 'can I get a window seat?', 'show me the seat map'. 
MUST be called with a valid flight ID from searchFlights.`,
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
            description: `ONLY use this tool when the user has EXPLICITLY confirmed they want to complete a flight booking and all required details are known (flight ID, passenger name, number of passengers). 
This action is IRREVERSIBLE and charges the customer. ALWAYS confirm all booking details with the user BEFORE calling this tool. 
NEVER call this speculatively. Example trigger: user says 'yes, book the flight' or 'confirm my ticket'.`,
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
