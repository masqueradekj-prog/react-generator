Module Context

Frontend implementation using React 19 with Vite, providing UI for component generation, preview, and management. react-live is the runtime constraint here—generated component code must conform to its execution model.

Tech Stack & Constraints

React 19, TypeScript 5.9 (strict mode), Vite 8, react-live 4, CSS-in-JS (inline styles only).

Generated components must:
- Use inline styles (no CSS imports or modules)
- Contain no import statements (React is in global scope within react-live)
- Use plain JavaScript (no TypeScript syntax in generated code)
- End with explicit render() call: render(<ComponentName />);
- Reference hooks as React.useState, React.useEffect (not destructured)

Implementation Patterns

Component Organization:
- App.tsx: Main entry, state management, provider selection, API config check
- components/: UI components (PromptInput, ComponentCard, CodeView, LivePreview)
- hooks/: Custom hooks (useComponentGenerator fetches from /api/generate)
- types/: Shared interfaces (Provider, GeneratedComponent)

API Integration:
- All requests go through /api/* routes (proxied to http://localhost:3002 by Vite)
- /api/config: GET returns { envKeys: { anthropic: bool, google: bool } } (check if .env keys exist)
- /api/generate: POST { prompt, provider, apiKey? } returns { code: string } or { error: string }

State Management:
- useComponentGenerator hook: manages components array, loading state, error state
- Generate triggers fetch, validates response, stores component with auto-generated ID
- Clear/remove operations update state locally (no server persistence)

Testing Strategy

Manual testing only—no unit test framework configured.
- Test component generation with both providers (Anthropic + Google)
- Verify inline style rendering in LivePreview matches expected visual behavior
- Test export/import round-trip JSON correctness
- Verify error handling for invalid API keys and network failures
- Test dark mode toggle persistence (localStorage)

Local Golden Rules

Do's:
- Use useCallback in hooks to prevent unnecessary re-renders in component lists
- Validate API key existence before making /api/generate requests
- Handle fetch errors gracefully (JSON parse failures, network timeouts)
- Store component list in state only (no database or persistent storage)

Don'ts:
- Never import external CSS (all styling via inline style objects)
- Never render arbitrary HTML from API responses (generated code is trusted, but sanitize if needed in future)
- Don't attempt to persist components across page reloads without localStorage/IndexedDB (currently lost on refresh)
- Don't modify SYSTEM_PROMPT in server/index.ts without testing generated components in react-live
