import { randomUUID } from "node:crypto";
import { buildLocalReply } from "../services/assistant.js";
import { isNegatedCallPhrase } from "../services/safety.js";
import { requestUpstream } from "../services/upstream.js";

function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 100) return "messages must be a non-empty array with at most 100 entries.";
  for (const message of messages) {
    if (!message || !["system", "user", "assistant"].includes(message.role) || typeof message.content !== "string") {
      return "Each message must have role system, user, or assistant and string content.";
    }
    if (message.content.length > 20_000) return "Each message content must be 20,000 characters or fewer.";
  }
  if (!messages.some((message) => message.role === "user")) return "messages must include at least one user message.";
  return null;
}

export async function chatCompletions(req, res, next) {
  try {
    const { messages, model = "sagar-ai-local", stream = false } = req.body || {};
    const validationError = validateMessages(messages);
    if (validationError) {
      return res.status(400).json({ error: { message: validationError, type: "invalid_request_error", code: "invalid_messages" } });
    }
    if (stream === true) {
      return res.status(400).json({ error: { message: "Streaming is not supported yet. Set stream to false.", type: "invalid_request_error", code: "stream_not_supported" } });
    }

    const latestUserMessage = [...messages].reverse().find((message) => message.role === "user").content;
    // Never send explicitly negated call requests to a model that might misread the intent.
    const negatedCall = isNegatedCallPhrase(latestUserMessage);
    const upstream = negatedCall ? null : await requestUpstream({ messages, model });
    const content = negatedCall
      ? buildLocalReply({ latestUserMessage, messages })
      : upstream?.content || buildLocalReply({ latestUserMessage, messages });

    return res.json({
      id: `chatcmpl-${randomUUID().replaceAll("-", "")}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: upstream?.model || model,
      choices: [{
        index: 0,
        message: { role: "assistant", content },
        finish_reason: "stop"
      }],
      usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 }
    });
  } catch (error) {
    if (error.statusCode === 502) {
      return res.status(502).json({ error: { message: error.message, type: "upstream_error", code: "upstream_unavailable" } });
    }
    return next(error);
  }
}
