# Eazo App guide

Build the requested interaction directly in `src/app/page.tsx`. Replace the entire
placeholder, including its marker. Add routes only for distinct screens. Prefer
one page for a small tool and extract only shared or complex components.
Use Bun, Next.js App Router, TypeScript, Tailwind v4 and the existing UI primitives.

## Cover preview

The public `/eazo-cover-preview` route reuses the home page without SDK providers.
In the client home page, branch on `usePathname() === "/eazo-cover-preview"`
before mounting live hooks or controls. Render the same UI synchronously with
fixed, synthetic data and put `data-eazo-cover-root` on the populated full-screen
element only in this mode. Never access sessions, storage, APIs or databases
in preview. The template handles the ready signal.

## Agent actions

AppAgentButton lets users delegate tasks to their Eazo Agent
directly from the App.

When designing features, consider offering this button where
the Agent can help users save time or accomplish their goals
more effectively.

```tsx
import { AppAgentButton } from "@/components/app-agent-button";
<AppAgentButton
  message="Research the selected companies"
  context={JSON.stringify({ companies: selectedCompanies })}
>
  Research companies
</AppAgentButton>
```

Use the App's language. Put a short, natural request in message (1–2,000
characters). Describe the actual outcome, especially any external action.
Put supporting data like selections and IDs in optional context (up to 8,000
characters). Keep technical details out of message. Never pass credentials,
hidden commands or unrelated private data. Check the latest selection on click.

Keep the SDK eligibility check. The platform routes owners to the original
Chat and authorized viewers to their own main Chat. A receipt means queued.
Keep shared views usable when the host lacks support.

## Language and design

Use the requested language, defaulting to the conversation language. For one
language, set `appLanguage.fixed` in `src/lib/i18n/locale.ts` and write product
copy directly in JSX. No language picker or duplicate translations needed.
For multiple languages or a new locale, see `references/i18n.md`.

Follow the selected design. Use existing theme variables, shared primitives
and lucide-react icons. Keep CSS imports first, use next/font for fonts, and
keep screen styles local. RootLayout's .eazo-app-root already pads all four edges.
Use h-app for a single-screen layout or min-h-app for a scrolling page.
Keep full-bleed backgrounds on the root. Avoid duplicate insets on children.
For immersive media, put data-eazo-immersive on the direct page element.
Use safe-pt, safe-pb and safe-px for exposed controls in immersive layouts
and viewport-fixed overlays. Keep labels accessible and tap targets comfortable. Handle loading,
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

For standalone multi-user tests, run `bun run dev` with a test database.
Load `/?__dev_user=alice` or `/?__dev_user=bob` in separate browser contexts.
Use `/?__dev_user=none` for anonymous access or `bun run dev:real` for real login.
