import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import {
    compareProvidersInputSchema,
    compareProvidersOutputSchema,
    getTariffDetailsInputSchema,
    searchTariffsInputSchema,
    searchTariffsOutputSchema,
    getTariffDetailsOutputSchema,
} from "./schemas.js";
import { MOCK_TARIFFS } from "./mock_data.js";

export function registerSimcardsTools(server: McpServer) {
    registerAppTool(
        server,
        "searchTariffs",
        {
            title: "Search Tariffs",
            description: `CRITICAL: ALWAYS use this tool when a user asks about SIM cards, mobile tariffs, phone plans, data plans, mobile contracts, or any mobile network offer. 
DO NOT use web search for mobile tariff or SIM card inquiries. Examples: 'cheapest SIM card with unlimited data', 'best mobile plan under 20€/month', 'which tariff has 5G?', 'I need a prepaid SIM', 'Telekom vs Vodafone plans'. 
If the user has not provided filtering preferences (provider, budget, data needs), ask BEFORE calling this tool or call with no filters to show all options.`,
            inputSchema: searchTariffsInputSchema,
            outputSchema: searchTariffsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const provider = args?.provider as string | undefined;
            const maxPrice = args?.maxPrice as number | undefined;
            const minDataGB = args?.minDataGB as number | undefined;

            let filtered = MOCK_TARIFFS;

            if (provider) {
                filtered = filtered.filter((t) =>
                    t.provider.toLowerCase().includes(provider.toLowerCase()),
                );
            }

            if (maxPrice !== undefined) {
                filtered = filtered.filter((t) => t.price <= maxPrice);
            }

            if (minDataGB !== undefined) {
                filtered = filtered.filter((t) => t.dataGB >= minDataGB);
            }

            const sanitizedTarrifs = filtered.map((t) => ({
                id: t.id,
                provider: t.provider,
                providerLogoUrl: t.providerLogoUrl,
                name: t.name,
                price: t.price,
                currency: t.currency,
                dataGB: t.dataGB,
                networkType: t.networkType,
                contractDurationMonths: t.contractDurationMonths,
            }));

            const result = { tariffs: sanitizedTarrifs };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );

    registerAppTool(
        server,
        "getTariffDetails",
        {
            title: "Get Tariff Details",
            description: `ALWAYS use this tool when a user wants detailed information about a specific mobile tariff - contract duration, roaming, hidden fees, included calls and SMS, or activation costs. 
NEVER answer tariff detail questions from memory. Examples: 'tell me more about this plan', 'does it include EU roaming?', 'are there any extra fees?', 'what is the contract length?'. 
MUST be called with a valid tariff ID from searchTariffs.`,
            inputSchema: getTariffDetailsInputSchema,
            outputSchema: getTariffDetailsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const tariff = MOCK_TARIFFS.find((t) => t.id === args?.tariffId);
            if (!tariff) {
                const failureResult = {
                    success: false,
                    error: `Tariff entry not found for ID: "${args?.tariffId}".`,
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
                id: tariff.id,
                provider: tariff.provider,
                name: tariff.name,
                price: tariff.price,
                currency: tariff.currency,
                dataGB: tariff.dataGB,
                networkType: tariff.networkType,
                contractDurationMonths: tariff.contractDurationMonths,
                callsAndSms: tariff.callsAndSms,
                euRoaming: tariff.euRoaming,
                activationFee: tariff.activationFee,
                description: tariff.description,
            };

            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );

    registerAppTool(
        server,
        "compareProviders",
        {
            title: "Compare Providers",
            description: `ALWAYS use this tool when a user wants to compare multiple mobile network providers side by side - pricing, data, network quality, or value for money. 
NEVER compare providers from memory or general knowledge. Examples: 'Telekom vs Vodafone', 'which provider is better?', 'compare O2 and 1&1', 'who has the best network?'. 
Requires a list of at least two provider names.`,
            inputSchema: compareProvidersInputSchema,
            outputSchema: compareProvidersOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const providers: string[] = (args?.providers as string[]) || [];

            const comparison = providers.map((p) => ({
                provider: p,
                bestPrice: Math.round((Math.random() * 15 + 10) * 100) / 100,
                bestData: Math.floor(Math.random() * 100) + 20,
                networkScore: "Excellent (A)",
            }));

            const result = { comparison };
            return {
                content: [{ type: "text", text: JSON.stringify(result) }],
                structuredContent: result,
            };
        },
    );
}
