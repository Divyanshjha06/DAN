import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configDir = path.dirname(fileURLToPath(
    import.meta.url));
const serverRoot = path.resolve(configDir, "..", "..");

dotenv.config({ path: path.join(serverRoot, ".env") });
if (process.env.NODE_ENV === "production") {
    dotenv.config({ path: path.join(serverRoot, ".env.production"), override: false });
}
dotenv.config({ path: path.join(serverRoot, "var.env"), override: false });