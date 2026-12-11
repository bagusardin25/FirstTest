// URL helpers shared by the snippet, the API and the create form.

/** Drop the values from a page address before it is saved: "/search?q=my+name" → "/search?q".
 *  Query values can hold what a tester typed or private keys, so only the keys are kept.
 *  A hash is kept only when it is a route ("#/settings"), and its query is treated the same way. */
export function redactUrl(url: string): string {
  const hashAt = url.indexOf("#");
  const main = hashAt >= 0 ? url.slice(0, hashAt) : url;
  const hash = hashAt >= 0 ? url.slice(hashAt + 1) : "";
  return keysOnly(main) + (hash.startsWith("/") ? `#${keysOnly(hash)}` : "");
}

function keysOnly(s: string): string {
  const q = s.indexOf("?");
  if (q < 0) return s;
  const keys = [...new Set(s.slice(q + 1).split("&").map((p) => p.split("=")[0]).filter(Boolean))];
  return s.slice(0, q) + (keys.length ? `?${keys.join("&")}` : "");
}

/** "brewlist.vercel.app" → "https://brewlist.vercel.app"; full links are left alone. */
export function withScheme(url: string): string {
  const u = url.trim();
  return u && !/^[a-z][a-z0-9+.-]*:\/\//i.test(u) ? `https://${u.replace(/^\/+/, "")}` : u;
}
