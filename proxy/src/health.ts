import type { ToolRegistry } from "./registry.js";
import { VERTICAL_TIMEOUT_MS } from "./config.js";

export interface VerticalHealth {
    name: string;
    reachable: boolean;
    latencyMs: number | null;
    tools: number;
    lastCheck: string;
    error: string | null;
    conformance: {
        approved: number;
        rejected: number;
        warnings: number;
    };
    version: {
        verticalVersion: string | null;
        compatible: boolean;
        reason: string | null;
    };
    disabled: boolean;
    disableReason: string | null;
}

export interface ProxyHealth {
    proxyVersion: string;
    timestamp: string;
    totalTools: number;
    verticals: VerticalHealth[];
    feedbackSummary: {
        totalTools: number;
        approved: number;
        rejected: number;
        warnings: number;
    };
}

export class HealthMonitor {
    private registry: ToolRegistry;
    private healthCache: Map<string, VerticalHealth> = new Map();
    private checkInterval: NodeJS.Timeout | null = null;
    private checkIntervalMs: number;

    constructor(registry: ToolRegistry, checkIntervalMs: number = 30000) {
        this.registry = registry;
        this.checkIntervalMs = checkIntervalMs;
    }

    start(): void {
        this.updateHealthStatus();
        this.checkInterval = setInterval(
            () => this.updateHealthStatus(),
            this.checkIntervalMs,
        );
    }

    stop(): void {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }
    }

    private updateHealthStatus(): void {
        const connections = this.registry.getConnections();

        for (const [name, conn] of connections) {
            const toolCount = this.registry.getToolsByVertical(name).length;
            const report = this.registry.getFeedbackReport(name);

            const conformance = {
                approved: report?.summary.approved ?? 0,
                rejected: report?.summary.rejected ?? 0,
                warnings: report?.summary.warnings ?? 0,
            };

            const versionCompat = conn.versionCompatibility;
            const version = {
                verticalVersion: versionCompat?.verticalVersion ?? null,
                compatible: versionCompat?.compatible ?? false,
                reason: versionCompat?.reason ?? null,
            };

            if (conn.disabled) {
                this.healthCache.set(name, {
                    name,
                    reachable: false,
                    latencyMs: null,
                    tools: toolCount,
                    lastCheck: new Date().toISOString(),
                    error: conn.disableReason ?? "Disabled",
                    conformance,
                    version,
                    disabled: true,
                    disableReason: conn.disableReason ?? null,
                });
                continue;
            }

            const healthUrl = conn.url.replace(/\/mcp$/, "/health");
            this.pingVertical(
                name,
                healthUrl,
                toolCount,
                conformance,
                version,
            ).then((health) => this.healthCache.set(name, health));
        }
    }

    private async pingVertical(
        name: string,
        healthUrl: string,
        toolCount: number,
        conformance: VerticalHealth["conformance"],
        version: VerticalHealth["version"],
    ): Promise<VerticalHealth> {
        const start = Date.now();

        try {
            const response = await fetch(healthUrl, {
                signal: AbortSignal.timeout(VERTICAL_TIMEOUT_MS),
            });

            const latencyMs = Date.now() - start;

            return {
                name,
                reachable: response.ok,
                latencyMs,
                tools: toolCount,
                lastCheck: new Date().toISOString(),
                error: response.ok ? null : `HTTP ${response.status}`,
                conformance,
                version,
                disabled: false,
                disableReason: null,
            };
        } catch (err) {
            return {
                name,
                reachable: false,
                latencyMs: null,
                tools: toolCount,
                lastCheck: new Date().toISOString(),
                error: err instanceof Error ? err.message : String(err),
                conformance,
                version,
                disabled: false,
                disableReason: null,
            };
        }
    }

    getHealth(proxyVersion: string): ProxyHealth {
        const stats = this.registry.getConnectionStats();
        const reports = this.registry.getAllFeedbackReports();

        let totalTools = 0;
        let approved = 0;
        let rejected = 0;
        let warnings = 0;

        for (const report of reports.values()) {
            totalTools += report.summary.total;
            approved += report.summary.approved;
            rejected += report.summary.rejected;
            warnings += report.summary.warnings;
        }

        return {
            proxyVersion,
            timestamp: new Date().toISOString(),
            totalTools: stats.tools,
            verticals: Array.from(this.healthCache.values()),
            feedbackSummary: { totalTools, approved, rejected, warnings },
        };
    }

    getVerticalHealth(name: string): VerticalHealth | undefined {
        return this.healthCache.get(name);
    }
}
