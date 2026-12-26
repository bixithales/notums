/* Explicit source selection. Only the chosen entry is resolved at send time. */
window.UniSources=function({R,Dialog,load,plain,readPdf,raster,recognize,err,Options,defaults,kinds,id,importFile,saveCanvas,render}) {
 const {createElement:h,useState:state,useEffect:effect,useRef:ref}=R
 const accept='application/pdf,image/png,image/jpeg,image/webp,.pdf'
 const clip=(text,n=120000)=>String(text||'').trim().slice(0,n)
 const imageText=async(images,signal)=>{
  if(images.length>10)throw Error('Taranmış belgelerde en fazla 10 görsel sayfa okunabiliyor. PDF’yi bölerek tekrar dene.')
  if(signal.aborted)throw Error('Durduruldu')
  return recognize(images,{signal})
 }
 async function fileText(file,signal){
  if(file.type.startsWith('image/'))return imageText([file],signal)
  if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf')throw Error('PDF veya görsel seç.')
  const parsed=await readPdf(file)
  try{
   const text=parsed.text.replace(/--- Sayfa \d+ ---/g,'').trim()
   if(text.length>=15)return parsed.text
   if(parsed.pages>10)throw Error('Taranmış PDF’yi en fazla 10 sayfalık parçalara ayır.')
   return await imageText(await raster(parsed.doc,10),signal)
  }finally{await parsed.doc.destroy()}
 }
 async function documentText(t,d,signal,kind='doc',part=null,handwriting=false){
  const scene=await load(t,kind,d,{strict:true})
  const skip=new Set((d?.imports||[]).flatMap(item=>item.ids))
  const only=part&&new Set(part.ids)
  const sheets=scene.elements.filter(x=>x.customData?.paper&&!x.isDeleted).sort((a,b)=>a.y-b.y)
  const chunks=[],images=[],positions=[]
  for(const [index,page] of sheets.entries()){
   if(only?!only.has(page.fileId):skip.has(page.fileId))continue
   if(signal.aborted)throw Error('Durduruldu')
   if(handwriting){
    if(images.length>=10)throw Error('Tek seferde en fazla 10 sayfa okunabilir.')
    images.push(await render(scene,index,'image/jpeg',Math.min(.63,1600/page.height)))
    positions.push(index+1)
    continue
   }
   const line=(scene.lines?.[index]||[]).map(l=>l.t).filter(Boolean).join('\n')
   if(line.trim()){chunks.push(line);continue}
   if(page.fileId?.startsWith('paper-'))continue
   const url=scene.files[page.fileId]?.dataURL
   if(!/^data:image\/(?:jpeg|png|webp);base64,/.test(url))throw Error('Belge sayfası okunamadı. Dosyayı yeniden ekle.')
   if(images.length===10)throw Error('Taranmış belgeyi en fazla 10 sayfalık parçalara ayır.')
   const binary=atob(url.split(',')[1])
   images.push(new Blob([Uint8Array.from(binary,c=>c.charCodeAt(0))],{type:url.slice(5,url.indexOf(';'))}))
   positions.push(index+1)
  }
  if(images.length)chunks.push('Görsel sayfalar '+positions.join(', ')+'\n'+await imageText(images,signal))
  return chunks.join('\n\n')
 }
 const describe=(kind,title)=>kind+' · '+title
 function sources(t){
  if(!t)return []
  const entries=[],docs=t.outputs?.doc||[]
  const stored=[...(t.sourceArchive||[]),t.source].filter(s=>s?.text)
  for(const [i,d] of docs.entries()){
   const linked=d.sourceKey&&stored.find(s=>s.key===d.sourceKey)
   entries.push({key:'doc/'+d.id,label:describe('Belge '+(i+1),d.name),detail:d.pages+' sayfa'+(d.transferKey?' · '+d.fromApp:''),read:signal=>linked?linked.text:documentText(t,d,signal,'doc',null,!!d.vectorCount)})
   if(d.transferKey&&d.text&&!d.vectorCount)entries.push({key:'ink/'+d.id,label:describe('El yazısı dahil',d.name),detail:'Sayfa görüntülerini yapay zekâya gönderir',read:signal=>documentText(t,d,signal,'doc',null,true)})
  }
  const imported=docs.filter(d=>d.transferKey&&d.text&&!d.vectorCount)
  if(imported.length>1)entries.unshift({key:'archive/'+t.id,label:describe('Aktarılan metinler',t.name),detail:imported.length+' belge · Sadece metin katmanı',
   read:async signal=>{
    let text=''
    for(const doc of imported){
     if(signal.aborted)throw Error('Durduruldu')
     const scene=await load(t,'doc',doc,{strict:true})
     const appended=new Set((doc.imports||[]).flatMap(part=>part.ids))
     const pages=scene.elements.filter(x=>x.customData?.paper&&!x.isDeleted).sort((a,b)=>a.y-b.y)
     const content=pages.map((p,i)=>appended.has(p.fileId)?'':(scene.lines?.[i]||[]).map(line=>line.t).join(' ')).join('\n').trim()
     if(content)text+='\n'+doc.name+'\n'+content+'\n'
     if(text.length>60000)throw Error('Bu konu tek istek için uzun. Ayrı bir belge seç.')
    }
    return text
   }})
  const addParts=(kind,item,parts)=>{
   for(const [i,part] of (parts||[]).entries()){
    entries.push({key:'part/'+part.id,label:describe('Tuval eki '+(i+1),part.name),detail:part.ids.length+' sayfa',read:signal=>documentText(t,item,signal,kind,part)})
   }
  }
  if(t.hasOwn)addParts('own',null,t.canvasImports)
  for(const kind of ['doc','note','review','map','exam','cards','test']){
   for(const item of (t.outputs?.[kind]||[]))addParts(kind,item,item.imports)
  }
  for(const [i,s] of stored.entries()){
   if(s.key&&docs.some(d=>d.sourceKey===s.key))continue
   entries.push({key:'text/'+(s.key||i),label:describe('Kaynak metni '+(i+1),s.name||'Döküm'),read:()=>s.text})
  }
  for(const kind of ['note','review']){
   for(const [i,n] of (t.outputs?.[kind]||[]).entries()){
    if(!n.data)continue
    entries.push({key:kind+'/'+n.id,label:describe((kind==='note'?'Not ':'Tekrar ')+(i+1),n.data.title||t.name),detail:'Oluşturulan metin',read:()=>plain(n.data)})
   }
  }
  return entries
 }
 const attachment=file=>({key:'file/'+id('f'),label:describe('Dosya',file.name),detail:'Bu oturumda',read:signal=>fileText(file,signal)})
 const answers=session=>(session.messages||[]).filter(m=>m.role==='assistant'&&m.text).map((m,i)=>({
  key:'answer/'+m.id,label:describe('Sohbet yanıtı '+(i+1),clip(m.text,65)),detail:m.origin,read:()=>m.text
 }))
 const available=(topic,session)=>[...sources(topic),...(session.files||[]),...answers(session)]
 const catalog=courses=>courses.flatMap(c=>c.topics.flatMap(t=>sources(t).map(entry=>({...entry,key:t.id+'/'+entry.key,group:c.name+' / '+t.name}))))
 const resolve=async(entry,signal)=>{
  if(!entry)throw Error('Kaynağı yeniden seç.')
  try{
   const text=clip(await entry.read(signal))
   if(!text)throw Error('Bu kaynakta okunabilir metin bulunamadı.')
   return text
  }catch(e){
   if(signal.aborted)throw e
   const msg=e.code?err(e):e.message
   throw Error(msg&&/[ığüşöçİĞÜŞÖÇ]/i.test(msg)?msg:'Seçtiğin kaynak okunamadı. Bağlantını ve dosyayı kontrol et.')
  }
 }
 function Pick({topic,session,kind,onClose,onRun}){
  const [file,setFile]=state(null),[value,set]=state(''),[busy,start]=state(false),[error,fail]=state(''),[opts,change]=state(defaults[kind])
  const ctl=ref(null)
  effect(()=>()=>ctl.current?.abort(),[])
  const list=[...available(topic,session),...(file?[file]:[])]
  const choice=list.find(x=>x.key===value)
  const run=async()=>{
   if(!choice||ctl.current)return
   const controller=ctl.current=new AbortController()
   start(true);fail('')
   try{
    const text=await resolve(choice,controller.signal)
    if(!controller.signal.aborted){onRun(text,{...opts,origin:choice.label});onClose()}
   }catch(e){if(!controller.signal.aborted){fail(e.message);start(false);ctl.current=null}}
  }
  return h(Dialog,{title:'Kaynak seç',onClose,actions:h('div',{className:'sd-inline'},
   h('button',{className:'sd-btn',onClick:onClose},'Vazgeç'),
   h('button',{className:'sd-btn sd-main',disabled:!choice||busy,onClick:run},busy?'Kaynak okunuyor…':kinds[kind].label+' oluştur'))},
   h('div',{className:'sr-picker'},
    h('p',null,'Yalnızca seçtiğin içerik kullanılacak.'),
    h('div',{className:'sr-list',role:'radiogroup','aria-label':'Kullanılacak kaynak'},
     ...list.map(entry=>h('label',{className:'sr-row',key:entry.key},
       h('input',{type:'radio',name:'source-choice',value:entry.key,disabled:busy,checked:value===entry.key,onChange:()=>{set(entry.key);fail('')}}),
       h('span',null,h('b',null,entry.label),entry.detail&&h('small',null,entry.detail))))),
    h('label',{className:'sr-load'},'＋ Dosyadan seç',h('input',{type:'file',accept,disabled:busy,onChange:e=>{
     const f=e.target.files[0];e.target.value='';if(!f)return
     const item=attachment(f);setFile(item);set(item.key);fail('')
    }})),
    opts&&h(Options,{kind,value:opts,onChange:change}),
    error&&h('div',{className:'warnbox',role:'alert'},error)))
 }
 return {Pick,available,catalog,attachment,resolve,accept,importFile,saveCanvas}
}
