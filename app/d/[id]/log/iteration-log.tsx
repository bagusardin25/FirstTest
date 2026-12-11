"use client";

import { ArrowLeft, CircleAlert, Download } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { useLang } from "@/components/lang";
import { RoundCompare } from "@/components/round-compare";
import { Button, ButtonLink, Card, CopyButton, SampleBadge, Skeleton } from "@/components/ui/primitives";
import { useTestDetail } from "@/components/use-test-detail";
import { fmtDuration, fmtTime } from "@/lib/format";
import { LOCALE, type Lang } from "@/lib/i18n";
import { iterationMarkdown } from "@/lib/report";
import { Tape } from "@/components/ui/tape";

const en = {
  loading: "Loading iteration log",
  loadFailed: "Couldn’t load the iteration log",
  goHome: "Go home",
  back: "Back to dashboard",
  title: "Iteration log",
  task: "Task:",
  round: (n: number) => `Round ${n}`,
  started: (when: string, sessions: number) => `started ${when} · ${sessions} sessions`,
  changed: "Changed: ",
  summary: (finished: number, testers: number, median: string, ease: string) =>
    `${finished} of ${testers} testers finished · median ${median} · ease ${ease}/5`,
  noTesters: "No testers yet in this round.",
  mdFor: "Markdown for README / Devpost",
  copyMd: "Copy Markdown",
  time: fmtTime,
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    loading: "Memuat log iterasi",
    loadFailed: "Log iterasi gagal dimuat",
    goHome: "Ke beranda",
    back: "Kembali ke dashboard",
    title: "Log iterasi",
    task: "Tugas:",
    round: (n) => `Ronde ${n}`,
    started: (when, sessions) => `dimulai ${when} · ${sessions} sesi`,
    changed: "Diubah: ",
    summary: (finished, testers, median, ease) =>
      `${finished} dari ${testers} penguji selesai · median ${median} · kemudahan ${ease}/5`,
    noTesters: "Belum ada penguji di ronde ini.",
    mdFor: "Markdown untuk README / Devpost",
    copyMd: "Salin Markdown",
    time: (iso) =>
      new Date(iso).toLocaleString(LOCALE.id, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
      }) + " UTC",
  },
};

export function IterationLog({ id, ownerKey }: { id: string; ownerKey: string }) {
  const lang = useLang();
  const t = COPY[lang];
  const { state } = useTestDetail(id, ownerKey);
  const md = useMemo(() => (state.status === "ready" ? iterationMarkdown(state.data, lang) : ""), [state, lang]);
  const back = `/d/${id}?key=${encodeURIComponent(ownerKey)}`;

  if (state.status === "loading")
    return (
      <div className="grid gap-4" aria-busy="true" aria-label={t.loading}>
        <Skeleton className="h-9 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  if (state.status === "error")
    return (
      <Card className="mx-auto max-w-lg p-6">
        <CircleAlert className="size-5 text-fail" aria-hidden />
        <h1 className="mt-3 text-xl font-semibold">{t.loadFailed}</h1>
        <p className="mt-2 text-ink-soft">{state.message}</p>
        <ButtonLink href="/" variant="secondary" className="mt-5">
          {t.goHome}
        </ButtonLink>
      </Card>
    );

  const { test, rounds, metricsByRound, sessions } = state.data;

  function download() {
    const blob = new Blob([md], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `firsttest-iteration-log-${test.id}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="stagger grid gap-8">
      <div>
        <Link href={back} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> {t.back}
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.title}</h1>
          {test.isSample && <SampleBadge />}
        </div>
        <p className="mt-1 text-ink-soft">
          {test.name} · {t.task} “{test.task}”
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        {/* human view: vertical lab-log of rounds */}
        <ol className="ruled-paper relative grid content-start gap-6 border-l border-line pl-6">
          {rounds.map((r, i) => {
            const m = metricsByRound.find((x) => x.roundNumber === r.number);
            const prev = metricsByRound.find((x) => x.roundNumber === r.number - 1);
            const count = sessions.filter((s) => s.roundNumber === r.number).length;
            return (
              <li key={r.number} className="relative">
                <span
                  className="absolute top-1 -left-[31px] flex size-4 items-center justify-center rounded-full border border-ink bg-surface font-mono text-[9px] tabular"
                  aria-hidden
                >
                  {r.number}
                </span>
                <p className="flex flex-wrap items-center gap-2">
                  <Tape>{t.round(r.number)}</Tape>
                  <span className="font-mono text-[11px] text-muted">
                    {t.started(t.time(r.startedAt), count)}
                  </span>
                </p>
                {i > 0 && r.changeNote && (
                  <p className="mt-2 text-[15px]">
                    <span className="text-muted">{t.changed}</span>
                    <span className="mark">{r.changeNote}</span>
                  </p>
                )}
                {m && m.testers > 0 ? (
                  prev && prev.testers > 0 ? (
                    <Card className="mt-3 p-4 sm:p-5">
                      <RoundCompare before={prev} after={m} />
                    </Card>
                  ) : (
                    <p className="mt-2 text-ink-soft tabular">
                      {t.summary(m.finished, m.testers, fmtDuration(m.medianTimeMs), String(m.avgEase ?? "—"))}
                    </p>
                  )
                ) : (
                  <p className="mt-2 text-sm text-muted">{t.noTesters}</p>
                )}
              </li>
            );
          })}
        </ol>

        {/* machine view: Markdown export */}
        <Card className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <p className="text-sm font-medium">{t.mdFor}</p>
            <div className="flex gap-2">
              <CopyButton value={md} label={t.copyMd} />
              <Button variant="secondary" size="sm" onClick={download}>
                <Download className="size-4" aria-hidden /> .md
              </Button>
            </div>
          </div>
          <pre className="max-h-[36rem] flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap text-ink-soft">
            {md}
          </pre>
        </Card>
      </div>
    </div>
  );
}
