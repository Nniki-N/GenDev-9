import { z } from "zod";

export const searchTariffsInputSchema = {
    provider: z
        .string()
        .optional()
        .describe(
            "Filter targeting network hosts directly (e.g. 'Vodafone', 'Telekom').",
        ),
    maxPrice: z
        .number()
        .optional()
        .describe("Upper ceiling target threshold for pricing limit monthly."),
    minDataGB: z
        .number()
        .optional()
        .describe(
            "Minimum capacity limit of cellular data volume in Gigabytes.",
        ),
};

export const searchTariffsOutputSchema = {
    tariffs: z.array(
        z.object({
            id: z.string(),
            provider: z.string(),
            providerLogoUrl: z.string(),
            name: z.string(),
            price: z.number(),
            currency: z.string(),
            dataGB: z.number(),
            networkType: z.string(),
            contractDurationMonths: z.number(),
        }),
    ),
};

export const getTariffDetailsInputSchema = {
    tariffId: z.string().min(1).describe("The unique tariff ID."),
};

export const getTariffDetailsOutputSchema = {
    success: z.boolean().describe("True if tariff was found, false otherwise."),
    error: z
        .string()
        .optional()
        .describe("Error description if tariff lookup failed."),
    id: z.string().optional(),
    provider: z.string().optional(),
    name: z.string().optional(),
    price: z.number().optional(),
    currency: z.string().optional(),
    dataGB: z.number().optional(),
    networkType: z.string().optional(),
    contractDurationMonths: z.number().optional(),
    callsAndSms: z.string().optional(),
    euRoaming: z.string().optional(),
    activationFee: z.number().optional(),
    description: z.string().optional(),
};

export const compareProvidersInputSchema = {
    providers: z
        .array(z.string())
        .describe("A string list of provider titles to match against."),
};

export const compareProvidersOutputSchema = {
    comparison: z.array(
        z.object({
            provider: z.string(),
            bestPrice: z.number(),
            bestData: z.number(),
            networkScore: z.string(),
        }),
    ),
};
