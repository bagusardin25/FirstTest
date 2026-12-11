import type { NextRequest } from "next/server";
import { handle, preflight, readJson } from "@/lib/server/http";
import { endSession } from "@/lib/server/store";
import { parseEnd } from "@/lib/server/validate";

export const OPTIONS = preflight;

export async function POST(req: NextRequest, ctx: RouteContext<"/api/sessions/[id]/end">) {
  return handle(async () => {
    const { id } = await ctx.params;
    await endSession(id, parseEnd(await readJson(req)));
    return Response.json({ ok: true });
  }, true);
}
