import { z } from "zod";

export const searchHotelsInputSchema = {
    city: z.string().min(1),
    maxPrice: z.number().optional(),
};

export const searchHotelsOutputSchema = {
    city: z.string(),
    hotels: z.array(
        z.object({
            id: z.string(),
            name: z.string(),
            price: z.number(),
            rating: z.number().optional(),
        }),
    ),
};

export const getHotelDetailsInputSchema = {
    hotelId: z.string().min(1),
};

export const hotelDetailsOutputSchema = {
    id: z.string(),
    name: z.string(),
    rating: z.number(),
    address: z.string(),
};

export const cancelBookingInputSchema = {
    bookingId: z.string().min(1),
};

export const cancelBookingOutputSchema = {
    success: z.boolean(),
    message: z.string(),
};
