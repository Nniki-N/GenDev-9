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
            description:
                "Use this when users need to query mobile tariffs, check network cellular brands, or filtering pricing scales.",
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
            description:
                "Use this when a user selects a specific plan and wants to see hidden fees, contract run lengths, or roaming options.",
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
            description:
                "Use this when users want a clean structured cross-comparison analysis of capabilities between corporate providers.",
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
