import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";

const server = new McpServer({
    name: "hotels",
    version: "1.0.0",
});

const searchHotelsInputSchema = z.object({
    city: z.string().min(1),
    maxPrice: z.number().optional(),
});

const hotelSchema = z.object({
    id: z.string(),
    name: z.string(),
    price: z.number(),
    rating: z.number().optional(),
});

const searchHotelsOutputSchema = z.object({
    city: z.string(),
    hotels: z.array(hotelSchema),
});

const getHotelDetailsInputSchema = z.object({
    hotelId: z.string().min(1),
});

const hotelDetailsOutputSchema = z.object({
    id: z.string(),
    name: z.string(),
    rating: z.number(),
    address: z.string(),
});

registerAppTool(
    server,
    "searchHotels",
    {
        title: "Search Hotels",
        description: "Search for hotels in a city",
        inputSchema: searchHotelsInputSchema,
        outputSchema: searchHotelsOutputSchema,
        _meta: {},
    },
    async (args) => {
        const city = args?.city;
        if (!city) {
            return {
                content: [{ type: "text", text: "Missing city parameter" }],
            };
        }

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        city,
                        hotels: [
                            { id: "h1", name: "Hotel A", price: 100, rating: 4.5 },
                            { id: "h2", name: "Hotel B", price: 150, rating: 4.0 },
                        ],
                    }),
                },
            ],
        };
    }
);

registerAppTool(
    server,
    "getHotelDetails",
    {
        title: "Get Hotel Details",
        description: "Get details about a specific hotel",
        inputSchema: getHotelDetailsInputSchema,
        outputSchema: hotelDetailsOutputSchema,
        _meta: {},
    },
    async (args) => {
        const hotelId = args?.hotelId;
        if (!hotelId) {
            return {
                content: [{ type: "text", text: "Missing hotelId parameter" }],
            };
        }

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        id: hotelId,
                        name: "Sample Hotel",
                        rating: 4.5,
                        address: "123 Main St",
                    }),
                },
            ],
        };
    }
);

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("hotels vertical started");
}

main().catch(console.error);
