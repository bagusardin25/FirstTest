import type { NextRequest } from "next/server";
import { DEFAULT_LANG, isLang, LANG_PARAM } from "@/lib/i18n";
import { iterationMarkdown } from "@/lib/report";
import { handle } from "@/lib/server/http";
import { getDetail } from "@/lib/server/store";
import { localizeSample } from "@/mocks/sample-i18n";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/tests/[id]/report">) {
  return handle(async () => {
    const { id } = await ctx.params;
    const sp = req.nextUrl.searchParams;
    const q = sp.get(LANG_PARAM);
    const lang = isLang(q) ? q : DEFAULT_LANG;
    const detail = await getDetail(id, sp.get("key") ?? "");
    const md = iterationMarkdown(detail.test.isSample ? localizeSample(detail, lang) : detail, lang);
    return new Response(md, { headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "no-store" } });
  });
}
