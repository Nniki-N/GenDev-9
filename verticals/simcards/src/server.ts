import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";

const server = new McpServer({
    name: "simcards",
    version: "1.0.0",
});

const searchTariffsInput = z.object({
    provider: z.string().optional(),
    maxPrice: z.number().optional(),
});

const tariffSchema = z.object({
    id: z.string(),
    provider: z.string(),
    name: z.string(),
    price: z.number(),
    dataGB: z.number(),
});

const searchTariffsOutput = z.object({
    tariffs: z.array(tariffSchema),
});

const getTariffDetailsInput = z.object({
    tariffId: z.string().min(1),
});

const tariffDetailsOutput = z.object({
    id: z.string(),
    provider: z.string(),
    name: z.string(),
    price: z.number(),
    dataGB: z.number(),
    calls: z.string(),
    sms: z.string(),
});

const compareProvidersInput = z.object({
    providers: z.array(z.string()),
});

const compareProvidersOutput = z.object({
    comparison: z.array(
        z.object({
            provider: z.string(),
            bestPrice: z.number(),
            bestData: z.number(),
        })
    ),
});

registerAppTool(
    server,
    "searchTariffs",
    {
        title: "Search Tariffs",
        description: "Search for mobile phone tariffs",
        inputSchema: searchTariffsInput,
        outputSchema: searchTariffsOutput,
        _meta: {},
    },
    async (args) => {
        const provider = args?.provider;
        const maxPrice = args?.maxPrice;

        let tariffs = [
            { id: "t1", provider: "Vodafone", name: "SmartStart M", price: 24.99, dataGB: 10 },
            { id: "t2", provider: "Telekom", name: "Magenta Mobile S", price: 19.99, dataGB: 5 },
            { id: "t3", provider: "O2", name: "Free M", price: 17.99, dataGB: 10 },
        ];

        if (provider) {
            tariffs = tariffs.filter(t => t.provider.toLowerCase().includes(provider.toLowerCase()));
        }

        if (maxPrice) {
            tariffs = tariffs.filter(t => t.price <= maxPrice);
        }

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({ tariffs }),
                },
            ],
        };
    }
);

registerAppTool(
    server,
    "getTariffDetails",
    {
        title: "Get Tariff Details",
        description: "Get details about a specific tariff",
        inputSchema: getTariffDetailsInput,
        outputSchema: tariffDetailsOutput,
        _meta: {},
    },
    async (args) => {
        const tariffId = args?.tariffId;
        if (!tariffId) {
            return {
                content: [{ type: "text", text: "Missing tariffId" }],
            };
        }

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        id: tariffId,
                        provider: "Vodafone",
                        name: "SmartStart M",
                        price: 24.99,
                        dataGB: 10,
                        calls: "Unlimited",
                        sms: "Unlimited",
                    }),
                },
            ],
        };
    }
);

registerAppTool(
    server,
    "compareProviders",
    {
        title: "Compare Providers",
        description: "Compare tariffs across providers",
        inputSchema: compareProvidersInput,
        outputSchema: compareProvidersOutput,
        _meta: {},
    },
    async (args) => {
        const providers = args?.providers || [];

        const comparison = providers.map(p => ({
            provider: p,
            bestPrice: Math.random() * 30 + 10,
            bestData: Math.floor(Math.random() * 20) + 5,
        }));

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({ comparison }),
                },
            ],
        };
    }
);

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("simcards vertical started");
}

main().catch(console.error);
