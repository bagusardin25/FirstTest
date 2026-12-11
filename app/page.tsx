import { ArrowRight, Check, Minus } from "lucide-react";
import Link from "next/link";
import { RoundCompare } from "@/components/round-compare";
import { SiteFooter, SiteHeader } from "@/components/site";
import { TaskBarDemo } from "@/components/task-bar-demo";
import { TestingLog } from "@/components/testing-log";
import { ButtonLink, Card, SampleBadge } from "@/components/ui/primitives";
import { Tape, TapeStrip } from "@/components/ui/tape";
import { fmtDuration } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { buildDetail } from "@/lib/metrics";
import { sampleRounds, sampleSessions, sampleTest } from "@/mocks/sample-test";

const SNIPPET = `<script src="${SITE_URL}/t.js"
        data-firsttest="k3v9q2ma" defer></script>`;

export default function Home() {
  const { metricsByRound } = buildDetail(sampleSessions, sampleRounds);
  const [r1, r2] = metricsByRound;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero: the outcome is visible before any scrolling */}
        <div className="ruled-paper">
        <section className="mx-auto grid max-w-6xl gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-14 lg:pt-16">
          <div className="stagger min-w-0 max-w-xl">
            <Tape as="p">For student &amp; indie builders</Tape>
            <h1 className="mt-3 text-[2.05rem] leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">
              Watch five friends try your prototype. Fix what they trip on.
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft text-pretty">
              Paste one script tag, write one task, send a link. FirstTest records clicks, pages and pauses — then shows
              who finished, where they got stuck, and <span className="mark [--mark-delay:650ms]">what changed after your fix</span>.
            </p>
            {/* Phones: show the outcome before the fold; desktop shows the full card beside the copy */}
            <Link
              href="/d/demo?key=demo"
              className="mt-6 flex items-center gap-3 rounded-xl border border-line bg-surface p-3 shadow-[var(--shadow-card)] lg:hidden"
              aria-label={`Sample result: Round 1, ${r1.finished} of ${r1.testers} finished. Round 2 after one fix, ${r2.finished} of ${r2.testers} finished. Open the sample dashboard.`}
            >
              <span className="grid min-w-0 flex-1 grid-cols-[auto_auto_auto] items-baseline justify-start gap-x-3" aria-hidden>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">Round 1</span>
                <span />
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">Round 2</span>
                <span className="text-2xl font-semibold tracking-tight tabular">
                  {r1.finished}/{r1.testers}
                </span>
                <ArrowRight className="size-4 self-center text-muted" />
                <span className="text-2xl font-semibold tracking-tight tabular">
                  {r2.finished}/{r2.testers}
                  <span className="ml-1.5 text-sm font-normal text-muted">finished</span>
                </span>
              </span>
              <span className="grid justify-items-end gap-1 text-right" aria-hidden>
                <SampleBadge />
                <span className="font-mono text-xs text-ink-soft tabular">
                  {fmtDuration(r1.medianTimeMs)} → {fmtDuration(r2.medianTimeMs)}
                </span>
              </span>
            </Link>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-8">
              <ButtonLink href="/go/demo" size="lg">
                Be a tester — 1 min <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/new" size="lg" variant="secondary">
                Create a test
              </ButtonLink>
            </div>
            <p className="mt-3 text-sm text-muted">No signup. Testers install nothing.</p>
          </div>

          <Card className="rise-in relative min-w-0 p-5 [--d:180ms] [--mark-delay:900ms] [--tape-delay:520ms] sm:p-7">
            <TapeStrip className="-top-2.5 left-1/2 -translate-x-1/2 -rotate-2" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{sampleTest.name}</p>
                <p className="mt-0.5 text-sm text-muted">Task: “{sampleTest.task}”</p>
              </div>
              <SampleBadge />
            </div>
            <div className="mt-6">
              <RoundCompare before={r1} after={r2} round={sampleRounds[1]} />
            </div>
            <Link
              href="/d/demo?key=demo"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium underline decoration-line-strong underline-offset-4 hover:decoration-ink"
            >
              Open the sample dashboard <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </Card>
        </section>
        </div>

        {/* How it works: one numbered sequence, real artifacts instead of icon cards */}
        <section className="border-t border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div className="min-w-0">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">A hallway test in four steps</h2>
              <ol className="mt-8 grid gap-6">
                {[
                  ["Add one line", "Paste the script before </body>. It stays silent unless someone opens your tester link."],
                  ["Write one task", "“Sign up for the waitlist.” Optional: the URL that means they made it."],
                  ["Send the link to five people", "They do the task on your real prototype, with a small task bar at the bottom."],
                  ["Fix, then run Round 2", "Write what you changed. FirstTest compares the rounds and writes your “what we learned”."],
                ].map(([title, body], i) => (
                  <li key={title} className="reveal grid grid-cols-[2rem_1fr] gap-4">
                    <span className="flex size-8 items-center justify-center rounded-full border border-ink font-mono text-sm tabular" aria-hidden>
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium">{title}</p>
                      <p className="mt-1 text-ink-soft">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex min-w-0 flex-col gap-5">
              <div className="reveal">
                <Tape as="p" className="mb-3">Step 1 · your prototype</Tape>
                <pre className="overflow-x-auto rounded-xl border border-line bg-canvas p-4 font-mono text-[13px] leading-relaxed text-ink-soft">
                  <code>{SNIPPET}</code>
                </pre>
              </div>
              <div className="reveal">
                <Tape as="p" className="mb-3">Step 3 · what testers see — try it</Tape>
                <TaskBarDemo task={sampleTest.task} />
              </div>
            </div>
          </div>
        </section>

        {/* Positioning against what judges already know */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="reveal max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
            Analytics show what your traffic did. FirstTest shows whether five people could finish one task.
          </h2>
          <div className="reveal mt-8 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-[15px]">
              <thead>
                <tr className="border-b border-line text-sm text-muted">
                  <th className="py-2 pr-4 font-normal" scope="col"></th>
                  <th className="py-2 pr-4 font-medium text-ink" scope="col">FirstTest</th>
                  <th className="py-2 font-normal" scope="col">Session analytics (Hotjar, Clarity)</th>
                </tr>
              </thead>
              <tbody className="[&_tr]:border-b [&_tr]:border-line">
                {[
                  ["Works before you have users", true, false],
                  ["No account needed to run a test", true, false],
                  ["One task, pass or fail per tester", true, false],
                  ["Compares Round 1 vs Round 2 after a fix", true, false],
                  ["Writes your “what we learned” section", true, false],
                  ["Heatmaps and session video", false, true],
                ].map(([label, a, b]) => (
                  <tr key={label as string}>
                    <th scope="row" className="py-3 pr-4 font-normal text-ink-soft">{label}</th>
                    <td className="py-3 pr-4">{a ? <Check className="size-4 text-pass" aria-label="Yes" /> : <Minus className="size-4 text-muted" aria-label="No" />}</td>
                    <td className="py-3">{b ? <Check className="size-4 text-pass" aria-label="Yes" /> : <Minus className="size-4 text-muted" aria-label="No" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="reveal mt-6 max-w-2xl text-ink-soft">
            Closer cousins are research platforms like Maze and Lyssna: full suites with accounts, participant
            panels and Figma prototype tests. FirstTest is the small version for the week before demo day — free,
            no account, one task on the prototype you already built, with the Round 1 → Round 2 comparison and the
            write-up built in.
          </p>
        </section>

        {/* What testing changed while building FirstTest (real findings, each with a pointer to proof) */}
        <TestingLog />

        {/* Dogfooding (a lab-notebook entry, results only from real rounds) + honest limits */}
        <section className="border-t border-line">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
            <Card className="reveal relative min-w-0 p-5 sm:p-7">
              <TapeStrip className="-top-2.5 left-8 rotate-1" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Tape>Experiment 01</Tape>
                <span className="rounded-md border border-line-strong/50 bg-surface px-2 py-0.5 font-mono text-xs text-ink-soft">
                  2 rounds run · AI QA only
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">FirstTest, tested with FirstTest</h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-[8.5rem_1fr] sm:gap-x-4">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted sm:pt-1">Question</dt>
                <dd className="text-ink-soft">Can you set up a test on a phone without getting stuck — and where does it trip?</dd>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted sm:pt-1">Task for testers</dt>
                <dd className="text-ink-soft">“Create a test for any website and open its dashboard.” FirstTest’s own snippet records its own pages.</dd>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted sm:pt-1">We measure</dt>
                <dd className="text-ink-soft">Finished, retries, dead and rage clicks, ease 1–5, time.</dd>
              </dl>
              <div className="relative mt-5 overflow-x-auto">
                <table className="w-full min-w-[18rem] border-collapse text-left text-sm">
                  <caption className="sr-only">Experiment 01 results, from FirstTest’s exported Iteration Log.</caption>
                  <thead>
                    <tr className="border-b border-line-strong/40 font-mono text-[11px] uppercase tracking-wider text-muted">
                      <th scope="col" className="py-2 pr-3 font-normal">Round</th>
                      <th scope="col" className="py-2 pr-3 font-normal">Finished</th>
                      <th scope="col" className="py-2 pr-3 font-normal">Submits</th>
                      <th scope="col" className="py-2 pr-3 font-normal">Ease</th>
                      <th scope="col" className="py-2 font-normal">Time</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr]:border-b [&_tr]:border-line">
                    {[
                      ["Round 1", "1/1", "2", "3/5", "51 s"],
                      ["Round 2 · fixed", "1/1", "1", "5/5", "20 s"],
                    ].map(([round, finished, submits, ease, time]) => (
                      <tr key={round}>
                        <th scope="row" className="py-2.5 pr-3 font-medium">{round}</th>
                        <td className="py-2.5 pr-3 tabular text-ink-soft">{finished}</td>
                        <td className="py-2.5 pr-3 tabular text-ink-soft">{submits}</td>
                        <td className="py-2.5 pr-3 tabular text-ink-soft">{ease}</td>
                        <td className="py-2.5 tabular text-ink-soft">{time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-sm text-muted">
                Run on 12 Dec 2026 by an AI QA assistant on a phone-sized screen (tester name “AI QA run”) — one
                session per round, not outside users. Its times include the agent’s own delays, so read the time column
                as a rough signal. Round 2 repeated the same input after the fix, so it confirms the fixes rather than
                testing new people. Finished, ease and time come from FirstTest’s exported Iteration Log; submits are
                counted from the recorded events. The four findings are rows 06–09 of the build log above.
              </p>
            </Card>
            <div className="reveal min-w-0 lg:pt-4">
              <h2 className="text-2xl font-semibold tracking-tight">Honest limits</h2>
              <ul className="mt-3 grid gap-2 text-ink-soft">
                <li>• No screen video or heatmap images — clicks, pages and timing only.</li>
                <li>• Never records keystrokes or what testers type. Page addresses are saved without their query values (<code className="font-mono text-[13px]">?q=…</code> becomes <code className="font-mono text-[13px]">?q</code>).</li>
                <li>• Five testers find big problems, not small ones. It is a hallway test, not a study.</li>
                <li>• Your prototype must let you add a script tag.</li>
                <li>• Any change on the page counts as a response to a click, so pages that animate all the time can hide dead clicks.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
