'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
module.exports=async({c,p,mode,aiRequests})=>{
 const button=name=>p.getByRole('button',{name,exact:true}).first();
 const text=name=>p.getByText(name,{exact:true}).first();
 const shot=async name=>{
  if(!process.env.NOTUMS_SHOTS)return;
  await p.waitForTimeout(460);
  await p.screenshot({path:path.join(process.env.NOTUMS_SHOTS,name+'.png')});
 };
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await text(mode==='study-transfer-first'?'Henüz defterin yok':'Örnek ders').waitFor();
 if(mode.startsWith('study-transfer'))return require('./transfer-test.cjs')({c,p,mode,aiRequests,button,text,shot,fits});
 if(await button('Tamam').count())await button('Tamam').click();
 if(['study-pick','study-attach','study-canvas-files'].includes(mode))return require('./sources-test.cjs')({c,p,mode,aiRequests,button,text,shot,fits});
 if(mode==='study-settings'){
  await button('Takvim').click();await p.locator('.ag-calendar').waitFor();
  assert.equal(await p.locator('html').getAttribute('data-look'),'book');
  assert.equal(await p.locator('.ag-header .looks').count(),0);
  await shot('calendar');
  await p.locator('.avatar').first().click();
  await text('Takvim ve widget ayarları').click();await p.locator('.study-looks').waitFor();
  await shot('settings');
  await p.locator('.study-looks [data-mode="glass"]').first().click();
  await p.locator('.study-looks [data-mode="topic"]').click();await button('Kaydet').click();
  await button('Takvim').click();
  await p.waitForFunction(()=>document.documentElement.dataset.look==='glass');
  await p.locator('.ag-widget-link').click();
  await p.waitForFunction(()=>document.documentElement.dataset.look==='topic');
  return;
 }
 if(mode==='study-direct'){
  await button('Sohbet').click();await p.locator('.sd-option').nth(1).click();
  await p.locator('.sd-write textarea').fill('Hücre zarı');await button('Gönder').click();
  await p.locator('.sd-sample img').waitFor();assert.equal(aiRequests.length,1);
  await button('Deftere ekle').click();await p.locator('label.field select').first().selectOption('');
  await p.locator('label.field input').first().fill('Biyoloji');
  await button('Notu ekle').click();await button('Tuvalde aç').waitFor();
  await p.waitForFunction(()=>window.record.writes.length>0);
  assert.equal(await p.evaluate(()=>JSON.parse(sessionStorage.teststate).courses[0].name),'Biyoloji');
  await p.locator('.sd-context select').selectOption({index:1});
  await p.locator('.sd-option').first().click();
  await p.locator('.sd-write textarea').fill('Bu konuyu kısaca anlat.');await button('Gönder').click();
  await text('Difüzyon enerji harcamaz.').waitFor();assert(aiRequests[1].includes('Seçili ders içeriği'));
  return;
 }
 if(mode==='study-chat'||mode==='study-mobile'){
  if(mode==='study-mobile')await p.setViewportSize({width:390,height:844});
  await button('Sohbet').click();await p.locator('.sd-compose').waitFor();await shot(mode+'-home');
  const send=async s=>{await p.locator('.sd-write textarea').fill(s);await button('Gönder').click()};
  await send('Difüzyon nedir?');await text('Difüzyon enerji harcamaz.').waitFor();
  await button('Nota dönüştür').click();
  await p.locator('.sd-sample img').waitFor();await fits();await shot(mode+'-answer');
  await button('Önizlemeyi aç').click();await p.locator('.sd-zoom img').waitFor();await button('Kapat').last().click();
  await button('Deftere ekle').click();await button('Notu ekle').click();
  await button('Tuvalde aç').waitFor();await p.waitForFunction(()=>window.record.writes.length>0);
  assert.equal(await p.evaluate(()=>JSON.parse(sessionStorage.teststate).courses[0].topics[0].outputs.note.length),1);
  await button('Tuvalde aç').click();
  await p.locator('.st-editor canvas.interactive').waitFor();await p.waitForTimeout(800);await shot(mode+'-note');
  assert.equal(await p.locator('.st-travel,.st-fit,.st-finger').count(),0);
  assert.equal(await p.evaluate(()=>window.sceneWrites.length),0);
  await button('Sayfa ekle').click();await p.waitForFunction(()=>window.sceneWrites.length>0);
  await p.waitForTimeout(950);
  await button('Geri dön').first().click();await button('Düzenle').waitFor();
  assert.equal(aiRequests.length,2);
  return
 }
 await text('Örnek ders').click();
 if(mode==='study-shelf'){
  await text('Hücre biyolojisi').click();await p.locator('.sd-cover img').nth(2).waitFor();
  const boxes=await p.locator('.sd-card').evaluateAll(xs=>xs.map(x=>x.getBoundingClientRect().toJSON()));
  assert.equal(boxes[0].y,boxes[1].y);assert(boxes[1].x>boxes[0].x&&boxes[0].width<210);
  await shot('shelf');await p.locator('.sd-pick').first().click();await p.locator('.sd-cover').first().click();
  await p.locator('.st-editor canvas.interactive').waitFor();await p.waitForTimeout(600);
  await p.setViewportSize({width:860,height:760});await fits();await shot('editor');
  return;
 }
 if(mode==='study-photo'){
  await p.setViewportSize({width:390,height:844});
  const photo=await p.screenshot({type:'jpeg',quality:70});
  await button('Not oluştur').first().click();await text('Fotoğraf').click();
  await p.locator('input[type=file]').first().setInputFiles({name:'Tahta.jpg',mimeType:'image/jpeg',buffer:photo});
  await button('Kaynak üzerine yaz').scrollIntoViewIfNeeded();await fits();await shot('mobile-create');
  await button('Kaynak üzerine yaz').click();
  await p.locator('.st-editor canvas.interactive').waitFor();await p.waitForTimeout(650);
  await button('Geri dön').first().click();await p.locator('.cvcard').first().waitFor();
  await text('Tahta').first().waitFor();await p.locator('.cvcard').first().click();
  await p.locator('.st-editor canvas.interactive').waitFor();
  assert.equal(aiRequests.length,0);return;
 }
 const pdf=await c.newPage();
 await pdf.setContent('<style>@page{size:600px 360px;margin:12px}h1{break-before:page}</style><h1>Birinci sayfa</h1><p>Deneme</p><h1>Sonraki sayfa</h1>');
 const buf=await pdf.pdf({preferCSSPageSize:true});await pdf.close();
 if(mode==='study-import')await button('Not oluştur').first().click();
 else await button('Kaynak üzerine yaz').click();
 await p.locator('input[type=file]').first().setInputFiles({name:'Hücreler.pdf',mimeType:'application/pdf',buffer:buf});
 if(mode==='study-import'){await button('Kaynak üzerine yaz').scrollIntoViewIfNeeded();await shot('create');await button('Kaynak üzerine yaz').click()}
 else await button('Ekle ve aç').click();
 await p.locator('.st-editor canvas.interactive').waitFor();await p.waitForTimeout(650);
 assert.equal(await p.locator('.st-travel,.st-fit,.st-finger,.st-paper-toggle').count(),0);
 await shot('document');
 if(mode==='study-import'){
  await p.waitForTimeout(150);
  const cd=await c.newCDPSession(p);
  const touch=(type,ys)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:ys.map((y,i)=>({x:540+i*120,y,id:i+1,radiusX:4,radiusY:4}))});
  const rail=()=>p.locator('.st-rail').getAttribute('aria-valuenow').then(Number);
  const before=await rail();
  await touch('touchStart',[600]);await touch('touchMove',[510]);await touch('touchMove',[400]);
  await p.waitForTimeout(100);await touch('touchEnd',[]);
  await p.waitForTimeout(300);assert(await rail()>before,'Parmak belgeyi kaydırmadı');
  await p.waitForTimeout(1400);assert.equal(await p.evaluate(()=>window.sceneWrites.length),1);
  const pen=(type,x,y)=>cd.send('Input.dispatchMouseEvent',{type,x,y,pointerType:'pen',button:'left',buttons:type==='mouseReleased'?0:1,force:0.6,clickCount:1});
  await pen('mousePressed',500,290);await pen('mouseMoved',545,350);await pen('mouseMoved',635,270);await pen('mouseReleased',635,270);
  await p.waitForTimeout(2300);await shot('ink');
  assert(await p.evaluate(()=>Object.values(window.testScenes)[0].elements.some(x=>x.type==='freedraw')),'Kalem çizimi kaydedilmedi');
 }

 assert.equal(aiRequests.length,0);
 await button('Sayfa ekle').click();
 await p.waitForFunction(expected=>window.sceneWrites.length>=expected, mode==='study-import'?3:2);
 const sheets=await p.evaluate(()=>Object.values(window.testScenes)[0].elements.filter(x=>x.customData?.paper).map(x=>({y:x.y,h:x.height,id:x.fileId})));
 assert.equal(sheets.length,3);assert(sheets[2].y>sheets[1].y+sheets[1].h);assert(sheets[0].id.startsWith('dp'));
 assert.equal(aiRequests.length,0);
};
