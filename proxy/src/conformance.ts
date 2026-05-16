import type { Tool } from "@modelcontextprotocol/sdk/types.js";

export type ConformanceSeverity = "error" | "warning";

export type ConformanceIssueCode =
    | "INVALID_NAME_FORMAT"
    | "NAME_TOO_LONG"
    | "MISSING_DESCRIPTION"
    | "DESCRIPTION_TOO_LONG"
    | "INTERNAL_TOOL"
    | "UNSAFE_MISSING_DESTRUCTIVE_HINT";

export interface ConformanceIssue {
    code: ConformanceIssueCode;
    severity: ConformanceSeverity;
    message: string;
    suggestion: string;
}

export interface ConformanceResult {
    valid: boolean;
    issues: ConformanceIssue[];
}

type RuleFn = (tool: Tool) => ConformanceIssue[];

const ruleInvalidNameFormat: RuleFn = (tool) => {
    if (!/^[a-zA-Z0-9_]+$/.test(tool.name)) {
        return [{
            code: "INVALID_NAME_FORMAT",
            severity: "error",
            message: `Tool name "${tool.name}" contains invalid characters. Only alphanumeric and underscores allowed.`,
            suggestion: `Use only alphanumeric characters and underscore.`,
        }];
    }
    return [];
};

const ruleNameTooLong: RuleFn = (tool) => {
    if (tool.name.length > 64) {
        return [{
            code: "NAME_TOO_LONG",
            severity: "error",
            message: `Tool name "${tool.name}" is ${tool.name.length} chars. Max is 64.`,
            suggestion: "Shorten to verb + noun, e.g. searchFlights.",
        }];
    }
    return [];
};

const ruleMissingDescription: RuleFn = (tool) => {
    if (!tool.description || tool.description.trim().length === 0) {
        return [{
            code: "MISSING_DESCRIPTION",
            severity: "error",
            message: `Tool "${tool.name}" has no description. The model cannot determine when to call it.`,
            suggestion: `Add a description starting with "Use this to..."`,
        }];
    }
    return [];
};

const ruleDescriptionTooLong: RuleFn = (tool) => {
    if (tool.description && tool.description.length > 1024) {
        return [{
            code: "DESCRIPTION_TOO_LONG",
            severity: "error",
            message: `Tool "${tool.name}" description is ${tool.description.length} chars. Max is 1024.`,
            suggestion: "Trim to 1-2 sentences. Move parameter docs into inputSchema property descriptions.",
        }];
    }
    return [];
};

const ruleInternalTool: RuleFn = (tool) => {
    if (tool.name.startsWith("_") || tool.name.toLowerCase().startsWith("internal")) {
        return [{
            code: "INTERNAL_TOOL",
            severity: "error",
            message: `Tool "${tool.name}" appears internal and will not be exposed.`,
            suggestion: "Remove from your MCP server or rename without the internal prefix.",
        }];
    }
    return [];
};

const MUTATION_VERBS = [
    "book", "cancel", "delete", "remove",
    "update", "create", "submit", "purchase", "buy", "pay",
];

const ruleUnsafeMissingDestructiveHint: RuleFn = (tool) => {
    const looksDestructive = MUTATION_VERBS.some((v) => tool.name.toLowerCase().includes(v));
    
    if (!looksDestructive) {
        return [];
    }
 
    const hasDestructiveHint = tool._meta?.destructiveHint === true;

    if (!hasDestructiveHint) {
        return [{
            code: "UNSAFE_MISSING_DESTRUCTIVE_HINT",
            severity: "warning",
            message: `Tool "${tool.name}" looks like a write action. Consider adding destructiveHint: true.`,
            suggestion: "This prompts to ask for user confirmation before executing.",
        }];
    }
    return [];
};

const ALL_RULES: RuleFn[] = [
    ruleInvalidNameFormat,
    ruleNameTooLong,
    ruleMissingDescription,
    ruleDescriptionTooLong,
    ruleInternalTool,
    ruleUnsafeMissingDestructiveHint,
];

export function checkConformance(tool: Tool): ConformanceResult {
    const issues = ALL_RULES.flatMap((rule) => rule(tool));

    return {
        valid: !issues.some((i) => i.severity === "error"),
        issues,
    };
}
