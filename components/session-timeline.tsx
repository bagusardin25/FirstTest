"use client";

import {
  Check,
  ChevronDown,
  CircleDashed,
  CirclePlay,
  CornerDownRight,
  Flag,
  Hourglass,
  Monitor,
  MousePointerClick,
  Smartphone,
  X,
  Zap,
} from "lucide-react";
import { useId, useState } from "react";
import { useLang } from "@/components/lang";
import { cn, fmtDuration } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { sessionSteps, type StepKind } from "@/lib/steps";
import type { Session, SessionAnalysis } from "@/lib/types";

const stepIcon: Record<StepKind, { icon: typeof Check; className: string }> = {
  start: { icon: CirclePlay, className: "text-muted" },
  nav: { icon: CornerDownRight, className: "text-muted" },
  click: { icon: MousePointerClick, className: "text-ink-soft" },
  dead: { icon: CircleDashed, className: "text-ink" },
  rage: { icon: Zap, className: "text-fail" },
  pause: { icon: Hourglass, className: "text-pause" },
  done: { icon: Check, className: "text-pass" },
  giveup: { icon: X, className: "text-fail" },
};

const secs = (ms: number) => `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0)}s`;

const pct = (t: number, scale: number) => `${Math.min(100, (t / scale) * 100)}%`;

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const en = {
  finished: "Finished",
  missedGoal: "Thought done",
  missedGoalTitle: "Pressed “I’m done” without reaching the success page",
  gaveUp: "Gave up",
  inProgress: "In progress",
  leftEarly: "Left early",
  legend: "Timeline legend",
  click: "Click",
  dead: "Dead click",
  rage: "Rage clicks",
  pause: "Pause ≥ 8s",
  newPage: "New page",
  summary: (name: string | undefined, outcome: Session["outcome"], dur: string, a: SessionAnalysis) =>
    `${name ?? "Anonymous tester"}: ${
      outcome === "success"
        ? "finished"
        : outcome === "missed_goal"
          ? "pressed “I’m done” without reaching the success page"
          : outcome === "gave_up"
            ? "gave up"
            : "did not finish"
    } after ${dur}, ${count(a.clicks, "click")}, ${count(a.deadClicks.length, "dead click")}, ${count(a.rageClicks.length, "rage-click burst")}, ${count(a.hesitations.length, "long pause")}.`,
  phone: "Phone",
  desktop: "Desktop",
  anonymous: "Anonymous",
  sample: "sample",
  you: "you",
  hideSteps: "Hide steps",
  showSteps: "Show steps",
  pausedTitle: (dur: string, url: string, next: string) => `Paused ${dur} on ${url}, then: ${next}`,
  opened: (url: string) => `Opened ${url}`,
  deadOn: (label: string) => `Dead click on “${label}”`,
  clickOn: (label: string) => `Click on “${label}”`,
  rageOn: (n: number, label: string) => `${n} rage clicks on “${label}”`,
  stepsFor: (name?: string) => `Steps for ${name ?? "this tester"}`,
  ease: (n: number) => `ease ${n}/5`,
  /** the detectors' own words for what followed a pause */
  next: (label: string) => label,
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    finished: "Selesai",
    missedGoal: "Mengira selesai",
    missedGoalTitle: "Menekan “Selesai” tanpa sampai ke halaman sukses",
    gaveUp: "Menyerah",
    inProgress: "Sedang berjalan",
    leftEarly: "Keluar lebih awal",
    legend: "Keterangan timeline",
    click: "Klik",
    dead: "Klik mati",
    rage: "Klik frustrasi",
    pause: "Jeda ≥ 8s",
    newPage: "Halaman baru",
    summary: (name, outcome, dur, a) =>
      `${name ?? "Penguji anonim"}: ${
        outcome === "success"
          ? "selesai"
          : outcome === "missed_goal"
            ? "menekan “Selesai” tanpa sampai ke halaman sukses"
            : outcome === "gave_up"
              ? "menyerah"
              : "tidak selesai"
      } setelah ${dur}, ${a.clicks} klik, ${a.deadClicks.length} klik mati, ${a.rageClicks.length} rentetan klik frustrasi, ${a.hesitations.length} jeda lama.`,
    phone: "Ponsel",
    desktop: "Desktop",
    anonymous: "Anonim",
    sample: "sampel",
    you: "kamu",
    hideSteps: "Sembunyikan langkah",
    showSteps: "Tampilkan langkah",
    pausedTitle: (dur, url, next) => `Jeda ${dur} di ${url}, lalu: ${next}`,
    opened: (url) => `Membuka ${url}`,
    deadOn: (label) => `Klik mati pada “${label}”`,
    clickOn: (label) => `Klik pada “${label}”`,
    rageOn: (n, label) => `${n} klik frustrasi pada “${label}”`,
    stepsFor: (name) => `Langkah ${name ?? "penguji ini"}`,
    ease: (n) => `kemudahan ${n}/5`,
    next: (label) => (label === "gave up" ? "menyerah" : label === "said done" ? "bilang selesai" : label),
  },
};

export function OutcomeBadge({ outcome }: { outcome: Session["outcome"] }) {
  const t = COPY[useLang()];
  if (outcome === "success")
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-pass-soft px-1.5 py-0.5 text-xs font-medium text-pass">
        <Check className="size-3" aria-hidden /> {t.finished}
      </span>
    );
  if (outcome === "missed_goal")
    return (
      <span
        title={t.missedGoalTitle}
        className="inline-flex items-center gap-1 rounded-md bg-pause-soft px-1.5 py-0.5 text-xs font-medium text-pause"
      >
        <Flag className="size-3" aria-hidden /> {t.missedGoal}
      </span>
    );
  if (outcome === "gave_up")
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-fail-soft px-1.5 py-0.5 text-xs font-medium text-fail">
        <X className="size-3" aria-hidden /> {t.gaveUp}
      </span>
    );
  return (
    <span className="inline-flex items-center rounded-md bg-line/60 px-1.5 py-0.5 text-xs font-medium text-muted">
      {outcome === "in_progress" ? t.inProgress : t.leftEarly}
    </span>
  );
}

export function TimelineLegend() {
  const t = COPY[useLang()];
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted" aria-label={t.legend}>
      <li className="inline-flex items-center gap-1.5">
        <span className="h-3 w-px bg-ink" aria-hidden /> {t.click}
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span className="size-2.5 rounded-full border-[1.5px] border-ink bg-surface" aria-hidden /> {t.dead}
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-fail" aria-hidden /> {t.rage}
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span className="hatch h-2.5 w-5 rounded-sm" aria-hidden /> {t.pause}
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span className="h-3 w-[3px] rounded-full bg-line-strong" aria-hidden /> {t.newPage}
      </li>
    </ul>
  );
}

export function SessionRow({
  session,
  analysis,
  scale,
  you = false,
}: {
  session: Session;
  analysis: SessionAnalysis;
  scale: number;
  /** highlight the viewer's own session */
  you?: boolean;
}) {
  const lang = useLang();
  const t = COPY[lang];
  const dur = analysis.durationMs;
  const clicks = session.events.filter((e) => e.type === "click");
  const navs = session.events.filter((e) => e.type === "nav");
  const deadSet = new Set(analysis.deadClicks.map((d) => d.t));
  const [open, setOpen] = useState(false);
  // the step list is in the page only while open or closing, so a closed row adds no gap
  const [mounted, setMounted] = useState(false);
  const toggle = () => {
    if (!open) setMounted(true);
    setOpen((o) => !o);
  };
  const panelId = useId();
  const summary = t.summary(session.testerName, session.outcome, fmtDuration(dur), analysis);

  return (
    <li className="grid gap-2 py-3 sm:grid-cols-[13rem_1fr] sm:items-center sm:gap-5">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="-mx-1.5 flex min-w-0 cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors duration-150 hover:bg-ink/5"
      >
        <ChevronDown
          className={cn("size-4 shrink-0 text-muted transition-transform duration-200", open && "rotate-180")}
          aria-hidden
        />
        {session.device === "mobile" ? (
          <Smartphone className="size-4 shrink-0 text-muted" aria-label={t.phone} />
        ) : (
          <Monitor className="size-4 shrink-0 text-muted" aria-label={t.desktop} />
        )}
        <span className="truncate font-medium">{session.testerName ?? t.anonymous}</span>
        <OutcomeBadge outcome={session.outcome} />
        {session.isSample && <span className="font-mono text-[10px] uppercase tracking-wider text-muted">{t.sample}</span>}
        {you && (
          <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-canvas">{t.you}</span>
        )}
        <span className="ml-auto font-mono text-xs text-muted tabular sm:hidden">{fmtDuration(dur)}</span>
        <span className="sr-only">{open ? t.hideSteps : t.showSteps}</span>
      </button>
      <div className="flex cursor-pointer items-center gap-3" onClick={toggle}>
        <div className="relative h-7 flex-1" role="img" aria-label={summary}>
          {/* track */}
          <div className="bar-grow absolute top-1/2 left-0 h-px -translate-y-1/2 bg-line-strong/50" style={{ width: pct(dur, scale) }} />
          {/* pauses */}
          {analysis.hesitations.map((h) => (
            <div
              key={`h${h.start}`}
              className="hatch absolute top-1/2 h-3 -translate-y-1/2 rounded-sm"
              style={{ left: pct(h.start, scale), width: `calc(${pct(h.end - h.start, scale)})` }}
              title={t.pausedTitle(fmtDuration(h.end - h.start), h.url, t.next(h.nextLabel))}
            />
          ))}
          {/* page changes */}
          {navs.map((n) => (
            <div
              key={`n${n.t}`}
              className="absolute top-1/2 h-4 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-line-strong"
              style={{ left: pct(n.t, scale) }}
              title={t.opened(n.url)}
            />
          ))}
          {/* clicks */}
          {clicks.map((c, i) =>
            deadSet.has(c.t) ? (
              <div
                key={`c${i}`}
                className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-ink bg-surface"
                style={{ left: pct(c.t, scale) }}
                title={t.deadOn(c.target?.text ?? "?")}
              />
            ) : (
              <div
                key={`c${i}`}
                className="absolute top-1/2 h-3.5 w-px -translate-x-1/2 -translate-y-1/2 bg-ink"
                style={{ left: pct(c.t, scale) }}
                title={t.clickOn(c.target?.text ?? "?")}
              />
            ),
          )}
          {/* rage bursts */}
          {analysis.rageClicks.map((r) => (
            <div
              key={`r${r.t}`}
              className="absolute top-1/2 flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-fail font-mono text-[9px] font-semibold text-white"
              style={{ left: pct(r.t, scale) }}
              title={t.rageOn(r.count, r.label)}
            >
              {r.count}
            </div>
          ))}
          {/* end */}
          <div
            className={cn(
              "absolute top-1/2 flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full",
              session.outcome === "success"
                ? "bg-pass text-white"
                : session.outcome === "gave_up"
                  ? "bg-surface text-fail ring-[1.5px] ring-fail"
                  : session.outcome === "missed_goal"
                    ? "bg-surface text-pause ring-[1.5px] ring-pause"
                    : "bg-line text-muted",
            )}
            style={{ left: pct(dur, scale) }}
            aria-hidden
          >
            {session.outcome === "success" ? (
              <Check className="size-2.5" strokeWidth={3} />
            ) : session.outcome === "missed_goal" ? (
              <Flag className="size-2.5" strokeWidth={3} />
            ) : (
              <X className="size-2.5" strokeWidth={3} />
            )}
          </div>
        </div>
        <span className="hidden w-14 text-right font-mono text-xs text-muted tabular sm:block">{fmtDuration(dur)}</span>
      </div>
      {/* height animates via grid rows: 0fr → 1fr on open (@starting-style), 1fr → 0fr on close, then it unmounts */}
      {mounted && (
      <div
        id={panelId}
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out starting:grid-rows-[0fr] sm:col-span-2",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
        inert={!open}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && !open) setMounted(false);
        }}
      >
        <div className="min-h-0 overflow-hidden">
        <ol className="grid gap-1.5 rounded-lg bg-canvas px-3 py-3 sm:ml-[13rem] sm:px-4" aria-label={t.stepsFor(session.testerName)}>
          {sessionSteps(session, analysis, lang).map((st, i) => {
            const meta = stepIcon[st.kind];
            const Icon = meta.icon;
            return (
              <li key={`${st.t}-${i}`} className="grid grid-cols-[3.25rem_1.1rem_1fr] items-start gap-2 text-sm">
                <span className="pt-px text-right font-mono text-xs text-muted tabular">{secs(st.t)}</span>
                <Icon className={cn("mt-0.5 size-4", meta.className)} aria-hidden />
                <span className="min-w-0">
                  <span className={cn(st.kind === "rage" || st.kind === "giveup" ? "text-fail" : st.kind === "done" ? "text-pass" : "text-ink")}>
                    {st.text}
                  </span>
                  {st.detail && (
                    <span className={cn("ml-1.5 text-muted", (st.kind === "nav" || st.kind === "start" || st.kind === "done" || st.kind === "giveup") && "font-mono text-xs break-all")}>
                      {st.detail}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
        </div>
      </div>
      )}
      {session.comment && (
        <p className="text-sm text-ink-soft sm:col-start-2">
          <span className="text-muted">“</span>
          {session.comment}
          <span className="text-muted">”</span>
          {session.easeScore && <span className="ml-2 font-mono text-xs text-muted">{t.ease(session.easeScore)}</span>}
        </p>
      )}
    </li>
  );
}

export function TimelineAxis({ scale }: { scale: number }) {
  const step = scale > 150000 ? 60000 : scale > 60000 ? 30000 : 15000;
  const ticks: number[] = [];
  for (let t = 0; t <= scale; t += step) ticks.push(t);
  return (
    <div className="hidden sm:grid sm:grid-cols-[13rem_1fr] sm:gap-5" aria-hidden>
      <span />
      <div className="flex items-center gap-3">
        <div className="relative h-4 flex-1">
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute -translate-x-1/2 font-mono text-[10px] text-muted tabular"
              style={{ left: pct(t, scale) }}
            >
              {fmtDuration(t)}
            </span>
          ))}
        </div>
        <span className="w-14" />
      </div>
    </div>
  );
}
