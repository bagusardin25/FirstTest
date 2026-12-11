import type { ReactNode } from "react";
import { cn } from "@/lib/format";

/** Masking-tape label — the workbench motif for section and field labels. */
export function Tape({ children, className, as: As = "span" }: { children: ReactNode; className?: string; as?: "span" | "p" | "h2" }) {
  return <As className={cn("tape", className)}>{children}</As>;
}

/** A strip of tape holding a card to the bench. Decorative. */
export function TapeStrip({ className }: { className?: string }) {
  return <span aria-hidden className={cn("tape-strip", className)} />;
}
