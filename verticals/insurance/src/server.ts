import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerInsuranceTools } from "./tools.js";
import { startMcpServer } from "@mcp/shared";
import packageJson from "../package.json" with { type: "json" };

const port = parseInt(process.env.PORT ?? "3004");

function createInsuranceServer({
    name,
    version,
}: {
    name: string;
    version: string;
}) {
    const server = new McpServer({
        name: name,
        version: version,
    });

    registerInsuranceTools(server);

    return server;
}

startMcpServer({
    port,
    packageJson,
    createServerInstance: createInsuranceServer,
});
