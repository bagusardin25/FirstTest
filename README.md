<div align="center">

# FirstTest

### The hallway usability test, in a link.

For student and indie builders who need to know what to fix before demo day.<br>
Paste one script tag, write one task, send testers a link — see who finished, where they got stuck, and what changed after your fix.

<p>
  <a href="https://youtu.be/WmvWjO5m1lU"><strong>▶ Watch the demo (2:20)</strong></a> &nbsp;·&nbsp;
  <a href="https://firsttest-omega-ten.vercel.app"><strong>Live app</strong></a> &nbsp;·&nbsp;
  <a href="https://firsttest-omega-ten.vercel.app/go/demo">Be a tester (1 min)</a> &nbsp;·&nbsp;
  <a href="https://firsttest-omega-ten.vercel.app/d/demo?key=demo">Sample dashboard</a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-1a1a17?logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/Postgres-Neon-00a37a?logo=postgresql&logoColor=white" alt="Postgres on Neon">
  <img src="https://img.shields.io/badge/deployed-Vercel-1a1a17?logo=vercel&logoColor=white" alt="Deployed on Vercel">
  <img src="https://img.shields.io/badge/unit%20tests-33%20passing-15803d" alt="33 unit tests passing">
</p>

<br>

<img src="docs/readme/hero.png" width="100%" alt="FirstTest dashboard comparing Round 1 and Round 2 of the sample test, next to the StudyNook sample prototype on a phone with the FirstTest task bar at the bottom">

<sub>Screens in this README show the labelled <b>sample test</b> (fixture sessions), not real users, unless marked “Real run”.</sub>

<br>

<sub>
  <a href="#watch-the-demo">Demo</a> &nbsp;·&nbsp;
  <a href="#verify-in-2-minutes">Verify in 2 min</a> &nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a> &nbsp;·&nbsp;
  <a href="#experiment-01-tested-on-itself">Experiment 01</a> &nbsp;·&nbsp;
  <a href="#whats-real-vs-mocked">Real vs mocked</a> &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a>
</sub>

</div>

---

## Watch the demo

<p align="center">
  <a href="https://youtu.be/WmvWjO5m1lU">
    <img src="docs/readme/video.png" width="100%" alt="FirstTest demo video on YouTube, 2 minutes 20 seconds: See where testers get stuck">
  </a>
  <br>
  <sub>Click to watch on YouTube (2:20) — live builder setup, mobile tester flow, sample dashboard, and Experiment 01.</sub>
</p>

---

## Verify in 2 minutes

Try the full loop live in your browser (no account needed):

1. Open [firsttest-omega-ten.vercel.app](https://firsttest-omega-ten.vercel.app) and click **Be a tester — 1 min** (or jump directly to [/go/demo](https://firsttest-omega-ten.vercel.app/go/demo)).
2. Complete the task on the sample prototype (**StudyNook** — book a study room). Reaching the booking confirmation page ends the task automatically, then prompts for a 1–5 ease rating.
3. Click **See your session on the sample dashboard** — your recorded run appears under **Visitors trying the sample** (badged **you**, with an expandable step-by-step timeline). The Round 1 → Round 2 story above it is computed solely from the labelled fixture sessions so every judge sees the same baseline.

To verify locally from source:

```bash
pnpm install && pnpm verify   # lint, typecheck, 33 unit tests, snippet bundle, and production build
```

---

## How it works

### 1 · Write one task

Enter your prototype link, one plain-language task, and an optional success URL fragment. FirstTest gives you a one-line script tag, a shareable tester link, and a private dashboard link — no login required.

<img src="docs/readme/create.png" width="100%" alt="The Create a test form filled in for StudyNook, with a preview of the task bar testers will see">

### 2 · Testers try your real prototype

Testers open the link on any phone or laptop with nothing to install. They land on your real prototype with a compact bottom task bar. FirstTest records clicks, page changes, and timing — **never keystrokes or input values**. Reaching the success page stops the clock automatically; the tester can look around, then taps **Give feedback** to rate how easy it was.

<img src="docs/readme/tester-flow.png" width="100%" alt="Four phone screens: the tester intro, the StudyNook prototype with the task bar, the You're booked success page, and the ease rating">

### 3 · See where they got stuck

Pure detectors group dead clicks, rage clicks, and long pauses by element and page, rank them by how many testers hit each issue, and generate three rule-based fixes. Expand any tester row to inspect every step and their closing comment.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/readme/stuck.png" width="100%" alt="Where people got stuck, ranked by element, next to the Top 3 fixes for Round 1">
      <br>
      <sub>Ranked stuck points & rule-based Top 3 fixes</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/readme/session.png" width="100%" alt="One tester's session as a timeline and a step list: rage clicks on Today, long pauses, then gave up">
      <br>
      <sub>Expandable per-tester timeline & step list</sub>
    </td>
  </tr>
</table>

### 4 · Fix it, run Round 2, see what changed

Ship your fix and start Round 2 using the same tester link. FirstTest compares finish rate, median time, dead clicks, rage clicks, and ease score across rounds — and the **Iteration Log** exports a ready-to-paste **“What we learned”** Markdown section for your README or Devpost story.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/readme/round2.png" width="100%" alt="Round 2 dashboard: 2 of 5 finished in Round 1, 5 of 5 in Round 2, with the change for each metric">
      <br>
      <sub>Round 1 → Round 2 metric comparison</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/readme/iteration-log.png" width="100%" alt="Iteration log comparing Round 1 and Round 2, with the Markdown export">
      <br>
      <sub>Iteration Log with one-click Markdown export</sub>
    </td>
  </tr>
</table>

---

## Experiment 01: Tested on itself

On **12 Dec 2026**, we pointed FirstTest's own `/t.js` snippet at its own `/new` test-creation page across two rounds (one AI QA run per round on a phone-sized viewport):

| Round | Finished | Submits | Ease | Time | Key takeaway |
|---|---:|---:|---:|---:|---|
| **Round 1** | 1/1 | 2 | 3/5 | 51 s | Caught 4 real issues (details below) |
| **Round 2 (fixed)** | 1/1 | 1 | 5/5 | 20 s | Clean single-pass setup after fixes |

**Four issues caught in Round 1 and fixed before Round 2:**
- **URL privacy leak:** full page addresses stored the private `?key=` of a newly created dashboard → query values are now stripped (`?key=…` → `?key`) in both the snippet and the API.
- **Rage-click false positive:** triple-clicking inside a text input to select text was flagged as rage → clicks inside text fields are now excluded from rage detection.
- **Strict URL input:** entering a bare domain without `https://` failed validation → `https://` is now prepended automatically.
- **Non-clickable link field:** the private dashboard link could be copied but not opened directly → added an **Open** button next to **Copy**.

> **Honest caveat:** This is a smoke test, not a user study — one AI QA session per round, no outside testers yet, and timings include agent latency.

<p align="center">
  <img src="docs/readme/experiment.png" width="85%" alt="Experiment 01 card: 2 rounds, AI QA only. Round 1: 2 submits, ease 3 of 5, 51 s. Round 2 after fixes: 1 submit, ease 5 of 5, 20 s">
</p>

**Evidence:** [Experiment 01 write-up](evidence/2026-12-12-experiment-01.md) &nbsp;·&nbsp; [FirstTest's own Markdown export](evidence/2026-12-12-experiment-01-iteration-log.md) &nbsp;·&nbsp; [What testing changed (9 findings)](evidence/2026-12-12-what-testing-changed.md)

---

## What's real vs mocked

| Part | Status | Details |
|---|---|---|
| Web app UI (`/`, `/new`, `/go/[id]`, `/d/[id]`, `/d/[id]/log`) | **Live** | Full Next.js App Router UI deployed on Vercel. |
| Embeddable snippet `/t.js` (9 KB) | **Live** | Built from `snippet/t.ts` + `lib/recorder.ts`. StudyNook (`/demo-app`) loads the exact same one-line snippet a builder pastes. |
| API (`app/api/**`) + Postgres (Neon) | **Live** | 9 REST endpoints with SHA-256 hashed dashboard keys — [live smoke check](evidence/2026-12-12-backend-live-smoke.md). |
| Cross-origin recording | **Checked** | Plain HTML prototype ([`examples/plain-html/`](examples/plain-html/)) on `localhost:5173` recorded into production — [evidence](evidence/2026-12-12-cross-origin-check.md). Not yet tested on a third-party project. |
| Public sample test (`demo`) | **Sample fixture** | Metrics come strictly from 10 labelled fixture sessions (`mocks/sample-test.ts`). Visitor runs appear in a separate card (other visitors' names/comments hidden). Read-only: no new rounds. |
| Testing of FirstTest itself | **AI QA only** | Builder + AI QA runs only — [what testing changed](evidence/2026-12-12-what-testing-changed.md). No outside testers yet (none planned before deadline). |
| AI-written “Top 3 fixes” | **Not yet** | Rule-based fixes derived from recorded stuck points work now. |

---

## Honest limits

- **Clicks, pages, and timing only** — no session video recordings or visual heatmaps.
- **Privacy by design** — never records keystrokes, input values, or URL query values.
- **Small-sample hallway signal** — five testers uncover major blockers, not subtle statistical differences.
- **Script tag required** — your prototype must allow embedding a `<script>` tag.
- **Continuous animations** — any DOM mutation within 1 s counts as a response to a click, so pages that animate constantly can mask dead clicks.

---

## Architecture

| Path | Responsibility |
|---|---|
| `snippet/t.ts`, `lib/recorder.ts` → `public/t.js` | Vanilla-TS browser recorder & floating task bar (bundled to 9 KB IIFE with esbuild). |
| `lib/metrics.ts` | Pure detectors for dead clicks, rage clicks, long pauses, stuck points, and round metrics. |
| `lib/sample-view.ts`, `lib/url.ts`, `lib/report.ts` | Public sample visitor isolation, URL query-value redaction, and Markdown Iteration Log generator. |
| `app/api/**`, `lib/server/` | 9 REST endpoints, input validation, CORS helpers, and plain-SQL Neon Postgres store. |
| `app/` | Landing (`/`), test setup (`/new`), tester flow (`/go/[id]`), dashboard (`/d/[id]`), iteration log (`/d/[id]/log`), and StudyNook prototype (`/demo-app`). |
| `mocks/sample-test.ts` | Labelled 10-session fixture powering the sample story. |
| `tests/` | 33 Vitest unit tests across 5 suites (`metrics`, `validate`, `url`, `sample-view`, `report`). |
| `examples/plain-html/` | Standalone zero-framework HTML prototype used for cross-origin snippet verification. |

---

## Run locally

### Option A · Mock mode (no database required)

```bash
pnpm install
cp .env.example .env.local   # keep NEXT_PUBLIC_USE_MOCK=true
pnpm dev                     # http://localhost:3000 (also bundles public/t.js)
```

### Option B · Full stack (with Neon Postgres)

Set `DATABASE_URL` and `NEXT_PUBLIC_USE_MOCK=false` in `.env.local` (see [`.env.example`](.env.example)), then run:

```bash
pnpm db:migrate              # create tables and seed the sample test
pnpm db:reset-sample         # reset the sample test back to fixture data
pnpm dev                     # http://localhost:3000
```

### Verify everything

```bash
pnpm verify                  # eslint + tsc --noEmit + 33 Vitest tests + snippet build + next build
```

---

## Prior work, credits & team

- **Built during the event:** Created from scratch during the Silicon Valley Buildathon (planning started 11 Dec 2026; initial commit `c027686` on 12 Dec 2026).
- **Reused libraries & infrastructure:** Next.js (`create-next-app`), Tailwind CSS, `lucide-react`, Geist fonts, `clsx`, `tailwind-merge`, `@neondatabase/serverless`, `esbuild`, Vitest, `tsx`, and Neon Postgres (free plan via Vercel Marketplace).
- **AI assistance & demo media:** Built with assistance from AI coding tools (Claude Code). Demo video narration uses an AI voice (Kokoro TTS) with generated background music; all README screenshots are captured from the live deployed app.
- **Team:** **Bagus Ardin Prayoga** ([@bagusardin25](https://github.com/bagusardin25)) — solo student builder: product concept, UX/visual design, frontend & backend implementation, `t.js` recorder, Experiment 01 testing, and demo video.
