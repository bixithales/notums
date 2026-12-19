// NotAtölyesi sunucusu: API anahtarı burada, tarayıcı hiç görmez.
// Vercel ayarları: ANTHROPIC_API_KEY (zorunlu), ACCESS_CODE (isteğe bağlı erişim kodu), MODEL (varsayılan claude-haiku-5-5)
export const config = { runtime: "edge" };

const hits = new Map(); // basit hız sınırı: IP başına dakikada 30 istek
function limited(ip) {
  const now = Date.now(), w = 60000, max = 30;
  const a = (hits.get(ip) || []).filter((t) => now - t < w);
  a.push(now); hits.set(ip, a);
  return a.length > max;
}
const err = (status, error) => new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json" } });

export default async function handler(req) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (req.method === "GET") return new Response(JSON.stringify({ ok: true, anahtar_var: !!key, giris_zorunlu: !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY), erisim_kodu_var: !!process.env.ACCESS_CODE, model: process.env.MODEL || "claude-haiku-5-5" }), { headers: { "content-type": "application/json" } });
  if (req.method !== "POST") return err(405, "method");
  if (!key) return err(500, "ANTHROPIC_API_KEY tanımlı değil");
  const code = process.env.ACCESS_CODE;
  const sbUrl = process.env.SUPABASE_URL, sbKey = process.env.SUPABASE_ANON_KEY;
  // An incomplete setup must not enable unauthenticated billable requests.
  if (!!sbUrl !== !!sbKey || (!sbUrl && !code)) return err(503, "auth_not_configured");
  if (sbUrl && sbKey) { // only signed-in users may generate
    const auth = req.headers.get("authorization") || "";
    if (!auth.startsWith("Bearer ")) return err(401, "login");
    let u;
    try {
      u = await fetch(sbUrl.replace(/\/$/, "") + "/auth/v1/user", { headers: { authorization: auth, apikey: sbKey } });
    } catch { return err(503, "auth_unavailable"); }
    if (!u.ok) return err(401, "login");
  } else if (code && req.headers.get("x-access-code") !== code) return err(401, "code");
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "x";
  if (limited(ip)) return err(429, "rate");
  let body; try { body = await req.json(); } catch { return err(400, "json"); }
  const prompt = typeof body?.prompt === "string" ? body.prompt : "";
  if (!prompt) return err(400, "prompt");
  if (prompt.length > 400000) return err(413, "too_large");
  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 10)
    .filter((i) => i && typeof i.data === "string" && /^image\/(jpeg|png|webp|gif)$/.test(i.type))
    .map((i) => ({ type: "image", source: { type: "base64", media_type: i.type, data: i.data } }));
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: process.env.MODEL || "claude-haiku-5-5", max_tokens: 16000, stream: true, messages: [{ role: "user", content: [...images, { type: "text", text: prompt }] }] }),
  });
  if (!r.ok) return err(r.status === 429 || r.status === 529 ? 429 : 502, "upstream_error");
  return new Response(r.body, { headers: { "content-type": "text/event-stream", "cache-control": "no-store" } });
}
