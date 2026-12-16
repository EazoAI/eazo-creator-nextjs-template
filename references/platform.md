### Authenticated data

In client helpers import `request` from `@/lib/api/request` (also exported by
`@/lib/api`). It returns a Response. Check `response.ok` before reading JSON.
Use `useEazo((state) => state.auth.authenticated)` for reactive client state.
Always check the session again in the route. For a user-owned write:

```ts
const auth = requireAuth(req);
if (!auth.ok) return auth.response;
const { id, email, name, avatarUrl } = auth.user;
await upsertUser({ id, email, name, avatarUrl });
```

Scope every read and mutation to that id. Reuse the same validation and
ownership checks in MCP tools. Never use the owner supplied in a request body.

### AI

- The template `appAi` helper is server-side only. Never import it, or direct SDK `ai`, in `"use client"` files, components, hooks, browser code, or `src/lib/api/` helpers.
- AI flow is always: client component -> API route -> the template `appAi` server helper -> HTTP response back to the client.
- Use `appAi.chat()` for text/vision, `appAi.generateImage()` for image generation, `appAi.generateVideo()` for short video generation, `appAi.transcribe()` for speech-to-text, and `appAi.speech()` for text-to-speech.
- Guard private AI routes with `requireAuth` before invoking the App AI helper.
- Do not install `openai`; Eazo SDK re-exports the relevant OpenAI-compatible types.
- Keep `EAZO_PRIVATE_KEY` on the server side only.

### Memory

- Call `memory.reportAction()` from client code after meaningful mutations such as create, update, delete, upload, attach, or completing a significant workflow step.
- Always chain `.catch(() => {})`; Gum failures must never break core user flows.
- Do not report read-only fetches, keystrokes, scroll events, or server-side route-handler work.
- `metadata` should include a `type` field and relevant business identifiers, but never secrets or large payloads.

### Notifications

- Use notifications only for real reminders, timers, alarms, recurring nudges, or push workflows that must reach the user outside the foreground WebView.
- Server fan-out goes through `notifications.publish` from `@eazo/sdk/server` and requires platform env vars.
- Scheduled notifications belong in API routes plus `vercel.json#crons`; protect cron routes with their configured secret.
- Notification deep-link payloads should contain small routing/context data only, not private content.

### MCP

- The MCP endpoint uses `requireAuth(request)` and passes authenticated `userId` into tools by closure.
- Never accept user id from MCP tool input.
- Keep transport as `WebStandardStreamableHTTPServerTransport` from `webStandardStreamableHttp.js`; do not replace it with the Node `StreamableHTTPServerTransport`.
- Product MCP tools belong under `src/lib/mcp/tools/` and are registered in `src/lib/mcp/server.ts`; keep `src/app/api/mcp/route.ts` as transport glue.
- Tool input schemas should use `zod` and validate ids, enums, and optional filters.
- Not-found and ownership failures should return `{ isError: true, content: [...] }` rather than leaking data.

### Object Storage

- User files and private media require authenticated API routes and ownership checks.
- Public assets may be served from `public/` or known public URLs only when they are intended to be visible to all users.
- Do not hardcode private uploads, personal photos, documents, addresses, phone numbers, or other PII into source files or locale JSON.
