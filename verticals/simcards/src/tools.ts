import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import {
    compareProvidersInputSchema,
    compareProvidersOutputSchema,
    getTariffDetailsInputSchema,
    searchTariffsInputSchema,
    searchTariffsOutputSchema,
    tariffDetailsOutputSchema,
} from "./schemas.js";

export function registerSimcardsTools(server: McpServer) {
    registerAppTool(
        server,
        "searchTariffs",
        {
            title: "Search Tariffs",
            description: "Search for mobile phone tariffs",
            inputSchema: searchTariffsInputSchema,
            outputSchema: searchTariffsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const provider = args?.provider;
            const maxPrice = args?.maxPrice;

            let tariffs = [
                {
                    id: "t1",
                    provider: "Vodafone",
                    name: "SmartStart M",
                    price: 24.99,
                    dataGB: 10,
                },
                {
                    id: "t2",
                    provider: "Telekom",
                    name: "Magenta Mobile S",
                    price: 19.99,
                    dataGB: 5,
                },
                {
                    id: "t3",
                    provider: "O2",
                    name: "Free M",
                    price: 17.99,
                    dataGB: 10,
                },
            ];

            if (provider) {
                tariffs = tariffs.filter((t) =>
                    t.provider.toLowerCase().includes(provider.toLowerCase()),
                );
            }

            if (maxPrice !== undefined) {
                tariffs = tariffs.filter((t) => t.price <= maxPrice);
            }

            const result = { tariffs };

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
            description: "Get details about a specific tariff",
            inputSchema: getTariffDetailsInputSchema,
            outputSchema: tariffDetailsOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const tariffId = args?.tariffId;

            if (!tariffId) {
                return {
                    content: [{ type: "text", text: "Missing tariffId" }],
                };
            }

            const result = {
                id: tariffId,
                provider: "Vodafone",
                name: "SmartStart M",
                price: 24.99,
                dataGB: 10,
                calls: "Unlimited",
                sms: "Unlimited",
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
            description: "Compare tariffs across providers",
            inputSchema: compareProvidersInputSchema,
            outputSchema: compareProvidersOutputSchema,
            _meta: {
                readOnlyHint: true,
                openWorldHint: false,
                destructiveHint: false,
            },
        },
        async (args) => {
            const providers: string[] = args?.providers ?? [];

            const comparison = providers.map((p) => ({
                provider: p,
                bestPrice: Math.round((Math.random() * 30 + 10) * 100) / 100,
                bestData: Math.floor(Math.random() * 20) + 5,
            }));

            const result = { comparison };

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(result),
                    },
                ],
                structuredContent: result,
            };
        },
    );
}
