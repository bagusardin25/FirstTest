# FirstTest

**The hallway usability test, in a link — for student and indie builders who need to know what to fix before demo day.**

[Live demo](https://firsttest-omega-ten.vercel.app) · Video (not yet) · Devpost (not yet)

## Verify in 2 minutes

1. Open [firsttest-omega-ten.vercel.app](https://firsttest-omega-ten.vercel.app) → **Be a tester — 60 s** (no signup).
2. Book a study room on the sample prototype (StudyNook) → reaching the booking page ends the task automatically → rate it.
3. Press **See your session on the sample dashboard** → your session is in Round 2, with its step list, stuck points and the Round 1 → Round 2 comparison.
4. Locally: `pnpm install && pnpm verify` *(not yet)*.

## How it works

A builder adds one script tag (`t.js`) to their prototype and writes one task. Testers open a FirstTest link, which sends them to the prototype with a session id; the script shows a task bar and records clicks, page changes and timing — never keystrokes or input values. Pure detectors in `lib/metrics.ts` turn events into dead clicks, rage clicks, long pauses and per-round metrics. When the builder ships a fix and starts Round 2, the Iteration Log compares rounds and exports Markdown.

## What's real vs mocked

| Part | Status |
|---|---|
| Landing, create test, tester pages, dashboard, iteration log UI | Built (P5) |
| Sample prototype `/demo-app` (StudyNook) with live task bar | Built — the tester flow from `/go/demo` runs on it |
| Recorder core `lib/recorder.ts` (clicks, pages, timing; no keystrokes) | Built; runs inside `/demo-app`. Bundling it as `/t.js` for other sites: not yet |
| Data | **Sample fixture** (`mocks/sample-test.ts`, labelled “Sample data”) + sessions you record, kept in your browser’s localStorage until the backend lands |
| API, database | not yet |
| AI “Top 3 fixes” | not yet (rule-based fixes work now) |

## Honest limits

- Clicks, pages and timing only: no session video or heatmap images.
- Never records keystrokes or what testers type.
- Five testers find big problems, not small ones.
- Your prototype must allow a script tag.

## Run locally

```bash
pnpm install
pnpm dev      # http://localhost:3000
```

## Prior work and credits

Built during the Silicon Valley Buildathon (Nov–Dec 2026). Reused: Next.js (create-next-app), Tailwind CSS, lucide-react, Geist fonts, clsx, tailwind-merge. Built with help from an AI coding assistant (Claude Code).

## Team

Solo — *(name to be added)*.
