// NotAtölyesi sunucusu: API anahtarı burada, tarayıcı hiç görmez.
// Vercel ayarları:
//   ANTHROPIC_API_KEY  zorunlu
//   SUPABASE_URL, SUPABASE_ANON_KEY  giriş zorunluluğu (ikisi birlikte)
//   ACCESS_CODE        isteğe bağlı erişim kodu (Supabase yoksa)
//   MODEL              hızlı model, varsayılan claude-haiku-5-5
//   QUALITY_MODEL      plan ve son okuma için güçlü model, varsayılan claude-sonnet-5-5; "off" yazılırsa her şey MODEL ile çalışır
//   AI_DAILY_LIMIT     kullanıcı başına günlük birim sınırı (hızlı istek 1, güçlü istek 5 birim). Boşsa sınır yok.
//                      Açmadan önce tools/ai-kota.sql dosyasını Supabase'de çalıştır.
export const config = { runtime: "edge" };

const hits = new Map(); // basit hız sınırı: IP başına dakikada 30 istek
function limited(ip) {
  const now = Date.now(), w = 60000, max = 30;
  const a = (hits.get(ip) || []).filter((t) => now - t < w);
  a.push(now); hits.set(ip, a);
  return a.length > max;
}
const err = (status, error) => new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json" } });
const EFFORTS = new Set(["low", "medium", "high"]);
const UNITS = { fast: 1, quality: 5 };

function models() {
  const fast = process.env.MODEL || "claude-haiku-5-5";
  const q = process.env.QUALITY_MODEL;
  return { fast, quality: q === "off" ? fast : q || "claude-sonnet-5-5" };
}

// İstek gövdesinden Anthropic mesajını kur. Model adı tarayıcıdan alınmaz, yalnızca "fast" ya da "quality".
export function build(body) {
  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 10)
    .filter((i) => i && typeof i.data === "string" && /^image\/(jpeg|png|webp|gif)$/.test(i.type))
    .map((i) => ({ type: "image", source: { type: "base64", media_type: i.type, data: i.data } }));
  let texts;
  if (Array.isArray(body.parts) && body.parts.length) {
    const parts = body.parts.slice(0, 6).filter((p) => p && typeof p.text === "string" && p.text);
    if (!parts.length) return { error: [400, "prompt"] };
    let marks = 0;
    texts = parts.map((p) => {
      const t = { type: "text", text: p.text };
      if (p.cache === true && marks < 2 && p.text.length > 1500) { t.cache_control = { type: "ephemeral" }; marks++; }
      return t;
    });
  } else {
    const prompt = typeof body.prompt === "string" ? body.prompt : "";
    if (!prompt) return { error: [400, "prompt"] };
    texts = [{ type: "text", text: prompt }];
  }
  const system = typeof body.system === "string" && body.system ? body.system : "";
  const size = texts.reduce((n, t) => n + t.text.length, 0) + system.length;
  if (size > 400000) return { error: [413, "too_large"] };
  const tier = body.tier === "quality" ? "quality" : "fast";
  const msg = { model: models()[tier], max_tokens: 16000, stream: true, messages: [{ role: "user", content: [...images, ...texts] }] };
  if (system) msg.system = [{ type: "text", text: system, ...(system.length > 1500 ? { cache_control: { type: "ephemeral" } } : {}) }];
  const output = {};
  if (EFFORTS.has(body.effort)) output.effort = body.effort;
  const schema = body.format?.type === "json_schema" ? body.format.schema : null;
  if (schema && typeof schema === "object" && JSON.stringify(schema).length < 30000) output.format = { type: "json_schema", schema };
  if (Object.keys(output).length) msg.output_config = output;
  return { msg, tier };
}

// Günlük kota: Supabase'deki use_ai_quota işlevi kullanıcının bugünkü toplamını artırıp döndürür.
async function quota(sbUrl, sbKey, auth, units) {
  const limit = Number(process.env.AI_DAILY_LIMIT || 0);
  if (!limit || !sbUrl) return null;
  let r;
  try {
    r = await fetch(sbUrl.replace(/\/$/, "") + "/rest/v1/rpc/use_ai_quota", { method: "POST", headers: { authorization: auth, apikey: sbKey, "content-type": "application/json" }, body: JSON.stringify({ units }) });
  } catch { return err(503, "quota_unavailable"); }
  if (!r.ok) return err(503, "quota_unavailable");
  const used = Number(await r.json().catch(() => NaN));
  if (!Number.isFinite(used)) return err(503, "quota_unavailable");
  return used > limit ? err(429, "quota") : null;
}

async function send(key, msg) {
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify(msg),
  });
}

export default async function handler(req) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (req.method === "GET") return new Response(JSON.stringify({ ok: true, anahtar_var: !!key, giris_zorunlu: !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY), erisim_kodu_var: !!process.env.ACCESS_CODE, model: models().fast, guclu_model: models().quality, gunluk_sinir: Number(process.env.AI_DAILY_LIMIT || 0) || null }), { headers: { "content-type": "application/json" } });
  if (req.method !== "POST") return err(405, "method");
  if (!key) return err(500, "ANTHROPIC_API_KEY tanımlı değil");
  const code = process.env.ACCESS_CODE;
  const sbUrl = process.env.SUPABASE_URL, sbKey = process.env.SUPABASE_ANON_KEY;
  // An incomplete setup must not enable unauthenticated billable requests.
  if (!!sbUrl !== !!sbKey || (!sbUrl && !code)) return err(503, "auth_not_configured");
  const auth = req.headers.get("authorization") || "";
  if (sbUrl && sbKey) { // only signed-in users may generate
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
  if (!body || typeof body !== "object") return err(400, "prompt");
  const built = build(body);
  if (built.error) return err(...built.error);
  const blocked = await quota(sbUrl, sbKey, auth, UNITS[built.tier]);
  if (blocked) return blocked;
  let r = await send(key, built.msg);
  // Biçim ya da düşünme ayarı kabul edilmezse düz istekle bir kez daha dene; not yine üretilir.
  if (r.status === 400 && built.msg.output_config) {
    const plain = { ...built.msg }; delete plain.output_config;
    r = await send(key, plain);
  }
  if (!r.ok) return err(r.status === 429 || r.status === 529 ? 429 : 502, "upstream_error");
  return new Response(r.body, { headers: { "content-type": "text/event-stream", "cache-control": "no-store" } });
}
