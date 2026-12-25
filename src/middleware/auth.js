import { timingSafeEqual } from "node:crypto";

/** Enforce bearer auth only when BACKEND_TOKEN is configured. */
export function requireBackendToken(req, res, next) {
  const expected = process.env.BACKEND_TOKEN;
  if (!expected) return next();

  const header = req.get("authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    return res.status(401).json({ error: { message: "Missing or invalid bearer token.", type: "authentication_error", code: "unauthorized" } });
  }

  const supplied = Buffer.from(match[1], "utf8");
  const configured = Buffer.from(expected, "utf8");
  const valid = supplied.length === configured.length && timingSafeEqual(supplied, configured);
  if (!valid) {
    return res.status(401).json({ error: { message: "Missing or invalid bearer token.", type: "authentication_error", code: "unauthorized" } });
  }
  return next();
}
