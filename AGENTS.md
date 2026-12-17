# AGENTS.md: rules for AI coding agents (Copilot coding agent, chat, other agents)

Project: German e-commerce site for candles and sachets ("Sasha Lumen"). Full spec: `docs/SPEC.md`. Read the relevant section before starting any task.

## Stack
Next.js App Router + TypeScript strict, Tailwind, Sanity (catalog, public dataset), Stripe Checkout (hosted), Vercel, Zod, Vitest, Playwright, pnpm.

## Commands
- Node 22 is required (`.nvmrc`, `engines.node >=22`); run `nvm use` first.
- `pnpm dev`: local dev server
- `pnpm lint` / `pnpm typecheck` / `pnpm test` / `pnpm test:e2e` / `pnpm build`
- Before finishing any task run: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`. Also run `pnpm test:e2e` if UI, cart or checkout changed.

## Hard rules (never break)
1. Never trust prices, totals or availability from the client. The checkout API takes only `productId` + `quantity` and re-reads prices from Sanity.
2. Never put personal data (e-mail, address, order data) into Sanity. The dataset is public.
3. Never expose server env vars to the client. Use `lib/env.ts`. Never commit secrets or `.env*` (except `.env.example`).
4. Always verify the Stripe webhook signature with the raw body.
5. All user-facing text is German. Code, comments, commit messages and PR text are English.
6. No third-party trackers, no external font/script CDNs. Fonts via `next/font`.
7. Do not add dependencies outside the stack in `docs/SPEC.md` without explaining why in the PR.
8. Do not mark a product page, cart or checkout change as done without tests.

## Conventions
- Server Components by default; `"use client"` only where needed (cart, interactive UI).
- Validate every external input with Zod. Typed results; no `any`.
- Money logic lives in `lib/cart/pricing.ts` as pure functions. Convert to integer cents only at the Stripe boundary.
- Small typed components. Tailwind with design tokens from CSS variables; no inline hex colors.
- Accessibility: semantic HTML, visible focus, `alt` on images, AA contrast, keyboard operable.
- Commits: Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`). One issue = one PR, small diffs.

## Workflow
1. Read the issue and the matching SPEC sections. Post a short plan (files to touch, approach, risks, how you will verify). Wait for approval when the issue is labelled `needs-plan-approval`.
2. Implement in small steps. Add or update tests together with the code.
3. Run the commands above. Paste the real output summary into the PR; do not write "all tests pass" without evidence.
4. If something fails twice in the same way, stop and describe the failure in the PR instead of piling on workarounds.
5. Put anything you assumed or were unsure about under "Assumptions" in the PR.

## Where things are
Sanity schemas in `/sanity`, queries in `lib/sanity`, checkout in `app/api/checkout`, webhook in `app/api/stripe/webhook`, cart in `lib/cart`, legal texts in `content/legal`.

## Known pitfalls
- ISR caching: product changes in Sanity appear after revalidation (tag `sanity`); checkout must always read fresh data with `useCdn: false`.
- Stripe `price_data` amounts are integers in cents; use `Math.round(price * 100)`.
- Route handlers need the raw body for webhook verification (`await req.text()`).
- Past mistakes and fixes: see `docs/agent-lessons.md`. Add a line there whenever a failure is caught.

## i18n rules
- No raw `next/link` (or `redirect`/`usePathname` from `next/navigation`) for internal links; import them from `lib/i18n/navigation.ts` (ESLint enforces this).
- No hard-coded user-facing strings in `app/` and `components/`; use `messages/<locale>.json` via next-intl.
- Link via canonical route names (e.g. `/candles`); never write localized paths like `/kerzen` in code.
- Read Sanity text fields only through `pickLocalized(value, locale)`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
