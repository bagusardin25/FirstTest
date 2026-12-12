import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function fmtDuration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return "—";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m}m ${r}s` : `${m}m`;
}

export function fmtPct(x: number): string {
  return `${Math.round(x * 100)}%`;
}

/**
 * A moment in the reader's own time zone, with the zone named: "Dec 12, 18:39 GMT+7",
 * "12 Des, 18.39 WIB". Call it in the browser only (the server's zone is UTC).
 */
export function fmtTime(iso: string, locale = "en-US", timeZone?: string): string {
  return new Date(iso).toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short",
    timeZone,
  });
}

/** Signed change between rounds, with direction-aware wording. */
export function delta(
  before: number | null,
  after: number | null,
  kind: "pct-points" | "relative" | "absolute",
): string {
  if (before === null || after === null) return "—";
  if (kind === "pct-points") {
    const d = Math.round((after - before) * 100);
    return `${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d)} pts`;
  }
  if (kind === "relative") {
    if (before === 0) return "—";
    const d = Math.round(((after - before) / before) * 100);
    return `${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d)}%`;
  }
  const d = Math.round((after - before) * 10) / 10;
  return `${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d)}`;
}
