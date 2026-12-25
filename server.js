import express from "express";
import cors from "cors";
import { chatCompletions } from "./src/routes/chat.js";
import { errorHandler, notFoundHandler } from "./src/middleware/errors.js";
import { requireBackendToken } from "./src/middleware/auth.js";

const app = express();
const PORT = Number.parseInt(process.env.PORT || "3000", 10);

app.disable("x-powered-by");
app.use(cors({ origin: true, methods: ["GET", "POST", "OPTIONS"], allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "1mb", strict: true }));

app.get("/", (_req, res) => {
  res.json({
    online: true,
    service: "Sagar-AI-Backend",
    version: "1.0.0",
    endpoints: ["GET /", "GET /health", "POST /v1/chat/completions"]
  });
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "Sagar-AI-Backend", timestamp: new Date().toISOString() });
});

app.post("/v1/chat/completions", requireBackendToken, chatCompletions);
app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Sagar-AI-Backend listening on 0.0.0.0:${PORT}`);
});

function shutdown(signal) {
  console.log(`${signal} received; closing HTTP server`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
