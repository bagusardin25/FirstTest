import Link from "next/link";
import { cn } from "@/lib/format";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--color-ink)" />
        <path
          d="M7 12.5l3.2 3.2L17.5 8"
          fill="none"
          stroke="var(--color-highlight)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[17px]">FirstTest</span>
    </Link>
  );
}

export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-1 text-sm" aria-label="Main">
          {children ?? (
            <>
              <Link href="/d/demo?key=demo" className="hidden rounded-md px-3 py-2 text-ink-soft hover:bg-ink/5 sm:inline-block">
                Sample dashboard
              </Link>
              <Link href="/new" className="rounded-md px-3 py-2 font-medium text-ink hover:bg-ink/5">
                Create a test
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>FirstTest — built for the Silicon Valley Buildathon 2026.</p>
        <p>No keystrokes, no input values, no screen video. Clicks, pages and timing only.</p>
      </div>
    </footer>
  );
}
