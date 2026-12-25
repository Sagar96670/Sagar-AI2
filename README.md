# Sagar-AI-Backend

A lightweight, production-oriented Node.js backend for the Sagar-AI Android assistant. It exposes an OpenAI-compatible Chat Completions API and can run in a local-rules mode or connect to an optional OpenAI-compatible upstream model.

> This repository is currently hosted at `Sagar96670/Sagar-AI2` (the supplied GitHub repository). The intended project/service name is **Sagar-AI-Backend**.

## Features

- Node.js ES modules, Express 4, and CORS.
- Railway and Render compatible: listens on `0.0.0.0` and uses `process.env.PORT || 3000`.
- OpenAI-compatible `POST /v1/chat/completions` response shape.
- Optional bearer-token authentication, enabled only when `BACKEND_TOKEN` is configured.
- Validates request messages and returns clean JSON errors.
- Strict call-negation guard: phrases such as "call mat lagao", "call nahi", "don't call", and Hindi equivalents are handled locally and are never forwarded to an upstream model.
- Modular middleware, route, safety, assistant, and upstream-provider layers.
- Optional upstream model support; no upstream key is needed for the built-in local assistant mode.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Service status and endpoint list |
| GET | `/health` | Health check |
| POST | `/v1/chat/completions` | OpenAI-compatible chat completion |

Example request:

```bash
curl -X POST "https://YOUR-SERVICE.up.railway.app/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_BACKEND_TOKEN" \
  -d '{
    "model": "sagar-ai-local",
    "messages": [
      {"role": "user", "content": "Namaste, mujhe ek study plan banana hai."}
    ]
  }'
```

If `BACKEND_TOKEN` is not set on the server, omit the Authorization header. If it is set, every chat request must include the matching bearer token.

## Deploy on Railway

1. Push this repository to GitHub.
2. Sign in to [Railway](https://railway.app/) and choose **New Project → Deploy from GitHub Repo**.
3. Select `Sagar96670/Sagar-AI2` (or the renamed `Sagar-AI-Backend` repository).
4. Railway detects Node.js and runs `npm install`; the start command is `npm start` (equivalent to `node server.js`).
5. In **Variables**, optionally add:
   - `BACKEND_TOKEN`: a long random secret. If set, configure the same token in the Android app if its backend-token field is available.
   - `UPSTREAM_API_KEY`: optional provider key for model-backed answers.
   - `UPSTREAM_BASE_URL`: optional OpenAI-compatible API root (defaults to `https://api.openai.com/v1`).
   - `UPSTREAM_MODEL`: optional upstream model (defaults to `gpt-4o-mini`).
6. Railway supplies `PORT` automatically. Do not hardcode a public port.
7. Open the generated Railway domain and verify `/health` returns `ok: true`.

## Deploy on Render

1. Create a **New → Web Service** at [Render](https://render.com/), and connect this GitHub repository.
2. Choose **Node** as the runtime.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Add the optional environment variables listed above. Render supplies `PORT`.
6. Deploy, then check `https://YOUR-SERVICE.onrender.com/health`.

## Connect Sagar-AI Android app

For a client that supports a configurable OpenAI-compatible Chat Completions endpoint, use:

- **Base URL:** `https://YOUR-SERVICE.up.railway.app/v1` (or your Render domain followed by `/v1`)
- **Model:** `sagar-ai-local`

Do not append `/chat/completions` to the Base URL. **Android integration note:** the current `Sagar-AI` main-branch client still calls its fixed OpenAI Responses API endpoint and does not currently expose a configurable Chat Completions Base URL in Settings. Therefore, deploying this backend alone does not connect that existing APK yet; the Android client needs a follow-up change to support this Base URL and Chat Completions protocol (or this backend needs a Responses-compatible adapter and the app needs a configurable host). If `BACKEND_TOKEN` is enabled, the Android client must send it as a Bearer token; otherwise leave it unset until that client-side token setting is available.

## Optional upstream model

Without `UPSTREAM_API_KEY`, the service uses built-in local Hindi/Hinglish responses and safety rules. To enable richer LLM responses, set an upstream API key and, if needed, an OpenAI-compatible `UPSTREAM_BASE_URL` and `UPSTREAM_MODEL`. Upstream credentials remain on the server and are never returned to the Android client.

## Local development

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

The server starts on `http://localhost:3000` by default.

## Security and scope

- Never commit `.env` or API keys.
- Use HTTPS and a strong random `BACKEND_TOKEN` for public deployments, after confirming the Android client can send the matching bearer token.
- The backend does not execute phone calls or device actions. It only returns assistant text.
- Streaming responses are not supported yet; send `"stream": false` or omit `stream`.
- Add custom rules, persistent memory, tools, or a self-hosted model in the isolated `src/services` modules without changing the HTTP contract.
