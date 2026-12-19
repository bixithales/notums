// Offline API integration. No request is sent and real env values aren't used.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../api/claude.js',import.meta.url),'utf8');
const {default:handle}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const url='https://notums.invalid/api/claude';
const trials = [];
let authOK=true,upstream=200;
globalThis.fetch=async(target,opts)=>{
  trials.push(target);
  if(target==='https://accounts.invalid/auth/v1/user'){
    assert.equal(opts.headers.authorization,'Bearer fixture');
    return new Response('{}',{status:authOK?200:401});
  }
  assert.equal(target,'https://api.anthropic.com/v1/messages');
  const body=JSON.parse(opts.body);
  assert.equal(body.stream,true);
  assert.equal(body.messages[0].content.at(-1).text,'Ders notu');
  return new Response(upstream===200?'data: {"type":"message_stop"}\n\n':'internal error detail',{status:upstream});
};
async function send(headers={},payload={prompt:'Ders notu'}){
  return handle(new Request(url,{method:'POST',headers,body:JSON.stringify(payload)}));
}
const token={authorization:'Bearer fixture'};
for(const name of ['SUPABASE_URL','SUPABASE_ANON_KEY','ACCESS_CODE','ANTHROPIC_API_KEY','MODEL'])delete process.env[name];
assert.equal((await send()).status,500);
process.env.ANTHROPIC_API_KEY='test';
assert.equal((await send()).status,503);
process.env.SUPABASE_URL='https://accounts.invalid';
assert.equal((await send(token)).status,503);
process.env.SUPABASE_ANON_KEY='public-test';
assert.equal((await send()).status,401);
assert.deepEqual(trials,[]);
authOK=false;
assert.equal((await send(token)).status,401);
authOK=true;
assert.equal((await send(token,null)).status,400);
const ok=await send(token);
assert.equal(ok.status,200);
assert.equal(ok.headers.get('content-type'),'text/event-stream');
assert.match(await ok.text(),/message_stop/);
upstream=429;const blocked=await send(token);assert.equal(blocked.status,429);
assert.doesNotMatch(await blocked.text(),/internal error detail/);
delete process.env.SUPABASE_URL;delete process.env.SUPABASE_ANON_KEY;
process.env.ACCESS_CODE='fixture';upstream=200;
assert.equal((await send()).status,401);
assert.equal((await send({'x-access-code':'fixture'})).status,200);
console.log('OK 10 offline API scenarios');
