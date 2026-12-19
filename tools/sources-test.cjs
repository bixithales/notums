'use strict';
const assert=require('node:assert/strict');
module.exports=async({c,p,mode,aiRequests,button,text,shot,fits})=>{
 const pdf=async mark=>{
  const page=await c.newPage();
  await page.setContent('<style>@page{size:600px 800px;margin:12px}</style><h1>'+mark+'</h1><p>Tek kaynak testi. Bu dosya hücre fizyolojisi için eklenmiştir.</p>');
  const buffer=await page.pdf({preferCSSPageSize:true});await page.close();
  return {name:mark+'.pdf',mimeType:'application/pdf',buffer};
 };
 const first=await pdf('ALFA111'),second=await pdf('BETA222');
 const canvas=p.locator('.st-editor canvas.interactive');
 if(mode==='study-canvas-files'){
  await button('Tuval').click();
  await p.locator('.sr-tools input').setInputFiles(first);
  await button('Tuvali aç').click();await canvas.waitFor();await p.waitForTimeout(800);
  await shot('fit-page');
  const zoom=async()=>parseInt((await p.locator('.st-editor').innerText()).match(/(\d+)%/)[1],10);
  const initial=await zoom();assert(initial<35);
  await canvas.dispatchEvent('wheel',{ctrlKey:true,deltaY:85,clientX:500,clientY:360});
  await p.waitForTimeout(400);assert(await zoom()<initial);
  await shot('zoom-out');
  await p.locator('.st-bar input[type=file]').setInputFiles(second);
  await p.waitForFunction(()=>window.sceneWrites.length>=2);await p.waitForTimeout(900);
  await button('Sayfa ekle').click();await p.waitForTimeout(750);
  await button('Kâğıt değiştir').click();await p.locator('.st-pop button').nth(1).click();await p.waitForTimeout(900);
  const state=await p.evaluate(()=>Object.values(window.testScenes)[0]);
  const papers=state.elements.filter(el=>el.customData?.paper);
  assert.equal(papers.length,3);assert.equal(new Set(papers.map(x=>x.id)).size,3);
  assert(papers.slice(0,2).every(el=>el.fileId.startsWith('dp')&&state.files[el.fileId]));assert(papers[2].fileId.startsWith('paper-'));
  assert(JSON.stringify(state.lines[1]).includes('BETA222'));
  assert.equal(aiRequests.length,0);await p.setViewportSize({width:390,height:844});await fits();await shot('canvas-mobile');
  await button('Geri dön').click();await button('Sohbet').click();
  const options=p.locator('.sr-context option');
  assert.equal(await options.count(),3);
  await p.locator('.sr-context select').selectOption({index:2});
  await p.locator('.sd-write textarea').fill('Kaynağı açıkla');await button('Gönder').click();
  await p.locator('.sd-assistant').first().waitFor();
  assert(aiRequests[0].includes('BETA222')&&!aiRequests[0].includes('ALFA111'));
  return
 }
 const send=async s=>{await p.locator('.sd-write textarea').fill(s);await button('Gönder').click()};
 if(mode==='study-attach'){
  await button('Sohbet').click();
  await send('ESKI999');await text('Difüzyon enerji harcamaz.').waitFor();
  const attach=p.locator('.sr-context input');
  await attach.setInputFiles(first);await send('Bu PDF ne anlatıyor?');
  await p.locator('.sd-assistant').nth(1).waitFor();
  assert(aiRequests[1].includes('ALFA111')&&!aiRequests[1].includes('ESKI999'));
  await attach.setInputFiles(second);await p.locator('.sd-option').nth(1).click();await send('Özetle');
  await p.locator('.sd-sample img').waitFor();await shot('chat-file');
  assert(aiRequests[2].includes('BETA222')&&!aiRequests[2].includes('ALFA111'));
  await p.setViewportSize({width:390,height:844});await fits();await shot('chat-file-mobile');
  await p.locator('.sr-context select').selectOption({label:'Dosya · ALFA111.pdf'});await send('Bir not daha');
  await p.locator('.sd-sample img').nth(1).waitFor();
  assert(aiRequests[3].includes('ALFA111')&&!aiRequests[3].includes('BETA222'));
  await button('Nota dönüştür').click();await p.locator('.sd-sample img').nth(2).waitFor();
  assert(!aiRequests[4].includes('ALFA111')&&!aiRequests[4].includes('BETA222'));
  await attach.setInputFiles({name:'Bozuk.pdf',mimeType:'application/pdf',buffer:Buffer.from('bad file')});
  await send('Yalnızca bunu özetle');await p.locator('.sd-chat [role=alert]').waitFor();
  assert.equal(aiRequests.length,5);assert.equal(await p.locator('.sd-write textarea').inputValue(),'Yalnızca bunu özetle');
  return
 }
 await text('Örnek ders').click();
 for(const [i,file] of [first,second].entries()){
  await button(i?'Belge ekle':'Kaynak üzerine yaz').click();
  await p.locator('.dialog input[type=file]').first().setInputFiles(file);
  await button('Ekle ve aç').click();await canvas.waitFor();await p.waitForTimeout(400);
  await button('Geri dön').first().click();await p.locator('.cvcard').first().waitFor();
 }
 await p.locator('.vtab').first().click();await button('Not oluştur').click();
 assert.equal(aiRequests.length,0);assert(await p.locator('.dfoot .sd-main').isDisabled());
 await p.locator('.sr-row').first().click();await shot('pick-source');
 await p.locator('.dfoot .sd-main').click();await p.locator('.sd-card').first().waitFor();
 assert(aiRequests.length>=2);assert(aiRequests.every(x=>!x.includes('BETA222'))&&aiRequests.filter(x=>x.includes('KAYNAK')).every(x=>x.includes('ALFA111'))&&aiRequests.some(x=>x.includes('ALFA111')));
 if(mode==='study-notegen')return require('./notegen-fixture.cjs').check({p,aiRequests,shot});
 const last=aiRequests.length;
 await button('Yeni not').click();await p.locator('.sr-row').nth(1).click();await shot('pick-second');
 await p.locator('.dfoot .sd-main').click();await p.locator('.sd-card').nth(1).waitFor();
 assert(aiRequests.length>last);assert(aiRequests.slice(last).every(x=>!x.includes('ALFA111'))&&aiRequests.slice(last).filter(x=>x.includes('KAYNAK')).every(x=>x.includes('BETA222'))&&aiRequests.slice(last).some(x=>x.includes('BETA222')));
 await shot('origin');
};
