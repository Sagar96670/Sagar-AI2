export function notFoundHandler(_req, res) {
  res.status(404).json({ error: { message: "Endpoint not found.", type: "not_found", code: "route_not_found" } });
}

export function errorHandler(err, _req, res, _next) {
  if (res.headersSent) return;
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: { message: "Request body is too large (maximum 1 MB).", type: "invalid_request_error", code: "payload_too_large" } });
  }
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: { message: "Request body must contain valid JSON.", type: "invalid_request_error", code: "invalid_json" } });
  }
  console.error("Unhandled request error:", err?.message || "unknown error");
  return res.status(500).json({ error: { message: "The backend encountered an unexpected error.", type: "server_error", code: "internal_error" } });
}
