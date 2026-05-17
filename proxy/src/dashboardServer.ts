import { createReadStream, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { IncomingMessage, ServerResponse } from "node:http";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DASHBOARD_DIR = join(__dirname, "dashboard");

const MIME_TYPES: Record<string, string> = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".jsx": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
};

export function serveDashboard(
    req: IncomingMessage,
    res: ServerResponse,
): void {
    const urlPath = (req.url ?? "/").split("?")[0];
    const relativePath = urlPath.replace(/^\/dashboard\/?/, "") || "index.html";
    const filePath = join(DASHBOARD_DIR, relativePath);

    if (!filePath.startsWith(DASHBOARD_DIR)) {
        res.writeHead(403).end("Forbidden");
        return;
    }

    if (!existsSync(filePath)) {
        res.writeHead(404).end("Not found");
        return;
    }

    const ext = extname(filePath);
    const contentType = MIME_TYPES[ext] ?? "text/plain";

    res.writeHead(200, { "Content-Type": contentType });
    createReadStream(filePath).pipe(res);
}
