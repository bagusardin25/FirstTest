import type { NextRequest } from "next/server";
import { handle } from "@/lib/server/http";
import { getDetail } from "@/lib/server/store";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/tests/[id]">) {
  return handle(async () => {
    const { id } = await ctx.params;
    const sp = req.nextUrl.searchParams;
    return Response.json(await getDetail(id, sp.get("key") ?? "", sp.get("you") ?? undefined), {
      headers: { "cache-control": "no-store" },
    });
  });
}
