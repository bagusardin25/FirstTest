import type { NextRequest } from "next/server";
import { DEFAULT_LANG, isLang, LANG_PARAM } from "@/lib/i18n";
import { handle, preflight } from "@/lib/server/http";
import { getPublic } from "@/lib/server/store";
import { localizeSample } from "@/mocks/sample-i18n";

export const OPTIONS = preflight;

export async function GET(req: NextRequest, ctx: RouteContext<"/api/public/tests/[id]">) {
  return handle(async () => {
    const { id } = await ctx.params;
    const q = req.nextUrl.searchParams.get(LANG_PARAM);
    const test = await getPublic(id);
    // only the sample has a second language; a builder's task stays as they wrote it
    const body = test.isSample ? localizeSample(test, isLang(q) ? q : DEFAULT_LANG) : test;
    return Response.json(body, { headers: { "cache-control": "no-store" } });
  }, true);
}
