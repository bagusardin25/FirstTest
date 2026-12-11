// FirstTest speaks English (default, what judges and most builders see) and
// Bahasa Indonesia. Copy lives next to the component that shows it:
//
//   const en = { title: "Create a test", testers: (n: number) => `${n} testers` };
//   const COPY: Record<Lang, typeof en> = { en, id: { title: "Buat tes", testers: (n) => `${n} penguji` } };
//   const t = COPY[useLang()];            // client components
//   const t = COPY[await getLang()];      // server components (lib/i18n-server.ts)
//
// `typeof en` makes TypeScript reject an Indonesian table that misses a key.

export type Lang = "en" | "id";

export const LANGS: readonly Lang[] = ["en", "id"];
export const DEFAULT_LANG: Lang = "en";
/** cookie that remembers the reader's choice */
export const LANG_COOKIE = "ft_lang";
/** query parameter a shared link can carry: ?lang=id */
export const LANG_PARAM = "lang";

export function isLang(v: unknown): v is Lang {
  return v === "en" || v === "id";
}

/**
 * The saved choice wins; otherwise the browser's first preferred language that
 * we speak. An Indonesian phone set to English stays English.
 */
export function pickLang(saved?: string | null, acceptLanguage?: string | null): Lang {
  if (isLang(saved)) return saved;
  for (const part of (acceptLanguage ?? "").split(",")) {
    const tag = part.trim().split(";")[0].toLowerCase();
    if (tag.startsWith("en")) return "en";
    if (tag === "id" || tag.startsWith("id-") || tag === "in" || tag.startsWith("in-")) return "id";
  }
  return DEFAULT_LANG;
}

/** BCP 47 tag for Intl formatting */
export const LOCALE: Record<Lang, string> = { en: "en-US", id: "id-ID" };
