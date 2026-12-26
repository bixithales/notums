window.NotTransfer=function({R,Dialog,id,pages,write}){
 const {createElement:h,useState:state,useRef:ref,useEffect:effect}=R
 const guides=[
  ['Goodnotes','Kitaplıkta defterlerini veya klasörü seç. Dışa aktar menüsünde PDF’yi seçip açıklamaları dahil et. Klasör için oluşan ZIP’i açmadan yükleyebilirsin.'],
  ['Notability','Kitaplıkta notlarını seç. Paylaş menüsünde PDF’yi seç. Kâğıt ve el yazısını dahil et. Ses kayıtları aktarılmaz.'],
  ['OneNote','Sayfayı açıp Dosya menüsünden PDF olarak dışa aktar veya PDF’ye yazdır. Web sürümünde her sayfayı ayrı kaydet.'],
  ['Samsung Notes','Notlarını seç. Paylaş menüsünde PDF dosyasını seç ve cihazına kaydet.'],
  ['Apple Notlar','Notu aç. Paylaş menüsünden PDF olarak dışa aktar veya yazdırma önizlemesini PDF olarak kaydet.'],
  ['Notion','Sayfayı Markdown veya HTML olarak dışa aktar. Alt sayfaları dahil edip ZIP’i seç. Düzeni korumak için PDF kullan.'],
  ['Obsidian','Kasanın Markdown dosyalarını seç veya klasörü ZIP olarak yükle. Bağlantılı resimleri metne gömmek için önce PDF oluştur.'],
  ['Excalidraw','Çizimini .excalidraw olarak kaydet. Kalem, metin ve temel şekiller düzenlenebilir. Görselli veya karmaşık çizimler için PDF ya da PNG seç.'],
  ['Diğer','Uygulamanın paylaş veya dışa aktar menüsünden PDF, resim ya da metin seç. Birden fazla klasörü bir ZIP içinde yükleyebilirsin.']
 ]
 const clean=s=>s.normalize('NFC').trim().toLocaleLowerCase('tr')
 const find=(list,name)=>list.find(x=>clean(x.name)===clean(name))
 const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
 const btn=(label,onClick,other={})=>h('button',{type:'button',className:'sd-btn',onClick,...other},label)
 function Wizard({ctx,close}){
  const [origin,choose]=state(0),[rows,setRows]=state([]),[progress,status]=state(''),[error,fail]=state(''),[running,busy]=state(false)
  const [result,finish]=state(null),[offset,show]=state(0),[editable,change]=state(false),[target,dest]=state('')
  const token=ref(null),input=ref(),live=ref(true),retry=ref(null),body=ref()
  const courses=ctx.state.courses
  const selected=rows.filter(r=>r.include)
  const courseFor=r=>courses.find(c=>c.id===target)?.name||r.course
  const valid=selected.length&&selected.every(r=>courseFor(r).trim()&&r.topic.trim())
  effect(()=>{live.current=true;return ()=>{live.current=false;if(token.current)token.current.stop=true}},[])
  R.useLayoutEffect(()=>{
   const modal=body.current.closest('.scrim'),before=document.activeElement,disabled=[]
   for(let node=modal;node&&node!==document.body;node=node.parentElement){
    for(const sibling of node.parentElement.children){
     if(sibling!==node&&!sibling.inert&&sibling instanceof HTMLElement){
      sibling.inert=true;disabled.push(sibling)
     }
    }
   }
   modal.querySelector('button')?.focus({preventScroll:true})
   return ()=>{disabled.forEach(el=>el.inert=false);before?.focus({preventScroll:true})}
  },[])
  R.useLayoutEffect(()=>{body.current.parentElement.scrollTop=0},[offset,running,result,rows.length])
  effect(()=>{
   if(!running)return
   const warn=e=>{e.preventDefault();e.returnValue=''}
   window.addEventListener('beforeunload',warn)
   return ()=>window.removeEventListener('beforeunload',warn)
  },[running])
  const inspect=async files=>{
   if(!files.length||token.current)return
   busy(true);status('Dosyalar inceleniyor…');fail('')
   try{
    const entries=await window.NotArchive.list(files)
    setRows(entries.map((e,i)=>({...e,i,include:!e.problem,course:e.parts[0]?.trim()||'Aktarılan notlar',
     topic:e.parts.slice(1).join(' / ').trim()||e.title})))
    show(0)
   }catch(e){fail(e.message||'Arşiv okunamadı.')}
   finally{busy(false);status('')}
  }
  const patch=(r,v)=>setRows(list=>list.map(row=>row===r?{...row,...v}:row))
  const start=async()=>{
   if(!valid||token.current)return
   if(!ctx.indexImport||!crypto.subtle){fail('Aktarmak için güvenli bağlantı üzerinden hesabını aç.');return}
   const task=token.current={stop:false}
   busy(true);fail('')
   const db=courses.map(c=>({id:c.id,name:c.name,topics:c.topics.map(t=>({id:t.id,name:t.name,outputs:{doc:[...(t.outputs?.doc||[])]}}))}))
   const summary={added:0,pages:0,skipped:0,issues:[],vectors:0,links:[]}
   let step=0
   for(const r of selected){
    if(task.stop)break
    const label=++step+' / '+selected.length+' · '+r.name
    status(label)
    let rowPages=0
    try{
     const cname=courseFor(r).trim(),tname=r.topic.trim()
     const c=db.find(c=>c.id===target)||find(db,cname)||{id:id('c'),name:cname,color:'indigo',coverStyle:'linen',coverIcon:'auto',topics:[],exams:[]}
     const t=find(c.topics,tname)||{id:id('t'),name:tname,outputs:{},updated:Date.now()}
     const bytes=await r.bytes()
     const hash=await digest(bytes)
     const report=(i,n)=>status(label+' · Sayfa '+i+' / '+n)
     for await(const {scene,first,last,vectors} of pages(r,bytes,editable,report,()=>task.stop)){
      if(task.stop)break
      const key=hash+'-'+first
      if(t.outputs?.doc?.some(d=>d.transferKey===key)){summary.skipped++;continue}
      const now=Date.now()
      const item={id:id('d'),name:r.title+(first>1||last===10?' · s. '+first+'–'+last:''),at:now,pages:scene.pages,
       text:!!scene.lines,transferKey:key,fromApp:guides[origin][0],vectorCount:vectors}
      status(label+' · '+first+'–'+last+'. sayfalar kaydediliyor…')
      if(!await write(ctx.authUser?.id,t.id,item,scene))throw Error('Belge kaydedilemedi. Ağ bağlantısını ve boyutu kontrol et.')
      if(!live.current)return
      const append=draft=>{
       let dest=draft.courses.find(x=>x.id===c.id)
       if(!dest){dest={...c,topics:[],exams:c.exams||[]};draft.courses.push(dest)}
       let topic=dest.topics.find(x=>x.id===t.id)
       if(!topic){topic={...t,outputs:{}};dest.topics.push(topic)}
       const docs=(topic.outputs??={}).doc??=[]
       if(!docs.some(d=>d.id===item.id))docs.push({...item})
       topic.updated=now
      }
      const indexed=draft=>draft.courses.find(v=>v.id===c.id)?.topics.find(v=>v.id===t.id)?.outputs?.doc?.some(d=>d.id===item.id)
      if(!await ctx.indexImport(append,indexed)){
       task.stop=true
       retry.current={append,indexed,item,tid:t.id}
       throw Error('Defter listesi kaydedilemedi. Bu sekmeyi açık tutup kaydı tekrar dene.')
      }
      if(!db.includes(c))db.push(c)
      if(!c.topics.includes(t))c.topics.push(t)
      ;((t.outputs??={}).doc??=[]).push(item)
      summary.added++;summary.pages+=scene.pages;summary.vectors+=vectors;rowPages+=scene.pages
      if(!summary.links.some(x=>x.tid===t.id))summary.links.push({tid:t.id,name:c.name+' / '+t.name})
     }
    }catch(e){
     const msg=e.name==='PasswordException'?'Şifresiz bir PDF seç.':/[\u00c0-\u024f]/.test(e.message)?e.message:'Dosya okunamadı. PDF olarak yeniden dışa aktar.'
     summary.issues.push(r.path+' — '+(rowPages?rowPages+' sayfa kaydedildi. ':'')+msg)
    }
   }
   token.current=null
   if(live.current){busy(false);status('');finish({...summary,stopped:task.stop})}
  }
  const retryIndex=async()=>{
   const {append,indexed,item,tid}=retry.current
   busy(true);status('Defter listesi kaydediliyor…')
   const ok=await ctx.indexImport(append,indexed)
   if(ok){
    retry.current=null
    finish({...result,added:result.added+1,pages:result.pages+item.pages,vectors:result.vectors+item.vectorCount,
     issues:result.issues.slice(0,-1),links:[...result.links,{tid,name:item.name}]})
   }
   busy(false);status('')
  }
  const main={className:'sd-btn sd-main'}
  const list=rows.slice(offset,offset+8)
  const controls=running?token.current&&btn('Durdur',()=>{token.current.stop=true;status('Geçerli kayıt tamamlanıyor…')}):
   result?[btn('Kapat',close,{key:'x'}),retry.current?btn('Kaydı tekrar dene',retryIndex,{...main,key:'retry'}):
    btn('Dosya seçimine dön',()=>{finish(null);setRows([]);dest('')},{key:'restart'})]:
   rows.length?[btn('Geri',()=>{setRows([]);dest('');fail('')},{key:'back'}),btn(selected.length+' dosyayı aktar',start,{...main,key:'go',disabled:!valid})]:
   [btn('Vazgeç',close,{key:'x'}),btn('Dosya seç',()=>input.current.click(),{...main,key:'choose'})]
  const preview=()=>h(R.Fragment,null,
   h('p',{className:'nt-lead'},'Nereye aktarılsın?'),
   h('p',null,'Aynı isimli defter ve konular birleştirilir. Aynı konuya daha önce aktarılan aynı içerik atlanır. Mevcut notların korunur.'),
   h('div',{className:'nt-tools'},
    h('select',{'aria-label':'Hedef defter',value:target,onChange:e=>dest(e.target.value)},h('option',{value:''},'Klasörlerden defter oluştur'),...courses.map(c=>h('option',{value:c.id,key:c.id},'Tümünü şuraya ekle · '+c.name))),
    h('label',null,h('input',{type:'checkbox',checked:!!selected.length&&selected.length===rows.filter(r=>!r.problem).length,
      onChange:e=>setRows(rows.map(r=>({...r,include:e.target.checked&&!r.problem})))}),' Tümünü seç')),
   h('div',{className:'nt-table'},...list.map(r=>h('div',{key:r.i,className:'nt-item'},
    h('label',{className:'nt-path'},h('input',{type:'checkbox',disabled:!!r.problem,checked:r.include,onChange:e=>patch(r,{include:e.target.checked})}),h('span',null,r.path)),
    r.problem?h('span',{className:'nt-reason'},r.problem):['course','topic'].map((key,i)=>h('label',{key},i?'Konu':'Defter',h('input',{
     value:i?r.topic:courseFor(r),disabled:!r.include||(!i&&!!target),onChange:e=>patch(r,{[key]:e.target.value})
    })))))),
   rows.length>8&&h('div',{className:'nt-tools'},btn('Önceki',()=>show(offset-8),{disabled:!offset}),h('span',null,(offset+1)+'–'+(offset+list.length)+' / '+rows.length),btn('Sonraki',()=>show(offset+8),{disabled:offset+8>=rows.length})),
   rows.some(r=>r.problem)&&h('p',null,rows.filter(r=>r.problem).length+' dosya desteklenmediği için atlanacak.'),
   selected.some(r=>r.ext==='pdf')&&h('label',{className:'nt-ink'},h('input',{type:'checkbox',checked:editable,onChange:e=>change(e.target.checked)}),' Uyumlu PDF kalem izlerini düzenlenebilir yap (deneysel)'),
   h('p',null,'Uzun notlar 10’ar sayfalık belgelere ayrılır. Sabit yazının üstüne yazabilirsin. Orijinal dosyalarını sakla.'))
  return h(Dialog,{title:result?'Aktarım özeti':rows.length?'Aktarımı kontrol et':'Notlarını taşı',wide:true,onClose:()=>{if(!running)close()},actions:controls},
   h('div',{className:'nt-body',ref:body},
    running?h('div',{role:'status',className:'nt-wait'},h('progress',{}),h('strong',null,progress),h('p',null,'Kaydedilmiş sayfalar korunur. Bu pencereyi açık tut.')):
    result?h(R.Fragment,null,
     h('p',{className:'nt-lead'},result.stopped?'Aktarım durdu':result.issues.length?'Bazı dosyalar aktarılamadı':'Aktarım tamamlandı'),
     h('p',null,result.added+' belge · '+result.pages+' sayfa · '+result.skipped+' tekrar atlandı'),
     result.vectors>0&&h('p',null,result.vectors+' düzenlenebilir öğe eklendi.'),
     ...result.issues.map((v,i)=>h('p',{role:'alert',className:'nt-reason',key:i},v)),
     ...result.links.map((v,i)=>btn(v.name+' ↗',()=>{close();ctx.go('topic',{topicId:v.tid,sel:'doc'})},{key:i})),
     result.added>0&&h('p',null,'Belgeler bölümünde sayfaların üzerine yazabilir, Sohbet’te veya not oluştururken belgeyi kaynak seçebilirsin.')):
    rows.length?preview():h(R.Fragment,null,
     h('p',{className:'nt-lead'},'Notlarını nerede tutuyorsun?'),
     h('div',{className:'nt-guides'},...guides.map(([name],i)=>btn(name,()=>choose(i),{key:i,'aria-pressed':origin===i}))),
     h('div',{className:'nt-tip'},h('strong',null,guides[origin][0]),h('p',null,guides[origin][1])),
     h('button',{className:'nt-drop',onClick:()=>input.current.click(),onDragOver:e=>e.preventDefault(),onDrop:e=>{e.preventDefault();inspect([...e.dataTransfer.files])}},
      h('strong',null,'Dosyaları buraya bırak veya seç'),h('span',null,'PDF, ZIP, PNG, JPG, WebP, TXT, Markdown, HTML, Excalidraw')),
     h('input',{ref:input,type:'file',hidden:true,multiple:true,accept:'.zip,.pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.markdown,.html,.htm,.excalidraw',onChange:e=>{inspect([...e.target.files]);e.target.value=''}}),
     h('p',null,'Dosya başına 80 MB, toplam 250 MB. ZIP içinde klasörler defter ve konuya dönüşür. HTML ve Markdown metin olarak alınır.'),
     h('p',null,'Önce cihazında incele. Onayladığında sayfalar hesabına kaydedilir. Aktarım sırasında yapay zekâya veri gönderilmez.')),
    error&&h('div',{role:'alert',className:'nt-reason'},error)))
 }
 return function Transfer({ctx}){
  const [open,set]=state(false)
  return h(R.Fragment,null,
   h('button',{type:'button',className:'nt-launch',onClick:()=>set(true)},
    h('svg',{width:18,height:18,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
     h('path',{d:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4'})),ctx.state.courses.length?'Notları taşı':'Eski notlarını taşı'),
   open&&h(Wizard,{ctx,close:()=>set(false)}))
 }
}
