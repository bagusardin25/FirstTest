import type { NextRequest } from "next/server";
import { handle, preflight } from "@/lib/server/http";
import { getPublic } from "@/lib/server/store";

export const OPTIONS = preflight;

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/public/tests/[id]">) {
  return handle(async () => {
    const { id } = await ctx.params;
    return Response.json(await getPublic(id), { headers: { "cache-control": "no-store" } });
  }, true);
}
