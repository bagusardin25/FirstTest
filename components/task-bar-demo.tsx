"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/lang";
import { cn, fmtDuration } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { OutcomeBadge } from "./session-timeline";
import { TaskBar } from "./task-bar";

type Phase = "running" | "rate" | "result";

const en = {
  prototype: "your prototype",
  tryIt: "Try it: press ",
  done: "I’m done",
  or: " or ",
  giveUp: "Give up",
  next: "Next, the tester sees:",
  howEasy: "How easy was that?",
  easeScale: "Ease from 1, very hard, to 5, very easy",
  builderRow: "The builder’s dashboard gets one row:",
  you: "You",
  ease: (n: number) => `ease ${n}/5`,
  quitPage: "+ the page they quit on",
  again: "Run it again",
  ended: { success: "Done", gaveUp: "Gave up" },
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    prototype: "prototipemu",
    tryIt: "Coba: tekan ",
    done: "Selesai",
    or: " atau ",
    giveUp: "Menyerah",
    next: "Lalu, penguji akan melihat:",
    howEasy: "Seberapa mudah tugas tadi?",
    easeScale: "Kemudahan dari 1, sangat sulit, sampai 5, sangat mudah",
    builderRow: "Dashboard pembuat mendapat satu baris:",
    you: "Kamu",
    ease: (n) => `kemudahan ${n}/5`,
    quitPage: "+ halaman tempat mereka berhenti",
    again: "Coba lagi",
    ended: { success: "Selesai", gaveUp: "Menyerah" },
  },
};

/** Landing-page "try the task bar" demo. Nothing is recorded or sent. */
export function TaskBarDemo({ task }: { task: string }) {
  const t = COPY[useLang()];
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<Phase>("running");
  const [outcome, setOutcome] = useState<"success" | "gave_up">("success");
  const [elapsed, setElapsed] = useState(0);
  const [ease, setEase] = useState<number | null>(null);

  // start the clock when the demo scrolls into view, so it doesn't read 03:12
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || phase !== "running") return;
    const iv = setInterval(() => setElapsed((e) => e + 1000), 1000);
    return () => clearInterval(iv);
  }, [visible, phase]);

  function reset() {
    setPhase("running");
    setElapsed(0);
    setEase(null);
  }

  return (
    <div ref={box} className="rounded-xl border border-dashed border-line-strong/60 bg-canvas p-4">
      <div className="flex min-h-36 flex-col justify-center" aria-live="polite">
        {phase === "running" && (
          <p className="text-center text-sm text-muted">
            <span className="font-mono text-[11px] uppercase tracking-wider">{t.prototype}</span>
            <br />
            {t.tryIt}<strong className="font-medium text-ink">{t.done}</strong>{t.or}
            <strong className="font-medium text-ink">{t.giveUp}</strong>.
          </p>
        )}
        {phase === "rate" && (
          <div className="rise-in">
            <p className="text-sm text-muted">{t.next}</p>
            <p className="mt-1 font-medium">{t.howEasy}</p>
            <div className="mt-2 grid grid-cols-5 gap-1.5" role="group" aria-label={t.easeScale}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setEase(n);
                    setPhase("result");
                  }}
                  className="h-10 cursor-pointer rounded-lg border border-line-strong/50 bg-surface font-mono font-semibold tabular transition-colors duration-150 hover:border-ink hover:bg-highlight-soft"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}
        {phase === "result" && (
          <div className="rise-in">
            <p className="text-sm text-muted">{t.builderRow}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line bg-surface px-3 py-2.5">
              <span className="font-medium">{t.you}</span>
              <OutcomeBadge outcome={outcome} />
              <span className="font-mono text-sm text-ink-soft tabular">{fmtDuration(elapsed)}</span>
              {ease && <span className="text-sm text-ink-soft">{t.ease(ease)}</span>}
              {outcome === "gave_up" && <span className="text-sm text-ink-soft">{t.quitPage}</span>}
            </div>
            <button
              type="button"
              onClick={reset}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium underline decoration-line-strong underline-offset-4 hover:decoration-ink"
            >
              <RotateCcw className="size-3.5" aria-hidden /> {t.again}
            </button>
          </div>
        )}
      </div>
      <TaskBar
        className={cn("mt-3", phase !== "running" && "opacity-90")}
        task={task}
        elapsedMs={elapsed}
        onDone={() => {
          setOutcome("success");
          setPhase("rate");
        }}
        onGiveUp={() => {
          setOutcome("gave_up");
          setPhase("result");
        }}
        ended={
          phase === "running"
            ? undefined
            : outcome === "success"
              ? { outcome: "success", label: t.ended.success }
              : { outcome: "gave_up", label: t.ended.gaveUp }
        }
      />
    </div>
  );
}
