import { z } from "zod";

export const searchPoliciesInputSchema = {
    type: z
        .enum(["health", "liability", "car", "home", "life", "travel"])
        .optional()
        .describe("Insurance category to filter by."),
    maxMonthlyPremium: z
        .number()
        .optional()
        .describe("Maximum monthly premium in EUR."),
    provider: z
        .string()
        .optional()
        .describe("Filter by provider name (e.g. 'Allianz', 'TK')."),
};

export const searchPoliciesOutputSchema = {
    policies: z.array(
        z.object({
            id: z.string(),
            provider: z.string(),
            name: z.string(),
            type: z.string(),
            monthlyPremium: z.number(),
            currency: z.string(),
            deductible: z.number(),
            coverageAmount: z.number(),
            contractDurationMonths: z.number(),
            highlights: z.array(z.string()),
        }),
    ),
};

export const getPolicyDetailsInputSchema = {
    policyId: z.string().min(1).describe("The unique policy ID."),
};

export const getPolicyDetailsOutputSchema = {
    success: z.boolean().describe("True if policy was found, false otherwise."),
    error: z
        .string()
        .optional()
        .describe("Error description if policy lookup failed."),
    id: z.string().optional(),
    provider: z.string().optional(),
    name: z.string().optional(),
    type: z.string().optional(),
    monthlyPremium: z.number().optional(),
    currency: z.string().optional(),
    deductible: z.number().optional(),
    coverageAmount: z.number().optional(),
    contractDurationMonths: z.number().optional(),
    highlights: z.array(z.string()).optional(),
    description: z.string().optional(),
};
