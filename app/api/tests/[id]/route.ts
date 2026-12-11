import type { NextRequest } from "next/server";
import { handle } from "@/lib/server/http";
import { getDetail } from "@/lib/server/store";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/tests/[id]">) {
  return handle(async () => {
    const { id } = await ctx.params;
    return Response.json(await getDetail(id, req.nextUrl.searchParams.get("key") ?? ""), {
      headers: { "cache-control": "no-store" },
    });
  });
}
