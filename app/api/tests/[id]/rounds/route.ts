import type { NextRequest } from "next/server";
import { handle, readJson } from "@/lib/server/http";
import { addRound } from "@/lib/server/store";

export async function POST(req: NextRequest, ctx: RouteContext<"/api/tests/[id]/rounds">) {
  return handle(async () => {
    const { id } = await ctx.params;
    const body = (await readJson(req)) as { changeNote?: unknown };
    const round = await addRound(id, req.nextUrl.searchParams.get("key") ?? "", String(body.changeNote ?? ""));
    // the client expects the Round itself (lib/api.ts startRound)
    return Response.json(round, { status: 201 });
  });
}
