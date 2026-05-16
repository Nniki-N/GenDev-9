import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import type { ConformanceIssue } from "./conformance.js";

export interface FeedbackReport {
    verticalName: string;
    generatedAt: string;
    summary: {
        total: number;
        approved: number;
        rejected: number;
        warnings: number;
    };
    tools: Array<{
        originalName: string;
        proxiedName: string | null;
        status: "approved" | "rejected" | "approved_with_warnings";
        issues: ConformanceIssue[];
    }>;
}

interface FeedbackBuilder {
    addTool(
        tool: Tool,
        verticalName: string,
        valid: boolean,
        issues: ConformanceIssue[],
    ): void;
    build(verticalName: string): FeedbackReport;
}

export function createFeedbackBuilder(): FeedbackBuilder {
    const toolResults = new Map<
        string,
        {
            tool: Tool;
            verticalName: string;
            valid: boolean;
            issues: ConformanceIssue[];
        }
    >();

    return {
        addTool(tool, verticalName, valid, issues) {
            toolResults.set(tool.name, { tool, verticalName, valid, issues });
        },

        build(verticalName: string): FeedbackReport {
            const tools = Array.from(toolResults.values()).filter(
                (r) => r.verticalName === verticalName,
            );

            const summary = {
                total: tools.length,
                approved: 0,
                rejected: 0,
                warnings: 0,
            };

            const reportTools = tools.map((result) => {
                const hasWarnings = result.issues.some(
                    (i) => i.severity === "warning",
                );

                if (result.valid) {
                    summary.approved++;
                    if (hasWarnings) {
                        summary.warnings++;
                    }

                    return {
                        originalName: result.tool.name,
                        proxiedName: `${verticalName}_${result.tool.name}`,
                        status: hasWarnings
                            ? ("approved_with_warnings" as const)
                            : ("approved" as const),
                        issues: result.issues,
                    };
                } else {
                    summary.rejected++;

                    return {
                        originalName: result.tool.name,
                        proxiedName: null,
                        status: "rejected" as const,
                        issues: result.issues,
                    };
                }
            });

            return {
                verticalName,
                generatedAt: new Date().toISOString(),
                summary,
                tools: reportTools,
            };
        },
    };
}
