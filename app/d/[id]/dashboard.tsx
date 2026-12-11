"use client";

import { ArrowRight, CircleAlert, FileText, Link2, Plus, RotateCw } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { StuckPointList, FixList } from "@/components/findings";
import { Tape } from "@/components/ui/tape";
import { SessionRow, TimelineAxis, TimelineLegend } from "@/components/session-timeline";
import { Button, ButtonLink, Card, CopyButton, CopyField, Field, SampleBadge, Skeleton, Textarea } from "@/components/ui/primitives";
import { useTestDetail } from "@/components/use-test-detail";
import { links, startRound, USE_MOCK } from "@/lib/api";
import { cn, delta, fmtDuration, fmtPct } from "@/lib/format";
import { heuristicFixes } from "@/lib/metrics";
import type { RoundMetrics, TestDetail } from "@/lib/types";

function Metric({
  label,
  value,
  sub,
  change,
  good,
}: {
  label: string;
  value: string;
  sub?: string;
  change?: string;
  good?: boolean | null;
}) {
  return (
    <div className="min-w-0 px-4 py-4 sm:px-5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-tight tabular">{value}</dd>
      <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-xs tabular">
        {sub && <span className="text-muted">{sub}</span>}
        {change && change !== "—" && (
          <span className={cn("font-mono", good === true ? "text-pass" : good === false ? "text-fail" : "text-muted")}>
            {change}
          </span>
        )}
      </dd>
    </div>
  );
}

function MetricsRow({ m, prev }: { m: RoundMetrics; prev?: RoundMetrics }) {
  return (
    <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-6 [&>*]:bg-surface">
      <Metric
        label="Finished the task"
        value={`${m.finished}/${m.testers}`}
        sub={fmtPct(m.successRate)}
        change={prev ? delta(prev.successRate, m.successRate, "pct-points") : undefined}
        good={prev ? (m.successRate === prev.successRate ? null : m.successRate > prev.successRate) : null}
      />
      <Metric
        label="Median time"
        value={fmtDuration(m.medianTimeMs)}
        sub="of finishers"
        change={prev ? delta(prev.medianTimeMs, m.medianTimeMs, "relative") : undefined}
        good={prev && prev.medianTimeMs !== null && m.medianTimeMs !== null ? m.medianTimeMs < prev.medianTimeMs : null}
      />
      <Metric
        label="Rage clicks"
        value={String(m.rageClicksPerTester)}
        sub="per tester"
        change={prev ? delta(prev.rageClicksPerTester, m.rageClicksPerTester, "absolute") : undefined}
        good={prev ? (m.rageClicksPerTester === prev.rageClicksPerTester ? null : m.rageClicksPerTester < prev.rageClicksPerTester) : null}
      />
      <Metric
        label="Dead clicks"
        value={String(m.deadClicksPerTester)}
        sub="per tester"
        change={prev ? delta(prev.deadClicksPerTester, m.deadClicksPerTester, "absolute") : undefined}
        good={prev ? (m.deadClicksPerTester === prev.deadClicksPerTester ? null : m.deadClicksPerTester < prev.deadClicksPerTester) : null}
      />
      <Metric
        label="Long pauses"
        value={String(m.hesitationsPerTester)}
        sub="per tester"
        change={prev ? delta(prev.hesitationsPerTester, m.hesitationsPerTester, "absolute") : undefined}
        good={prev ? (m.hesitationsPerTester === prev.hesitationsPerTester ? null : m.hesitationsPerTester < prev.hesitationsPerTester) : null}
      />
      <Metric
        label="Ease rating"
        value={m.avgEase === null ? "—" : `${m.avgEase}/5`}
        sub="self-reported"
        change={prev ? delta(prev.avgEase, m.avgEase, "absolute") : undefined}
        good={prev && prev.avgEase !== null && m.avgEase !== null ? (m.avgEase === prev.avgEase ? null : m.avgEase > prev.avgEase) : null}
      />
    </dl>
  );
}

function NewRoundPanel({
  next,
  onCancel,
  onDone,
  testId,
  ownerKey,
}: {
  next: number;
  onCancel: () => void;
  onDone: (n: number) => void;
  testId: string;
  ownerKey: string;
}) {
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (note.trim().length < 10) {
      setErr("Write one sentence about what you changed — it becomes part of your iteration log.");
      return;
    }
    setBusy(true);
    try {
      const r = await startRound(testId, ownerKey, note.trim());
      onDone(r.number);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not start the round.");
      setBusy(false);
    }
  }
  return (
    <Card className="rise-in p-5">
      <form onSubmit={submit} className="grid gap-4">
        <Field
          label={`What did you change before Round ${next}?`}
          htmlFor="change-note"
          error={err ?? undefined}
          hint="Testers in the new round use the same link. Results are kept per round."
        >
          <Textarea
            id="change-note"
            autoFocus
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Made the date chips clickable and moved “Book” above the fold on phones."
            invalid={!!err}
          />
        </Field>
        <div className="flex gap-2">
          <Button type="submit" loading={busy}>
            Start Round {next}
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}

function Results({ data, ownerKey, reload }: { data: TestDetail; ownerKey: string; reload: () => void }) {
  const { test, rounds, sessions, analyses, metricsByRound, stuckPoints } = data;
  const latestWithData = [...metricsByRound].reverse().find((m) => m.testers > 0)?.roundNumber ?? test.currentRound;
  const [selected, setSelected] = useState<number>(latestWithData);
  const [panel, setPanel] = useState(false);
  const { testerLink } = links(test.id, ownerKey);

  const m = metricsByRound.find((x) => x.roundNumber === selected) ?? metricsByRound[0];
  const prev = metricsByRound.find((x) => x.roundNumber === selected - 1);
  const round = rounds.find((r) => r.number === selected);
  const roundSessions = sessions.filter((s) => s.roundNumber === selected);
  const points = stuckPoints.filter((p) => p.roundNumber === selected).slice(0, 6);
  const fixes = useMemo(
    () =>
      selected === latestWithData && data.fixes.length ? data.fixes : heuristicFixes(stuckPoints, m),
    [selected, latestWithData, data.fixes, stuckPoints, m],
  );
  const scale = Math.max(30000, ...analyses.map((a) => a.durationMs)) * 1.04;
  const byId = new Map(analyses.map((a) => [a.sessionId, a]));

  return (
    <div className="stagger grid gap-5">
      {/* header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Tape>Dashboard</Tape>
            {test.isSample && <SampleBadge />}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance">{test.name}</h1>
          <p className="mt-1 text-ink-soft">Task: “{test.task}”</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton value={testerLink} label="Copy tester link" />
          <ButtonLink href={`/d/${test.id}/log?key=${encodeURIComponent(ownerKey)}`} variant="secondary" size="sm">
            <FileText className="size-4" aria-hidden /> Iteration log
          </ButtonLink>
          {/* the shared sample is read-only once it lives in the real database */}
          {!panel && !(test.isSample && !USE_MOCK) && (metricsByRound.find((x) => x.roundNumber === test.currentRound)?.testers ?? 0) > 0 && (
            <Button size="sm" onClick={() => setPanel(true)}>
              <Plus className="size-4" aria-hidden /> Start Round {test.currentRound + 1}
            </Button>
          )}
        </div>
      </div>

      {panel && (
        <NewRoundPanel
          next={test.currentRound + 1}
          testId={test.id}
          ownerKey={ownerKey}
          onCancel={() => setPanel(false)}
          onDone={(n) => {
            setPanel(false);
            setSelected(n);
            reload();
          }}
        />
      )}

      {/* round switcher */}
      <div role="tablist" aria-label="Rounds" className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none]">
        {rounds.map((r) => {
          const rm = metricsByRound.find((x) => x.roundNumber === r.number);
          const active = r.number === selected;
          return (
            <button
              key={r.number}
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(r.number)}
              className={cn(
                "-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-3 py-2.5 text-sm whitespace-nowrap transition-colors duration-150",
                active ? "border-ink font-medium text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              Round {r.number}
              <span className="rounded bg-line/70 px-1.5 font-mono text-[11px] text-ink-soft tabular">{rm?.testers ?? 0}</span>
            </button>
          );
        })}
      </div>

      {m.testers === 0 ? (
        <Card className="grid gap-5 p-6 sm:p-8">
          <div>
            <Tape as="p">Round {selected} · no testers yet</Tape>
            <h2 className="mt-3 text-xl font-semibold">Send your tester link to five people</h2>
            <p className="mt-1 max-w-xl text-ink-soft">
              Sessions appear here a few seconds after each tester finishes.{" "}
              {round?.changeNote && (
                <>
                  This round measures your change: <span className="mark">{round.changeNote}</span>
                </>
              )}
            </p>
          </div>
          <div className="max-w-xl">
            <CopyField label="Tester link" value={testerLink} />
          </div>
          <div>
            <Button variant="secondary" size="sm" onClick={reload}>
              <RotateCw className="size-4" aria-hidden /> Check for new sessions
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* one block: what changed between rounds + this round's numbers */}
          <Card className="overflow-hidden">
            {prev && prev.testers > 0 && (
              <div className="grid gap-2 border-b border-line px-4 py-3.5 sm:px-5 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-8">
                <p
                  className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 tabular"
                  aria-label={`Round ${prev.roundNumber}: ${prev.finished} of ${prev.testers} finished. Round ${m.roundNumber}: ${m.finished} of ${m.testers} finished.`}
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted" aria-hidden>
                    Round {prev.roundNumber}
                  </span>
                  <span className="text-2xl font-semibold tracking-tight text-ink-soft" aria-hidden>
                    {prev.finished}/{prev.testers}
                  </span>
                  <ArrowRight className="size-4 self-center text-muted" aria-hidden />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted" aria-hidden>
                    Round {m.roundNumber}
                  </span>
                  <span className="text-2xl font-semibold tracking-tight" aria-hidden>
                    {m.finished}/{m.testers}
                  </span>
                  <span className="text-sm text-muted" aria-hidden>
                    finished
                  </span>
                </p>
                {round?.changeNote && (
                  <p className="min-w-0 text-[15px] leading-relaxed">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted">What changed · </span>
                    <span className="mark">{round.changeNote}</span>
                  </p>
                )}
              </div>
            )}
            <MetricsRow m={m} prev={prev && prev.testers > 0 ? prev : undefined} />
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="stagger grid min-w-0 content-start gap-6">
              <Card className="p-5 sm:p-6">
                <h2 className="text-lg font-semibold">Where people got stuck</h2>
                <p className="text-sm text-muted">Grouped by element. Ranked by how many testers hit it.</p>
                <div className="mt-3">
                  <StuckPointList points={points} testers={m.testers} />
                </div>
              </Card>
              <Card className="p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">Sessions</h2>
                    <p className="text-sm text-muted">Each line is one tester, left to right in time.</p>
                  </div>
                  <TimelineLegend />
                </div>
                <div className="mt-4">
                  <TimelineAxis scale={scale} />
                  <ul className="ruled">
                    {roundSessions.map((s) => {
                      const a = byId.get(s.id);
                      return a ? <SessionRow key={s.id} session={s} analysis={a} scale={scale} /> : null;
                    })}
                  </ul>
                </div>
              </Card>
              {data.visitors && <VisitorSessions visitors={data.visitors} />}
            </div>
            <div className="stagger grid content-start gap-6">
              <Card className="p-5 sm:p-6">
                <h2 className="text-lg font-semibold">Top 3 fixes</h2>
                <p className="mb-4 text-sm text-muted">For Round {selected}, from what testers actually did.</p>
                <FixList fixes={fixes} />
              </Card>
              <Card className="p-5 sm:p-6">
                <h2 className="text-lg font-semibold">Your iteration log</h2>
                <p className="mt-1 text-sm text-ink-soft">
                  Round-by-round results and what you changed, as Markdown for your README or Devpost “What we
                  learned”.
                </p>
                <Link
                  href={`/d/${test.id}/log?key=${encodeURIComponent(ownerKey)}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                >
                  Open iteration log <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </Card>
              <Card className="p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <Link2 className="size-4" aria-hidden /> Tester link
                </h2>
                <p className="mt-1 mb-3 text-sm text-ink-soft">Same link for every round.</p>
                <CopyField label="Link" value={testerLink} />
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** Public sample only: sessions from people trying StudyNook, kept apart from the fixture story. */
function VisitorSessions({ visitors }: { visitors: NonNullable<TestDetail["visitors"]> }) {
  const { sessions, analyses, total, you } = visitors;
  const byId = new Map(analyses.map((a) => [a.sessionId, a]));
  const scale = Math.max(30000, ...analyses.map((a) => a.durationMs)) * 1.04;
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Visitors trying the sample</h2>
      <p className="text-sm text-muted">
        Recorded live from people who tried StudyNook. Not counted in the numbers above, so the sample story stays the
        same for everyone. Names and comments show only on your own session.
      </p>
      {sessions.length ? (
        <div className="mt-4">
          <TimelineAxis scale={scale} />
          <ul className="ruled">
            {sessions.map((s) => {
              const a = byId.get(s.id);
              return a ? <SessionRow key={s.id} session={s} analysis={a} scale={scale} you={s.id === you} /> : null;
            })}
          </ul>
          {total - (you ? 1 : 0) > sessions.length - (you ? 1 : 0) && (
            <p className="mt-3 text-sm text-muted">
              Showing the latest {sessions.length - (you ? 1 : 0)} of {total - (you ? 1 : 0)} other visitors.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink-soft">
          No visitors yet.{" "}
          <Link href="/go/demo" className="underline underline-offset-2">
            Try it as a tester
          </Link>{" "}
          — your session shows up here.
        </p>
      )}
    </Card>
  );
}

export function Dashboard({ id, ownerKey, you }: { id: string; ownerKey: string; you?: string }) {
  const { state, reload } = useTestDetail(id, ownerKey, you);

  if (state.status === "loading")
    return (
      <div className="grid gap-6" aria-busy="true" aria-label="Loading dashboard">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );

  if (state.status === "error")
    return (
      <Card className="mx-auto max-w-lg p-6">
        <CircleAlert className="size-5 text-fail" aria-hidden />
        <h1 className="mt-3 text-xl font-semibold">
          {state.code === 403 ? "This dashboard link is incomplete" : state.code === 404 ? "Test not found" : "Couldn’t load the dashboard"}
        </h1>
        <p className="mt-2 text-ink-soft">
          {state.code === 403
            ? "Dashboard links carry a private key (…?key=…). Open the full link you saved when you created the test."
            : state.code === 404
              ? "Check the link — or create a new test."
              : state.message}
        </p>
        <div className="mt-5 flex gap-2">
          {state.code === 0 && (
            <Button variant="secondary" onClick={reload}>
              <RotateCw className="size-4" aria-hidden /> Try again
            </Button>
          )}
          <ButtonLink href="/new" variant="secondary">
            Create a test
          </ButtonLink>
        </div>
      </Card>
    );

  return <Results data={state.data} ownerKey={ownerKey} reload={reload} />;
}
