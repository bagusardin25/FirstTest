<div align="center">

# FirstTest

### The hallway usability test, in a link.

Student builders ship prototypes without ever watching someone else use them.<br>
FirstTest lets five friends try one task on your real prototype and shows where they got stuck, before a judge finds it at demo time.

<p>
  <a href="https://firsttest-omega-ten.vercel.app"><strong>Live app</strong></a> &nbsp;·&nbsp;
  <a href="#try-it-in-2-minutes"><strong>Try it in 2 minutes</strong></a> &nbsp;·&nbsp;
  <a href="https://youtu.be/eo7nHsAet0Q">▶ Demo video (2:06)</a> &nbsp;·&nbsp;
  <a href="#results-from-real-testers">Real test results</a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16-1a1a17?logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/Postgres-Neon-00a37a?logo=postgresql&logoColor=white" alt="Postgres on Neon">
  <img src="https://img.shields.io/badge/deployed-Vercel-1a1a17?logo=vercel&logoColor=white" alt="Deployed on Vercel">
  <a href="https://github.com/bagusardin25/FirstTest/actions/workflows/ci.yml"><img src="https://github.com/bagusardin25/FirstTest/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a>
  <img src="https://img.shields.io/badge/unit%20tests-66%20passing-15803d" alt="66 unit tests passing">
  <img src="https://img.shields.io/badge/license-MIT-1a1a17" alt="MIT license">
</p>

<table>
  <tr>
    <td align="center" width="25%"><h3>20</h3><sub>sessions from real testers,<br>in 5 rounds</sub></td>
    <td align="center" width="25%"><h3>0</h3><sub>accounts needed,<br>for builder or testers</sub></td>
    <td align="center" width="25%"><h3>1 line</h3><sub>script tag (15 KB),<br>never records keystrokes</sub></td>
    <td align="center" width="25%"><h3>66</h3><sub>unit tests,<br>run in CI on every PR</sub></td>
  </tr>
</table>

<img src="docs/readme/hero.png" width="100%" alt="Sample data: FirstTest dashboard comparing Round 1 and Round 2 of the sample test, next to the StudyNook sample prototype on a phone with the FirstTest task bar at the bottom">

<sub>Shown: the labelled <b>sample test</b> (fixture sessions) next to StudyNook, the sample prototype. Real results are <a href="#results-from-real-testers">below</a>.</sub>

<br><br>

<sub>
  <a href="#the-problem">Problem</a> &nbsp;·&nbsp;
  <a href="#results-from-real-testers">Real results</a> &nbsp;·&nbsp;
  <a href="#why-not-hotjar-or-clarity">Why not Hotjar?</a> &nbsp;·&nbsp;
  <a href="#try-it-in-2-minutes">Try it</a> &nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a> &nbsp;·&nbsp;
  <a href="#other-testing">Other testing</a> &nbsp;·&nbsp;
  <a href="#evidence">Evidence</a> &nbsp;·&nbsp;
  <a href="#whats-real-vs-sample">Real vs sample</a> &nbsp;·&nbsp;
  <a href="#run-locally">Run locally</a>
</sub>

</div>

---

## The problem

You built the prototype, so every button looks obvious to you. Often the first person who isn't you to use it is a judge at demo time, and that's when the "obvious" button turns out not to be.

Usability research has long held that about five testers surface most of the big problems ([Nielsen Norman Group, 2000](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)). But nobody sets up a study the week before a deadline: research platforms want accounts and participant panels, and analytics only tell you something once you have traffic.

**FirstTest is the smallest version of that hallway test:**

| | Step | What you do |
|:---:|---|---|
| **1** | **Write one task** | Paste one script tag into your prototype and write one task, e.g. *"Book a study room for tomorrow at 3 pm."* |
| **2** | **Send one link** | Send the tester link to five friends. They do the task on your real prototype, with a small task bar. Nothing to install, no account. |
| **3** | **See where they got stuck** | Who finished, where they got stuck, and the top 3 fixes. Fix it, start Round 2, and FirstTest compares the rounds. |

---

## Results from real testers

We test FirstTest with FirstTest. Our own test asks people to *create a test for any website and open its dashboard*, and FirstTest's own snippet records them. Rounds 1–2 were AI QA smoke tests ([Experiment 01](#experiment-01-ai-qa-before-any-friend)). From Round 3 on, the testers are the team's friends (students) on their own devices.

| Round | Testers | Really finished | Median time ¹ | Ease (1–5) ² | Biggest finding |
|:---:|---|:---:|---:|---:|---|
| **3** | 1 friend | 0 of 1 | – | 2.0 | Gave up on the create page after 57 s |
| **4** | 7 friends, 9 sessions | **8 of 9** | 32 s | 4.5 | *Open dashboard* skipped right past the dashboard |
| **5** | 4 new friends, 1 on a phone | **3 of 4** | 18 s | 3.5 | Our own hint sent a tester to a site they didn't know |
| **6** | no testers | – | – | – | Closed empty; its fixes carry into Round 7 |
| **7** | 3 testers, all on phones | **2 of 3** + 1 *thought done* | 72 s | 4.0 | On a phone, the task bar got in the way |
| **8** | 3 friends, all on phones | **2 of 3** + 1 *thought done* | 22 s | 3.7 | One tester again stopped at *Test created* |

<sub>¹ Only testers who really finished. &nbsp;² Average of every rating given in the round, including from testers who gave up; Round 4 leaves out the false success described below.</sub>

### What each round changed

**After Round 3.** The only tester gave up on the create page after 57 s and left no comment. Our guess: a first-time visitor has no prototype link at hand.<br>
→ **Changed:** a *No prototype yet?* hint, a **Fill in an example** button, and Bahasa Indonesia.

**After Round 4.** 5 of the 7 written comments said that clicking **Open dashboard** jumped straight to the rating page, so they never saw their dashboard; a sixth only saw it empty before being moved on.<br>
→ **Changed:** reaching the goal now stops the clock, the tester stays, and taps **Give feedback**. The task bar no longer covers the field you type in, the preview is framed as an example, the script-tag step is explained, and the task is in Indonesian.

**After Round 5.** One tester gave up: our own hint said "your campus site works", and they didn't know its address.<br>
→ **Changed:** the hint and the link error suggested `example.com`, `https://` is added where you can see it, the success-page field has an example, and on phones the task bar is smaller and can be hidden. Later that day the example moved to StudyNook: `example.com` has no FirstTest script, so its testers got no task bar.

**After Round 7** (same task as Round 5). *Fill in an example* took one tester 15 s. Another saw *Test created*, pressed *I'm done* and never opened the dashboard: *Thought done* caught it, where it would once have counted as finished. All three had trouble with the task bar on a phone: two said it covered a field or button, the third that *Hide* only made it smaller.<br>
→ **Changed:** *Open dashboard* is now the first button on the result card. On a phone, *Hide* shrinks the bar to a small pill, and each new tester starts with the task in view. The result card says testers only see the task bar on a site you can edit (one tester used Wikipedia; FirstTest doesn't check the site itself), and "prototype" is explained. Round 8 tested these changes.

**After Round 8** (same task, all three on phones). 2 of 3 finished again, and one tester again pressed *I'm done* at *Test created*, even with *Open dashboard* as the first button. Another said the link hint ("must be a site you can edit") clashed with a task that said "any website", and a third only met the "can't edit that site?" warning after the test existed.<br>
→ **Changed:** the result card now says *Test created — one step left*; the "can't edit this site?" note shows under the link field before the test is created; the link hint no longer says "must"; a field tapped near the bottom is lifted clear of the task bar; the comment box counts to 500; and the result card has one *Open dashboard* button fewer. Not re-tested with people yet.

Two Round 5 testers confirmed fixes from Round 4: the script-tag explainer helped, the dashboard no longer disappears, and the **Give feedback** button is easy to tap on a phone.

### Testing also caught our own mistakes

| Mistake | What happened | Fix |
|---|---|---|
| **A success rule that matched too much** | In Round 4 the dashboard said **9 of 9** finished. One tester had only opened the sample dashboard, and its address matched our success rule (`/d/`). | The real *Open dashboard* link carries a marker (`created=1`). A new round can change the success page, and that change is written into the round's note. |
| **"I'm done" that wasn't** | Pressing *I'm done* before reaching the success page still counted as finished. | It is now **Thought done**: not counted as finished, and shown on the dashboard at the page where the tester stopped. |
| **An example with no script** | *Fill in an example* pointed at `example.com`, which has no FirstTest script, so testers got no task bar and no way to finish. | The example is StudyNook, which has the script. A tester who comes back without a task bar can end the task on the intro page, and the dashboard says when nothing came back from the prototype. |
| **A recording slip found by Round 7** | The *thought done* session was saved with a final "gave up" event, so its step list ended in "Gave up". | The event is now "I'm done", and sessions saved before the fix are read correctly. |
| **Typing that looks like hesitation** | In Round 5 the top fix was "make *Create test* easier to find", because people "paused" 9 s before clicking it. They were filling in the form. | Not fixable without recording keystrokes, which FirstTest never does. We treat it as a known limit, not a finding. |

> [!NOTE]
> **Read this as a hallway test, not a study.** The testers are friends of the team and the rounds are small. Some took it more than once: two Round 4 friends did it twice, and the Round 3 tester and one Round 7 tester may be repeats (similar first names). Times come from FirstTest's own clock, and the medians of Rounds 7 and 8 are of two sessions each (Round 7's includes a link typed by hand).
>
> **Evidence:** [every session, anonymised, with the round notes](evidence/2026-12-12-real-rounds-3-5.md) · [FirstTest's own export of this test, unedited](evidence/2026-12-12-firsttest-export-ibg8pgei.md)

---

## Why not Hotjar or Clarity?

Analytics show what your traffic did. FirstTest shows whether five people could finish one task.

| | **FirstTest** | **Session analytics**<br>([Hotjar](https://www.hotjar.com), [Microsoft Clarity](https://clarity.microsoft.com)) |
|---|:---:|:---:|
| Works before you have users | ✅ you send the link to five people | ❌ needs visitors |
| No account needed to run a test | ✅ for builder and testers | ❌ |
| One task, finished or not, for each tester | ✅ | ❌ |
| Compares Round 1 vs Round 2 after a fix | ✅ with your note on what changed | ❌ |
| Writes your "what we learned" section | ✅ Markdown export | ❌ |
| Heatmaps and session video | ❌ clicks, pages and pauses only | ✅ |

Hotjar and Clarity are the right tools once a site has traffic: they show patterns across many visitors. A student prototype the week before demo day has no traffic. It has five friends and a deadline. FirstTest asks each of them one question: *could you do it?*

The closer cousins are research platforms like [Maze](https://maze.co) and [Lyssna](https://www.lyssna.com): full suites with accounts, participant panels and Figma prototype tests. FirstTest is the small version: free, no account, one task on the prototype you already built, with the round-over-round comparison and the write-up built in.

---

## Try it in 2 minutes

No account needed. Everything below runs on the live app.

<table>
<tr>
<th width="50%">🧪 As a tester (about 1 minute)</th>
<th width="50%">🛠️ As a builder (about 1 minute)</th>
</tr>
<tr>
<td valign="top">

1. Open [**/go/demo**](https://firsttest-omega-ten.vercel.app/go/demo), or press **Be a tester — 1 min** on the [home page](https://firsttest-omega-ten.vercel.app). Type a first name if you like, then press **Start the task**.
2. You land on **StudyNook**, a sample prototype that loads the same one-line `t.js` a builder pastes. Do the task: *Book a study room for tomorrow at 3 pm.* The bar at the bottom has **I'm done** and **Give up**. On a phone you can **Hide** it.
3. Reaching the **You're booked** page stops the clock. The bar says you reached the goal. Look around, then tap **Give feedback →**.
4. Pick how easy it was (1–5), add a comment if you like, and press **Send feedback**.
5. Press **See your session on the sample dashboard**. Your run is under **Visitors trying the sample**, tagged **you**. Expand it to see every click, page and pause.

<sub>The Round 1 → Round 2 numbers above your run come from 10 labelled fixture sessions, so every judge sees the same baseline.</sub>

</td>
<td valign="top">

6. Open [**/new**](https://firsttest-omega-ten.vercel.app/new), press **Fill in an example**, then **Create test**. You get a one-line script tag, a tester link and a private dashboard link.
7. The example points at StudyNook, which already loads the script, so you can skip step 1 of the card. Press **Try the tester link yourself**, do the task, then **Open dashboard**: your run is in Round 1 of your own test.
8. Back on the [sample dashboard](https://firsttest-omega-ten.vercel.app/d/demo?key=demo), open **Iteration log** and press **Copy Markdown**: that's the "What we learned" section for a README or Devpost.

</td>
</tr>
</table>

From source: `pnpm install && pnpm verify` (lint, typecheck, 66 unit tests, snippet bundle, production build).

---

## Watch the demo

<p align="center">
  <a href="https://youtu.be/eo7nHsAet0Q">
    <img src="docs/readme/video.png" width="100%" alt="FirstTest demo video on YouTube, 2 minutes 6 seconds: Did they actually finish?">
  </a>
  <br>
  <sub>Click to watch on YouTube (2:06): builder setup, a tester on a phone, the sample dashboard and its Round 2 comparison, what Rounds 4 and 7 with friends changed, and the TestSprite run. Made on 13 Dec, after Round 7.</sub>
</p>

---

## How it works

<sub>The screens in this section show the labelled <b>sample test</b> (fixture sessions, StudyNook), not real users.</sub>

### 1 · Write one task

Enter your prototype link, one plain-language task, and optionally the page that means "done" (e.g. `/thanks`). FirstTest gives you a one-line script tag, a tester link, and a private dashboard link. No login needed.

<img src="docs/readme/create.png" width="100%" alt="The Create a test form filled in for StudyNook, with a preview of the task bar testers will see">

### 2 · Testers try your real prototype

Testers open the link on any phone or laptop, with nothing to install. They land on your real prototype with a compact task bar at the bottom. FirstTest records clicks, page changes and timing, **never keystrokes or input values**. Reaching the success page stops the clock. The tester can look around, then taps **Give feedback** to rate how easy it was. FirstTest works in English and Bahasa Indonesia.

<img src="docs/readme/tester-flow.png" width="100%" alt="Four phone screens: the tester intro, the StudyNook prototype with the task bar, the You're booked success page, and the ease rating">

### 3 · See where they got stuck

Pure detectors find dead clicks, rage clicks and long pauses, and group them by element and page. They rank them by how many testers hit each one and turn the top ones into three rule-based fixes. Expand any tester row to see every step and their comment.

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

Ship your fix and start Round 2 with the same tester link. Write what you changed, and reword the task or the success page if you need to. Those changes are logged too. FirstTest compares finish rate, median time, dead clicks, rage clicks and ease across rounds. The **Iteration log** exports a ready-to-paste **"What we learned"** Markdown section.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/readme/round2.png" width="100%" alt="Round 2 dashboard: 2 of 5 finished in Round 1, 5 of 5 in Round 2, with the change for each metric">
      <br>
      <sub>Round 1 → Round 2 metric comparison (sample data)</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/readme/iteration-log.png" width="100%" alt="Iteration log comparing Round 1 and Round 2, with the Markdown export">
      <br>
      <sub>Iteration log with one-click Markdown export (sample data)</sub>
    </td>
  </tr>
</table>

---

## Other testing

Besides the friends above, FirstTest was checked by an AI QA run before any friend tried it, and by a third-party AI agent that wrote its own browser tests. Neither is a user study; both are labelled as AI.

### Experiment 01: AI QA, before any friend

On **12 Dec 2026**, we pointed FirstTest's own `/t.js` at its own `/new` page for two rounds. Each round was one AI QA session on a phone-sized screen.

| Round | Finished | Submits | Ease | Time | Takeaway |
|---|:---:|:---:|:---:|---:|---|
| **Round 1** | 1/1 | 2 | 3/5 | 51 s | Caught 4 real issues (below) |
| **Round 2 (fixed)** | 1/1 | 1 | 5/5 | 20 s | One clean pass after the fixes |

**Four issues caught in Round 1 and fixed before Round 2:**

- 🔒 **URL privacy leak:** full page addresses stored the private `?key=` of a newly created dashboard. Query values are now stripped (`?key=…` → `?key`) in both the snippet and the API.
- 🖱️ **Rage-click false positive:** triple-clicking inside a text input to select text counted as rage. Clicks inside text fields no longer count.
- 🔗 **Strict URL input:** a bare domain without `https://` failed validation. `https://` is now added.
- 🚪 **Link you couldn't open:** the private dashboard link could be copied but not opened. It now has an **Open** button next to **Copy**.

<sub>A smoke test, not a user study: one AI QA session per round, and the times include the agent's own delays. Friends took over from Round 3. Evidence: <a href="evidence/2026-12-12-experiment-01.md">the write-up</a> · <a href="evidence/2026-12-12-experiment-01-iteration-log.md">FirstTest's own export</a>.</sub>

### TestSprite: an AI agent's end-to-end run

We also pointed [TestSprite](https://www.testsprite.com/), a third-party AI testing agent, at the live app (12 Dec, 20:18 WIB). It wrote and ran its own browser tests from the UI: **10 cases, 9 passed, 1 blocked, 0 failed**. These are automated tests run by an AI agent, not people; desktop Chromium only.

| Area | What it checked | Result |
|---|---|---|
| Landing & sample | Links to the sample and to /new; the EN ↔ ID switch stays across pages. A visitor's run shows as theirs and doesn't change the sample's numbers | ✅ 2 passed |
| Tester | Reaching the success page is recorded as finished; giving up is recorded with the page they quit on; feedback needs an ease rating | ✅ 3 passed |
| Tester | *I'm done* before the success page is not counted as finished | ⏸️ **Blocked**: the feedback page correctly said "You pressed 'I'm done'", but the agent couldn't find its way back to the private dashboard to check the count. That part is covered by unit tests. |
| Create a test | The built-in example creates a test whose dashboard opens on Round 1; the form flags bad fields and adds `https://` | ✅ 2 passed |
| Dashboard & rounds | Round 2 (with a reworded task) is compared with Round 1 and exported to Markdown; a wrong or missing key shows nothing | ✅ 2 passed |

<sub>Evidence: <a href="evidence/2026-12-12-testsprite-e2e.md">the run, case by case, with the blocked case explained</a>.</sub>

---

## Evidence

Every test result in this README comes from one of these files. Tester names and dashboard keys are left out.

| What it backs | File |
|---|---|
| Every friend session in Rounds 3–8: outcome, time, rating, paraphrased comment, round notes | [real-rounds-3-5.md](evidence/2026-12-12-real-rounds-3-5.md) |
| FirstTest's own Markdown export of the dogfood test (Rounds 1–7), unedited | [firsttest-export-ibg8pgei.md](evidence/2026-12-12-firsttest-export-ibg8pgei.md) |
| Experiment 01: the recorded events of both AI QA rounds and the four fixes | [experiment-01.md](evidence/2026-12-12-experiment-01.md) · [its export](evidence/2026-12-12-experiment-01-iteration-log.md) |
| Findings 01–05 from building, and the 375 px page-width check | [what-testing-changed.md](evidence/2026-12-12-what-testing-changed.md) |
| The TestSprite run, case by case, with the blocked case explained | [testsprite-e2e.md](evidence/2026-12-12-testsprite-e2e.md) |
| Live API checks and a recorded tester flow on production | [backend-live-smoke.md](evidence/2026-12-12-backend-live-smoke.md) |
| The snippet recording a prototype on another origin | [cross-origin-check.md](evidence/2026-12-12-cross-origin-check.md) |

---

## What's real vs sample

| Part | Status | Details |
|---|---|---|
| Web app UI (`/`, `/new`, `/go/[id]`, `/d/[id]`, `/d/[id]/log`) | 🟢 **Live** | Next.js App Router on Vercel, in English and Bahasa Indonesia. |
| Embeddable snippet `/t.js` (15 KB) | 🟢 **Live** | Built from `snippet/t.ts` + `lib/recorder.ts`. StudyNook (`/demo-app`) loads the same one-line snippet a builder pastes. |
| API (`app/api/**`) + Postgres (Neon) | 🟢 **Live** | 9 REST endpoints; dashboard keys stored only as SHA-256 hashes. [Live smoke check](evidence/2026-12-12-backend-live-smoke.md). |
| Testing of FirstTest itself | 🟢 **Real people** | Rounds 3–8: 20 sessions from the team's friends (Round 6 had none). Rounds 1–2 were AI QA. |
| Cross-origin recording | 🔵 **Checked** | A plain HTML prototype ([`examples/plain-html/`](examples/plain-html/)) on `localhost:5173` recorded into production. Not yet tested on someone else's project. |
| End-to-end tests on the live app | 🔵 **Checked (AI agent)** | TestSprite: 10 generated browser tests, 9 passed, 1 blocked, 0 failed. |
| Public sample test (`demo`) | 🟡 **Sample fixture** | Its metrics come only from 10 labelled fixture sessions (`mocks/sample-test.ts`). Visitor runs appear in a separate card, with other visitors' names and comments hidden. Read-only: no new rounds. |
| AI-written "Top 3 fixes" | ⚪ **Not yet** | Rule-based fixes from the recorded stuck points work now. |

---

## Honest limits

- **Clicks, pages and timing only:** no session video and no heatmap images.
- **Privacy by design:** never records keystrokes, input values or URL query values. Because of that, **time spent typing looks like a pause** to the detectors.
- **Success rules match text in the URL.** Pick a page only finishers reach (or a marker like `created=1`). A loose rule (`/d/`) counted one false success in our own Round 4.
- **Small-sample hallway signal:** five testers find the big blockers, not subtle statistical differences.
- **Script tag required:** your prototype must let you add a `<script>` tag.
- **Constant animations:** any DOM change within 1 s counts as a response to a click, so a page that animates all the time can hide dead clicks.

---

## Architecture

| Path | Responsibility |
|---|---|
| `snippet/t.ts`, `lib/recorder.ts` → `public/t.js` | Vanilla-TS recorder and floating task bar (a 15 KB IIFE bundled with esbuild). |
| `lib/metrics.ts` | Pure detectors for dead clicks, rage clicks, long pauses, stuck points and round metrics. |
| `lib/sample-view.ts`, `lib/url.ts`, `lib/report.ts` | Keeps sample visitors separate, strips URL query values, and generates the Markdown iteration log. |
| `app/api/**`, `lib/server/` | 9 REST endpoints, input validation (including round changes), CORS helpers, and a plain-SQL Neon Postgres store. |
| `app/`, `components/lang.tsx`, `proxy.ts` | Pages (landing, `/new`, `/go/[id]`, `/d/[id]`, `/d/[id]/log`, StudyNook `/demo-app`) and the English/Indonesian switch (`?lang=id`, cookie, browser language). |
| `mocks/sample-test.ts` | The labelled 10-session fixture behind the sample story. |
| `tests/` | 66 Vitest unit tests in 7 suites (`metrics`, `validate`, `url`, `sample-view`, `report`, `recorder`, `sample-i18n`). |
| `examples/plain-html/` | A standalone HTML prototype used to check the snippet across origins. |

---

## Run locally

**Option A · Mock mode (no database)**

```bash
pnpm install
cp .env.example .env.local   # keep NEXT_PUBLIC_USE_MOCK=true
pnpm dev                     # http://localhost:3000 (also bundles public/t.js)
```

**Option B · Full stack (with Neon Postgres).** Set `DATABASE_URL` and `NEXT_PUBLIC_USE_MOCK=false` in `.env.local` (see [`.env.example`](.env.example)), then run:

```bash
pnpm db:migrate              # create tables and seed the sample test
pnpm db:reset-sample         # reset the sample test back to fixture data
pnpm dev                     # http://localhost:3000
```

**Verify everything**

```bash
pnpm verify                  # eslint + typecheck (next typegen + tsc) + 66 Vitest tests + snippet build + next build
```

GitHub Actions runs the same checks:

| Workflow | When | What |
|---|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | every push to `main` and every pull request | lint, typecheck, unit tests and the production build, in mock mode (no database, no secrets) |
| [`vercel-preview.yml`](.github/workflows/vercel-preview.yml) | every pull request | `vercel build`, then deploys that build as a **preview** (never production) and smoke-tests it, once the `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` secrets are added. They aren't yet, so today the job only says so and passes |
| [`live-smoke.yml`](.github/workflows/live-smoke.yml) | every 6 hours, or by hand | GET-only check that the live app, the snippet and the sample answer, and that a wrong dashboard key is refused |

---

## Prior work, credits & team

- **Built during the event:** created from scratch during the Silicon Valley Buildathon (planning started 11 Dec 2026; first commit `c027686` on 12 Dec 2026).
- **Reused libraries & infrastructure:** Next.js (`create-next-app`), Tailwind CSS, `lucide-react`, Geist fonts, `clsx`, `tailwind-merge`, `@neondatabase/serverless`, `esbuild`, Vitest, `tsx`, and Neon Postgres (free plan via the Vercel Marketplace).
- **AI assistance & demo media:** built with help from an AI coding assistant (Claude Code). The demo video's narration is an AI voice (Kokoro TTS) with generated background music. README screenshots are captured from the live app.
- **Testers:** friends of the team who volunteered for Rounds 3–8. Their names are not published.
- **Testing tools:** [TestSprite](https://www.testsprite.com/) (AI testing agent) generated and ran the end-to-end tests described above; Vitest runs the unit tests.
- **Team (two students):**
  - **Bagus Ardin Prayoga** ([@bagusardin25](https://github.com/bagusardin25)): product concept, UX and visual design, frontend and backend, the `t.js` recorder, running the test rounds, and the demo video.
  - **Grady Lu** ([Devpost](https://devpost.com/freddy-tama)): shaped the idea with Bagus at the start and helped recruit friends to test FirstTest.

## License

[MIT](LICENSE) © 2026 Bagus Ardin Prayoga and Grady Lu
