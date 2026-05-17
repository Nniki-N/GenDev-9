import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
    registerAppResource,
    RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { readFileSync } from "fs";

interface WidgetOptions {
    resourceDomains?: string[];
    prefersBorder?: boolean;
}

// Same as with mcpBootstrap, why make it complicated? :)
export function registerWidget(
    server: McpServer,
    widgetName: string,
    options: WidgetOptions = {},
): string {
    const uri = `ui://widget/${widgetName}.html`;
    const distPath = `dist-ui/${widgetName}/index.html`;

    const csp = options.resourceDomains?.length
        ? { resourceDomains: options.resourceDomains }
        : undefined;

    registerAppResource(server, widgetName, uri, {}, async () => ({
        contents: [
            {
                uri,
                mimeType: RESOURCE_MIME_TYPE,
                text: readFileSync(distPath, "utf-8"),
                _meta: {
                    ui: {
                        ...(options.prefersBorder !== undefined && {
                            prefersBorder: options.prefersBorder,
                        }),
                        ...(csp && { csp }),
                    },
                },
            },
        ],
    }));

    return uri;
}
