'use strict';
// Local browser regression checks. Use a machine with Node 20+, Chrome and Playwright.
// No real account or network. Only the Supabase client constructor is substituted.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const raw=fs.readFileSync(path.join(root,'app.js'),'utf8');
const js=raw.replace(/li=!window\.claude&&Ise\.supabaseUrl.*?:null;async function MIA\(\)/,'li=window.localFixture;async function MIA()');
assert(js!==raw && js.includes('function useCheckedNotebook('));
const errors=[];
async function test(b,mode){
 const c=await b.newContext({hasTouch:mode==='study-import',serviceWorkers:'block',locale:'tr-TR',viewport:{width:1120,height:820}});
 if(mode==='phone')await c.setDefaultTimeout(10000);
 const p=await c.newPage();p.setDefaultTimeout(12000);
 if(mode==='phone')await p.setViewportSize({width:390,height:844});
 const missing=[];
 p.on('response',res=>{if(res.status()===404)missing.push(new URL(res.url()).pathname)});
 p.on('pageerror',e=>errors.push(mode+': '+e.message.slice(0,120)));
 const study=mode.startsWith('study-');
 const aiRequests=[];
 const isCanvas=mode.startsWith('scene');
 await c.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.hostname!=='localtest.invalid')return route.abort();
   const n=u.pathname==='/'?'index.html':u.pathname.slice(1);
   if(study&&n==='api/claude'){
     const prompt=route.request().postDataJSON().prompt;aiRequests.push(prompt);
     const text=mode==='study-pick'?JSON.stringify({title:'Örnek not',sections:[{head:'Örnek bölüm',theme:'blue'}],blocks:[{type:'box',title:'',lines:['Deneme']}]}) :prompt.includes('JSON ver')?JSON.stringify({title:'Hücre zarı',subtitle:'Taşıma mekanizmaları',sections:[{head:'Difüzyon',lines:['Maddeler yoğunluk farkıyla hareket eder.','ATP harcanmaz.']},{head:'Aktif taşıma',lines:['Enerji gerektirir.','Örnek olarak sodyum pompası.']}]}):'Difüzyon enerji harcamaz.';
     const chunk={type:'content_block_delta',delta:{text}};
     return route.fulfill({contentType:'text/event-stream',body:'data: '+JSON.stringify(chunk)+'\n\n'});
   }
   if(mode==='login') {const file=path.resolve(root,n);if(file.startsWith(root+path.sep)&&fs.existsSync(file))return route.fulfill({path:file}); return route.fulfill({status:404,body:''})}
   if(mode!=='unconfigured'){
     if(n==='config.js')return route.fulfill({contentType:'text/javascript',body:'window.NOT_CONFIG={supabaseUrl:"https://stub.invalid",supabaseAnonKey:"stub"};'});
     if(n==='app.js')return route.fulfill({contentType:'text/javascript',body:js});
   } else if (n==='config.js') return route.fulfill({contentType:'text/javascript',body:'window.NOT_CONFIG={};'});
   const f=path.resolve(root,n);
   if(f.startsWith(root+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return route.fulfill({path:f});
   return route.fulfill({status:404,body:''});
 });
 try{
 await p.addInitScript(mode=>{
  const state={v:2,updatedAt:Date.now(),profile:{name:'Yerel deneme',school:'',year:'',term:''},courses:[{name:'Örnek ders',id:'c1',topics:[],exams:[],color:'sky'}],todos:[],reminders:{}};
  if(mode==='tablet'||mode==='phone'||mode.startsWith('study-')){
   const last=sessionStorage.getItem('teststate');
   if(last)Object.assign(state,JSON.parse(last));
  }
  window.record={reads:0,writes:[]};
  window.sceneWrites=[];
  window.testScenes={};
  if(mode==='study-shelf')state.courses[0].topics=[{id:'t2',name:'Hücre biyolojisi',outputs:{note:['Hücre zarı','Mitokondri','Çekirdek'].map((title,i)=>({id:'n'+i,at:Date.now(),paper:'cizgili',data:{title,sections:[{head:'Kavramlar',blocks:[{type:'box',lines:['Birinci madde','İkinci madde']}]}]}}))},updated:Date.now()}];
  if(mode.startsWith('scene')) state.courses[0].topics=[{id:'t1',name:'Deneme tuvali',outputs:{},hasOwn:true,paper:'kareli',updated:Date.now()}];
  if(mode==='stale'||mode==='missing-with-cache')localStorage.setItem('notatolyesi.v2:demo-user',JSON.stringify({...state,courses:[{name:'Eski ders',id:'old',topics:[],exams:[]}]}));
  window.localFixture={auth:{getSession:async()=>({data:{session:{user:{id:'demo-user',user_metadata:{name:'Yerel deneme'}}}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from(table){return {select(){return this},eq(field,key){if(field==='key')this.key=key;return this},async maybeSingle(){
   if(table==='user_scenes'){
     if(mode.startsWith('study-'))return {data:window.testScenes[this.key]?{data:structuredClone(window.testScenes[this.key])}:null,error:null};
     if(mode==='scene-fail')return {data:null,error:{message:'offline'}};
     if(mode==='scene-missing')return {data:null,error:null};
     return {data:{data:{elements:[],files:{}}},error:null}
   }
   if(table!=='user_state')return {data:null,error:null};
   window.record.reads++;
   if(window.record.reads===1) {
    if(mode==='error'||mode==='stale')return {data:null,error:{message:'Yapay okuma hatası'}};
    if(mode==='reject')throw Error('Simulated network error');
    if(mode==='malformed')return {data:{data:{}},error:null};
    if(mode==='new'||mode==='study-transfer-first'||mode==='missing-with-cache')return {data:null,error:null,status:200};
   }
   return {data:{data:structuredClone(state)},error:null};
  },async upsert(row){if(table==='user_scenes'){window.sceneWrites.push(row.key);window.testScenes[row.key]=structuredClone(row.data);await new Promise(r=>setTimeout(r,650));return {error:mode==='scene-error-save'?{message:'offline'}:null}}
   sessionStorage.setItem('teststate',JSON.stringify(row.data));
   window.record.writes.push(['upsert',table,row.data.courses.length]);return {error:null}},async insert(row){window.record.writes.push(['insert',table,row.data.courses.length]);return {error:null}}}}};
 },mode);
 await p.goto('https://localtest.invalid/',{waitUntil:'domcontentloaded'});
 if(study){await require('./study-test.cjs')({b,c,p,mode,aiRequests});return}
 if(mode==='unconfigured'){await p.getByText(/Bağlantı ayarları yüklenemedi/).waitFor();return}
 if(mode==='login'){
  await p.locator('.authcard input').first().waitFor();
  assert.equal(await p.locator('.authcard input[type=password]').count(),1);return
 }
 if(mode==='tablet'||mode==='phone'){
   const nav=name=>p.getByRole('button',{name,exact:true}).first();
   await p.getByText('Örnek ders',{exact:true}).first().waitFor();
   await p.evaluate(()=>document.fonts.ready);
   const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await fits();
   if(process.env.NOTUMS_SHOTS)await p.screenshot({path:path.join(process.env.NOTUMS_SHOTS,mode+'.png')});
   const clock=p.locator('.fc-trigger:visible').first();
   if(await clock.count()){
    await clock.click();
    await nav('Başlat').click();
    await p.waitForTimeout(1150);
    await nav('Duraklat').click();
    await p.keyboard.press('Escape');
   }
   await nav('Takvim').click();
   await nav('Yeni plan').click();
   await p.getByPlaceholder('Ne yapacaksın?').fill('Deneme görevi');
   await nav('Ekle').click();
   await p.waitForFunction(()=>window.record.writes.length>0);
   await p.reload({waitUntil:'domcontentloaded'});
   await nav('Takvim').click();
   await p.getByText('Deneme görevi',{exact:true}).first().waitFor();
   await fits();
   await nav('Soru çöz').click();
   await p.waitForTimeout(450);
   assert((await p.locator('body').innerText()).toLowerCase().includes('soru'));
   await fits();
   await nav('Tuval').click();
   await p.locator('.st-main').first().waitFor();
   await fits();
   assert.deepEqual(missing,[]);
   return
 }
 if(isCanvas) {
  await p.getByRole('button',{name:'Tuval',exact:true}).first().click();
  await p.locator('.st-entry').filter({hasText:'Deneme tuvali'}).first().click();
  if(mode==='scene-fail'||mode==='scene-missing'){
    await p.getByText('Tuval yüklenemedi',{exact:true}).waitFor();
    await p.getByRole('button',{name:'Tuvali tekrar yükle'}).click();
    await p.getByText('Tuval yüklenemedi',{exact:true}).waitFor();
    await p.waitForTimeout(1700);
    assert.deepEqual(await p.evaluate(()=>window.sceneWrites),[]);
    assert.equal(await p.locator('canvas').count(),0);
  }else{
    await p.locator('.st-editor canvas').first().waitFor({state:'attached'});
    await p.locator('.st-editor .st-plus').click();
    await p.waitForFunction(()=>window.sceneWrites.length>0);
    await p.getByText(/Kaydediliyor/).first().waitFor({state:'attached'});
    await p.getByText(mode==='scene-error-save'?'Kaydedilemedi':'Kaydedildi',{exact:true}).first().waitFor({state:'attached'});
    assert.equal(await p.evaluate(()=>window.sceneWrites[0]),'scene-t1-own');
  }
  return;
 }
 const retry=p.getByRole('button',{name:'Tekrar dene',exact:true});
 const failed=!['good','new'].includes(mode);
 if(failed){
  await retry.waitFor();await p.waitForTimeout(1370);
  assert.deepEqual(await p.evaluate(()=>window.record),{reads:1,writes:[]});
  const cache=await p.evaluate(()=>localStorage.getItem('notatolyesi.v2:demo-user'));
  if(mode==='stale'||mode==='missing-with-cache')assert.equal(JSON.parse(cache).courses[0].name,'Eski ders');else assert.equal(cache,null);
  await retry.click();
 }
 if(mode!=='new')await p.getByText('Örnek ders',{exact:true}).first().waitFor();
 else await p.getByText('Defterlerim',{exact:true}).first().waitFor();
 await p.waitForTimeout(1400);
 assert.deepEqual(await p.evaluate(()=>window.record),{reads:failed?2:1,writes:[]});
 if(mode==='good'||mode==='new'){
  await p.getByRole('button',{name:/Yeni defter/i}).first().click();
  await p.locator('input:visible').first().fill('Deneme defteri');
  await p.getByRole('button',{name:'Defteri ekle',exact:true}).click();
  await p.waitForFunction(()=>window.record.writes.length>0);
  assert.deepEqual(await p.evaluate(()=>window.record.writes),[[mode==='new'?'insert':'upsert','user_state',mode==='new'?1:2]]);
 }
 }catch(e){console.log('FAIL',mode,(await p.locator('body').innerText()).slice(0,260),e.message.slice(0,225));throw e}
 finally{await c.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const cases=process.argv.length>2?process.argv.slice(2):['good','new','error','stale','reject','malformed','missing-with-cache','unconfigured','login','scene-missing','scene-fail','scene-save','scene-error-save','tablet','phone','study-doc','study-import','study-mobile','study-settings','study-chat','study-shelf','study-direct','study-photo','study-pick','study-attach','study-canvas-files'];
 if(process.argv.length===2)cases.push('study-transfer','study-transfer-long','study-transfer-error','study-transfer-ink','study-transfer-first');
 for(let i=0;i<cases.length;i+=3){
  const batch=await Promise.allSettled(cases.slice(i,i+3).map(async m=>{await test(b,m);console.log('OK',m)}));
   batch.forEach(r=>{if(r.status==='rejected')process.exitCode=1})
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.log(e.message.slice(0,400));process.exitCode=1});
