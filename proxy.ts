import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, LANG_PARAM, isLang } from "@/lib/i18n";

// A shared link can pick the language: /go/abc?lang=id. Save it in the cookie
// and drop the parameter, so the page and every page after it use that language.
export function proxy(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get(LANG_PARAM);
  const url = request.nextUrl.clone();
  url.searchParams.delete(LANG_PARAM);
  const res = NextResponse.redirect(url);
  if (isLang(lang)) res.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}

export const config = {
  // only pages (not API, assets or files) and only when ?lang= is present
  matcher: [{ source: "/((?!api|_next|.*\\..*).*)", has: [{ type: "query", key: "lang" }] }],
};
