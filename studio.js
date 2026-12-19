/* Tuval · native Excalidraw pages and the same topic records as the notebook. */
window.UniStudio=function({Sources,R,Dialog,Confirm,Menu,load,remove,pdf,render,pages,types,colors,star,trash,goIcon,downloadIcon,makeId}){
 const {createElement:h,useState:state,useEffect:effect,useRef:ref}=R
 const el=(tag,cls,...kids)=>h(tag,{className:cls},...kids)
 const div=(cls,...kids)=>el('div',cls,...kids),sp=(cls,...kids)=>el('span',cls,...kids)
 const path={
   attach:'M20 11 11 20a6 6 0 0 1-8-8L13 2a4 4 0 0 1 6 6L9 18a2 2 0 1 1-3-3l9-9',
   width:'M3 4v16M21 4v16M6 12h12m-9-3-3 3 3 3m6-6 3 3-3 3',
   restore:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
   touch:'M8 13V5a1.6 1.6 0 1 1 3.2 0v5-7a1.55 1.55 0 0 1 3.1 0v7-5a1.55 1.55 0 1 1 3.1 0v6-3a1.55 1.55 0 0 1 3.1 0v6c0 4.3-2.6 7.5-7.3 7.5-3.3 0-4.7-1.6-6.6-4.1l-3.2-4.2c-1.2-1.8.8-3.6 2.4-2.3L8 13Z',
   plus:'M5 12h14M12 5v14',
   search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
   grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
   list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
   close:'M6 6l12 12M6 18 18 6',
   pin:'m14 3 7 7-2.5 1.5-2-1.1-4.3 5.7-.6 4.2-8-8 4.2-.6 5.7-4.3-1.1-2ZM7.6 16.4 3 21',
   back:'m10 5-7 7 7 7M3 12h18',prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',
   expand:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5',shrink:'M3 9h6V3M15 3v6h6M3 15h6v6m6 0v-6h6',
   page:'M5 2.5h9l5 5v14H5zM14 3v5h5M9 14h6m-3-3v6',
   paper:'M5 2.5h9l5 5v14H5zM14 3v5h5M9 13h6m-6 4h6',
   pdf:'M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
   light:'M8 16c0-4-3-4-3-8a7 7 0 0 1 14 0c0 4-3 4-3 8ZM9 19h6m-5 3h4',
   check:'m5 12 4.5 5L19 7',pen:'M4 15 16 3a1.5 1.5 0 0 1 2 0l3 3-13 13-6 2ZM13.5 5.5l5 5M4 15l4 4',
   open:'M5 19 19 5M7 5h12v12'
 }
 const icon=(kind,n=19,fill=false)=>h('svg',{width:n,height:n,viewBox:'0 0 24 24',fill:fill?'currentColor':'none',stroke:'currentColor',strokeLinecap:'round',strokeLinejoin:'round',strokeWidth:1.75,'aria-hidden':true},h('path',{d:path[kind]}))
 const button=(cls,title,fn,content,props)=>h('button',{className:'st-btn '+cls,type:'button','aria-label':title,title,onClick:fn,...props},content)
 const small=(cls,title,kind,fn,props)=>button('st-ib '+cls,title,fn,icon(kind),props)
 const order=['bos','kareli','cizgili','noktali','altigen']
 const pattern=k=>sp('st-pattern st-'+k)
 const label=(k,short=false)=>k==='bos'&&!short?'Boş sayfa':types[k]||'Kareli'
 const fold=v=>String(v||'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 const date=value=>{
   const d=new Date(value),today=new Date()
   if(isNaN(+d))return ''
   if(d.toDateString()===today.toDateString())return 'Bugün'
   today.setDate(today.getDate()-1)
   return d.toDateString()===today.toDateString()?'Dün':d.toLocaleDateString('tr-TR',{day:'numeric',month:'short',...(d.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})})
 }
 // Illustrations on the five paper samples, drawn at icon scale.
 const marks={
  bos:`<path d="M8 62Q42 29 51 58C59 81 12 79 32 45S95 10 91 27 37 68 69 66q19-1 27-14" stroke="#397b60" stroke-width="3.5"/>
  <g transform="translate(111 -3) rotate(42)"><rect x="-6" y="3" width="13" height="20" rx="4" fill="#eea288"/><path d="M-6 20H7v48L1 87l-7-19Z" fill="#f8be52"/><path d="M-6 68l5-2 3 2 5-2-6 21Z" fill="#ffebc5"/><path d="M0 21v45M-4 17H4" stroke="#b46928"/><path d="M-2 79H4l-3 8Z" fill="#243d36"/><rect x="-6" y="12" width="13" height="10" rx=".7" fill="#c1d4c9"/></g><path d="M20 18h10m-5-5v10M103 68h8m-4-4v8" stroke="#488263"/>`,
  kareli:`<path d="M27 25 60 9l34 16-34 16Z" fill="#e1edff"/><path d="M27 25v36l33 17V41Z" fill="#aac8fa"/><path d="M60 41 94 25v36L60 78Z" fill="#779ad4"/>
  <path d="M28 60 60 44l34 17M60 44V10" stroke-dasharray="3 4" stroke-width="1.35"/><path d="M12 60V26m-4 4 4-4 4 4m-8 26 4 4 4-4M104 13h10m-5-5v10" stroke="#416b9d" stroke-width="1.6"/><path d="m84 67 24-28v33H82Z" fill="#ffcc71"/><path d="m97 65 5-7v7Z" fill="#fff"/>`,
  cizgili:`<path d="M15 36 95 32M14 57l62-3" stroke="#ffc165" stroke-width="12" opacity=".65"/><path d="M15 36Q30 16 34 24c4 8-18 26-14 13s12-3 17-7q4 12 12-2-3 14 8 0-1 15 11 2c0 10 5 3 13 3l12-1M15 57Q42 32 30 54c-6 9-9-5-1-5s4 14 15 2q0 14 10 0 1 7 12 4" stroke="#80422c" stroke-width="2.6"/><g transform="translate(114 9) rotate(26)"><path d="M-9 23h16v44L1 77l-9-4Z" fill="#ffbe67"/><path d="M-8 22V9h14v13M-8 62H6M-7 72h8l-4 8h-5Z" fill="#f68a56"/><path d="M-4 29v24" stroke="white" stroke-width="2.6"/></g>`,
  noktali:`<circle cx="60" cy="42" r="28" fill="#c8b9ee"/><path d="M40 32q7-11 18-11" stroke="#fff" stroke-width="4"/><path d="M33 41C-15 81 46 68 83 44Q128 9 84 21M34 48C8 75 116 18 89 25" stroke="#594784" stroke-width="2.5"/><path d="M14 27q8-2 9-13 1 9 9 13-9 2-9 11-2-10-9-11ZM91 65q8-2 9-12 0 10 9 12-8 2-9 11-2-10-9-11Z" fill="#ffcf61"/><circle cx="70" cy="7" r="2" fill="#594784"/><circle cx="48" cy="76" r="2" fill="#594784"/>`,
  altigen:`<g stroke="#974e4b"><path d="M20 35 38 24l19 11v21L38 67 20 56Z" fill="#f4a397" fill-opacity=".65"/><path d="M57 35 75 24l19 11v21L75 67 57 56Z" fill="#fbdfdb"/><path d="m26 38 12-7m12 7v14m-24 1 12 7m25-22 12-7m13 7v14m-24 1 12 7M20 35 8 27m67-3V9m19 47 14 9"/><g fill="#fece6e"><circle cx="8" cy="27" r="5"/><circle cx="75" cy="9" r="5"/><circle cx="108" cy="65" r="5"/></g></g>`
 }
 function Sample({paper,open}){
   const art=h('svg',{viewBox:'0 0 120 88','aria-hidden':true,fill:'none',stroke:'var(--st-line)',strokeWidth:2.05,strokeLinecap:'round',strokeLinejoin:'round',dangerouslySetInnerHTML:{__html:marks[paper]}})
   return button('st-sample st-'+paper,label(paper)+' ile başla',()=>open(paper),h(R.Fragment,null,
    div('st-desk',div('st-pad',pattern(paper),art,sp('st-rings',...Array.from({length:8},(_,i)=>h('i',{key:i}))))),
    sp('st-slabel',label(paper),icon('plus',16))),{'data-paper-type':paper})
 }
 function Papers({current,choose}){
   return div('st-papers',...order.map(k=>button('st-option st-'+k,label(k),()=>choose(k),
     h(R.Fragment,null,pattern(k),sp('',label(k,true)),k===current&&icon('check',13)),{key:k,'aria-pressed':k===current,'data-kind':k})))
 }
 function Create({ctx,initial,close,file}){
   const [busy,report]=state(''),[error,fail]=state('')
   const lock=ref(false)
   const all=ctx.state.courses
   const [course,setCourse]=state(all[0]?.id||''),[topic,setTopic]=state(''),[name,setName]=state(file?.name.replace(/\.[^.]+$/,'')||''),[book,setBook]=state(''),[paper,setPaper]=state(initial)
   const current=all.find(c=>c.id===course),chosen=current?.topics?.find(t=>t.id===topic),existing=!!chosen?.hasOwn
   const valid=(!!current||!!book.trim())&&(!!chosen||!!name.trim())
   const start=async()=>{
     if(!valid||lock.current)return
     const cid=current?.id||makeId('c'),tid=chosen?.id||makeId('t')
     let imported
     if(file){
      lock.current=true;report('Belge hazırlanıyor…');fail('')
      try{
       const scene=await Sources.importFile(file,report)
       imported={id:makeId('src'),name:file.name,ids:pages(scene).map(pg=>pg.fileId)}
       report('Kaydediliyor…')
       if(!await Sources.saveCanvas(tid,{elements:scene.elements,files:scene.files,lines:scene.lines}))throw Error()
      }catch{fail('Belge eklenemedi. Dosya biçimini, boyutunu ve bağlantını kontrol et.');report('');lock.current=false;return}
     }
     if(!chosen||file)ctx.update(d=>{
       if(!current)d.courses.push({id:cid,name:book.trim(),color:'indigo',exams:[],topics:[]})
       const c=d.courses.find(c=>c.id===cid)
       if(!chosen)c.topics.unshift({id:tid,name:name.trim(),updated:Date.now(),paper,outputs:{}})
       if(file){const topic=c.topics.find(t=>t.id===tid);topic.hasOwn=true;topic.canvasImports=[imported];topic.canvasAt=topic.updated=Date.now()}
     })
     close()
     ctx.go('own',{topicId:tid,from:'canvas',...(!existing?{ownPaper:paper}:{})})
   }
   const select=(value,change,items)=>h('select',{value,onChange:e=>change(e.target.value)},...items.map(([v,title])=>h('option',{value:v,key:v},title)))
   const input=(v,fn,hint)=>h('input',{autoFocus:hint!=='Örn. Kuvvet ve hareket'||!!current,value:v,placeholder:hint,onChange:e=>fn(e.target.value),onKeyDown:e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();start()}}})
   const field=(text,node)=>el('label','field',sp('',text),node)
   return h(Dialog,{title:file?'Belgeyle tuval oluştur':'Yeni tuval',onClose:busy?()=>{}:close,actions:h(R.Fragment,null,
    button('st-light','Vazgeç',close,'Vazgeç',{disabled:!!busy}),button('st-main','Tuvali aç',start,h(R.Fragment,null,icon(existing?'open':'pen',17),busy||(existing?'Mevcut tuvali aç':'Tuvali aç')),{disabled:!valid||!!busy}))},
    div('st-create',
     error&&el('p','warnbox',error),
     file?el('p','st-found',file.name):!existing?div('st-choose',el('b','','Kâğıt'),h(Papers,{current:paper,choose:setPaper})):el('p','st-found','Bu konuda zaten bir tuval var. Açtığında kaldığın yerden devam edebilirsin.'),
     field('Defter',select(course,v=>{setCourse(v);setTopic('')},[...all.map(c=>[c.id,c.name]),['','Yeni defter…']])),
     !current&&field('Yeni defterin adı',input(book,setBook,'Örn. Fizik')),
     current?.topics?.length?field('Konu',select(topic,setTopic,[['','Yeni konu…'],...current.topics.filter(t=>!file||!t.hasOwn).map(t=>[t.id,t.name+(t.hasOwn?' · Tuvali var':'')])])):null,
     !chosen&&field('Konunun adı',input(name,setName,'Örn. Kuvvet ve hareket'))
    ))
 }
 function Preview({t}){
   const [src,image]=state(''),[count,total]=state(0),[status,change]=state('pending')
   const node=ref(null)
   effect(()=>{
    let live=true,url=null
    const read=async()=>{
     try{
      const scene=await load(t.id,'own')
      if(!live)return
      const sheets=scene?.elements?pages(scene):[]
      if(!sheets.length){change('missing');return}
      total(sheets.length)
      const blob=await render(scene,0,'image/png',.38)
      if(!live)return
      if(!blob){change('missing');return}
      url=URL.createObjectURL(blob);image(url);change('ready')
     }catch{if(live)change('missing')}
    }
    let observer
    if('IntersectionObserver' in window){
     observer=new IntersectionObserver(items=>{if(items.some(x=>x.isIntersecting)){observer.disconnect();read()}},{rootMargin:'240px'})
     observer.observe(node.current)
    }else read()
    return ()=>{live=false;observer?.disconnect();if(url)URL.revokeObjectURL(url)}
   },[t.id,t.updated])
   return h('div',{className:'st-preview',ref:node},src?h('img',{src,alt:t.name+' tuvali',draggable:false}):div('st-unavailable',icon('paper',25),sp('',status==='pending'?'Yükleniyor…':'Önizleme yok')),
     count>1&&sp('st-pages',icon('paper',14),count,' sayfa'))
 }
 function Card({c,t,ctx,del}){
   const [busy,progress]=state('')
   const toggle=()=>ctx.update(d=>{const item=d.courses.find(x=>x.id===c.id)?.topics.find(x=>x.id===t.id);if(item)item.canvasPinned=!item.canvasPinned})
   const download=async()=>{
    if(busy)return
    progress('Hazırlanıyor')
    try{
     const scene=await load(t.id,'own')
     if(!scene?.elements)return ctx.toast('Bu tuvalin sayfası bulunamadı.')
     const result=await pdf(scene,t.name,progress);ctx.toast(result.msg)
    }catch{ctx.toast('PDF hazırlanamadı.')}finally{progress('')}
   }
   return h('article',{className:'st-card',style:{'--st-accent':colors[c.color]||'var(--pri)'}},
    button('st-entry',t.name,()=>ctx.go('own',{topicId:t.id,from:'canvas'}),h(R.Fragment,null,
     h(Preview,{t}),div('st-meta',sp('st-notebook',el('i',''),c.name),el('b','',t.name),el('small','',busy||date(t.canvasAt||t.updated))))),
    button('st-pin',t.canvasPinned?'Sabitlemeyi kaldır':'Sabitle',toggle,icon('pin',17,t.canvasPinned),{'aria-pressed':!!t.canvasPinned}),
    h(Menu,{label:'Tuval işlemleri',items:[
     {label:'Konuyu aç',icon:goIcon,onClick:()=>ctx.go('topic',{topicId:t.id,sel:'own'})},
     {label:busy||'PDF indir',disabled:!!busy,icon:downloadIcon,onClick:download},
     {label:'Sil',icon:trash,danger:true,onClick:del}
    ]}))
 }
 function Gallery({ctx}){
   const [file,upload]=state(null),input=ref(null)
   const key='uniquenot.tuval.gorunum'
   const [initial,choose]=state(''),[pending,ask]=state(null),[query,search]=state(''),[mode,layout]=state(()=>{try{return localStorage.getItem(key)==='list'?'list':'grid'}catch{return 'grid'}})
   const all=ctx.state.courses.flatMap(c=>(c.topics||[]).filter(t=>t.hasOwn).map(t=>({t,c})))
   const find=fold(query.trim())
   const filtered=all.filter(({c,t})=>!find||fold(c.name+' '+t.name).includes(find))
   filtered.sort((a,b)=>Number(!!b.t.canvasPinned)-Number(!!a.t.canvasPinned)||(b.t.canvasAt||b.t.updated||0)-(a.t.canvasAt||a.t.updated||0))
   const view=k=>{layout(k);try{localStorage.setItem(key,k)}catch{}}
   const erase=()=>{
    remove(pending.id,'own')
    ctx.update(d=>{for(const c of d.courses){const t=c.topics.find(t=>t.id===pending.id);if(t){t.hasOwn=false;delete t.canvasImports;delete t.canvasPinned;delete t.canvasAt;break}}})
   }
   return el('main','st-page page rise',
    div('st-top',div('st-head',el('h1','','Tuval',h(star)),el('p','','Çizime başlamak için bir kâğıt seç.')),
     div('sr-tools',h('input',{type:'file',hidden:true,ref:input,accept:Sources.accept,onChange:e=>{
      const f=e.target.files[0];e.target.value='';if(f){upload(f);choose('bos')}
     }}),button('st-action','Belge ekle',()=>input.current.click(),h(R.Fragment,null,icon('attach',18),'Belge ekle')),
     button('st-main','Yeni tuval',()=>choose('kareli'),h(R.Fragment,null,icon('plus',20),'Yeni tuval')))),
    h('section',{className:'st-samples','aria-label':'Kâğıt seçerek başla'},...order.map(k=>h(Sample,{key:k,paper:k,open:choose}))),
    el('section','st-history',div('st-tools',el('h2','','Tuvallerim',sp('st-count',filtered.length)),
     all.length>0&&div('st-filters',div('st-search',icon('search',18),h('input',{type:'search','aria-label':'Tuval ara',placeholder:'Tuval veya defter ara',value:query,onChange:e=>search(e.target.value)})),
     h('div',{className:'st-modes',role:'group','aria-label':'Görünüm'},...['grid','list'].map(k=>small('',k==='grid'?'Kart görünümü':'Liste görünümü',k,()=>view(k),{key:k,'aria-pressed':mode===k}))))),
     !all.length?div('st-zero',div('st-zero-sketch',icon('pen',29)),div('',el('h3','','İlk çizimin için bir kâğıt seç'),el('p','','Çizdiğin sayfalar burada ve seçtiğin defterde görünür.'))):
     !filtered.length?div('st-zero',icon('search',25),el('p','','Aramanla eşleşen bir tuval yok.'),button('st-light','Aramayı temizle',()=>search(''),'Aramayı temizle')):
     div('st-gallery st-'+mode,...filtered.map(({c,t})=>h(Card,{key:t.id,c,t,ctx,del:()=>ask(t)})))),
    initial&&h(Create,{ctx,initial,file,close:()=>{choose('');upload(null)}}),
    pending&&h(Confirm,{title:'Tuvali sil',text:'“'+pending.name+'” tuvalindeki çizimler kalıcı olarak silinecek. Konu ve diğer notlar korunacak.',onOk:erase,onClose:()=>ask(null)})
   )
 }
 // Paper coordinates stay native. Only the viewport is moved, in CSS pixels.
 function bindPaper(api,surface,rail,onPage){
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), touches=new Map(),ignored=new Set()
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  const listeners=new AbortController()
  const on=(target,kind,handler)=>target.addEventListener(kind,handler,{signal:listeners.signal,capture:true,passive:false})
  let sheets=[],w=0,h=0,scale=1,active=0,stamp,top=78,bottom=74
  let last,pending,frame,anim,drag,pen,blockUntil=0,track=0,thumb=0
  const stop=()=>{cancelAnimationFrame(anim);anim=0}
  const read=()=>{
   const a=api.getAppState(),z=a.zoom.value
   return {x:a.scrollX*z,y:a.scrollY*z,z}
  }
  const bounds=z=>{
   const first=sheets[0],end=sheets[sheets.length-1],inset=(w-first.width*scale)/2
   const margin=Math.max(inset,(w-first.width*z)/2)
   const right=margin-first.x*z,left=w-margin-(first.x+first.width)*z
   const padding=Math.max(0,(h-top-bottom-(end.y+end.height-first.y)*z)/2)
   const start=top+padding-first.y*z,finish=h-bottom-padding-(end.y+end.height)*z
   return {left:Math.min(right,left),right,start,finish:Math.min(start,finish)}
  }
  const pageFit=sheet=>Math.min(scale,Math.max(40,h-top-bottom)/sheet.height)
  let floor=.04,lastScale,lastHeight
  const limit=z=>clamp(z,floor,Math.max(scale,Math.min(4,scale*5)))
  const constrain=v=>{
   const z=limit(v.z),b=bounds(z)
   return {x:clamp(v.x,b.left,b.right),y:clamp(v.y,b.finish,b.start),z}
  }
  const focus=(v,z,x,y)=>({x:x-(x-v.x)*z/v.z,y:y-(y-v.y)*z/v.z,z})
  const paint=v=>{
   if(!sheets.length)return
   const a=read()
   if(Math.abs(a.x-v.x)<.015&&Math.abs(a.y-v.y)<.015&&Math.abs(a.z-v.z)<.000001)return
   api.updateScene({appState:{zoom:{value:v.z},scrollX:v.x/v.z,scrollY:v.y/v.z}})
  }
  const flush=()=>{frame=0;const v=pending;pending=null;if(v)paint(v)}
  const queue=v=>{pending=constrain(v);if(!frame)frame=requestAnimationFrame(flush);return pending}
  const clear=()=>{cancelAnimationFrame(frame);frame=0;pending=null;stop()}
  const glide=target=>{
   clear()
   const from=read(),to=constrain(target),time=performance.now()
   if(motion.matches||Math.abs(to.y-from.y)>h*3){paint(to);return}
   const step=now=>{
    const r=1-Math.pow(1-clamp((now-time)/210,0,1),3)
    paint(constrain({x:from.x+(to.x-from.x)*r,y:from.y+(to.y-from.y)*r,z:from.z+(to.z-from.z)*r}))
    if(r<1)anim=requestAnimationFrame(step)
   }
   anim=requestAnimationFrame(step)
  }
  const jump=index=>{
   const sheet=sheets[index];if(!sheet)return
   const v=read();glide({...v,y:top-sheet.y*v.z})
  }
  const change=()=>{
   const a=api.getAppState()
   if(!a.width||!a.height||a.isLoading)return
   const previous=sheets.length,nonce=api.paperNonce()
   if(!previous||nonce!==stamp){stamp=nonce;sheets=pages({elements:api.getSceneElements()})}
   if(!sheets.length)return
   const raw=read(),first=sheets[0]
   let v=raw
   if(w!==a.width||h!==a.height||!previous){
    const oldW=w,oldH=h,oldTop=top,oldScale=scale
    w=a.width;h=a.height;top=h<500?66:78;bottom=h<500?56:76
    scale=(w-(w<580?26:w<1100?44:84))/first.width
    clear()
    if(!previous&&navigator.maxTouchPoints>0&&a.activeTool.type==='selection'){
     api.setActiveTool({type:'freedraw'})
    }
    if(!previous||!oldW){
     const z=first.fileId?.startsWith('dp')?pageFit(first):scale
     v={z,x:(w-first.width*z)/2-first.x*z,y:top-first.y*z}
    }
    else {
     const z=limit(raw.z*scale/oldScale)
     v={z,x:w/2-(oldW/2-raw.x)*z/raw.z,y:top-(oldTop-raw.y)*z/raw.z}
    }
   }
   if(previous!==sheets.length||w!==a.width||h!==a.height||scale!==lastScale||h!==lastHeight){
    floor=Math.min(...sheets.map(pageFit))*.55;lastScale=scale;lastHeight=h
   }
   v=constrain(v)
   const mid=(h/2-v.y)/v.z
   let lo=0,hi=sheets.length-1
   while(lo<hi){
    const k=(lo+hi+1)>>1
    if(mid>=(sheets[k].y+sheets[k-1].y+sheets[k-1].height)/2)lo=k
    else hi=k-1
   }
   if(active!==lo||previous!==sheets.length){
    active=lo;onPage(lo,sheets.length)
    rail.dataset.page=(lo+1)+' / '+sheets.length
   }
   const b=bounds(v.z),travel=b.start-b.finish
   const length=Math.max(0,h-(w<=740?265:187))
   const size=clamp(length*h/(h+travel),44,Math.max(44,length*.56))
   const ratio=travel?(b.start-v.y)/travel:0
   if(track!==length||thumb!==size){
    track=length;thumb=size
    rail.style.height=length+'px'
    rail.firstElementChild.style.height=size+'px'
   }
   rail.hidden=travel<1||length<96
   rail.firstElementChild.style.transform='translateY('+ratio*(length-size)+'px)'
   rail.setAttribute('aria-valuenow',String(Math.round(100*ratio)))
   rail.setAttribute('aria-valuetext','Sayfa '+(lo+1)+' / '+sheets.length)
   if(v.z!==raw.z||Math.abs(v.x-raw.x)>.02||Math.abs(v.y-raw.y)>.02)paint(v)
   if(previous&&previous<sheets.length){
    const added=sheets[previous]
    if(added.fileId?.startsWith('dp')){
     const z=pageFit(added);glide({z,x:(w-added.width*z)/2-added.x*z,y:top-added.y*z})
    }else jump(sheets.length-1)
   }
  }
  function coast(dx,dy){
   if(motion.matches||Math.hypot(dx,dy)<.09)return
   let v=pending||read(),t=performance.now()
   const step=now=>{
    const dt=clamp(now-t,1,34);t=now
    const factor=Math.exp(-dt/230)
    dx*=factor;dy*=factor
    const next=constrain({x:v.x+dx*dt,y:v.y+dy*dt,z:v.z})
    if(Math.abs(next.y-v.y)+Math.abs(next.x-v.x)<.2)return
    paint(next);v=next
    if(Math.hypot(dx,dy)>.035)anim=requestAnimationFrame(step)
   }
   anim=requestAnimationFrame(step)
  }
  const center=()=>{
   const [p,q]=[...touches.values()]
   if(!q)return {...p,gap:0}
   return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,gap:Math.max(5,Math.hypot(q.x-p.x,q.y-p.y))}
  }
  const base=()=>{
   if(!touches.size){last=null;return}
   last={...center(),t:performance.now(),vx:0,vy:0,axis:null,x0:center().x,y0:center().y}
  }
  const point=e=>{const a=api.getAppState();return {x:e.clientX-a.offsetLeft,y:e.clientY-a.offsetTop}}
  const cancel=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
  const canvas=e=>surface.contains(e.target)&&e.target.matches?.('canvas.interactive')
  const down=e=>{
   if(!surface.contains(e.target))return
   stop()
   if(!canvas(e)||!sheets.length)return
   if(e.pointerType==='pen'){
    pen=e.pointerId
    for(const id of touches.keys())ignored.add(id)
    touches.clear();last=null;clear();return
   }
   if(e.pointerType!=='touch'){clear();return}
   if(pen!=null||performance.now()<blockUntil||touches.size>=2||Math.min(e.width,e.height)>48){
    ignored.add(e.pointerId);cancel(e);return
   }
   cancel(e)
   try{e.target.setPointerCapture(e.pointerId)}catch{}
   touches.set(e.pointerId,point(e));base()
  }
  const move=e=>{
   if(ignored.has(e.pointerId)){cancel(e);return}
   if(!touches.has(e.pointerId)||!last)return
   cancel(e);touches.set(e.pointerId,point(e))
   const c=center(),time=performance.now(),dt=clamp(time-last.t,5,70)
   let dx=c.x-last.x,dy=c.y-last.y
   const v=pending||read()
   if(c.gap){
    const z=limit(v.z*c.gap/last.gap),zoomed=focus(v,z,last.x,last.y)
    queue({z,x:zoomed.x+dx,y:zoomed.y+dy})
    last={...c,t:time,vx:0,vy:0};return
   }
   const length=Math.hypot(c.x-last.x0,c.y-last.y0)
   if(!last.axis&&length<3)return
   if(!last.axis)last.axis=Math.abs(dy)>Math.abs(dx)*2?'y':'free'
   if(last.axis==='y'&&Math.abs(c.x-last.x0)>32&&Math.abs(dx)>Math.abs(dy))last.axis='free'
   if(last.axis==='y')dx=0
   queue({x:v.x+dx,y:v.y+dy,z:v.z})
   last={...last,...c,t:time,vx:last.vx*.55+clamp(dx/dt,-3,3)*.45,vy:last.vy*.55+clamp(dy/dt,-4,4)*.45}
  }
  const up=e=>{
   if(e.pointerId===pen){pen=null;blockUntil=performance.now()+130;return}
   if(ignored.delete(e.pointerId)){cancel(e);return}
   if(!touches.delete(e.pointerId))return
   cancel(e)
   if(!touches.size&&last&&e.type==='pointerup'&&performance.now()-last.t<75)coast(last.vx,last.vy)
   base()
  }
  const wheel=e=>{
   if(!canvas(e)||!sheets.length)return
   cancel(e);stop()
   const v=pending||read(),s=e.deltaMode===1?16:e.deltaMode===2?h:1
   if(e.ctrlKey||e.metaKey){
    const pt=point(e)
    queue(focus(v,limit(v.z*Math.exp(-clamp(e.deltaY*s,-120,120)*.008)),pt.x,pt.y))
   }else queue({...v,x:v.x-s*(e.deltaX||(e.shiftKey?e.deltaY:0)),y:v.y-(e.shiftKey?0:e.deltaY*s)})
  }
  const slide=e=>{
   if(drag?.id!==e.pointerId)return
   cancel(e)
   const v=pending||read(),b=bounds(v.z)
   const ratio=clamp((e.clientY-drag.origin)/Math.max(1,track-thumb),0,1)
   queue({...v,y:b.start+(b.finish-b.start)*ratio})
  }
  on(rail,'pointerdown',e=>{
   if(!sheets.length||pen!=null||e.button!==0||drag)return
   clear();rail.setPointerCapture(e.pointerId)
   const pos=e.clientY-rail.firstElementChild.getBoundingClientRect().top
   drag={id:e.pointerId,origin:rail.getBoundingClientRect().top+(pos>=0&&pos<=thumb?pos:thumb/2)}
   rail.classList.add('st-sliding');slide(e)
  })
  on(rail,'pointermove',slide)
  const release=()=>{drag=null;rail.classList.remove('st-sliding')}
  on(rail,'lostpointercapture',release)
  on(rail,'keydown',e=>{
   const direction={ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1}[e.key]
   if(direction){cancel(e);queue({...read(),y:read().y-direction*h*.72})}
   if(e.key==='Home'||e.key==='End'){cancel(e);jump(e.key==='Home'?0:sheets.length-1)}
  })
  on(window,'pointerdown',down);on(window,'pointermove',move);on(window,'pointerup',up);on(window,'pointercancel',up)
  on(window,'wheel',wheel)
  for(const kind of ['touchstart','touchmove','touchend','touchcancel','gesturestart','gesturechange','gestureend']){
   on(window,kind,e=>{if(canvas(e)&&e.changedTouches?.[0]?.touchType!=='stylus')cancel(e)})
  }
  const reset=()=>{clear();release();touches.clear();ignored.clear();pen=null;last=null}
  on(window,'blur',reset);on(document,'visibilitychange',reset)
  const unsubscribe=api.onChange(change)
  change()
  return {turn:step=>jump(active+step),reset,dispose(){reset();listeners.abort();unsubscribe?.()}}
 }

 function Toolbar({ctx,topic,doc,editor,surface,back,status,paper,change,add,append,explain,progress,download,canChange=true,restore}){
  const [focus,setFocus]=state(false),[open,setOpen]=state(false),[page,number]=state(0),[count,total]=state(1)
  const host=ref(null),paperButton=ref(null)
  effect(()=>{
   const outside=e=>{if(host.current&&!host.current.contains(e.target))setOpen(false)}
   const escape=e=>{if(e.key==='Escape'){if(open){setOpen(false);paperButton.current?.focus()}else if(focus)setFocus(false)}}
   document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
   return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[open,focus])
  const controls=ref(null),rail=ref(null)
  effect(()=>{
   if(!doc)return
   let frame,detachInk
   const listen=()=>{
    if(!editor.current||!surface.current||!rail.current){frame=requestAnimationFrame(listen);return}
    detachInk=editor.current.inkConnect(editor.current,surface.current,R)
    controls.current=bindPaper(editor.current,surface.current,rail.current,(i,n)=>{number(i);total(n)})
   }
   frame=requestAnimationFrame(listen)
   return ()=>{cancelAnimationFrame(frame);detachInk?.();controls.current?.dispose();controls.current=null}
  },[doc,editor,surface])
  const fileInput=ref(null),[importing,report]=state('')
  const attach=async e=>{
   const file=e.target.files[0];e.target.value='';if(!file||importing)return
   report('Ekleniyor…')
   try{await append(file,report)}catch{ctx.toast('Dosya eklenemedi. PDF veya görsel seç.')}
   finally{report('')}
  }
  const turn=step=>controls.current?.turn(step)
  const ready=!!doc
  const scroll=h('div',{className:'st-rail',role:'scrollbar','aria-controls':'st-paper-view','aria-label':'Sayfaları kaydır','aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':100,ref:rail,tabIndex:0},sp('st-thumb'))
  return h(R.Fragment,null,scroll,focus?small('st-unfocus','Araç çubuğunu göster','shrink',()=>setFocus(false)):el('header','st-bar',
   small('st-back','Geri dön','back',back,{disabled:!!importing}),
   div('st-identity',el('strong','',topic.name),h('small',{className:status.includes('medi')?'st-save-error':''},icon(status==='Kaydedildi'?'check':'paper',14),importing||status)),
   div('st-bar-actions',
    count>1&&div('st-nav',small('','Önceki sayfa','prev',()=>turn(-1),{disabled:!page}),sp('',page+1,' / ',count),small('','Sonraki sayfa','next',()=>turn(1),{disabled:page>=count-1})),
    canChange&&h('div',{className:'st-paper-wrap',ref:host},
     button('st-paper-toggle','Kâğıt değiştir',()=>setOpen(!open),h(R.Fragment,null,pattern(paper),sp('st-action-name',label(paper,true)),icon('down',15)),{ref:paperButton,disabled:!ready,'aria-expanded':open}),
     open&&div('st-pop',el('strong','','Kâğıt türü'),h(Papers,{current:paper,choose:k=>{if(k!==paper)change(k);setOpen(false);paperButton.current?.focus()}}))),
    h('input',{type:'file',hidden:true,ref:fileInput,accept:Sources.accept,onChange:attach}),
    small('sr-append','Belge ekle','attach',()=>fileInput.current.click(),{disabled:!ready||!!importing}),
    button('st-action st-plus','Sayfa ekle',add,h(R.Fragment,null,icon('page'),sp('st-action-name','Sayfa ekle')),{disabled:!ready}),
    button('st-action st-explain','Basitçe anlat',explain,h(R.Fragment,null,icon('light'),sp('st-action-name','Basitçe anlat')),{disabled:!ready}),
    button('st-main st-export','PDF indir',download,h(R.Fragment,null,icon('pdf',18),sp('st-action-name',progress||'PDF indir')),{disabled:!ready||!!progress}),
    restore&&small('st-restore','Orijinale dön','restore',restore),
    small('st-focus','Odak modu','expand',()=>{setOpen(false);setFocus(true)}))))
 }
 return {Gallery,Toolbar}
}
