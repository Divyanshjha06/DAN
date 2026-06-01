import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";

function readLocalEnv(fileName) {
    const filePath = path.resolve(process.cwd(), fileName);
    if (!fs.existsSync(filePath)) return {};

    return fs
        .readFileSync(filePath, "utf8")
        .split(/\r?\n/)
        .reduce((env, line) => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) return env;
            const [key, ...valueParts] = trimmed.split("=");
            env[key.trim()] = valueParts.join("=").trim().replace(/^["']|["']$/g, "");
            return env;
        }, {});
}

const fallbackEnv = {
    ...readLocalEnv(".env"),
    ...readLocalEnv(".env.production"),
    ...readLocalEnv("var1.env")
};

export default defineConfig({
    plugins: [react()],
    server: { port: 5173, strictPort: true },
    build: { outDir: "dist" },
    define: {
        "import.meta.env.VITE_API_URL": JSON.stringify(process.env.VITE_API_URL || fallbackEnv.VITE_API_URL || "http://localhost:5000/api"),
        "import.meta.env.VITE_GOOGLE_CLIENT_ID": JSON.stringify(process.env.VITE_GOOGLE_CLIENT_ID || fallbackEnv.VITE_GOOGLE_CLIENT_ID || "")
    }
});