import { z } from "zod";

export const searchTariffsInputSchema = {
    provider: z.string().optional(),
    maxPrice: z.number().optional(),
};

export const searchTariffsOutputSchema = {
    tariffs: z.array(
        z.object({
            id: z.string(),
            provider: z.string(),
            name: z.string(),
            price: z.number(),
            dataGB: z.number(),
        }),
    ),
};

export const getTariffDetailsInputSchema = {
    tariffId: z.string().min(1),
};

export const tariffDetailsOutputSchema = {
    id: z.string(),
    provider: z.string(),
    name: z.string(),
    price: z.number(),
    dataGB: z.number(),
    calls: z.string(),
    sms: z.string(),
};

export const compareProvidersInputSchema = {
    providers: z.array(z.string()),
};

export const compareProvidersOutputSchema = {
    comparison: z.array(
        z.object({
            provider: z.string(),
            bestPrice: z.number(),
            bestData: z.number(),
        }),
    ),
};
