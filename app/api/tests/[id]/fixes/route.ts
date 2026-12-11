import type { NextRequest } from "next/server";
import { handle } from "@/lib/server/http";
import { getDetail } from "@/lib/server/store";

// Rule-based fixes from the recorded sessions. (AI-written fixes: not yet.)
export async function POST(req: NextRequest, ctx: RouteContext<"/api/tests/[id]/fixes">) {
  return handle(async () => {
    const { id } = await ctx.params;
    const detail = await getDetail(id, req.nextUrl.searchParams.get("key") ?? "");
    return Response.json({ fixes: detail.fixes });
  });
}
