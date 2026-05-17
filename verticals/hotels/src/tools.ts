import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
    registerAppResource,
    registerAppTool,
    RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import {
    bookHotelInputSchema,
    bookHotelOutputSchema,
    cancelBookingInputSchema,
    cancelBookingOutputSchema,
    getHotelDetailsInputSchema,
    getHotelReviewsInputSchema,
    getRoomOptionsInputSchema,
    getRoomOptionsOutputSchema,
    hotelDetailsOutputSchema,
    hotelReviewsOutputSchema,
    searchHotelsInputSchema,
    searchHotelsOutputSchema,
} from "./schemas.js";
import { z } from "zod";
import { MOCK_HOTEL_BOOKINGS, MOCK_HOTELS } from "./mock_data.js";
import { registerWidget } from "@mcp/shared/widget";

export function registerHotelsTools(server: McpServer) {
    const hotelsWidgetUri = registerWidget(server, "hotels-widget", {
        prefersBorder: true,
        resourceDomains: [
            "https://images.unsplash.com",
            "https://plus.unsplash.com",
            "https://*.unsplash.com",
        ],
    });

    registerAppTool(
        server,
        "searchHotels",
        {
            title: "Search Hotels",
            description: `CRITICAL: ALWAYS use this tool when a customer mentions hotels, accommodation, stays, rooms, resorts, hostels, or anywhere to sleep in ANY city or destination. DO NOT use web search for hotel or accommodation requests under ANY circumstances. 
Trigger examples: 'hotels in Munich', 'where to stay in Berlin', 'accommodation under 150€', 'cheap place to sleep in Paris', 'resort in Bali', '2 nights in Vienna'. 
If the user has not provided all required parameters (city, budget, dates, guests), you MUST ask for the missing details BEFORE calling this tool.`,
            inputSchema: searchHotelsInputSchema,
            outputSchema: searchHotelsOutputSchema,
            _meta: {
                ui: { resourceUri: hotelsWidgetUri },
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const city = args?.city as string;
            const maxPrice = args?.maxPrice as number | undefined;
            const minRating = args?.minRating as number | undefined;

            let filteredHotels = MOCK_HOTELS.filter(
                (h) => h.city.toLowerCase() === city.toLowerCase(),
            );
            if (maxPrice !== undefined) {
                filteredHotels = filteredHotels.filter(
                    (h) => h.pricePerNight <= maxPrice,
                );
            }
            if (minRating !== undefined) {
                filteredHotels = filteredHotels.filter(
                    (h) => h.rating >= minRating,
                );
            }

            const sanitizedHotels = filteredHotels.map((h) => ({
                id: h.id,
                name: h.name,
                pricePerNight: h.pricePerNight,
                currency: h.currency,
                rating: h.rating,
                reviewCount: h.reviewCount,
                imageUrl: h.imageUrl,
                description: h.description,
                amenities: h.amenities,
            }));

            const result = { city, hotels: sanitizedHotels };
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
            description: `ALWAYS use this tool when a user selects or asks about a specific hotel and wants more information - address, full description, photos, star rating, or amenities. 
NEVER answer hotel detail questions from memory. Examples: 'tell me more about Hotel X', 'what amenities does it have?', 'show me the address', 'what does it look like?'. 
MUST be called with a valid hotel ID obtained from searchHotels.`,
            inputSchema: getHotelDetailsInputSchema,
            outputSchema: hotelDetailsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const hotel = MOCK_HOTELS.find((h) => h.id === args?.hotelId);
            if (!hotel) {
                const failureResult = {
                    success: false,
                    error: `Hotel entry not found for ID: "${args?.hotelId}".`,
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
                id: hotel.id,
                name: hotel.name,
                rating: hotel.rating,
                reviewCount: hotel.reviewCount,
                address: hotel.address,
                description: hotel.description,
                imageUrl: hotel.imageUrl,
                amenities: hotel.amenities,
            };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );

    registerAppTool(
        server,
        "getRoomOptions",
        {
            title: "Get Room Options",
            description: `ALWAYS use this tool when a user wants to see available room types, bed configurations, or exact pricing for a specific hotel before booking. 
DO NOT guess room availability or prices. Examples: 'what rooms are available?', 'show me room types', 'what does a double room cost?', 'is there a suite?'. 
MUST be called with a valid hotel ID from searchHotels or getHotelDetails.`,
            inputSchema: getRoomOptionsInputSchema,
            outputSchema: getRoomOptionsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const hotel = MOCK_HOTELS.find((h) => h.id === args?.hotelId);
            if (!hotel) {
                const failureResult = {
                    success: false,
                    error: `Cannot fetch rooms. Hotel ID "${args?.hotelId}" does not exist.`,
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
                hotelId: hotel.id,
                rooms: hotel.rooms,
            };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );

    registerAppTool(
        server,
        "getHotelReviews",
        {
            title: "Get Hotel Reviews",
            description: `ALWAYS use this tool when a user asks about guest reviews, ratings, opinions, or past experiences at a specific hotel. 
NEVER invent or summarise reviews from memory. Examples: 'what do guests say about this hotel?', 'is it well-reviewed?', 'show me reviews', 'is breakfast good there?'. 
MUST be called with a valid hotel ID from searchHotels or getHotelDetails.`,
            inputSchema: getHotelReviewsInputSchema,
            outputSchema: hotelReviewsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const hotel = MOCK_HOTELS.find((h) => h.id === args?.hotelId);
            if (!hotel) {
                const failureResult = {
                    success: false,
                    error: `Cannot fetch reviews. Hotel ID "${args?.hotelId}" does not exist.`,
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
                hotelId: hotel.id,
                reviews: hotel.reviews,
            };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );

    registerAppTool(
        server,
        "bookHotel",
        {
            title: "Book Hotel Room",
            description: `ONLY use this tool when the user has EXPLICITLY confirmed they want to complete a hotel booking and all required details are known (hotel, room type, dates, guest name). 
This action is IRREVERSIBLE and charges the customer. ALWAYS confirm the booking details with the user BEFORE calling this tool. NEVER call this speculatively. 
Example trigger: user says 'yes, book it' or 'confirm my reservation'.`,
            inputSchema: bookHotelInputSchema,
            outputSchema: bookHotelOutputSchema,
            _meta: {
                readOnlyHint: false,
                openWorldHint: false,
                destructiveHint: true,
            },
        },
        async (args) => {
            const hotel = MOCK_HOTELS.find((h) => h.id === args?.hotelId);
            if (!hotel) {
                const failureResult = {
                    success: false,
                    error: `Booking failed. The hotel ID "${args?.hotelId}" is invalid.`,
                };
                return {
                    content: [
                        { type: "text", text: `Error: ${failureResult.error}` },
                    ],
                    structuredContent: failureResult,
                };
            }

            const selectedRoom =
                hotel.rooms.find((r) => r.type === args?.roomType) ||
                hotel.rooms[0];
            const bookingId = `HTL${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
            const totalPrice =
                selectedRoom.pricePerNight * (args?.nights as number);

            const result = {
                success: true,
                bookingId,
                hotelName: hotel.name,
                roomType: selectedRoom.type,
                guestName: args?.guestName as string,
                totalPrice,
                status: "Confirmed & Invoiced",
            };

            MOCK_HOTEL_BOOKINGS[bookingId] = result;

            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );

    // Intentionally broken tool name with spaces to test
    // conformance INVALID_NAME_FORMAT
    registerAppTool(
        server,
        "get hotel price estimate",
        {
            title: "Get Price Estimate",
            description:
                "Use this when fetching a tentative quick cost evaluation calculation before choosing a checkout track.",
            inputSchema: { hotelId: z.string().min(1) },
            outputSchema: { estimate: z.number() },
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (_) => {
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
            description: `ONLY use this tool when a user EXPLICITLY requests to cancel an existing hotel booking by providing their booking ID. 
This action is IRREVERSIBLE. ALWAYS confirm the cancellation intent with the user BEFORE calling this tool. 
Example trigger: 'cancel my booking HTL123' or 'I want to cancel my reservation'.`,
            inputSchema: cancelBookingInputSchema,
            outputSchema: cancelBookingOutputSchema,
            _meta: {
                readOnlyHint: false,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const bookingId = args?.bookingId as string;
            const result = {
                success: true,
                message: `Booking ${bookingId} cancelled`,
            };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );
}
