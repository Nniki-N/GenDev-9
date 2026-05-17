import { z } from "zod";

export const searchFlightsInputSchema = {
    departure: z
        .string()
        .min(1)
        .describe("City name of departure origin (e.g. 'Munich')."),
    arrival: z
        .string()
        .min(1)
        .describe("City name of arriving destination (e.g. 'Berlin')."),
    date: z
        .string()
        .min(1)
        .describe(
            "Target travel date inside an ISO YYYY-MM-DD configuration profile.",
        ),
    cabinClass: z
        .string()
        .optional()
        .describe(
            "Requested service tier boundary: Economy, Business, or First class.",
        ),
};

export const searchFlightsOutputSchema = {
    flights: z.array(
        z.object({
            id: z.string(),
            airline: z.string(),
            airlineLogoUrl: z.string(),
            departure: z.string(),
            arrival: z.string(),
            departureTime: z.string(),
            arrivalTime: z.string(),
            duration: z.string(),
            price: z.number(),
            currency: z.string(),
            cabinClass: z.string(),
            aircraft: z.string(),
            baggageAllowance: z.string(),
        }),
    ),
};

export const getFlightDetailsInputSchema = {
    flightId: z.string().min(1).describe("The unique flight ID."),
};

export const flightDetailsOutputSchema = {
    success: z.boolean().describe("True if flight was found, false otherwise."),
    error: z
        .string()
        .optional()
        .describe("Error description if flight lookup failed."),
    id: z.string().optional(),
    airline: z.string().optional(),
    aircraft: z.string().optional(),
    departure: z.string().optional(),
    arrival: z.string().optional(),
    departureTime: z.string().optional(),
    arrivalTime: z.string().optional(),
    duration: z.string().optional(),
    price: z.number().optional(),
    baggageAllowance: z.string().optional(),
};

export const getAvailableSeatsInputSchema = {
    flightId: z
        .string()
        .min(1)
        .describe("Unique ID of the scheduled target flight segment."),
};

export const getAvailableSeatsOutputSchema = {
    flightId: z.string(),
    availableSeats: z.array(z.string()),
};

export const bookFlightInputSchema = {
    flightId: z.string().min(1).describe("The unique flight ID."),
    passengers: z
        .number()
        .min(1)
        .describe(
            "Total passenger count requested during execution order checkout, minimum 1.",
        ),
    passengerName: z
        .string()
        .min(1)
        .describe("Primary booking passenger name (Full name)."),
};

export const bookFlightOutputSchema = {
    bookingRef: z.string(),
    flightId: z.string(),
    passengerName: z.string(),
    passengers: z.number(),
    price: z.number(),
    status: z.string(),
};
