export const PROXY_VERSION = "1.0.0";

export const REGISTRY_REFRESH_INTERVAL_MS = 60_000;
export const HEALTH_CHECK_INTERVAL_MS = 30_000;
export const VERTICAL_TIMEOUT_MS = 5_000;

export interface VerticalConfig {
    name: string;
    url: string;
    enabled: boolean;
}

export function loadVerticalConfigs(): VerticalConfig[] {
    return [
        {
            name: "hotels",
            url: process.env.VERTICAL_HOTELS_URL ?? "http://localhost:3001/mcp",
            enabled: process.env.VERTICAL_HOTELS_ENABLED !== "false",
        },
        {
            name: "flights",
            url: process.env.VERTICAL_FLIGHTS_URL ?? "http://localhost:3002/mcp",
            enabled: process.env.VERTICAL_FLIGHTS_ENABLED !== "false",
        },
        {
            name: "simcards",
            url: process.env.VERTICAL_SIMCARDS_URL ?? "http://localhost:3003/mcp",
            enabled: process.env.VERTICAL_SIMCARDS_ENABLED !== "false",
        },
    ].filter((v) => v.enabled);
}
