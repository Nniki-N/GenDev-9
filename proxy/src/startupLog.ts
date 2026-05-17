import { getVerticalQAKey, type VerticalConfig } from "./config.js";

function scopeStatusLabel(verticalName: string): string {
    const hasKey = getVerticalQAKey(verticalName) !== undefined;
    if (hasKey) {
        return "protected";
    }
    const envName = `VERTICAL_${verticalName.toUpperCase()}_QA_KEY`;
    return `OPEN, set ${envName} to protect`;
}

function logScopeEndpoints(base: string, configs: VerticalConfig[]): void {
    console.log(`       Per-vertical QA endpoints:`);
    for (const config of configs) {
        const name = config.name;
        const status = scopeStatusLabel(name);
        const paddedName = name.padEnd(10);
        const indent = " ".repeat(10);
        const scopeUrl = `${base}/mcp/scope/${name}`;
        const reportUrl = `${base}/dashboard/vertical-report.html?vertical=${name}`;
        console.log(`         ${paddedName}  ${scopeUrl}  (${status})`);
        console.log(`         ${indent}  ${reportUrl}`);
    }
}

export function logStartupBanner(
    port: number,
    configs: VerticalConfig[],
): void {
    const base = `http://localhost:${port}`;
    console.log(`[proxy] listening on ${base}`);
    console.log(`       MCP (all):       ${base}/mcp`);
    console.log(`       Dashboard:       ${base}/dashboard`);
    console.log(`       Health: (JSON)   ${base}/api/health`);
    console.log(`       Versions: (JSON) ${base}/api/versions`);
    console.log(`       Feedback (JSON): ${base}/api/feedback`);
    logScopeEndpoints(base, configs);
}
