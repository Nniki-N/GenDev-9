import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import {
    getPolicyDetailsInputSchema,
    getPolicyDetailsOutputSchema,
    searchPoliciesInputSchema,
    searchPoliciesOutputSchema,
} from "./schemas.js";
import { MOCK_POLICIES } from "./mock_data.js";

export function registerInsuranceTools(server: McpServer) {
    registerAppTool(
        server,
        "searchPolicies",
        {
            title: "Search Insurance Policies",
            description: "Use this when the user wants insurance advice, policy recommendations, or to search for insurance products. Examples: 'what insurance do I need?', 'help me find liability insurance', 'recommend an insurance for a 30-year-old freelancer'. Required inputs: age, employmentStatus, household. Optional: ownsProperty. Ask the user for any missing required input before calling.",

            inputSchema: searchPoliciesInputSchema,
            outputSchema: searchPoliciesOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            let filtered = MOCK_POLICIES;

            if (args?.type) {
                filtered = filtered.filter((p) => p.type === args.type);
            }
            if (args?.maxMonthlyPremium !== undefined) {
                filtered = filtered.filter(
                    (p) =>
                        p.monthlyPremium <= (args.maxMonthlyPremium as number),
                );
            }
            if (args?.provider) {
                filtered = filtered.filter((p) =>
                    p.provider
                        .toLowerCase()
                        .includes((args.provider as string).toLowerCase()),
                );
            }

            const result = {
                policies: filtered.map((p) => ({
                    id: p.id,
                    provider: p.provider,
                    name: p.name,
                    type: p.type,
                    monthlyPremium: p.monthlyPremium,
                    currency: p.currency,
                    deductible: p.deductible,
                    coverageAmount: p.coverageAmount,
                    contractDurationMonths: p.contractDurationMonths,
                    highlights: p.highlights,
                })),
            };

            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );

    registerAppTool(
        server,
        "getPolicyDetails",
        {
            title: "Get Policy Details",
            description: `Use this when the user wants full details about a specific insurance policy: description, deductible, coverage amount, contract length, or what is and isn't included. Examples: 'what exactly does this plan cover?', 'is there a deductible?', 'how long is the contract?', 'tell me more about this policy'. Requires a valid policy ID from searchPolicies.`,
            inputSchema: getPolicyDetailsInputSchema,
            outputSchema: getPolicyDetailsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const policy = MOCK_POLICIES.find((p) => p.id === args?.policyId);
            if (!policy) {
                const failureResult = {
                    success: false,
                    error: `Policy entry not found for ID: "${args?.policyId}".`,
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
                id: policy.id,
                provider: policy.provider,
                name: policy.name,
                type: policy.type,
                monthlyPremium: policy.monthlyPremium,
                currency: policy.currency,
                deductible: policy.deductible,
                coverageAmount: policy.coverageAmount,
                contractDurationMonths: policy.contractDurationMonths,
                highlights: policy.highlights,
                description: policy.description,
            };

            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );
}
