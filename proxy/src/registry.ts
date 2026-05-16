import type { Tool, CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { VerticalConfig } from "./config.js";
import { checkConformance } from "./conformance.js";
import type { FeedbackReport } from "./feedback.js";
import { createFeedbackBuilder } from "./feedback.js";

export interface AggregatedTool {
    proxiedName: string;
    originalName: string;
    verticalName: string;
    definition: Tool;
    client: Client;
}

export interface VerticalConnection {
    name: string;
    url: string;
    client: Client;
    connected: boolean;
    tools: Tool[];
}

export class ToolRegistry {
    private aggregatedTools: AggregatedTool[] = [];
    private connections: Map<string, VerticalConnection> = new Map();
    private feedbackReports: Map<string, FeedbackReport> = new Map();

    async connectVerticals(configs: VerticalConfig[]): Promise<void> {
        const results = await Promise.allSettled(
            configs.map((config) => this.connectVertical(config))
        );

        for (const result of results) {
            if (result.status === "rejected") {
                console.error(`failed to connect vertical: ${result.reason}`);
            }
        }
    }

    private async connectVertical(config: VerticalConfig): Promise<void> {
        console.log(`[registry] connecting to ${config.name} at ${config.url}...`);

        const url = new URL(config.url);
        const transport = new StreamableHTTPClientTransport(url);
        const client = new Client({
            name: "check24-proxy",
            version: "1.0.0",
        });

        await client.connect(transport);

        const { tools: rawTools } = await client.listTools();
        console.log(`[registry] ${config.name}: discovered ${rawTools.length} tools`);

        const connection: VerticalConnection = {
            name: config.name,
            url: config.url,
            client,
            connected: true,
            tools: rawTools,
        };

        this.connections.set(config.name, connection);

        const builder = createFeedbackBuilder();
        let approved = 0;
        let rejected = 0;

        for (const tool of rawTools) {
            const { valid, issues } = checkConformance(tool, config.name);

            builder.addTool(tool, config.name, valid, issues);

            if (valid) {
                approved++;
                this.aggregatedTools.push({
                    proxiedName: `${config.name}_${tool.name}`,
                    originalName: tool.name,
                    verticalName: config.name,
                    definition: tool,
                    client,
                });
            } else {
                rejected++;
                const errorCodes = issues
                    .filter((i) => i.severity === "error")
                    .map((i) => i.code)
                    .join(", ");
                console.warn(
                    `[registry] ${config.name}/${tool.name}: REJECTED — ${errorCodes}`
                );
            }
        }

        const report = builder.build(config.name);
        this.feedbackReports.set(config.name, report);

        console.log(
            `[registry] ${config.name}: ${approved} approved, ${rejected} rejected`
        );
    }

    getTools(): AggregatedTool[] {
        return this.aggregatedTools;
    }

    getToolsByVertical(verticalName: string): AggregatedTool[] {
        return this.aggregatedTools.filter(
            (t) => t.verticalName === verticalName
        );
    }

    findTool(proxiedName: string): AggregatedTool | undefined {
        return this.aggregatedTools.find((t) => t.proxiedName === proxiedName);
    }

    async callTool(
        proxiedName: string,
        args: Record<string, unknown>
    ): Promise<CallToolResult> {
        const tool = this.findTool(proxiedName);

        if (!tool) {
            return {
                isError: true,
                content: [
                    {
                        type: "text", text: `Tool not found: ${proxiedName}`
                    }
                ],
            };
        }

        console.log(
            `[registry] routing ${proxiedName} => ${tool.verticalName}/${tool.originalName}`
        );

        try {
            const result = await tool.client.callTool({
                name: tool.originalName,
                arguments: args,
            });

            return result as CallToolResult;
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);

            return {
                isError: true,
                content: [
                    {
                        type: "text",
                        text: `Error calling ${proxiedName}: ${message}`,
                    },
                ],
            };
        }
    }

    getFeedbackReport(verticalName: string): FeedbackReport | undefined {
        return this.feedbackReports.get(verticalName);
    }

    getAllFeedbackReports(): Map<string, FeedbackReport> {
        return new Map(this.feedbackReports);
    }

    getConnections(): Map<string, VerticalConnection> {
        return new Map(this.connections);
    }

    getConnectionStats(): { total: number; connected: number; tools: number } {
        let connected = 0;
        for (const conn of this.connections.values()) {
            if (conn.connected) connected++;
        }

        return {
            total: this.connections.size,
            connected,
            tools: this.aggregatedTools.length,
        };
    }
}
