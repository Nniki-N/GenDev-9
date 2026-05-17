import { z } from "zod";

export const searchHotelsInputSchema = {
    city: z
        .string()
        .min(1)
        .describe(
            "The city to search for hotels in (e.g., 'Munich', 'Berlin').",
        ),
    maxPrice: z
        .number()
        .optional()
        .describe("Maximum filter price per night in EUR."),
    minRating: z
        .number()
        .optional()
        .describe("Minimum user rating threshold out of 5.0."),
};

export const searchHotelsOutputSchema = {
    city: z.string(),
    hotels: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            pricePerNight: z.number(),
            currency: z.string(),
            rating: z.number(),
            reviewCount: z.number(),
            imageUrl: z.string(),
            description: z.string(),
            amenities: z.array(z.string()),
        }),
    ),
};

export const getHotelDetailsInputSchema = {
    hotelId: z.string().min(1).describe("The unique hotel ID."),
};

export const hotelDetailsOutputSchema = {
    success: z.boolean().describe("True if hotel was found, false otherwise."),
    error: z
        .string()
        .optional()
        .describe("Error description if hotel lookup failed."),
    id: z.string().optional(),
    name: z.string().optional(),
    rating: z.number().optional(),
    reviewCount: z.number().optional(),
    address: z.string().optional(),
    description: z.string().optional(),
    imageUrl: z.string().optional(),
    amenities: z.array(z.string()).optional(),
};

export const getRoomOptionsInputSchema = {
    hotelId: z
        .string()
        .min(1)
        .describe("The unique hotel ID to see available room types."),
};

export const getRoomOptionsOutputSchema = {
    success: z
        .boolean()
        .describe("True if room options were found, false otherwise."),
    error: z
        .string()
        .optional()
        .describe("Error description if room options lookup failed."),
    hotelId: z.string().optional(),
    rooms: z
        .array(
            z.object({
                type: z.string(),
                pricePerNight: z.number(),
                description: z.string(),
                features: z.array(z.string()),
            }),
        )
        .optional(),
};

export const getHotelReviewsInputSchema = {
    hotelId: z
        .string()
        .min(1)
        .describe("The unique hotel ID to view guest evaluations."),
};

export const hotelReviewsOutputSchema = {
    success: z
        .boolean()
        .describe("True if reviews were found, false otherwise."),
    error: z
        .string()
        .optional()
        .describe("Error description if reviews lookup failed."),
    hotelId: z.string().optional(),
    reviews: z
        .array(
            z.object({
                author: z.string(),
                rating: z.number(),
                text: z.string(),
                date: z.string(),
            }),
        )
        .optional(),
};

export const bookHotelInputSchema = {
    hotelId: z.string().min(1).describe("The ID of the target hotel."),
    roomType: z
        .string()
        .min(1)
        .describe(
            "The exact configuration name of the room selected (e.g., 'Superior Zimmer').",
        ),
    guestName: z
        .string()
        .min(1)
        .describe("Full legal name of the checking-in guest."),
    nights: z
        .number()
        .min(1)
        .max(30)
        .describe(
            "Total continuous nights to book. The number of nights, must be between 1 and 30.",
        ),
};

export const bookHotelOutputSchema = {
    success: z
        .boolean()
        .describe("True if booking was successful, false otherwise."),
    error: z
        .string()
        .optional()
        .describe("Failure reason if booking could not be completed."),
    bookingId: z.string().optional(),
    hotelName: z.string().optional(),
    roomType: z.string().optional(),
    guestName: z.string().optional(),
    totalPrice: z.number().optional(),
    status: z.string().optional(),
};

export const cancelBookingInputSchema = {
    bookingId: z
        .string()
        .min(1)
        .describe(
            "The confirmation code generated during reservation booking.",
        ),
};

export const cancelBookingOutputSchema = {
    success: z.boolean(),
    message: z.string(),
};
