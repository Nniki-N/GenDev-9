import packageJson from "../package.json" with { type: "json" };

const pkg = packageJson as {
    name: string;
    version: string;
    dependencies?: Record<string, string>;
};

export const PROXY_NAME = pkg.name;
export const PROXY_VERSION = pkg.version;
export const PROXY_SDK_VERSION =
    pkg.dependencies?.["@modelcontextprotocol/sdk"]?.replace(/^\D+/, "") ??
    "unknown";

export const REGISTRY_REFRESH_INTERVAL_MS = 60_000;
export const HEALTH_CHECK_INTERVAL_MS = 30_000;
export const VERTICAL_TIMEOUT_MS = 5_000;

export interface VerticalConfig {
    name: string;
    url: string;
    enabled: boolean;
}

export function getVerticalQAKey(verticalName: string): string | undefined {
    return process.env[`VERTICAL_${verticalName.toUpperCase()}_QA_KEY`];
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
            url:
                process.env.VERTICAL_FLIGHTS_URL ?? "http://localhost:3002/mcp",
            enabled: process.env.VERTICAL_FLIGHTS_ENABLED !== "false",
        },
        {
            name: "simcards",
            url:
                process.env.VERTICAL_SIMCARDS_URL ??
                "http://localhost:3003/mcp",
            enabled: process.env.VERTICAL_SIMCARDS_ENABLED !== "false",
        },
        {
            name: "insurance",
            url:
                process.env.VERTICAL_INSURANCE_URL ??
                "http://localhost:3004/mcp",
            enabled: process.env.VERTICAL_INSURANCE_ENABLED !== "false",
        },
    ].filter((v) => v.enabled);
}
