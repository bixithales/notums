// Check the cache scope offline, using the actual files to validate the manifest.
'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), origin='https://notums.invalid';
const handlers={}, deleted=[],paths=[];
const api={location:{origin},addEventListener(name,fn){handlers[name]=fn}};
const cache={addAll:async files=>paths.push(...files), put:async()=>{}};
const caches={open:async()=>cache,keys:async()=>['unrelated','notatolyesi-v1','notums-ui-v19'],delete:async k=>deleted.push(k),match:async()=>new Response('local')};
const runtime={self:api,caches,URL,fetch:async()=>{throw Error('offline')}};
vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),runtime);
const waits=[];
const waitUntil=promise=>waits.push(promise);
function respond(url,init){
 let pending=null;
 handlers.fetch({request:new Request(new URL(url,origin),init),waitUntil,respondWith(value){pending=value}});
 return pending;
}
(async()=>{
 handlers.install({waitUntil});
 handlers.activate({waitUntil});
 await Promise.all(waits);
  assert.deepEqual(deleted,['notatolyesi-v1','notums-ui-v19']);
 for(const name of paths) assert(fs.existsSync(path.join(root,name)),name);
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const [,name] of html.matchAll(/(?:src|href)="([a-z0-9.-]+)"/g)){
   assert(paths.includes('/'+name),'not in shell: '+name);
 }
 assert.equal(respond('/api/claude'),null);
 assert.equal(respond('/api/claude',{method:'POST'}),null);
 assert.equal(respond('https://other.invalid/app.js'),null);
 assert.equal(respond('/?code=fixture'),null);
 assert.equal(respond('/app.js',{headers:{authorization:'Bearer fixture'}}),null);
 assert.equal(await (await respond('/app.js')).text(),'local');
 console.log('OK offline cache,',paths.length,'public paths');
})().catch(e=>{console.log(e.message.slice(0,180));process.exitCode=1});
