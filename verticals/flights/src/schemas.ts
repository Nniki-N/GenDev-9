import { z } from "zod";

export const searchFlightsInputSchema = {
    departure: z.string().min(1),
    arrival: z.string().min(1),
    date: z.string().min(1),
};

export const searchFlightsOutputSchema = {
    flights: z.array(
        z.object({
            id: z.string(),
            airline: z.string(),
            departure: z.string(),
            arrival: z.string(),
            price: z.number(),
        }),
    ),
};

export const getFlightDetailsInputSchema = {
    flightId: z.string().min(1),
};

export const flightDetailsOutputSchema = {
    id: z.string(),
    airline: z.string(),
    departure: z.string(),
    arrival: z.string(),
    departureTime: z.string(),
    arrivalTime: z.string(),
    price: z.number(),
    seats: z.number(),
};

export const bookFlightInputSchema = {
    flightId: z.string().min(1),
    passengers: z.number().min(1),
};

export const bookFlightOutputSchema = {
    bookingRef: z.string(),
    flightId: z.string(),
    passengers: z.number(),
    price: z.number(),
};
