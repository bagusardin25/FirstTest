"use client";

import { Check, Copy, Loader2 } from "lucide-react";
import Link from "next/link";
import { forwardRef, useId, useState, type ComponentProps, type ReactNode } from "react";
import { useLang } from "@/components/lang";
import { cn } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

const en = {
  copy: "Copy",
  copied: "Copied",
  open: "Open",
  sample: "Sample data",
  sampleTitle: "These numbers come from fixture data, not real testers.",
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    copy: "Salin",
    copied: "Tersalin",
    open: "Buka",
    sample: "Data sampel",
    sampleTitle: "Angka ini dari data contoh, bukan dari penguji sungguhan.",
  },
};

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-[color,background-color,border-color,translate] duration-150 not-disabled:hover:-translate-y-px active:translate-y-px cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 select-none whitespace-nowrap";
const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-ink-soft active:bg-black",
  secondary: "bg-surface text-ink border border-line-strong/60 hover:border-ink hover:bg-canvas",
  ghost: "text-ink hover:bg-ink/5",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-[15px]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export const Button = forwardRef<
  HTMLButtonElement,
  ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean }
>(function Button({ variant = "primary", size = "md", loading, className, children, disabled, ...rest }, ref) {
  return (
    <button
      ref={ref}
      className={buttonClass(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-sm text-fail" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const inputBase =
  "w-full rounded-lg border bg-surface px-3 text-[15px] text-ink placeholder:text-muted/80 transition-colors duration-150 focus:outline-none focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-1";

export const Input = forwardRef<HTMLInputElement, ComponentProps<"input"> & { invalid?: boolean }>(
  function Input({ className, invalid, ...rest }, ref) {
    return (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(inputBase, "h-11", invalid ? "border-fail" : "border-line-strong", className)}
        {...rest}
      />
    );
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea"> & { invalid?: boolean }>(
  function Textarea({ className, invalid, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(inputBase, "min-h-24 py-2.5 leading-relaxed", invalid ? "border-fail" : "border-line-strong", className)}
        {...rest}
      />
    );
  },
);

export function CopyButton({ value, label, className }: { value: string; label?: string; className?: string }) {
  const t = COPY[useLang()];
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check className="size-4 text-pass" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span aria-live="polite">{copied ? t.copied : (label ?? t.copy)}</span>
    </Button>
  );
}

export function CopyField({
  label,
  value,
  mono = true,
  hint,
  openHref,
}: {
  label: string;
  value: string;
  mono?: boolean;
  hint?: string;
  /** adds an "Open" button next to Copy, for links people expect to tap */
  openHref?: string;
}) {
  const t = COPY[useLang()];
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <div className="flex shrink-0 gap-2">
          {openHref && (
            <ButtonLink href={openHref} variant="secondary" size="sm">
              {t.open}
            </ButtonLink>
          )}
          <CopyButton value={value} />
        </div>
      </div>
      <input
        id={id}
        readOnly
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        className={cn(
          "h-10 w-full truncate rounded-lg border border-line bg-canvas px-3 text-[13px] text-ink-soft",
          mono && "font-mono",
        )}
      />
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function SampleBadge({ className }: { className?: string }) {
  const t = COPY[useLang()];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-line-strong/50 bg-surface px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide text-muted",
        className,
      )}
      title={t.sampleTitle}
    >
      {t.sample}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-md bg-line/70", className)} aria-hidden />;
}

export function Card({ className, children, ...rest }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]", className)}
      {...rest}
    >
      {children}
    </section>
  );
}
