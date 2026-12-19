// Not üretimi ve sunucu ayarları için çevrimdışı testler. Gerçek istek gönderilmez.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const G = require('../notegen.js');

// ---------- sunucu ----------
const source = fs.readFileSync(new URL('../api/claude.js', import.meta.url), 'utf8');
const server = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
for (const n of ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'ACCESS_CODE', 'MODEL', 'QUALITY_MODEL', 'AI_DAILY_LIMIT']) delete process.env[n];
{
  const big = 'K'.repeat(3000);
  const { msg, tier } = server.build({ parts: [{ text: big, cache: true }, { text: 'görev', cache: true }], system: 'S'.repeat(2000), format: { type: 'json_schema', schema: { type: 'object' } }, effort: 'medium', tier: 'quality', model: 'claude-opus-5-5' });
  assert.equal(tier, 'quality');
  assert.equal(msg.model, 'claude-sonnet-5-5', 'model adı tarayıcıdan alınmaz');
  assert.deepEqual(msg.messages[0].content[0].cache_control, { type: 'ephemeral' });
  assert.equal(msg.messages[0].content[1].cache_control, undefined, 'kısa parça önbelleğe alınmaz');
  assert.deepEqual(msg.system[0].cache_control, { type: 'ephemeral' });
  assert.deepEqual(msg.output_config, { effort: 'medium', format: { type: 'json_schema', schema: { type: 'object' } } });
  assert.equal(msg.temperature, undefined);
  process.env.QUALITY_MODEL = 'off'; process.env.MODEL = 'claude-haiku-5-5';
  assert.equal(server.build({ prompt: 'x', tier: 'quality' }).msg.model, 'claude-haiku-5-5');
  delete process.env.QUALITY_MODEL; delete process.env.MODEL;
  assert.equal(server.build({ prompt: 'x', effort: 'max', format: { type: 'other' } }).msg.output_config, undefined);
  assert.deepEqual(server.build({ parts: [] }).error, [400, 'prompt']);
  assert.deepEqual(server.build({ prompt: 'a'.repeat(400001) }).error, [413, 'too_large']);
}
{ // biçim reddedilirse düz istekle yeniden dener; kota
  process.env.ANTHROPIC_API_KEY = 'test'; process.env.SUPABASE_URL = 'https://acc.invalid'; process.env.SUPABASE_ANON_KEY = 'pub';
  const sent = []; let first400 = true, used = 3, rpcOk = true;
  globalThis.fetch = async (url, o) => {
    if (url.endsWith('/auth/v1/user')) return new Response('{}');
    if (url.endsWith('/rest/v1/rpc/use_ai_quota')) { sent.push(['rpc', JSON.parse(o.body).units]); return rpcOk ? new Response(String(used)) : new Response('no', { status: 404 }); }
    const b = JSON.parse(o.body); sent.push(['api', !!b.output_config]);
    if (b.output_config && first400) { first400 = false; return new Response('bad', { status: 400 }); }
    return new Response('data: {"type":"message_stop"}\n\n');
  };
  const call = (payload) => server.default(new Request('https://x.invalid/api/claude', { method: 'POST', headers: { authorization: 'Bearer t', 'x-forwarded-for': '1.1.1.' + Math.random() }, body: JSON.stringify(payload) }));
  assert.equal((await call({ prompt: 'x', effort: 'low' })).status, 200);
  assert.deepEqual(sent, [['api', true], ['api', false]]);
  process.env.AI_DAILY_LIMIT = '10'; sent.length = 0;
  assert.equal((await call({ prompt: 'x', tier: 'quality' })).status, 200);
  assert.deepEqual(sent[0], ['rpc', 5]);
  used = 11; assert.equal((await call({ prompt: 'x' })).status, 429);
  rpcOk = false; assert.equal((await call({ prompt: 'x' })).status, 503);
  delete process.env.AI_DAILY_LIMIT;
}

// ---------- şablonlar ----------
{
  const t = G.toBlocks({ type: 'table', title: 'T', rows: [['A', 'B', 'C', 'D', 'E'], ['1', '2', '3', '4', '5']] }, false);
  assert.equal(t[0].rows[0].length, 4); assert.equal(t[0].rows[1][3], '4 · 5');
  assert.equal(t[0].fracs.length, 4); assert(Math.abs(t[0].fracs.reduce((a, b) => a + b, 0) - 1) < 0.01);
  const f = G.toBlocks({ type: 'flow', title: 'Süreç', steps: [1, 2, 3, 4, 5, 6].map((n) => ({ baslik: 'A' + n, aciklama: 'açıklama' })), labels: [] }, false);
  assert.equal(f.length, 2); assert.equal(f[0].steps.length, 4); assert.equal(f[0].steps[0], 'A1\naçıklama');
  const m = G.toBlocks({ type: 'multi', cards: [1, 2, 3, 4].map((n) => ({ title: 'K' + n, lines: ['x'] })) }, false);
  assert.deepEqual(m.map((b) => b.type), ['multi', 'box']);
  assert.equal(G.toBlocks({ type: 'figure', ara: 'Rosa', baslik: 'Gül', lines: ['→ yaprak'] }, false)[0].type, 'box');
  assert.equal(G.cleanLine('- **Önemli** bilgi'), '→ Önemli bilgi');
  assert.equal(G.cleanLine('★Kural'), '★ Kural');
}
// ---------- tekrar ayıklama ----------
{
  const secs = [
    { head: 'A', blocks: [{ type: 'box', title: 'x', lines: ['→ Difüzyonda enerji harcanmaz ve madde yoğunluk farkıyla hareket eder.', '→ Kısa'] }] },
    { head: 'B', blocks: [{ type: 'box', title: 'y', lines: ['★ Difüzyonda enerji harcanmaz, madde yoğunluk farkıyla hareket eder!', '→ Aktif taşıma ATP ister ve gradiente karşı çalışır.'] }, { type: 'callout', lines: ['→ Kısa'] }] },
  ];
  const n = G.dedupe(secs);
  assert.equal(n, 1);
  assert.deepEqual(secs[1].blocks[0].lines, ['→ Aktif taşıma ATP ister ve gradiente karşı çalışır.']);
  assert.equal(secs[1].blocks.length, 2, 'kısa satırlar ayıklanmaz');
}
// ---------- son okuma ----------
{
  const note = { title: 'N', sections: [{ head: 'Giriş', blocks: [{ type: 'box', title: 'T', lines: ['→ Enzimler reaksiyonu hızlandırır olan.', '→ Sıcaklık 37 °C idealdir.', '→ Tekrar eden satır.'] }, { type: 'flow', title: 'F', steps: ['A\nbir', 'B\niki'] }] }] };
  assert.match(G.listing(note), /\[s0\.b0\.l1\] → Sıcaklık 37 °C idealdir\./);
  const n = G.applyEdits(note, [
    { id: 's0.b0.l0', islem: 'degistir', yeni: 'Enzimler reaksiyonu hızlandırır.' },
    { id: 's0.b0.l1', islem: 'degistir', yeni: '→ Sıcaklık 40 °C idealdir.' },
    { id: '[s0.b0.l2]', islem: 'sil', yeni: '' },
    { id: 's0.b1.a1', islem: 'degistir', yeni: 'B — ikinci' },
    { id: 's9.b0.l0', islem: 'sil', yeni: '' },
  ]);
  assert.equal(n, 3);
  assert.deepEqual(note.sections[0].blocks[0].lines, ['→ Enzimler reaksiyonu hızlandırır.', '→ Sıcaklık 37 °C idealdir.']);
  assert.equal(note.sections[0].blocks[1].steps[1], 'B\nikinci');
}
// ---------- tüm akış ----------
{
  const calls = []; let warmBefore = null;
  const sample = {
    json: async (prompt, o) => {
      calls.push(o);
      const sch = o.format?.schema?.properties || {};
      if (sch.sections && sch.kavramlar) return { konu: 'Taşıma', title: 'HÜCRE ZARI', subtitle: 'Biyoloji', kavramlar: ['Difüzyon'], sections: [{ head: 'Pasif', theme: 'blue', kapsam: 'k', anahtar: ['difüzyon'] }, { head: 'Aktif', theme: 'pink', kapsam: 'k', anahtar: ['pompa'] }, { head: 'Özet', theme: 'green', kapsam: 'k', anahtar: [] }], notes: [] };
      if (sch.blocks) {
        const i = /YALNIZCA (\d+)\./.exec(o.parts[1].text)[1];
        if (i === '1') { o.onText?.(); await new Promise((r) => setTimeout(r, 20)); }
        else if (warmBefore === null) warmBefore = calls.filter((c) => c.format?.schema?.properties?.blocks).length;
        return { blocks: [{ type: 'box', title: 'B' + i, lines: ['→ Ortak cümle bütün bölümlerde aynen tekrar ediyor burada.', '→ Bölüme özgü bilgi numara ' + i + ' burada yazıyor.'] }, { type: 'flow', title: 'F', steps: [{ baslik: 'a', aciklama: 'b' }, { baslik: 'c', aciklama: 'd' }], labels: [''] }] };
      }
      if (sch.islemler) { assert.match(o.parts[0].text, /\[s0\.b0\.l0\]/); return { islemler: [{ id: 's0.b0.l1', islem: 'degistir', yeni: '→ Bölüme özgü bilgi, numara 1.' }], uyarilar: ['Bölüm 2 kısa.'] }; }
      throw Error('beklenmeyen');
    },
  };
  const steps = [];
  const out = await G.note(sample, 'kaynak metni', { name: 'ders.pdf' }, { onText: (t) => steps.push(t) }, { model: { model: 'claude-haiku-5-5' } });
  assert.equal(calls[0].tier, 'quality'); assert.equal(calls[0].parts[0].cache, undefined); assert.equal(calls[1].parts[0].cache, true);
  assert.equal(calls[1].tier, 'fast'); assert.equal(calls[1].parts[0].text, calls[2].parts[0].text, 'bölümler aynı kaynak önekini paylaşır');
  assert.equal(calls[1].system, calls[2].system);
  assert.equal(warmBefore, 2, 'diğer bölümler ilk bölüm başladıktan sonra gider');
  assert.match(calls[2].parts[1].text, /1\. Pasif[\s\S]*2\. Aktif[\s\S]*3\. Özet/, 'her bölüm tam planı görür');
  assert.equal(calls.at(-1).tier, 'quality');
  assert.equal(out.sections[1].theme, 'orange');
  const all = JSON.stringify(out);
  assert.equal(all.split('Ortak cümle').length - 1, 1, 'tekrar ayıklandı');
  assert.match(all, /numara 1\./);
  assert(out.notes.some((n) => n.includes('Son okuma')));
  assert.deepEqual(steps.slice(0, 1), ['Plan çıkarılıyor']); assert(steps.includes('Son okuma yapılıyor'));
  for (const c of calls) assert.equal(c.cache, false);
}
// ---------- istek gövdesi ----------
{
  const w = G.wire('düz', [], { parts: [{ text: 'a', cache: 1 }], system: 's', format: { type: 'json_schema', schema: {} }, tier: 'quality', effort: 'medium', signal: {} });
  assert.deepEqual(Object.keys(w).sort(), ['effort', 'format', 'images', 'parts', 'system', 'tier']);
  assert.deepEqual(G.wire('düz', [], {}), { images: [], prompt: 'düz' });
  assert(G.extras('test').format && !G.extras('note').format);
  const r = G.post('review', { sections: [{ head: 'A', theme: 'blue', blocks: [{ type: 'table', title: 't', rows: [['a', 'b'], ['1', '2']] }] }] });
  assert(r.sections[0].blocks[0].fracs);
}
// Şemalar yapılandırılmış çıktı sınırlarına uyar: isteğe bağlı alan yok, birleşim az.
{
  const count = (s, acc = { optional: 0, unions: 0 }) => {
    if (!s || typeof s !== 'object') return acc;
    if (s.anyOf) acc.unions++;
    if (s.type === 'object') { assert.equal(s.additionalProperties, false); acc.optional += Object.keys(s.properties).filter((k) => !s.required.includes(k)).length; }
    for (const v of Object.values(s)) if (v && typeof v === 'object') count(v, acc);
    return acc;
  };
  for (const [k, s] of Object.entries(G.SCHEMA)) {
    const c = count(typeof s === 'function' ? s(true) : s);
    assert.equal(c.optional, 0, k); assert(c.unions <= 2, k);
  }
}
console.log('OK not üretimi: sunucu, şablonlar, tekrar, son okuma, akış');
