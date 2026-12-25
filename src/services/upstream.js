export async function requestUpstream({ messages, model }) {
  const apiKey = process.env.UPSTREAM_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.UPSTREAM_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const upstreamModel = process.env.UPSTREAM_MODEL || model || "gpt-4o-mini";
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: upstreamModel, messages, temperature: 0.7 })
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body?.error?.message || `Upstream model returned HTTP ${response.status}.`;
    const error = new Error(message);
    error.statusCode = 502;
    throw error;
  }
  const content = body?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    const error = new Error("Upstream model returned an empty assistant response.");
    error.statusCode = 502;
    throw error;
  }
  return { content, model: body.model || upstreamModel };
}
