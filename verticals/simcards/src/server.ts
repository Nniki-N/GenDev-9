import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerSimcardsTools } from "./tools.js";
import { startMcpServer } from "@mcp/shared";
import packageJson from "../package.json" with { type: "json" };

const port = parseInt(process.env.PORT ?? "3003");

function createSimcardsServer({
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

    registerSimcardsTools(server);

    return server;
}

startMcpServer({
    port,
    packageJson,
    createServerInstance: createSimcardsServer,
});
