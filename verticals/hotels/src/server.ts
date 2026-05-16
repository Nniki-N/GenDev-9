import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerHotelsTools } from "./tools.js";
import { startMcpServer } from "@mcp/shared";
import packageJson from "../package.json" with { type: "json" };

const port = parseInt(process.env.PORT ?? "3001");

function createHotelsServer({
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

    registerHotelsTools(server);

    return server;
}

startMcpServer({
    port,
    packageJson,
    createServerInstance: createHotelsServer,
});
