import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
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

export function registerHotelsTools(server: McpServer) {
    registerAppTool(
        server,
        "searchHotels",
        {
            title: "Search Hotels",
            description:
                "Use this when users want to search or filter hotels by city location, max price limits, or guest ratings constraints.",
            inputSchema: searchHotelsInputSchema,
            outputSchema: searchHotelsOutputSchema,
            _meta: {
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
            description:
                "Use this when a user selects a specific hotel and demands detailed summaries, address information, or pictures.",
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
            description:
                "Use this when a user wants to view available room classes, bed variations, and exact pricing breakdowns for a chosen hotel.",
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
            description:
                "Use this when users want to inspect feedback from real verified past guests to help form booking opinions.",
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
            description:
                "Use this when a user confirms their intent to reserve a hotel room. This operation mutates state and generates billing charges.",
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
            description:
                "Use this when a customer requires cancellation of a previously confirmed room voucher ledger reservation.",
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
