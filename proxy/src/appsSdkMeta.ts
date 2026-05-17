import type { Tool } from "@modelcontextprotocol/sdk/types.js";

const OPENAI_OUTPUT_TEMPLATE = "openai/outputTemplate";
const OPENAI_INVOKING = "openai/toolInvocation/invoking";
const UI_RESOURCE_URI = "ui/resourceUri";

function findWidgetUri(meta: Record<string, unknown>): string | undefined {
    const direct = meta[OPENAI_OUTPUT_TEMPLATE];
    if (typeof direct === "string") {
        return direct;
    }
    const generic = meta[UI_RESOURCE_URI];
    if (typeof generic === "string") {
        return generic;
    }
    const ui = meta.ui;
    if (ui && typeof ui === "object" && "resourceUri" in ui) {
        const nested = (ui as Record<string, unknown>).resourceUri;
        if (typeof nested === "string") {
            return nested;
        }
    }
    return undefined;
}

export function projectAppsSdkMeta(
    tool: Tool,
    fallbackTitle: string,
): Record<string, unknown> {
    const meta = { ...(tool._meta ?? {}) } as Record<string, unknown>;

    const widgetUri = findWidgetUri(meta);
    if (!widgetUri) {
        return meta;
    }

    if (typeof meta[OPENAI_OUTPUT_TEMPLATE] !== "string") {
        meta[OPENAI_OUTPUT_TEMPLATE] = widgetUri;
    }

    if (typeof meta[OPENAI_INVOKING] !== "string") {
        const label = tool.title ?? fallbackTitle;
        meta[OPENAI_INVOKING] = `Running ${label}`;
    }

    return meta;
}
