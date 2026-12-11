import { ArrowRight } from "lucide-react";
import { compareRows } from "@/lib/report";
import { cn, fmtDuration } from "@/lib/format";
import type { Round, RoundMetrics } from "@/lib/types";

function Side({ m, emphasis }: { m: RoundMetrics; emphasis?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[11px] uppercase tracking-wider text-muted">Round {m.roundNumber}</p>
      <p className={cn("mt-1 text-3xl font-semibold tracking-tight tabular sm:text-4xl", emphasis && "text-ink")}>
        {m.finished}/{m.testers}
        <span className="ml-2 text-base font-normal text-muted">finished</span>
      </p>
      <p className="mt-1 text-sm text-ink-soft tabular">
        median {fmtDuration(m.medianTimeMs)} · ease {m.avgEase ?? "—"}/5
      </p>
    </div>
  );
}

/** The signature strip: Round N-1 → what changed → Round N. */
export function RoundCompare({
  before,
  after,
  round,
  compact,
}: {
  before: RoundMetrics;
  after: RoundMetrics;
  round?: Round;
  compact?: boolean;
}) {
  const rows = compareRows(before, after);
  return (
    <div className="grid gap-5">
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 sm:gap-6">
        <Side m={before} />
        <ArrowRight className="mb-3 size-5 text-muted" aria-hidden />
        <Side m={after} emphasis />
      </div>
      {round?.changeNote && (
        <p className="text-[15px] leading-relaxed text-ink">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">What changed · </span>
          <span className="mark">{round.changeNote}</span>
        </p>
      )}
      {!compact && (
        <dl className="ruled grid border-y border-line text-sm">
          {rows.map((r) => (
            <div key={r.label} className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 py-2 sm:gap-6">
              <dt className="text-ink-soft">{r.label}</dt>
              <dd className="font-mono text-[13px] text-muted tabular">{r.a}</dd>
              <dd className="font-mono text-[13px] text-ink tabular">{r.b}</dd>
              <dd
                className={cn(
                  "min-w-16 text-right font-mono text-[13px] tabular",
                  r.better ? "text-pass" : r.worse ? "text-fail" : "text-muted",
                )}
              >
                {r.d}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
