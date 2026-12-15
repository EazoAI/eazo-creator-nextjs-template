# Eazo App guide

Build the requested interaction directly in `src/app/page.tsx`. Replace the entire
placeholder, including its marker. Add routes only for distinct screens. Prefer
one page for a small tool and extract only shared or complex components.
Use Bun, Next.js App Router, TypeScript, Tailwind v4 and the existing UI primitives.

## Agent actions

Identify useful tasks Eazo can perform for the user's goal and offer them as
buttons without waiting for an explicit request. Actions can be the whole App.
Keep ordinary calculations, editing and sorting local. Use App AI for results
that must appear inside the App.

Use the existing component to send a task to the original Chat on click:

```tsx
import { AppAgentButton } from "@/components/app-agent-button";
<AppAgentButton message={message}>Research selected companies</AppAgentButton>
```

Use the App's language. Build the message from the current selection, relevant
inputs and desired outcome (1–2,000 characters). Exclude secrets and unrelated
private data. Keep the SDK eligibility check. Only the eligible owner in a
supported host sees the button. A receipt means queued. Replies appear in Chat.
Check that changing the selection updates the request. Keep shared views usable.

## Language and design

Use the requested language, defaulting to the conversation language. For one
language, set `appLanguage.fixed` in `src/lib/i18n/locale.ts` and write product
copy directly in JSX. No language picker or duplicate translations needed.
For multiple languages or a new locale, see `references/i18n.md`.

Follow the selected design. Use existing theme variables, shared primitives
and lucide-react icons. Keep CSS imports first, use next/font for fonts, and
keep screen styles local. Use full-bleed backgrounds, safe-pt / safe-pb on
controls, accessible labels and comfortable phone tap targets. Handle loading,
empty, failure and success states where applicable.

## Common imports

Client components (use only what you need):

```ts
import { useEazo } from "@eazo/sdk/react";
import { request } from "@/lib/api/request";
```

Server routes:

```ts
import { requireAuth } from "@/lib/auth";
import { upsertUser } from "@/lib/db/queries";
```

## Preserve the platform

- Keep layout providers, UserSyncEffect, Toaster, inspector script, viewportFit,
  safe areas and h-full on html and body. Optional stable data-el values help
  Canvas targeting. Keep metadata driven by NEXT_PUBLIC_APP_TITLE and
  NEXT_PUBLIC_APP_DESCRIPTION.
- Use public @eazo/sdk APIs. Use useEazo for reactive state and SDK login for
  authentication. Preserve GET /api/user/profile and the local users table.
- Use typed client helpers in src/lib/api via request() for auth and locale.
  Guard private routes with requireAuth(request) from @/lib/auth and return
  its failure response. Scope every private query to authenticated user.id.
  Never trust an owner ID from input. Keep keys and private data off the client
  and out of source, public assets, logs and error messages.
- Only add services the task needs. Keep Drizzle schema, queries and migrations
  in src/lib/db. Include generated migrations. Register user-scoped MCP tools
  in src/lib/mcp/server.ts. Preserve the MCP transport.
- For API examples, AI, memory, storage, MCP or notifications read the relevant section of
  references/platform.md. Use the supplied platform environment.

## Verification

Verify the main interaction at phone width. Follow the host Skill's verification
and delivery steps when provided. For standalone template changes run
`bun run lint`, `bun test` and `bun run build`.
