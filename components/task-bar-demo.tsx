"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn, fmtDuration } from "@/lib/format";
import { OutcomeBadge } from "./session-timeline";
import { TaskBar } from "./task-bar";

type Phase = "running" | "rate" | "result";

/** Landing-page "try the task bar" demo. Nothing is recorded or sent. */
export function TaskBarDemo({ task }: { task: string }) {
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
            <span className="font-mono text-[11px] uppercase tracking-wider">your prototype</span>
            <br />
            Try it: press <strong className="font-medium text-ink">I’m done</strong> or{" "}
            <strong className="font-medium text-ink">Give up</strong>.
          </p>
        )}
        {phase === "rate" && (
          <div className="rise-in">
            <p className="text-sm text-muted">Next, the tester sees:</p>
            <p className="mt-1 font-medium">How easy was that?</p>
            <div className="mt-2 grid grid-cols-5 gap-1.5" role="group" aria-label="Ease from 1, very hard, to 5, very easy">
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
            <p className="text-sm text-muted">The builder’s dashboard gets one row:</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line bg-surface px-3 py-2.5">
              <span className="font-medium">You</span>
              <OutcomeBadge outcome={outcome} />
              <span className="font-mono text-sm text-ink-soft tabular">{fmtDuration(elapsed)}</span>
              {ease && <span className="text-sm text-ink-soft">ease {ease}/5</span>}
              {outcome === "gave_up" && <span className="text-sm text-ink-soft">+ the page they quit on</span>}
            </div>
            <button
              type="button"
              onClick={reset}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium underline decoration-line-strong underline-offset-4 hover:decoration-ink"
            >
              <RotateCcw className="size-3.5" aria-hidden /> Run it again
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
              ? { outcome: "success", label: "Done" }
              : { outcome: "gave_up", label: "Gave up" }
        }
      />
    </div>
  );
}
