'use strict'
const assert=require('node:assert/strict')
const {deflateRawSync}=require('node:zlib')
function penPdf(){
 let str='%PDF-1.7\n',table='0000000000 65535 f \n'
 const objects=[
  '<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
  '<< /Type /Page /Parent 2 0 R /Resources << >> /MediaBox [0 0 400 600] /Annots [4 0 R] >>',
  '<< /Type /Annot /Subtype /Ink /F 4 /Rect [30 340 250 450] /InkList [[40 390 90 358 240 440]] /BS << /W 2 >> /C [0 0 1] >>'
 ]
 objects.forEach((s,i)=>{table+=String(str.length).padStart(10,'0')+' 00000 n \n';str+=(i+1)+' 0 obj\n'+s+'\nendobj\n'})
 return Buffer.from(str+'xref\n0 5\n'+table+'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n'+str.length+'\n%%EOF\n')
}
function zip(items){
 const data=[],headers=[]
 let offset=0
 for(const [name,value] of items){
  const n=Buffer.from(name),b=Buffer.from(value),raw=deflateRawSync(b),l=Buffer.alloc(30),c=Buffer.alloc(46)
  let crc=-1
  for(const v of b){crc^=v;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  l.writeUInt32LE(0x04034b50);l.writeUInt16LE(20,4);l.writeUInt16LE(2048,6);l.writeUInt16LE(8,8)
  l.writeUInt32LE((crc^-1)>>>0,14);l.writeUInt32LE(raw.length,18);l.writeUInt32LE(b.length,22);l.writeUInt16LE(n.length,26)
  c.writeUInt32LE(0x02014b50);l.copy(c,6,4);c.writeUInt32LE(offset,42)
  data.push(l,n,raw);headers.push(c,n);offset+=l.length+n.length+raw.length
 }
 const end=Buffer.alloc(22)
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(items.length,8);end.writeUInt16LE(items.length,10)
 end.writeUInt32LE(Buffer.concat(headers).length,12);end.writeUInt32LE(offset,16)
 return {name:'Dersler.zip',mimeType:'application/zip',buffer:Buffer.concat([...data,...headers,end])}
}
module.exports=async({c,p,mode,aiRequests,button,text,shot,fits})=>{
 const state=async()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('teststate')))
 const input=p.locator('.nt-body input[type=file]')
 if(mode==='study-transfer-first'){
  await p.setViewportSize({width:375,height:780})
  await fits()
  await button('Eski notlarını taşı').click()
  await p.locator('.nt-body input[type=file]').setInputFiles({name:'İlk.txt',mimeType:'text/plain',buffer:Buffer.from('Ders notları')})
  await button('1 dosyayı aktar').click()
  await text('1 belge · 1 sayfa · 0 tekrar atlandı').waitFor()
  assert.deepEqual(await p.evaluate(()=>record.writes),[['insert','user_state',1]])
  await button('Aktarılan notlar / İlk ↗').click()
  await p.locator('.cvcard').first().click()
  await p.locator('.st-editor canvas.interactive').waitFor()
  return
 }
 await button('Notları taşı').click()
 await shot('tasima')
 if(mode==='study-transfer-ink'){
  const drawing={type:'excalidraw',elements:[{type:'freedraw',x:10,y:10,width:100,height:90,points:[[0,0],[30,90],[100,0]]},{type:'text',x:100,y:230,width:72,height:24,text:'Yazı'}]}
  await input.setInputFiles([{name:'Kalem.pdf',mimeType:'application/pdf',buffer:penPdf()},{name:'Tuval.excalidraw',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(drawing))}])
  await p.locator('.nt-ink input').check()
  await p.locator('.nt-tools select').selectOption('c1')
  await button('2 dosyayı aktar').click()
  await text('2 belge · 2 sayfa · 0 tekrar atlandı').waitFor()
  const items=(await state()).courses[0].topics.map(t=>t.outputs.doc[0])
  assert.deepEqual(items.map(d=>d.vectorCount),[1,2])
  assert(await p.evaluate(()=>Object.values(testScenes).every(s=>s.elements.some(el=>el.type==='freedraw'&&!el.locked&&el.points.length===3))))
  await button('Örnek ders / Kalem ↗').click()
  await p.locator('.cvcard').first().click()
  await p.locator('.st-editor canvas.interactive').waitFor()
  await shot('tasima-ink')
  await button('Geri dön').click()
  await button('Sohbet').click()
  await p.locator('.sr-context select').selectOption({index:1})
  await p.locator('.sd-write textarea').fill('Bu konuyu özetle')
  await button('Gönder').click()
  await p.locator('.sd-assistant').first().waitFor()
  assert.equal(aiRequests.length,2)
  return
 }
 if(mode==='study-transfer-error'){
  await input.setInputFiles({name:'Bozuk.zip',mimeType:'application/zip',buffer:Buffer.from('broken')})
  await p.getByRole('alert').waitFor()
  await input.setInputFiles(zip([['test.md','Bu bir deneme']]))
  await p.evaluate(()=>{
   const orig=localFixture.from
   localFixture.from=name=>{
    const db=orig(name)
    if(name==='user_state'&&!window.failedOnce)db.upsert=async()=>{window.failedOnce=true;return {error:{message:'offline'}}}
    return db
   }
  })
  await button('1 dosyayı aktar').click()
  await button('Kaydı tekrar dene').click()
  await text('1 belge · 1 sayfa · 0 tekrar atlandı').waitFor()
  assert.equal((await state()).courses.length,2)
  assert.equal(await p.evaluate(()=>sceneWrites.length),1)
  return
 }
 if(mode==='study-transfer-long'){
  const page=await c.newPage()
  await page.setContent('<style>@page{size:250px 300px}p{break-before:page}</style>'+Array.from({length:61},(_,i)=>'<p>Bolum'+(i+1)+'</p>').join(''))
  const buffer=await page.pdf({preferCSSPageSize:true});await page.close()
  await input.setInputFiles({name:'Uzun.pdf',mimeType:'application/pdf',buffer})
  await button('1 dosyayı aktar').click()
  await text('7 belge · 61 sayfa · 0 tekrar atlandı').waitFor({timeout:45000})
  assert.equal((await state()).courses[1].topics[0].outputs.doc.length,7)
  assert(await p.evaluate(()=>JSON.stringify(Object.values(testScenes).at(-1).lines).includes('Bolum61')))
  return
 }
 const book=await c.newPage()
 await book.setContent('<p>ALFA111 hücre fizyolojisi</p>')
 const pdf=await book.pdf()
 const image=await book.screenshot()
 await book.close()
 const sample=zip([['Tıp/Hücre/Deneme.pdf',pdf],['Tıp/Hücre/Konu.md','BETA222 hücre'],['Tıp/Kan/Diğer.html','<p>KAN333</p><script>window.x=42</script>'],['Tıp/Soru/Şema.png',image],['../kötü.txt','oops'],['Tıp/Uyum.note','bad']])
 await input.setInputFiles(sample)
 await button('4 dosyayı aktar').waitFor()
 await shot('tasima-hedef')
 await p.setViewportSize({width:390,height:844});await fits()
 await shot('tasima-mobile')
 await button('4 dosyayı aktar').click()
 await text('4 belge · 4 sayfa · 0 tekrar atlandı').waitFor()
 await shot('tasima-done')
 assert.equal(aiRequests.length,0)
 const data=await state()
 assert.equal(data.courses.length,2)
 assert.equal(data.courses[1].topics.length,3)
 assert.equal(data.courses[1].topics[0].outputs.doc.length,2)
 assert(!await p.evaluate(()=>window.x))
 await button('Dosya seçimine dön').click()
 await input.setInputFiles(sample)
 await button('4 dosyayı aktar').click()
 await text('0 belge · 0 sayfa · 4 tekrar atlandı').waitFor()
 await button('Kapat').last().click()
 await p.setViewportSize({width:1180,height:800})
 await button('Sohbet').click()
 await p.locator('.sr-context select').selectOption({index:1})
 await p.locator('.sd-write textarea').fill('Bu konuyu özetle')
 await button('Gönder').click()
 await p.locator('.sd-assistant').first().waitFor()
 assert(aiRequests[0].includes('ALFA111')&&aiRequests[0].includes('BETA222')&&!aiRequests[0].includes('KAN333'))
}
