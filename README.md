# FirstTest

**The hallway usability test, in a link — for student and indie builders who need to know what to fix before demo day.**

[Live demo](https://firsttest-omega-ten.vercel.app) · Video (not yet) · Devpost (not yet)

## Verify in 2 minutes

1. Open [firsttest-omega-ten.vercel.app](https://firsttest-omega-ten.vercel.app) → **Be a tester — 60 s** (no signup).
2. Book a study room on the sample prototype (StudyNook) → reaching the booking page ends the task automatically → rate it.
3. Press **See your session on the sample dashboard** → your session is in Round 2, with its step list, stuck points and the Round 1 → Round 2 comparison.
4. Locally: `pnpm install && pnpm verify` (lint, typecheck, 20 unit tests, production build).

## How it works

A builder adds one script tag (`t.js`) to their prototype and writes one task. Testers open a FirstTest link, which sends them to the prototype with a session id; the script shows a task bar and records clicks, page changes and timing — never keystrokes or input values. Pure detectors in `lib/metrics.ts` turn events into dead clicks, rage clicks, long pauses and per-round metrics. When the builder ships a fix and starts Round 2, the Iteration Log compares rounds and exports Markdown.

## What's real vs mocked

| Part | Status |
|---|---|
| Landing, create test, tester pages, dashboard, iteration log UI | Built (P5) |
| Snippet `/t.js` (8 KB, clicks + pages + timing, no keystrokes) | Built from `snippet/t.ts` + `lib/recorder.ts`. StudyNook (`/demo-app`) loads the same one-line snippet a builder pastes |
| API (`app/api/**`, contract in `BRIEF.md` §3) + Postgres (Neon) | Built and live. Dashboard links use a private key, stored only as a hash |
| Sample test `demo` | **Fixture sessions** (`mocks/sample-test.ts`), marked “sample” on every row, plus real sessions from anyone who tries it. Read-only: no new rounds |
| Real tester rounds of FirstTest itself | not yet (planned 13–14 Dec) |
| AI “Top 3 fixes” | not yet (rule-based fixes from recorded sessions work now) |
| Recording a prototype hosted on another site | Built (CORS on the snippet endpoints); not yet tried on a third-party site |

## Honest limits

- Clicks, pages and timing only: no session video or heatmap images.
- Never records keystrokes or what testers type.
- Five testers find big problems, not small ones.
- Your prototype must allow a script tag.

## Run locally

```bash
pnpm install
cp .env.example .env.local   # NEXT_PUBLIC_USE_MOCK=true runs without a database
pnpm dev                     # http://localhost:3000 (also bundles public/t.js)

# with a database (DATABASE_URL in .env.local, NEXT_PUBLIC_USE_MOCK=false):
pnpm db:migrate              # create tables + the sample test
pnpm db:reset-sample         # put the sample test back to fixture data
pnpm verify                  # lint + typecheck + unit tests + build
```

## Prior work and credits

Built during the Silicon Valley Buildathon (Nov–Dec 2026). Reused: Next.js (create-next-app), Tailwind CSS, lucide-react, Geist fonts, clsx, tailwind-merge, @neondatabase/serverless, esbuild, Vitest, tsx; Neon Postgres via Vercel Marketplace (free plan). Built with help from an AI coding assistant (Claude Code).

## Team

Solo — *(name to be added)*.
