import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerFlightsTools } from "./tools.js";
import { startMcpServer } from "@mcp/shared";
import packageJson from "../package.json" with { type: "json" };

const port = parseInt(process.env.PORT ?? "3002");

function createFlightsServer({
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

    registerFlightsTools(server);

    return server;
}

startMcpServer({
    port,
    packageJson,
    createServerInstance: createFlightsServer,
});
