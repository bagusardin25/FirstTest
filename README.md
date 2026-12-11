# FirstTest

**The hallway usability test, in a link — for student and indie builders who need to know what to fix before demo day.**

[Live demo](https://firsttest-omega-ten.vercel.app) · Video (not yet) · Devpost (not yet)

## Verify in 2 minutes

1. Open [firsttest-omega-ten.vercel.app](https://firsttest-omega-ten.vercel.app) → **Be a tester — 1 min** (no signup).
2. Book a study room on the sample prototype (StudyNook) → reaching the booking page ends the task automatically → rate it.
3. Press **See your session on the sample dashboard** → your session is listed under **Visitors trying the sample** (marked “you”, with its step list). The Round 1 → Round 2 story above it is computed from the labelled fixture sessions only, so it reads the same for every judge.
4. Locally: `pnpm install && pnpm verify` (lint, typecheck, 33 unit tests, production build).

## How it works

A builder adds one script tag (`t.js`) to their prototype and writes one task. Testers open a FirstTest link, which sends them to the prototype with a session id; the script shows a task bar and records clicks, page changes and timing — never keystrokes or input values. Pure detectors in `lib/metrics.ts` turn events into dead clicks, rage clicks, long pauses and per-round metrics. When the builder ships a fix and starts Round 2, the Iteration Log compares rounds and exports Markdown.

## What's real vs mocked

| Part | Status |
|---|---|
| Landing, create test, tester pages, dashboard, iteration log UI | Built (P5) |
| Snippet `/t.js` (8 KB, clicks + pages + timing, no keystrokes) | Built from `snippet/t.ts` + `lib/recorder.ts`. StudyNook (`/demo-app`) loads the same one-line snippet a builder pastes |
| API (`app/api/**`, contract in `BRIEF.md` §3) + Postgres (Neon) | Built and live. Dashboard links use a private key, stored only as a hash |
| Sample test `demo` | **Fixture sessions** (`mocks/sample-test.ts`), marked “sample” on every row; the story is computed from them only. Real sessions from visitors are listed apart and not counted (others' names and comments hidden). Read-only: no new rounds |
| Rounds of FirstTest with outside testers | not yet — none planned before the deadline; Experiment 01 used AI QA runs (see below) |
| AI “Top 3 fixes” | not yet (rule-based fixes from recorded sessions work now) |
| Recording a prototype hosted on another site | Checked on a different origin: a plain HTML page (`examples/plain-html/`) on `localhost:5173` recorded into production — [evidence](evidence/2026-12-12-cross-origin-check.md). Not yet on someone else's real project |
| Testing of FirstTest itself | By the builder and an AI QA assistant only — no outside testers yet. What it changed: landing page "What testing changed" + [evidence](evidence/2026-12-12-what-testing-changed.md) |
| Experiment 01: FirstTest tested with FirstTest | Run 12 Dec: 2 rounds, 1 AI QA session each (phone viewport), recorded by FirstTest's own snippet on its own create page. Round 1 found a privacy bug (private `?key=` saved in a page address), a rage-click false positive and two setup snags; fixed before Round 2 (2 submits → 1, ease 3 → 5). [Write-up](evidence/2026-12-12-experiment-01.md) · [FirstTest's export](evidence/2026-12-12-experiment-01-iteration-log.md) |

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
