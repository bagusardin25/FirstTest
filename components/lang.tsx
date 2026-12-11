"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useTransition, type ReactNode } from "react";
import { LANG_COOKIE, LANGS, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/format";

const LangContext = createContext<Lang>("en");

/** Set once in the root layout from the request (cookie / Accept-Language). */
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** The reader's language inside client components. */
export function useLang(): Lang {
  return useContext(LangContext);
}

const LABEL: Record<Lang, { group: string; names: Record<Lang, string> }> = {
  en: { group: "Language", names: { en: "English", id: "Bahasa Indonesia" } },
  id: { group: "Bahasa", names: { en: "English", id: "Bahasa Indonesia" } },
};

function saveLang(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

/** EN | ID switch. Saves the choice in a cookie and re-renders the page in place. */
export function LangSwitch({ className }: { className?: string }) {
  const lang = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  const t = LABEL[lang];

  function choose(next: Lang) {
    if (next === lang) return;
    saveLang(next);
    start(() => router.refresh());
  }

  return (
    <div
      role="group"
      aria-label={t.group}
      className={cn(
        "inline-flex shrink-0 items-center rounded-md border border-line-strong/50 bg-surface p-0.5 font-mono text-[11px] tracking-wider",
        pending && "opacity-60",
        className,
      )}
    >
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === lang}
          aria-label={t.names[l]}
          title={t.names[l]}
          onClick={() => choose(l)}
          className={cn(
            "min-w-8 cursor-pointer rounded px-1.5 py-1 uppercase transition-colors duration-150",
            l === lang ? "bg-ink text-canvas" : "text-ink-soft hover:bg-ink/5",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
