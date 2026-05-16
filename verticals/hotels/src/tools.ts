import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import {
    cancelBookingInputSchema,
    cancelBookingOutputSchema,
    getHotelDetailsInputSchema,
    hotelDetailsOutputSchema,
    searchHotelsInputSchema,
    searchHotelsOutputSchema,
} from "./schemas.js";
import { z } from "zod";

export function registerHotelsTools(server: McpServer) {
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
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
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
                    content: [
                        { type: "text", text: "Missing hotelId parameter" },
                    ],
                };
            }

            const result = {
                id: hotelId,
                name: "Sample Hotel",
                rating: 4.5,
                address: "123 Main St, Munich",
            };

            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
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
        },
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
        },
    );
}
