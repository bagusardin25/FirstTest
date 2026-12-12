# Automated end-to-end run on the live app: TestSprite (12 Dec 2026)

[TestSprite](https://www.testsprite.com/) is a third-party AI testing agent. We pointed it at the live app; it wrote its own browser tests (Playwright, headless Chromium) from the UI, ran them, and produced a PDF report. This page summarises that report. **These are automated tests written and run by an AI agent, not people.**

- **Target:** https://firsttest-omega-ten.vercel.app (production), the build deployed at ±19:45 WIB on 12 Dec 2026 (commit `87b024a`, which carries the "Thought done", StudyNook-example and Indonesian-sample changes).
- **When:** the run's recording is stamped 13:18 UTC (20:18 WIB); the report was generated 13:42 UTC (20:42 WIB).
- **Environment:** desktop only, 1920×1080, headless Chromium. No phone, no Safari.
- **Result:** 10 test cases → **9 passed, 1 blocked, 0 failed.** The report's cover says "100% pass rate"; we count the blocked case separately. Its summary sentence says "8 passed tests", but its own tables list 9 passed; we count from the tables.
- **The PDF itself is not in the repository**: its video link carries a temporary access token issued to TestSprite. Everything below is taken from the PDF's tables and its blocked-case details.

## The 10 cases

| Area | Test case (TestSprite's wording, shortened) | Priority | Result |
|---|---|---|---|
| Landing & sample | Home page leads to the sample and the create page; the language switch (Bahasa Indonesia ↔ English) stays across pages | Low | Passed |
| Landing & sample | A visitor's run on the sample shows as theirs; the sample's Round 1 / Round 2 numbers stay the same and no new round can be started | Medium | Passed |
| Tester experience | Pressing **I'm done** before the success page is not counted as finished | Medium | **Blocked** (see below) |
| Tester experience | A tester who reaches the success page (StudyNook example) is recorded as finished, with name, comment and ease rating | High | Passed |
| Tester experience | Feedback cannot be sent without an ease rating | Medium | Passed |
| Tester experience | A tester who gives up is recorded as gave up, and the dashboard points at the page where they quit | High | Passed |
| Create a test | Create a test from the built-in example; the private dashboard opens on an empty Round 1 that survives a reload | High | Passed |
| Create a test | The form rejects empty input and a too-short task, field by field; a link without `https://` gets it added | Medium | Passed |
| Dashboard & rounds | Round 2 (with a change note and a reworded task) is compared with Round 1, and the iteration log's Markdown records both rounds and the change | High | Passed |
| Dashboard & rounds | A dashboard or iteration-log link without the private key, or with a wrong one, shows no test name, sessions or comments | High | Passed |

## The blocked case

*Pressing I'm done before the success page is not counted as finished.* The agent created a StudyNook test, started it as a tester, picked Tomorrow at 3:00 PM **without booking**, and pressed **I'm done**. It confirmed what the tester sees: the feedback page said **"You pressed 'I'm done'"** (not "Task finished"), and the rating was sent. It then pressed the browser's Back button four times looking for the private dashboard link, which is only shown on the page right after creating a test, and stopped there. So TestSprite did **not** check the dashboard side (that the session counts as "Thought done", not finished).

That side is covered elsewhere:
- unit tests: `tests/metrics.test.ts` › "“I’m done” before the success page (missed_goal)" (not counted as finished, shown as a stuck point, turned into a fix) and `tests/recorder.test.ts` › "“I’m done”";
- our own check on the live app the same evening: a tester session on StudyNook that pressed *I'm done* before booking was sent to the feedback page with `outcome=missed_goal` (done with a throwaway session id, so nothing was stored).

TestSprite classed the block as a navigation limit of the test, not an app problem.

## What this run does and doesn't show

- It shows the main flows work end to end on the live site for a first-time visitor: create a test, run it as a tester (finish, give up, rate), compare two rounds, export the log, and keep a dashboard private without its key.
- It doesn't show that people find FirstTest easy: an AI agent wrote and ran these tests. For people, see [Rounds 3–7 with friends](2026-12-12-real-rounds-3-5.md).
- It was desktop only. Phones were covered by our own checks at 375 px, by one Round 5 tester on a phone and, after this run, by three Round 7 testers on phones.

**Data note:** the run created its own tests in the production database (names like "QA early 2026-12-12") and added visitor runs to the public sample. Visitor runs on the sample are listed apart and never change the sample's numbers, which is one of the things this run checked.
