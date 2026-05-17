import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import path from "path";
import { readdirSync, statSync } from "fs";

function findWidgetEntries(): Record<string, string> {
    const uiRoot = path.resolve(__dirname, "ui");
    const entries: Record<string, string> = {};

    for (const dir of readdirSync(uiRoot, { withFileTypes: true })) {
        if (!dir.isDirectory()) continue;

        const entryHtml = path.resolve(uiRoot, dir.name, "index.html");
        try {
            statSync(entryHtml);
            entries[dir.name] = entryHtml;
        } catch {}
    }

    return entries;
}

export default defineConfig({
    plugins: [react(), tailwindcss(), viteSingleFile()],

    root: path.resolve(__dirname, "ui"),

    build: {
        outDir: path.resolve(__dirname, "dist-ui"),
        emptyOutDir: true,
        rollupOptions: {
            input: findWidgetEntries(),
        },
    },
});
