import type { ToolRegistry } from "./registry.js";

export interface VerticalHealth {
    name: string;
    connected: boolean;
    tools: number;
    lastCheck: string;
    responseTime?: number;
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

    constructor(
        registry: ToolRegistry,
        private checkIntervalMs: number = 30000
    ) {
        this.registry = registry;
    }

    start(): void {
        this.checkInterval = setInterval(() => {
            this.updateHealthStatus();
        }, this.checkIntervalMs);

        this.updateHealthStatus();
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
            const health: VerticalHealth = {
                name,
                connected: conn.connected,
                tools: conn.tools.length,
                lastCheck: new Date().toISOString(),
            };

            this.healthCache.set(name, health);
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

        const verticals: VerticalHealth[] = Array.from(this.healthCache.values());

        return {
            proxyVersion,
            timestamp: new Date().toISOString(),
            totalTools: stats.tools,
            verticals,
            feedbackSummary: {
                totalTools,
                approved,
                rejected,
                warnings,
            },
        };
    }

    getVerticalHealth(name: string): VerticalHealth | undefined {
        return this.healthCache.get(name);
    }
}
