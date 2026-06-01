import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import authRoutes from "./routes/auth.routes.js";
import syllabusRoutes from "./routes/syllabus.routes.js";
import contentRoutes from "./routes/content.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import { notFound, errorHandler } from "./middleware/error.middleware.js";

const app = express();
const allowedOrigins = new Set([
    process.env.CLIENT_URL || "http://localhost:5173",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]);

function isAllowedDevOrigin(origin) {
    if (process.env.NODE_ENV === "production") return false;
    try {
        const url = new URL(origin);
        const isVitePort = url.port === "5173";
        const isPrivateNetwork =
            url.hostname === "localhost" ||
            url.hostname === "127.0.0.1" ||
            url.hostname.startsWith("192.168.") ||
            url.hostname.startsWith("10.") ||
            /^172\.(1[6-9]|2\d|3[0-1])\./.test(url.hostname);

        return isVitePort && isPrivateNetwork;
    } catch {
        return false;
    }
}

app.use(helmet());
app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.has(origin) || isAllowedDevOrigin(origin)) return callback(null, true);
            return callback(new Error(`CORS blocked origin: ${origin}`));
        },
        credentials: true
    })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get("/health", (_req, res) => res.json({ ok: true, name: "DAN API" }));
app.use("/api/auth", authRoutes);
app.use("/api/syllabus", syllabusRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/progress", progressRoutes);

const __dirname = path.dirname(fileURLToPath(
    import.meta.url));
const clientDist = path.resolve(__dirname, "../../client/dist");

if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/.*/, (req, res, next) => {
        if (req.path.startsWith("/api")) return next();
        res.sendFile(path.join(clientDist, "index.html"));
    });
}

app.use(notFound);
app.use(errorHandler);

export default app;
