Operational Commands

bun install - Install dependencies
bun run dev - Start API server (port 3002) and Vite dev server (port 5173) concurrently
bun run server - Start API server with watch mode
bun run build - Compile TypeScript and build with Vite
bun run lint - Run ESLint
bun run preview - Preview production build

Environment Setup

Copy .env.example to .env and configure:
ANTHROPIC_API_KEY=sk-ant-... (optional, can be provided via UI)
GOOGLE_API_KEY=AIza... (optional, can be provided via UI)

Golden Rules

Do's:
- Use Bun exclusively for all operations (bun install, bun run, not npm/yarn/pnpm)
- Use inline styles in react-live components (no CSS imports, no CSS modules allowed)
- Always use React.useState, React.useEffect when referencing hooks in generated components (global React scope in react-live)
- Keep component code self-contained within the render call (no external imports in generated components)
- Use plain JavaScript in generated components (no TypeScript syntax: no type annotations, interfaces, generics, or "as" casts)
- Validate API keys at system boundary (UI input or .env read), never hardcode them
- Test component generation with both Anthropic and Google providers before marking complete

Don'ts:
- Never use npm, yarn, or pnpm (Bun is the sole package manager)
- Never add import statements in react-live generated components (React is already in global scope)
- Never use CSS imports or CSS modules in generated components (inline styles only)
- Never expose API keys in client-side code or git history (.env is in .gitignore)
- Never modify SYSTEM_PROMPT without understanding react-live constraints

Project Context

A real-time React component generator that accepts natural language prompts and produces interactive components via Claude or Gemini API. Users preview generated components instantly via react-live and can export/import component collections as JSON. Key constraint: react-live demands inline styles and a specific code format without import statements.

Tech Stack: Bun (runtime & package manager), React 19, TypeScript 5.9, Vite 8, react-live 4, ESLint 9.

Testing Strategy

No unit test framework configured—manual testing only.
- Test component generation with both providers (Anthropic + Google) before release
- Verify rendered output matches expected visual behavior in react-live
- Test error cases: invalid API keys, empty prompts, network timeouts, provider downtime
- Test export/import JSON round-trip correctness (parse, render, re-export)
- Test dark mode toggle (localStorage persistence, color contrast)
- Smoke test production build (bun run build && bun run preview)

Error Handling Patterns

API Layer:
- Catch fetch failures and API-specific errors (429 rate limit, 503 service unavailable, 401 auth failure)
- Return user-friendly Korean error messages (see server/index.ts for examples)
- Log raw error to console for debugging; sanitize message before sending to UI

Frontend Layer:
- Display error state in PromptInput with non-blocking alert
- Preserve previous components if new generation fails
- Provide retry button with exponential backoff logic (optional enhancement)

Performance Guidelines

API Response Time:
- Target: Component generation in under 5 seconds (Anthropic Haiku)
- Monitor: If generation exceeds 10 seconds, investigate token count or model overload
- Code Post-Processing: stripCodeFences and ensureRenderCall combined should take <10ms

Bundle Size:
- react-live is the largest dependency (~100KB gzipped)
- Keep component preview count capped (soft limit 50 components in state to avoid memory bloat)

Rendering:
- Use React.memo in ComponentCard if list grows beyond 20 items
- Lazy-load code view (CodeView component) to defer syntax highlighting

Security Checklist

API Keys:
- Never log API keys (scrub from error messages and console output)
- .env file is in .gitignore—verify before committing
- Allow users to provide keys via UI for testing without .env exposure

Input Validation:
- Validate prompt length (min 5, max 1000 chars) before sending to API
- Sanitize user-provided component names in exported JSON (no special chars)

CORS & Same-Origin:
- API server responds with Access-Control-Allow-Origin: * (intentional for dev)
- In production, restrict to specific origin if hosted separately

Generated Code Safety:
- react-live sandboxes component execution (no direct DOM access)
- Trust generated code for now; add DOMPurify if user-uploaded components are supported

Browser Compatibility

Minimum Target: ES2020 (const, arrow functions, Promise, async/await supported natively)
Tested Browsers: Chrome/Edge 90+, Firefox 88+, Safari 14+ (not tested on IE11—don't support)
Polyfills: None included (assume modern runtime)

File & Component Naming Conventions

Components: PascalCase (e.g., PromptInput.tsx, ComponentCard.tsx, LivePreview.tsx)
Hooks: use + PascalCase (e.g., useComponentGenerator.ts)
Types: PascalCase + .ts suffix (e.g., types/index.ts exports Provider, GeneratedComponent)
Utilities: camelCase (e.g., stripCodeFences, resolveApiKey)
Constants: UPPER_SNAKE_CASE (SYSTEM_PROMPT, CORS_HEADERS, ENV_KEYS)

State Management Rules

Rule: Local state in hooks for isolated, self-contained logic.
- useComponentGenerator: manages components[], isLoading, error
- useState in App.tsx for provider selection and API key input

Rule: Props for communication between parent and children.
- App passes components and handlers to ComponentCard
- ComponentCard passes code and prompt to CodeView and LivePreview

Rule: No Context/Redux for current scope—pass props down (3 levels max).
- If nesting exceeds 3 levels, consider Context (not yet needed)
- localStorage for non-critical UI state (dark mode, last provider) only

Dark Mode

Implementation:
- App-level theme state controlled by CSS class on document root (not localStorage-dependent)
- Inline styles in generated components adapt via custom color palette
- Dark mode toggle: update SYSTEM_PROMPT to include "dark theme compatible" instruction if needed

Color Palette:
- Light: Backgrounds #ffffff, text #222222, accents #667eea
- Dark: Backgrounds #1a1a1a, text #e0e0e0, accents #8b9efb (from memory: dark theme conversion completed)

Generated components must include fallback colors (no CSS variable references) since react-live has no CSS injection.

Standards & References

Commit Conventions: Conventional Commits (feat, fix, docs, style, refactor, test, chore) in Korean as detailed in README.md.

Code Style: ESLint config in .eslintrc.cjs enforces React best practices and React Hooks rules.

TDD Rules: See [tdd.md](.claude/rules/tdd.md) for RED-GREEN-REFACTOR cycle, test scope, and enforcement rules. Applies to business logic, API endpoints, utilities, and bug fixes; not required for types, config, UI, or CSS.

Architecture Decision Log: Keep generation system prompt (server/index.ts) updated when react-live constraints change—e.g., new runtime limitations or styling behavior shifts.

Maintenance Policy: If observed code behavior diverges from these rules, propose rule updates in pull request descriptions so this file stays aligned with reality.
