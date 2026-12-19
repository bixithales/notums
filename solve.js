/* uniquenot · Soru çöz. All artwork is static. User text is rendered by React. */
window.UniSolve = function({R,Menu,Confirm,remove,load,Thumb,trash,pen}){
 const h=R.createElement, {useState:state,useEffect:effect,useRef:ref}=R
 const el=(tag,cls,...children)=>h(tag,{className:cls},...children)
 const div=(cls,...items)=>el('div',cls,...items),span=(cls,...items)=>el('span',cls,...items)
 const iconPaths={
  notebook:'M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM9 3v18M2 8h4m-4 8h4M12 8h5',
  down:'m6 9 6 6 6-6',
  ok:'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 1 1 19 0ZM8 12l3 3 5-6',
  camera:'M4.5 6.5H7l1.7-2.7h6.6L17 6.5h2.5A2.5 2.5 0 0 1 22 9v9a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 18V9a2.5 2.5 0 0 1 2.5-2.5ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  photo:'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM3.5 17l5-5 4 4 4.7-5 3.7 4M11 8.5a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0Z',
  upload:'M12 15V3M7 8l5-5 5 5M4 14v4q0 3 3 3h10q3 0 3-3v-4',
  search:'M17.6 10.4a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 0 1 14.4 0ZM16 16l5 5',
  star:'M12 2.6l3 6.2 6.9.9-5 4.9 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-5-4.9L9 8.8Z',
  close:'M6 6l12 12M18 6 6 18',
  change:'M4 10a8 8 0 0 1 14-3l2 3m0-6v6h-6M20 14a8 8 0 0 1-14 3l-2-3m0 6v-6h6',
  zoom:'M17.6 10.4a7.2 7.2 0 1 1-14.4 0 7.2 7.2 0 0 1 14.4 0ZM16 16l5 5M7.5 10.5h6M10.5 7.5v6',
  spark:'M10 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9ZM19 2v6M16 5h6',
  paper:'M5 3h10l4 4v14H5ZM14 3v5h5M9 12h6m-6 4h4',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  sort:'M6 20V4L2 8m4-4 4 4M18 4v16l4-4m-4 4-4-4'
 }
 const icon=(k,size=20,filled=false)=>h('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:filled?'currentColor':'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:iconPaths[k]}))
 const btn=(cls,label,action,content,options={})=>h('button',{type:'button',className:'qs-btn '+cls,title:label,'aria-label':label,onClick:action,...options},content)
 const stamp=(name,content)=>h('div',{className:name,'aria-hidden':true,dangerouslySetInnerHTML:{__html:content}})
 const scene=`<svg viewBox="0 0 510 308" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
 <defs>
  <pattern id="qGrid" width="16" height="16" patternUnits="userSpaceOnUse"><path stroke="#b6d6d0" stroke-opacity=".6" d="M0 16V0H16"/></pattern>
  <linearGradient id="qPaper" x2="1" y2="1"><stop stop-color="#fffcf1"/><stop offset=".56" stop-color="#fffffa"/><stop offset="1" stop-color="#fdf8e9"/></linearGradient>
  <linearGradient id="qRubber" x2="1" y2="0"><stop stop-color="#ec9278"/><stop offset=".45" stop-color="#ffb99b"/><stop offset="1" stop-color="#c66755"/></linearGradient>
  <linearGradient id="qSteel" x2="1" y2="0"><stop stop-color="#958373"/><stop offset=".3" stop-color="#fff6db"/><stop offset=".68" stop-color="#d4c6b3"/><stop offset="1" stop-color="#6d7374"/></linearGradient>
  <filter id="qShadow" x="-50%" y="-50%" width="220%" height="220%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#284f40" flood-opacity=".19"/><feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="#253534" flood-opacity=".1"/></filter>
 </defs>
 <g stroke="#689581" stroke-width="1.8" opacity=".85">
 <path stroke-dasharray="4 6" d="M11 215q20 19 51-3c33-23 17-44 3-39-24 9 2 64 58 31M374 120q89 15 70-31t-18 13c2 23 37 40 63 4"/>
 <path d="M477 106l14-3-1 13M73 66l-9-16m20 13 4-20M61 75 44 69"/>
 </g>
 <path d="M63 121q13-2 15-20 2 17 15 20-13 1-15 17-3-16-15-17ZM439 194q11-3 14-18 1 15 13 18-11 1-13 16-3-15-14-16Z" fill="#f8bc50" stroke="#b7802e" stroke-width="1.4"/>
 <g filter="url(#qShadow)" transform="rotate(8 253 156)">
  <rect x="139" y="50" width="226" height="222" rx="13" fill="#427b68"/><rect x="144" y="45" width="223" height="222" rx="12" fill="#74a28a"/>
  <path d="M354 80h22q7 0 7 7v30q0 7-7 7h-22" fill="#e79a6e"/><path d="M354 134h22q7 0 7 7v30q0 7-7 7h-22" fill="#ecc65a"/>
 </g>
 <g transform="rotate(-8 233 151)" filter="url(#qShadow)">
  <rect x="121" y="38" width="224" height="230" rx="10" fill="#fbf5e6" stroke="#d1c8a8" stroke-width="1.4"/>
  <rect x="118" y="33" width="225" height="230" rx="9" fill="url(#qPaper)" stroke="#dfd9c5"/>
  <rect x="118" y="33" width="225" height="230" rx="9" fill="url(#qGrid)"/>
  <path d="M119 65h223M144 35v225" stroke="#e9978d" stroke-width="1.1" opacity=".65"/>
  ${Array.from({length:10},(_,i)=>'<g transform="translate('+(141+20*i)+' 46)"><circle r="4.3" fill="#486357"/><path d="M0 0C0-24-4-24-4-15" stroke="#324940" stroke-width="4.2"/><path d="M-1.4-5v-9" stroke="#b6c4b8" stroke-width="1.7"/></g>').join('')}
  <path d="M174 174l1-83 112 83-113 1Z" fill="#c7e9dc" fill-opacity=".55" stroke="#244b47" stroke-width="3.3"/>
  <path d="M175 161l13 .2v12" stroke="#335f57" stroke-width="2.2"/>
  <g stroke-width="2.8" stroke="#263f40">
   <path d="M156 123q12-5 5 3l-3 3q9 0 4 6-4 5-9 1M225 182l-6 10h12m-4-7-1 12"/>
   <path d="M232 106q4-7 10-4 7 3-1 9l-3 3-1 3m-1 5 .2.5" stroke="#e0794f" stroke-width="3.8"/>
   <path d="M173 225q56-6 122-3" stroke="#fbe08b" stroke-width="15"/>
   <path d="M174 209q13-6 5 2l-2 2q10-1 4 6-5 4-10 1m13-18q9-4 2 3l-2 2h6m3 8 12-1m-6-6v12m18-15-6 10h12m-5-6v12m7-18q8-6 2 2l-3 2h6m6 5h10m-10 5h10m17-12-8 0-2 8q9-5 10 1 0 8-12 7m16-18q9-5 2 2l-3 2h6" stroke-width="2.45"/>
   <path d="m282 214 6 6 13-19" stroke="#258560" stroke-width="4.3"/>
  </g>
 </g>
 <g stroke="#266953" stroke-width="4.3">
  <path d="M137 108v-20q0-9 9-9h20M308 79h20q9 0 9 9v20M337 181v20q0 9-9 9h-20M166 210h-20q-9 0-9-9v-20"/>
 </g>
 <g transform="translate(412 55) rotate(24)" filter="url(#qShadow)">
  <rect x="-11" y="-10" width="22" height="30" rx="7" fill="url(#qRubber)"/>
  <path d="M-11 18H11v162L0 211l-11-31Z" fill="#f0bd77"/>
  <path d="M-11 20H11v162l-6-4-5 4-5-4-6 4Z" fill="#f6b329"/>
  <path d="M-11 18h6v160l-6 4Z" fill="#ffe18a"/><path d="M5 18h6v164l-6-4Z" fill="#d77e21"/>
  <path d="M-4 199q4-3 8 0l-4 12Z" fill="#343941"/><rect x="-11.5" y="7" width="23" height="21" rx="2" fill="url(#qSteel)"/>
  <path d="M-11 11H11M-11 14h22M-11 22H11M-11 25H11" stroke="#7d7669" opacity=".47"/>
 </g></svg>`
 const art={
  math:`<path d="M21 79H207m-140 20V8m-4 5 4-5 4 5m131 62 5 4-5 4" stroke-width="1.35" opacity=".8"/>
  <path d="M71 15Q111 167 151 15" stroke-width="3.2"/><path d="M111 91V22M67 91h44" stroke-dasharray="4 4" stroke-width="1.3"/>
  <path d="M85 79Q111 103 137 79Z" fill="currentColor" stroke="none" opacity=".2"/>
  <circle cx="111" cy="91" r="3.7" fill="currentColor"/><text x="127" y="99">T</text><text x="155" y="55">f(x)</text><text x="51" y="18">y</text><text x="197" y="94">x</text>`,
  physics:`<path d="M15 85H200M31 91H143m16 0h25" stroke-width="1.7"/>
  <path d="M61 45h61v39H61Z" fill="currentColor" fill-opacity=".11"/><path d="M61 45l16-12h61l-16 12ZM138 33v38l-16 13V45Z" fill="currentColor" fill-opacity=".18"/><path d="M27 58h21m-29 9h16m7 0h6m-18 8h21" stroke-width="1.6"/>
  <path d="M130 58h65m-10-7 10 7-10 7" stroke-width="3.3"/><text x="83" y="69">m</text><text x="153" y="47">F</text>
  <path d="M86 20h44m-6-4 6 4-6 4" stroke-width="1.5"/><text x="69" y="23">a</text>`,
  geometry:`<circle cx="111" cy="56" r="44.4" fill="currentColor" fill-opacity=".035"/>
  <path d="M111 56l-22 38.1h44Z" fill="currentColor" fill-opacity=".18" stroke="none"/><path d="M111 12L89 94m22-82 22 82M89 94l22-38 22 38" stroke-width="2.1"/>
  <path d="M103 70q8 5 16 0M106 31q5 4 10 0" stroke-width="1.6"/><circle cx="111" cy="56" r="2.5" fill="currentColor"/><text x="70" y="103">A</text><text x="140" y="103">B</text><text x="104" y="50">O</text><text x="165" y="53">30°</text><path d="M161 48q-24-21-42-19" stroke-width="1.3" stroke-dasharray="4 4"/>`,
  chemistry:`<path d="m62 79 50-40 51 40" stroke-width="13" opacity=".76"/><circle cx="112" cy="39" r="26" fill="currentColor"/><g fill="currentColor" fill-opacity=".16"><circle cx="48" cy="89" r="16"/><circle cx="177" cy="89" r="16"/></g>
  <path d="M98 24q-5 4-5 10" stroke="#fff" opacity=".45" stroke-width="4"/><text x="104" y="46" style="font:italic 23px Georgia;fill:white">O</text><text x="42" y="94">H</text><text x="171" y="94">H</text><path d="M85 72q27 20 54 0" stroke-dasharray="3 4" stroke-width="1.5"/><text x="91" y="102">104,5°</text>`,
  general:`<g transform="rotate(-9 110 50)"><path d="M69 17h64l15 15v64H69z" fill="currentColor" fill-opacity=".09"/><path d="M133 17v15h15M83 42h45M83 55h53M83 68h28M83 81h25"/><path d="m119 77 7 7 11-15" stroke-width="3.5"/></g><path d="M41 42h8m-4-4v8m127 23h14m-7-7v14M164 23h6m-3-3v6"/>`
 }
 const fold=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 const kind=q=>{
  const what=fold([q.alan,q.title].join(' '))
  if(/geometri|cember|ucgen|aciortay/.test(what))return 'geometry'
  if(/fizik|ivme|kuvvet|dinamik/.test(what))return 'physics'
  if(/kimya|molekul/.test(what))return 'chemistry'
  if(/matematik|cebir|parabol|denklem|integral|turev/.test(what))return 'math'
  return 'general'
 }
 function sketch(k){
   return stamp('qs-sketch','<svg viewBox="0 0 220 115" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round" fill="none">'+art[k]+'</svg>')
 }
 function date(at){
   const d=new Date(at)
   if(isNaN(+d))return ''
   const now=new Date()
   for(let i=0;i<2;i++){
    if(d.toDateString()===now.toDateString())return i?'Dün':'Bugün'
    now.setDate(now.getDate()-1)
   }
   return d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',...((new Date).getFullYear()!==d.getFullYear()?{year:'numeric'}:{})})
 }
 function Card({q,open,edit,fav,del}){
   const [page,setPage]=state(null),[peek,setPeek]=state(false)
   effect(()=>{
    if(!peek)return
    let ignore=false
    load('solve',q.id).then(v=>{if(!ignore&&v?.elements?.length)setPage(v)}).catch(()=>{})
    return ()=>{ignore=true}
   },[peek,q.at,q.id])
   const title=q.title||q.data?.title||'Soru çözümü'
   const count=q.data?.sorular?.reduce((n,s)=>n+(s.adimlar?.length||0),0)||0
   const sub=[date(q.at),count?count+' adım':''].filter(Boolean).join('  ·  ')
   const label=q.favorite?'Favorilerden çıkar':'Favorilere ekle'
   return el('article','qs-card qs-'+kind(q),
     btn('qs-entry',title,open,h(R.Fragment,null,
      div('qs-cover',sketch(kind(q)),page&&div('qs-preview',h(Thumb,{scene:page,alt:title}))),
      div('qs-info',span('qs-discipline',q.alan||q.data?.alan||'Genel'),el('strong','qs-name',title),span('qs-time',sub))
     ),{onPointerEnter:e=>{if(e.pointerType==='mouse')setPeek(true)},onFocus:()=>setPeek(true)}),
     btn('qs-star',label,fav,icon('star',19,!!q.favorite),{'aria-label':label+' · '+title,'aria-pressed':!!q.favorite}),
     h(Menu,{label:'Çözüm işlemleri',items:[{label:'Üstüne yaz',icon:pen,onClick:edit},{label:'Sil',icon:trash,danger:true,onClick:del}]}))
 }
 function History({ctx,pick}){
  const {state:db,go,update}=ctx
  const all=db.solves||[]
  const [keyword,setKeyword]=state(''),[stars,setStars]=state(false),[old,setOld]=state(false),[pending,setPending]=state(null)
  const query=fold(keyword.trim())
  const match=all.filter(q=>(!stars||q.favorite)&&(!query||fold([q.title,q.alan,q.note,...(q.data?.sorular||[]).map(s=>s.soru)].join(' ')).includes(query)))
  match.sort((a,b)=>old?a.at-b.at:b.at-a.at)
  const reset=()=>{setKeyword('');setStars(false)}
  const sort=old?'En eski önce':'En yeni önce'
  return el('section','qs-history',
   div('qs-tools',
    el('h2','', 'Çözümlerim',span('qs-count',match.length)),
    all.length>0&&div('qs-filters',
     div('qs-search',icon('search',18),h('input',{type:'search','aria-label':'Çözümlerde ara',placeholder:'Çözümlerde ara',value:keyword,onChange:e=>setKeyword(e.target.value)})),
     btn('qs-fav','Favoriler',()=>setStars(!stars),h(R.Fragment,null,icon('star',17,stars),span('','Favoriler')),{'aria-pressed':stars}),
     btn('qs-order',sort,()=>setOld(!old),icon('sort',18),{'aria-pressed':old,'aria-label':'Sıralama · '+sort})
    )
   ),
   !all.length?div('qs-empty',sketch('general'),div('',el('h3','','İlk çözümün burada görünecek'),el('p','','Kaydettiğin çözümleri tekrar açabilir, üzerlerine yazabilir veya PDF olarak indirebilirsin.')),btn('qs-light','Fotoğraf seç',pick,'Fotoğraf seç')):
   !match.length?div('qs-empty',icon(stars?'star':'search',26),div('',el('h3','',query?'Eşleşen çözüm yok':'Henüz favorin yok'),el('p','',query?'Başka bir başlık veya ders adı dene.':'Tekrar bakmak istediğin çözümün yıldızına dokun.')),btn('qs-light','Tümünü göster',reset,'Tümünü göster')):
   div('qs-grid',...match.map(q=>h(Card,{q,key:q.id,open:()=>go('solved',{solveId:q.id}),edit:()=>go('solveedit',{solveId:q.id}),del:()=>setPending(q),
    fav:()=>update(d=>{const item=d.solves?.find(s=>s.id===q.id);if(item)item.favorite=!item.favorite})
   }))),
   pending&&h(Confirm,{title:'Çözümü sil',text:'“'+pending.title+'” kalıcı olarak silinecek.',onClose:()=>setPending(null),onOk:()=>{
    remove('solve',pending.id);update(d=>{d.solves=(d.solves||[]).filter(v=>v.id!==pending.id)})
   }})
  )
 }
 function Jobs({ctx}){
  return h('div',{'aria-live':'polite',className:'qs-jobs'},...Object.entries(ctx.solveJobs||{}).map(([id,job])=>{
   const failed=job.status==='err'
   return h('article',{className:'qs-job'+(failed?' failed':''),key:id},
    h('img',{src:job.img,alt:''}),
    div('',el('b','',failed?'Çözüm hazırlanamadı':'Çözüm hazırlanıyor'),el('p','',failed?job.err:job.msg)),
    div('qs-actions',failed&&btn('qs-light','Tekrar dene',()=>ctx.solve(job.file,job.note,job.replace,id),'Tekrar dene'),
     btn('qs-light',failed?'Kapat':'Durdur',()=>ctx.stopSolve(id,failed),failed?icon('close'):'Durdur')))
  }))
 }
 function Upload({ctx,files}){
  const camera=ref(null),zoom=ref(null),depth=ref(0),area=ref(null)
  const [img,setImg]=state(null),[note,setNote]=state(''),[drag,setDrag]=state(false),[ready,setReady]=state(false),[broken,setBroken]=state(false)
  const pick=()=>files.current.click(),take=()=>camera.current.click()
  const demo=!!window.__lookDemo
  const useFile=R.useCallback(file=>{
   if(!file)return
   if(!file.type.startsWith('image/')){ctx.toast('Bir fotoğraf veya ekran görüntüsü seç.');return}
   setReady(false);setBroken(false)
   setImg({file,src:URL.createObjectURL(file)})
  },[ctx.toast])
  effect(()=>()=>{if(img)URL.revokeObjectURL(img.src)},[img])
  effect(()=>{
   function paste(e){
    if(e.defaultPrevented||document.querySelector('[role=dialog],dialog[open]'))return
    const file=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'))
    if(file){e.preventDefault();useFile(file);area.current?.scrollIntoView({block:'nearest'})}
   }
   document.addEventListener('paste',paste)
   return ()=>document.removeEventListener('paste',paste)
  },[useFile])
  const field=(r,cap)=>h('input',{type:'file',hidden:true,accept:'image/*',capture:cap,ref:r,onChange:e=>{useFile(e.target.files?.[0]);e.target.value=''}})
  const reset=()=>{setImg(null);setNote('');setBroken(false);setReady(false)}
  const submit=()=>{if(!demo&&ready&&ctx.canAsk!==false){ctx.solve(img.file,note.trim());reset()}}
  const mod=/Mac|iPad|iPhone/.test(navigator.platform)?'⌘':'Ctrl'
  return h('section',{ref:area,className:'qs-drop'+(img?' has-photo':'')+(drag?' dragging':''),'aria-label':'Soru fotoğrafı',
   onDragEnter:e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();depth.current++;setDrag(true)}},
   onDragOver:e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'},
   onDragLeave:()=>{depth.current=Math.max(0,depth.current-1);if(!depth.current)setDrag(false)},
   onDrop:e=>{e.preventDefault();depth.current=0;setDrag(false);useFile(e.dataTransfer.files?.[0])}},
   field(files),field(camera,'environment'),
   drag&&div('qs-veil',icon('upload',36),'Fotoğrafı buraya bırak'),
   !img?h(R.Fragment,null,
    div('qs-intro',el('h1','','Soru ',span('qs-underline','çöz')),
     el('p','','Sorunun fotoğrafını ekle, çözümü adım adım incele.'),
     div('qs-actions',
      btn('qs-solid','Fotoğraf seç',pick,h(R.Fragment,null,icon('photo',21),'Fotoğraf seç')),
      btn('qs-light','Kamerayla çek',take,h(R.Fragment,null,icon('camera',21),'Kamerayla çek'))),
     div('qs-help',icon('upload',16),span('','Sürükleyip bırak veya ',el('kbd','',mod),'+',el('kbd','','V'),' ile yapıştır'))),
    stamp('qs-hero-art',scene)
   ):h(R.Fragment,null,
    div('qs-photo',
     h('img',{key:img.src,src:img.src,alt:'Çözülecek soru',onLoad:()=>setReady(true),onError:()=>setBroken(true)}),
     broken&&el('p','qs-alert','Görsel açılamadı. JPG veya PNG biçiminde yeniden dene.'),
     ready&&btn('qs-zoom','Fotoğrafı büyüt',()=>zoom.current.showModal(),icon('zoom',20))),
    div('qs-form',
     div('qs-row',el('h1','','Soru çöz'),btn('qs-close','Vazgeç',reset,icon('close',22))),
     el('label','qs-note',span('','Çözüm notu ',el('small','','(isteğe bağlı)')),
      h('textarea',{rows:3,placeholder:'Örn. Sadece 4. soruyu çöz ve ikinci adımı ayrıntılı anlat.',value:note,onChange:e=>setNote(e.target.value)})),
     div('qs-actions',btn('qs-solid','Çöz',submit,h(R.Fragment,null,icon('spark'),'Çöz'),{disabled:!ready||demo||ctx.canAsk===false}),
      btn('qs-light','Fotoğrafı değiştir',pick,h(R.Fragment,null,icon('change',18),'Değiştir')),
      btn('qs-light qs-retake','Yeniden çek',take,icon('camera'))),
     demo?el('p','qs-hint','Demoda yeni çözüm üretilemez. Aşağıdaki örnek çözümleri inceleyebilirsin.'):ctx.canAsk===false&&el('p','qs-alert','Yapay zekâya şu an ulaşılamıyor.')),
    h('dialog',{ref:zoom,className:'qs-dialog','aria-label':'Soru önizlemesi',onClick:e=>{if(e.target===zoom.current)zoom.current.close()}},
      h('img',{src:img.src,alt:'Sorunun büyük görünümü'}),btn('qs-close','Kapat',()=>zoom.current.close(),icon('close',23))))
  )
 }
 function Switch({sheet,change}){
  return h('nav',{className:'qs-switch','aria-label':'Çözüm görünümü'},
   h('button',{type:'button','aria-pressed':!sheet,onClick:()=>change(false)},icon('paper',16),'Adımlar'),
   h('button',{type:'button','aria-pressed':sheet,onClick:()=>change(true)},icon('notebook',16),'Defter'))
 }
 function Reader({q,scene}){
  const photo=scene?.files?.qphoto?.dataURL
  const lines=(a=[])=>a.map((v,i)=>h('p',{key:i},v))
  return h('div',{className:'qs-reading',tabIndex:0,role:'region','aria-label':'Çözüm adımları'},
   el('article','qs-sheet',
    ...q.data.sorular.map((s,j)=>el('section','qs-section',
     div('qs-lead',el('strong','',q.data.sorular.length>1?'Soru '+(j+1):q.alan||'Soru'),
      el('h2','',s.soru||q.title),
      j===0&&photo&&el('details','qs-original',el('summary','',icon('photo',17),'Soru fotoğrafı'),h('img',{src:photo,alt:'Sorunun orijinal fotoğrafı'}))),
     ((s.verilenler||[]).length||s.istenen)?div('qs-given',...lines(s.verilenler),s.istenen&&el('p','',el('b','','İstenen '),s.istenen)):null,
     div('qs-steps',...(s.adimlar||[]).map((step,i)=>h('details',{open:true,key:i,className:'qs-step'},
      el('summary','',span('qs-no',i+1),span('',step.baslik||'Adım '+(i+1)),icon('down',18)),
      div('qs-details',...lines(step.satirlar),!!step.akis?.length&&el('p','qs-flow',step.akis.join('  →  ')))))),
     s.cevap&&div('qs-answer',icon('ok',22),div('',el('b','','Cevap'),el('p','',s.cevap))),
     !!s.siklar?.length&&el('details','qs-why',el('summary','','Diğer seçenekler',icon('down',17)),...lines(s.siklar)),
     s.ipucu&&el('p','qs-tip',el('b','','İpucu '),s.ipucu)
    )),
    q.data.uyari&&el('p','qs-tip',q.data.uyari)
   )
  )
 }
 function SolvePage({ctx}){
  const files=ref(null)
  return el('main','page rise qs',h(Upload,{ctx,files}),h(Jobs,{ctx}),h(History,{ctx,pick:()=>files.current?.click()}))
 }
 return {SolvePage,Reader,Switch}
}
