Module Context

Bun-based HTTP API server (port 3002) that acts as a proxy to Anthropic Claude and Google Gemini APIs, transforming natural language prompts into executable React component code. Handles API key resolution (priority: client-provided > .env > null), CORS, and response normalization.

Tech Stack & Constraints

Bun native HTTP server, TypeScript 5.9, fetch API (Bun's built-in), CORS-compliant responses.

SYSTEM_PROMPT defines react-live constraints and is sent to both AI models; changes here affect code generation quality immediately. Use claude-haiku-4-5-20251001 for Anthropic (fast, compact), gemini-2.5-flash for Google.

Implementation Patterns

API Routes:
- GET /api/config: Returns { envKeys: { anthropic: bool, google: bool } } by checking process.env presence. Allows frontend to show "key available in .env" status.
- POST /api/generate: Accepts { prompt, provider, apiKey? }, returns { code } or { error }. Provider defaults to 'anthropic' if not specified.

Provider Integration:
- callAnthropic: POST to https://api.anthropic.com/v1/messages with x-api-key header, system prompt, and model-specified max_tokens
- callGoogle: POST to generativelanguage.googleapis.com/v1beta with system_instruction and generationConfig
- Both extract text from provider-specific response schemas and detect errors (status checks, finishReason === MAX_TOKENS)

Code Post-Processing:
- stripCodeFences: Remove markdown code fence markers (```jsx, ```typescript, ```)
- ensureRenderCall: If code lacks render(...), extract component name and append render(<ComponentName />) automatically
- Order: stripCodeFences first, then ensureRenderCall

API Key Resolution:
- resolveApiKey(provider, clientKey): Returns clientKey if provided, else ENV_KEYS[provider], else null
- Both ENV_KEYS are checked on startup; missing keys are not fatal (user can supply via UI)

Error Handling:
- 400: Missing API key or empty prompt
- 429/503: Rate limit or provider outage (human-readable Korean messages to frontend)
- 500: Unhandled errors (stringify Error.message)

Testing Strategy

Manual testing:
- Test both providers (set .env keys or provide via UI)
- Verify POST /api/generate returns valid JavaScript (paste output in browser console)
- Check stripCodeFences removes all markdown wrappers
- Verify ensureRenderCall adds render() only if missing
- Test error responses (bad key, no prompt, provider downtime simulation)
- Inspect CORS headers on OPTIONS preflight requests

Local Golden Rules

Do's:
- Always call stripCodeFences before ensureRenderCall (order matters)
- Preserve SYSTEM_PROMPT verbatim—it encodes react-live expectations
- Log errors to console (console.log on line 230) for debugging provider failures
- Use resolveApiKey consistently to avoid hardcoding key lookup logic

Don'ts:
- Never skip CORS headers in responses (required for frontend access from http://localhost:5173)
- Don't modify max_tokens without testing full component generation (Haiku: 4096, Gemini: 8192; Gemini may timeout or truncate if too low)
- Don't hardcode model names in multiple places—refactor if you add a third model
- Don't assume AI responses are already formatted correctly (stripCodeFences is essential)
