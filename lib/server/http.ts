// Shared helpers for route handlers: JSON errors and CORS for the snippet.
import { HttpError } from "./store";
import { BadRequest } from "./validate";

/** t.js runs on the builder's own site, so its endpoints answer any origin. No cookies are used. */
export const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type",
  "access-control-max-age": "86400",
};

export const preflight = () => new Response(null, { status: 204, headers: CORS });

export async function readJson(req: Request): Promise<unknown> {
  const text = await req.text(); // also accepts text/plain bodies (sendBeacon)
  if (text.length > 256_000) throw new BadRequest("Body too large.");
  try {
    return JSON.parse(text || "{}");
  } catch {
    throw new BadRequest("Body must be JSON.");
  }
}

export async function handle(fn: () => Promise<Response>, cors = false): Promise<Response> {
  const headers = cors ? CORS : undefined;
  try {
    const res = await fn();
    if (cors) for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v);
    return res;
  } catch (e) {
    if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status, headers });
    if (e instanceof BadRequest) return Response.json({ error: e.message }, { status: 400, headers });
    console.error(e);
    return Response.json({ error: "Something went wrong on our side." }, { status: 500, headers });
  }
}
