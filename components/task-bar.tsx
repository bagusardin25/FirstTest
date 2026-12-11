import { Check, X } from "lucide-react";
import { cn } from "@/lib/format";
import { UI_ATTR } from "@/lib/recorder";

export function fmtClock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * The bar testers see on top of a prototype. One look everywhere: the static
 * preview on /new, the try-it demo on the landing page, and the live bar.
 * Without handlers the buttons render as inert, hidden-from-AT shapes.
 */
export function TaskBar({
  task,
  elapsedMs,
  onDone,
  onGiveUp,
  ended,
  busy,
  className,
}: {
  task: string;
  elapsedMs: number;
  onDone?: () => void;
  onGiveUp?: () => void;
  /** replaces the buttons once the task is over */
  ended?: { outcome: "success" | "gave_up"; label: string };
  busy?: boolean;
  className?: string;
}) {
  const live = !!(onDone && onGiveUp);
  const btn = "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150";
  return (
    <div
      {...{ [UI_ATTR]: "" }}
      className={cn(
        "flex flex-col gap-3 rounded-xl bg-ink p-3 text-white shadow-lg sm:flex-row sm:items-center sm:gap-4 sm:pl-4",
        className,
      )}
      role={live ? "region" : undefined}
      aria-label={live ? "FirstTest task" : "Preview of the tester task bar"}
    >
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10px] uppercase tracking-wider text-white/60">Your task · FirstTest</p>
        <p className="mt-0.5 text-[15px] leading-snug">
          {task || "Describe one thing to try, e.g. “Sign up for the waitlist.”"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm text-white/70 tabular" aria-label={`Time on task ${fmtClock(elapsedMs)}`}>
          {fmtClock(elapsedMs)}
        </span>
        {ended ? (
          <span
            role="status"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium",
              ended.outcome === "success" ? "bg-highlight text-ink" : "bg-white/10 text-white",
            )}
          >
            {ended.outcome === "success" ? <Check className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
            {ended.label}
          </span>
        ) : live ? (
          <>
            <button
              type="button"
              onClick={onDone}
              disabled={busy}
              className={cn(btn, "cursor-pointer bg-highlight text-ink hover:bg-[#ffd633] disabled:opacity-60")}
            >
              I’m done
            </button>
            <button
              type="button"
              onClick={onGiveUp}
              disabled={busy}
              className={cn(btn, "cursor-pointer text-white/85 ring-1 ring-white/30 hover:bg-white/10 disabled:opacity-60")}
            >
              Give up
            </button>
          </>
        ) : (
          <span className="flex items-center gap-2" aria-hidden>
            <span className={cn(btn, "bg-highlight text-ink")}>I’m done</span>
            <span className={cn(btn, "text-white/85 ring-1 ring-white/30")}>Give up</span>
          </span>
        )}
      </div>
    </div>
  );
}
