import type { NextRequest } from "next/server";
import { iterationMarkdown } from "@/lib/report";
import { handle } from "@/lib/server/http";
import { getDetail } from "@/lib/server/store";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/tests/[id]/report">) {
  return handle(async () => {
    const { id } = await ctx.params;
    const md = iterationMarkdown(await getDetail(id, req.nextUrl.searchParams.get("key") ?? ""));
    return new Response(md, { headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "no-store" } });
  });
}
