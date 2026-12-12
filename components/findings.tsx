"use client";

import { Hourglass, MousePointerClick, Sparkles, Ban, Zap, Flag } from "lucide-react";
import { useLang } from "@/components/lang";
import { cn, fmtDuration } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import type { Fix, StuckKind, StuckPoint } from "@/lib/types";

const kindMeta: Record<StuckKind, { icon: typeof Zap; tone: string }> = {
  dead: { icon: MousePointerClick, tone: "text-ink bg-line/60" },
  rage: { icon: Zap, tone: "text-fail bg-fail-soft" },
  hesitation: { icon: Hourglass, tone: "text-pause bg-pause-soft" },
  gave_up: { icon: Ban, tone: "text-fail bg-fail-soft" },
  missed_goal: { icon: Flag, tone: "text-pause bg-pause-soft" },
};

const en = {
  kind: {
    dead: "Dead click",
    rage: "Rage clicks",
    hesitation: "Long pause",
    gave_up: "Gave up here",
    missed_goal: "Thought done",
  } as Record<StuckKind, string>,
  none: "Nobody got stuck in this round. Nice — try a harder task next.",
  quit: "Testers quit on this page",
  missed: "Pressed “I’m done” here, before the success page",
  paused: "Paused",
  before: "before",
  noFixes: "Fixes appear after your first tester finishes.",
  byAi: "Written by AI from the recorded sessions.",
  byRules: "Rule-based from the recorded sessions.",
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    kind: {
      dead: "Klik mati",
      rage: "Klik frustrasi",
      hesitation: "Jeda lama",
      gave_up: "Menyerah di sini",
      missed_goal: "Mengira selesai",
    },
    none: "Tidak ada yang tersangkut di ronde ini. Mantap — coba tugas yang lebih sulit berikutnya.",
    quit: "Penguji menyerah di halaman ini",
    missed: "Menekan “Selesai” di sini, sebelum halaman sukses",
    paused: "Jeda",
    before: "sebelum",
    noFixes: "Perbaikan muncul setelah penguji pertamamu selesai.",
    byAi: "Ditulis AI dari sesi yang direkam.",
    byRules: "Berbasis aturan, dari sesi yang direkam.",
  },
};

export function StuckPointList({ points, testers }: { points: StuckPoint[]; testers: number }) {
  const t = COPY[useLang()];
  if (!points.length)
    return <p className="py-6 text-sm text-muted">{t.none}</p>;
  return (
    <ol className="ruled">
      {points.map((p) => {
        const meta = kindMeta[p.kind];
        const Icon = meta.icon;
        const share = testers ? p.testers / testers : 0;
        return (
          <li key={`${p.kind}${p.selector}${p.url}`} className="grid gap-2 py-3 sm:grid-cols-[9.5rem_1fr_7rem] sm:items-center sm:gap-4">
            <span className={cn("inline-flex w-fit items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium", meta.tone)}>
              <Icon className="size-3.5" aria-hidden />
              {t.kind[p.kind]}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px]">
                {p.kind === "gave_up" ? (
                  <>{t.quit}</>
                ) : p.kind === "missed_goal" ? (
                  <>{t.missed}</>
                ) : p.kind === "hesitation" ? (
                  <>
                    {t.paused} <span className="tabular">{fmtDuration(p.medianPauseMs ?? null)}</span> {t.before}{" "}
                    <span className="font-medium">“{p.label}”</span>
                  </>
                ) : (
                  <span className="font-medium">“{p.label}”</span>
                )}
              </p>
              <p className="truncate font-mono text-xs text-muted">{p.url}</p>
            </div>
            <div className="flex items-center gap-2 sm:justify-end">
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-line" aria-hidden>
                <div className="bar-grow h-full rounded-full bg-ink" style={{ width: `${Math.round(share * 100)}%` }} />
              </div>
              <span className="font-mono text-xs text-ink-soft tabular">
                {p.testers}/{testers}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function FixList({ fixes }: { fixes: Fix[] }) {
  const t = COPY[useLang()];
  if (!fixes.length)
    return <p className="py-4 text-sm text-muted">{t.noFixes}</p>;
  return (
    <ol className="grid gap-4">
      {fixes.map((f, i) => (
        <li key={`${i}-${f.title}`} className="grid grid-cols-[1.75rem_1fr] gap-3">
          <span className="flex size-7 items-center justify-center rounded-full border border-ink font-mono text-sm tabular" aria-hidden>
            {i + 1}
          </span>
          <div className="grid gap-1">
            <p className="font-medium leading-snug">{f.title}</p>
            <p className="text-sm text-muted">{f.evidence}</p>
            <p className="text-sm text-ink-soft">{f.suggestion}</p>
          </div>
        </li>
      ))}
      <li className="flex items-center gap-1.5 pl-10 text-xs text-muted">
        <Sparkles className="size-3.5" aria-hidden />
        {fixes[0].source === "ai" ? t.byAi : t.byRules}
      </li>
    </ol>
  );
}
