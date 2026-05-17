import type {
    Tool,
    Resource,
    CallToolResult,
} from "@modelcontextprotocol/sdk/types.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { VerticalConfig } from "./config.js";
import { checkConformance } from "./conformance.js";
import { createFeedbackBuilder, FeedbackReport } from "./feedback.js";
import {
    fetchManifest,
    checkVersionCompatibility,
    checkSDKCompatibility,
    type VersionCompatibility,
    type SDKCompatibility,
} from "./versioning.js";
import { PROXY_NAME, PROXY_SDK_VERSION, PROXY_VERSION } from "./config.js";

export interface AggregatedTool {
    proxiedName: string;
    originalName: string;
    verticalName: string;
    definition: Tool;
    client: Client;
}

export interface AggregatedResource {
    uri: string;
    verticalName: string;
    resource: Resource;
    client: Client;
}

export interface VerticalConnection {
    name: string;
    url: string;
    client: Client;
    connected: boolean;
    tools: Tool[];
    resources: Resource[];
    disabled: boolean;
    disableReason?: string;
    versionCompatibility?: VersionCompatibility;
    sdkCompatibility?: SDKCompatibility;
}

export interface VerticalVersionInfo {
    connected: boolean;
    disabled: boolean;
    disableReason?: string;
    versionCompatibility?: VersionCompatibility;
    sdkCompatibility?: SDKCompatibility;
}

export class ToolRegistry {
    private aggregatedTools: AggregatedTool[] = [];
    private aggregatedResources: AggregatedResource[] = [];
    private connections: Map<string, VerticalConnection> = new Map();
    private feedbackReports: Map<string, FeedbackReport> = new Map();

    async connectVerticals(configs: VerticalConfig[]): Promise<void> {
        const results = await Promise.allSettled(
            configs.map((config) => this.connectVertical(config)),
        );

        for (const result of results) {
            if (result.status === "rejected") {
                console.error(`failed to connect vertical: ${result.reason}`);
            }
        }
    }

    private async connectVertical(config: VerticalConfig): Promise<void> {
        console.log(
            `[registry] connecting to ${config.name} at ${config.url}...`,
        );

        const url = new URL(config.url);
        const transport = new StreamableHTTPClientTransport(url);
        const client = new Client({
            name: PROXY_NAME,
            version: PROXY_VERSION,
        });

        await client.connect(transport);

        const manifest = await fetchManifest(config.url);
        let versionCompatibility: VersionCompatibility | undefined;
        let sdkCompatibility: SDKCompatibility | undefined;
        let disabled = false;
        let disableReason: string | undefined;

        if (!manifest) {
            disabled = true;
            disableReason = "Could not fetch manifest";
            console.warn(
                `[registry] ${config.name}: disabled: could not fetch manifest`,
            );

            this.connections.set(config.name, {
                name: config.name,
                url: config.url,
                client,
                connected: false,
                tools: [],
                resources: [],
                disabled: true,
                disableReason,
            });

            return;
        }

        versionCompatibility = checkVersionCompatibility(
            manifest,
            PROXY_VERSION,
        );

        if (!versionCompatibility.compatible) {
            disabled = true;
            disableReason = versionCompatibility.reason ?? undefined;
            console.warn(
                `[registry] ${config.name}: disabled: ${disableReason}`,
            );
        } else {
            console.log(
                `[registry] ${config.name}: proxy version compatible (v${manifest.version})`,
            );
        }

        sdkCompatibility = checkSDKCompatibility(
            manifest.sdkVersion,
            PROXY_SDK_VERSION,
        );

        if (!sdkCompatibility.compatible) {
            disabled = true;
            disableReason = sdkCompatibility.reason ?? undefined;
            console.warn(
                `[registry] ${config.name}: disabled: ${disableReason}`,
            );
        } else {
            console.log(
                `[registry] ${config.name}: SDK version compatible (SDK ${manifest.sdkVersion})`,
            );
        }

        if (disabled) {
            this.connections.set(config.name, {
                name: config.name,
                url: config.url,
                client,
                connected: false,
                tools: [],
                resources: [],
                disabled: true,
                disableReason,
                versionCompatibility,
                sdkCompatibility,
            });

            return;
        }

        const { tools: rawTools } = await client.listTools();
        console.log(
            `[registry] ${config.name}: discovered ${rawTools.length} tools`,
        );

        let rawResources: Resource[] = [];
        try {
            const resourcesResponse = await client.listResources();
            rawResources = resourcesResponse.resources ?? [];
            if (rawResources.length > 0) {
                console.log(
                    `[registry] ${config.name}: discovered ${rawResources.length} resource(s)`,
                );
            }
        } catch (err) {
            console.log(
                `[registry] ${config.name}: no resources (${err instanceof Error ? err.message : String(err)})`,
            );
        }

        const connection: VerticalConnection = {
            name: config.name,
            url: config.url,
            client,
            connected: true,
            tools: rawTools,
            resources: rawResources,
            disabled: false,
            versionCompatibility,
            sdkCompatibility,
        };

        this.connections.set(config.name, connection);

        for (const resource of rawResources) {
            this.aggregatedResources.push({
                uri: resource.uri,
                verticalName: config.name,
                resource,
                client,
            });
        }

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
                    `[registry] ${config.name}/${tool.name}: REJECTED: ${errorCodes}`,
                );
            }
        }

        const report = builder.build(config.name);
        this.feedbackReports.set(config.name, report);

        console.log(
            `[registry] ${config.name}: ${approved} approved, ${rejected} rejected`,
        );
    }

    getTools(): AggregatedTool[] {
        return this.aggregatedTools;
    }

    getResources(): AggregatedResource[] {
        return this.aggregatedResources;
    }

    getResourcesByVertical(verticalName: string): AggregatedResource[] {
        return this.aggregatedResources.filter(
            (r) => r.verticalName === verticalName,
        );
    }

    findResource(uri: string): AggregatedResource | undefined {
        return this.aggregatedResources.find((r) => r.uri === uri);
    }

    getToolsByVertical(verticalName: string): AggregatedTool[] {
        return this.aggregatedTools.filter(
            (t) => t.verticalName === verticalName,
        );
    }

    findTool(proxiedName: string): AggregatedTool | undefined {
        return this.aggregatedTools.find((t) => t.proxiedName === proxiedName);
    }

    async callTool(
        proxiedName: string,
        args: Record<string, unknown>,
    ): Promise<CallToolResult> {
        const tool = this.findTool(proxiedName);

        if (!tool) {
            return {
                isError: true,
                content: [
                    { type: "text", text: `Tool not found: ${proxiedName}` },
                ],
            };
        }

        console.log(
            `[registry] routing ${proxiedName}: ${tool.verticalName}/${tool.originalName}`,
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

    async readResource(uri: string): Promise<unknown> {
        const aggregated = this.findResource(uri);

        if (!aggregated) {
            throw new Error(`Resource not found: ${uri}`);
        }

        console.log(
            `[registry] reading resource ${uri} from vertical ${aggregated.verticalName}`,
        );

        return aggregated.client.readResource({ uri });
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

    getConnectionStats(): {
        total: number;
        connected: number;
        disabled: number;
        tools: number;
        resources: number;
    } {
        let connected = 0;
        let disabled = 0;

        for (const conn of this.connections.values()) {
            if (conn.disabled) {
                disabled++;
            } else if (conn.connected) {
                connected++;
            }
        }

        return {
            total: this.connections.size,
            connected,
            disabled,
            tools: this.aggregatedTools.length,
            resources: this.aggregatedResources.length,
        };
    }

    getVersionsReport(): Record<string, VerticalVersionInfo> {
        const report: Record<string, VerticalVersionInfo> = {};

        for (const [name, conn] of this.connections) {
            report[name] = {
                connected: conn.connected,
                disabled: conn.disabled,
                disableReason: conn.disableReason,
                versionCompatibility: conn.versionCompatibility,
                sdkCompatibility: conn.sdkCompatibility,
            };
        }

        return report;
    }
}
