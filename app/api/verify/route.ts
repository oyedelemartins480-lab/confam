import { verify } from "../../../lib/verify.ts";

// Best-effort limit per server instance, to protect the free blockchain services.
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || now > h.reset) { hits.set(ip, { n: 1, reset: now + 60_000 }); return false; }
  return ++h.n > 20;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(ip)) return Response.json({ ok: false, field: "form", error: "Too many checks. Wait a minute and try again." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const result = await verify(body, fetch, process.env.TRONGRID_API_KEY);
  return Response.json(result, { status: result.ok ? 200 : 400 });
}
