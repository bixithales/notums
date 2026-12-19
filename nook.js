// Profil ve çalışma radyosu
window.UniNook=(()=>{
 // Prefer the project's samples on the server. Local demos use the same score with synthesized notes.
 async function bank(ctx,key,cache,load){
   if(cache[key])return
   if(!window.__lookDemo&&/^https?:$/.test(location.protocol)){
     let clock
     try{
       const samples=await Promise.race([load(ctx,key,location.href,{}),new Promise((_,fail)=>clock=setTimeout(fail,8500))])
       cache[key]=samples;return
     }catch{}finally{clearTimeout(clock)}
   }
   cache[key]={local:true}
 }
 function voice(session,instrument,midi,at,len,level,opts){
   const ctx=session.ctx,pad=instrument==='pad',electric=instrument==='epiano'
   const base=440*Math.pow(2,(midi-69)/12)
   const start=Math.max(ctx.currentTime,at),attack=Math.max(.008,opts.attack??(pad?.75:.01)),release=Math.max(.34,opts.release??.65)
   const off=start+Math.max(len,attack+.05),stop=off+release*2.3
   const output=ctx.createGain()
   output.connect(opts.dest||session.dry)
   if(opts.wet){const reverb=ctx.createGain();reverb.gain.value=opts.wet;output.connect(reverb);reverb.connect(session.wet)}
   const parts=pad?[[1,.38,-6],[1,.38,5],[2,.08,-3],[3,.05,6]]:electric?[[1,.71,0],[2,.15,1],[3,.105,2],[5,.03,2]]:[[1,.49,-2],[1,.2,3],[2,.17,2],[3,.09,4],[4,.035,7],[6,.015,11]]
   for(const [harmonic,weight,detune] of parts){
     if(harmonic*base>ctx.sampleRate*.45)continue
     const oscillator=ctx.createOscillator(),env=ctx.createGain()
     oscillator.frequency.value=base*harmonic;oscillator.detune.value=detune
     const peak=level*weight*(pad?.56:electric?.65:.64)
     const endValue=pad?peak*.85:peak*Math.exp(-(off-start-attack)*(.64+harmonic*.32))
     env.gain.setValueAtTime(0,start)
     env.gain.linearRampToValueAtTime(peak,start+attack)
     env.gain.exponentialRampToValueAtTime(Math.max(.00001,endValue),off)
     env.gain.setTargetAtTime(0,off,release*.29)
     oscillator.connect(env);env.connect(output)
     oscillator.start(start);oscillator.stop(stop)
   }
 }
 function ui({R,paper,AgendaPrefs,Dialog,radio,stations,license,exams,days,format,colors,auth}){
 const {createElement:h,useState:state,useEffect:effect,useRef:ref}=R
 const el=(tag,cls,...kids)=>h(tag,{className:cls},...kids)
 const div=(cls,...kids)=>el('div',cls,...kids),sp=(cls,...kids)=>el('span',cls,...kids)
 const sym={
  edit:'M14 5l5 5M4 20l5-1L20 8a2 2 0 0 0-5-5L5 14Z',plus:'M12 5v14M5 12h14',
  image:'M5 3.5h14A1.5 1.5 0 0 1 20.5 5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5ZM4 17l6-6 4 4 2-2 4 4M16 8.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  music:'M4 15v-3a8 8 0 0 1 16 0v3M4 14h2q2 0 2 2v2q0 2-2 2t-2-2Zm16 0h-2q-2 0-2 2v2q0 2 2 2t2-2Z',
  moon:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
  widgets:'M3.5 3.5h7v7h-7ZM14 4h6.5v6.5H14ZM3.5 14H10v6.5H3.5ZM14 14h6.5v6.5H14Z',
  bell:'M5 10a7 7 0 0 1 14 0c0 4 1 5 2 7H3c1-2 2-3 2-7M10 20q2 3 4 0',
  data:'M5 4h14v11H5Zm-2 15h18M10 19h4',
  cloud:'M7 18a5 5 0 1 1 0-10 6 6 0 0 1 11.5 2A4 4 0 1 1 18 18Z',
  doc:'M5 2.5h9l5 5v14H5ZM14 3v5h5M9 12h6M9 16h5',
  privacy:'M12 2 4 5v7q0 6 8 10 8-4 8-10V5ZM9 11l2 2 4-4',
  email:'M3 5h18v14H3ZM3 6l9 7 9-7',logout:'M10 3H4v18h6M10 12h11m-5-5 5 5-5 5',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  right:'M9 5l7 7-7 7',check:'m4 12 5 5 11-11',close:'M6 6l12 12M6 18 18 6',
  timer:'M20.5 13a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM10 2h4m-2 7v4l3 1.5M18 6l2-2',
  repeat:'M4 5v5h5M4 10a8.2 8.2 0 1 1 1 6',vol:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3ZM17 10l5 5m0-5-5 5',
  next:'M5 5v14l10-7ZM18 5v14',prev:'M19 5v14L9 12ZM6 5v14',play:'M7 4v16l13-8Z',pause:'M6.5 5h3v14h-3Zm8 0h3v14h-3Z',
  info:'M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0ZM12 11v5M12 7.8v.2',
  calendar:'M3 5h18v16H3Zm0 5h18M8 3v4m8-4v4M8 14h1m4 0h1m-6 3h1',
  down:'M5 9l7 7 7-7',search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5'
 }
 const icon=(name,size=19)=>h('svg',{className:'nk-icon',width:size,height:size,viewBox:'0 0 24 24',stroke:'currentColor',fill:['play','pause','prev','next'].includes(name)?'currentColor':'none',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:sym[name]}))
 const btn=(cls,title,click,content,attrs={})=>h('button',{className:'nk-btn '+cls,type:'button','aria-label':title,title,onClick:click,...attrs},content)
 const group=(...a)=>h(R.Fragment,null,...a)
 const tool=(name,label,call,cls='',attrs={})=>btn('nk-tool '+cls,label,call,icon(name),attrs)
 const svg=(cls,bounds,body)=>h('svg',{className:cls,viewBox:bounds,preserveAspectRatio:'xMidYMid slice','aria-hidden':true,dangerouslySetInnerHTML:{__html:body}})

// Landscapes are part of the UI. The small sleeves use the same ink drawings.
const covers={
 field:['Kır','#fbf6e8','#214b40','#e3ebcf'],
 coast:['Sahil','#eef6f6','#224d61','#d4e9ed'],
 peak:['Gece','#252e46','#fff1cc','#383e5b']
}
const sky=(day)=>day?'<path fill="#fffdf2" opacity=".88" d="M172 74q2-9 24-10 6-22 33-12 11-40 55-19 10 5 14 18 31-4 37 13l41 5zm370-21q3-8 24-9 15-22 39-10 16-36 48-22 16 6 21 21 19-2 27 10l39 5z"/>':''
const birds='<path d="M331 53q7-3 13 4 3-8 12-9m15-14q6-3 11 3 2-7 10-8m-34 45q5-3 10 2 2-6 8-7" stroke="#36534c" stroke-width="2" fill="none" stroke-linecap="round"/>'
const pine=(x,y,h,col)=>'<g transform="translate('+x+' '+y+') scale('+h/100+')" fill="'+col+'"><path d="M0 -100 -10 -71 -6 -73 -17 -54 -10 -57 -23 -33 -14 -38 -27 -13 -3 -14 -2 0 2 0 3 -16 25 -14 13 -36 21 -34 8 -57 16 -52 5 -76 10 -73Z"/></g>'
const trees=(list,col)=>list.map(v=>pine(...v,col)).join('')
const grove=(x,y,h,c)=>'<g transform="translate('+x+' '+y+') scale('+h/100+')"><path fill="'+c+'" d="M-2-6V0H2V-6Q21-7 9-60T-5-95Q-20-8-2-6"/><path d="M0-9V-71M0-21l6-18M0-34l-5-14" stroke="#f6d58b" fill="none" opacity=".38"/></g>'
const hut='<g transform="translate(495 102)"><path fill="#fff5d8" d="M0 19 17 0H56L73 18V40H0Z"/><path fill="#e7c8a4" d="M31 18H73V40H31Z"/><path fill="#b75234" d="M-4 20 16-3H57L78 20H30L16 3 2 20ZM47-9H54V1H47Z"/><path fill="#654736" d="M11 24H20V40H11ZM15 10h4v6h-4Zm22 15h6v7h-6Zm13 0h6v7h-6Zm13 0h5v7h-5Z"/></g>'
const scene={
 field:'<path fill="#f9eed3" d="M0 0H740V222H0Z"/><circle cx="446" cy="69" r="43" fill="#ffbb62"/>'+sky(true)+birds+
 '<path fill="#dddcac" d="M40 163Q183 92 277 108C392 131 392 59 515 95Q588 109 740 55V222H0Z"/><path fill="#97b5a0" d="M196 111Q276 78 352 116C441 150 523 85 608 91Q671 91 740 62V203H0Z"/><path fill="#709380" d="M418 156 Q493 101 571 116T740 84V222H418Z"/><path fill="#ccd487" d="M0 125Q214 107 335 131T484 143Q611 115 740 151V222H0Z"/>'+
 grove(468,145,58,'#356657')+grove(485,146,79,'#2e574a')+grove(581,143,57,'#3f7156')+grove(598,145,74,'#20493f')+hut+
 '<path fill="#93b46b" d="M0 199Q121 122 275 148T522 139Q644 111 740 146V222H0Z"/><path fill="#73944c" d="M0 197Q204 156 311 177T537 165Q696 129 740 120V222H0Z"/><path fill="#f0d993" d="M524 139Q444 146 466 150Q514 157 428 165T346 193L416 222H535Q487 191 410 184T471 162Q526 154 483 149Q463 147 524 139Z"/>'+
 '<path fill="#416e50" d="M0 213Q197 153 315 187L437 222H0ZM497 222Q600 164 740 155V222Z"/><path fill="none" stroke="#f4db9d" stroke-width="1.4" opacity=".6" d="M168 179Q221 160 335 175M176 186Q249 164 331 180M512 174Q579 145 656 147M548 176Q599 151 676 151"/>'+
 grove(294,183,55,'#356047')+grove(313,187,80,'#25533f')+grove(679,193,133,'#244e3d')+grove(713,181,161,'#173e36')+grove(649,193,99,'#416d51')+
 '<path fill="#204f3f" d="M0 218Q203 171 353 222H0ZM540 222Q640 174 740 181V222Z"/>'+
 Array.from({length:54},(_,i)=>{let x=i%2?570+i*19%173:176+i*23%174,y=210-(i*29%16)+(i%2?-(x-580)*.07:0);return '<path d="M'+x+' '+(y+10)+'l3-11" stroke="#b6bd6b"/><circle cx="'+(x+3)+'" cy="'+(y-1)+'" r="'+(1.3+i%3*.6)+'" fill="'+['#eb955c','#f3ca52','#fff2c0'][i%3]+'"/>'}).join(''),
 coast:'<path d="M0 0H740V222H0Z" fill="#c7e2e9"/><circle cx="421" cy="72" r="39" fill="#fff7c5"/>'+sky(true)+birds+
 '<path d="M0 167L235 96 299 118 370 111 436 136 692 91 740 68V222H0Z" fill="#93b6c3"/><path d="M0 129H740V222H0Z" fill="#5e9aaf"/><path d="M0 144Q149 123 363 155T740 130V222H0Z" fill="#71bdbb"/><path d="M0 222Q152 145 338 184T740 167V222Z" fill="#418597"/><path d="M270 168h93m35-30h32m-14 5h29m-42 6h60m-39 8h27m-65 19h89m-42 8h33m-131 20h93m-250-48h167" fill="none" stroke="#ffffdf" stroke-linecap="round" stroke-width="2.4"/>'+
 '<path d="M549 128l10-69h19l10 69Z" fill="#fffdf3"/><path fill="#d66041" d="M555 85h27l2 16h-32Zm-4-26 17-12 18 12Zm1 12h33v6h-33Z"/><path d="M558 59h20v12h-20Zm7 54h7v15h-7Z" fill="#294039"/><path d="M563 60h11v9h-11Z" fill="#ffda77"/><path d="M568 48V39" stroke="#173d4d" stroke-width="2"/><path d="M457 151l54-22 41-7 32 2 84-27 72 10v56l-114-11Z" fill="#567568"/><path d="M465 150l43-14 39 2 31-9 45 22Z" fill="#3c5b5c"/><path d="M356 156h43l-12 10h-24Z" fill="#955136"/><path d="M378 152V101l-20 51Zm4 0v-39l14 39Z" fill="#fff6d6"/><path d="M740 148Q650 158 604 193T470 222H740Z" fill="#f4dfa3"/><path d="M742 141Q686 145 643 167T550 207" fill="none" stroke="#fff9da" stroke-width="4"/>'+
 trees([[645,122,76],[678,125,100],[707,128,68],[732,123,88]],'#335b50')+'<path d="M590 222Q662 173 740 165V222Z" fill="#274e46"/>',
 peak:'<path d="M0 0H740V222H0Z" fill="#343854"/>'+
 Array.from({length:51},(_,i)=>'<circle cx="'+(118+((173*i*i+31*i)%630))+'" cy="'+(4+(i*27%110))+'" r="'+(i%4*.45+.45)+'" fill="#ffe7a9"/>').join('')+
 '<circle cx="456" cy="64" r="36" fill="#ffecb9"/><circle cx="469" cy="55" r="31" fill="#343854"/><path d="M0 148L255 57 322 126 366 101 436 132 587 40 620 65 668 14 740 90V222H0Z" fill="#707496"/><path fill="#c7c5dd" d="m485 103 102-63 33 25 48-51 54 56-50-32-8 12-5-11-39 40-8-6-28 5 7-14Z"/><path d="M68 188L316 100 460 153 541 115 740 68V213Z" fill="#535779"/><path d="M0 136Q126 84 388 144T740 96V222H0Z" fill="#404765"/><path d="M156 157H740V222H156Z" fill="#636888"/><path d="M433 161h58m-44 5h34m-60 7h60m-26 9h43m-55 9h32m-77 8h86" fill="none" stroke="#fadde2" stroke-width="1.7"/><path d="M454 222Q500 186 592 163T740 124V222ZM0 173Q260 167 415 222H0Z" fill="#242d49"/>'+
 trees(Array.from({length:19},(_,i)=>[532+i*12,190-i*2,33+(i*43%71)]),'#242c45')+trees([[274,218,85],[310,219,124],[349,221,64],[627,216,126],[694,221,190],[736,219,119]],'#161f36')+'<path d="M0 222V170L442 222ZM473 222Q648 169 740 180V222Z" fill="#161f36"/>'
}
const sleeves={
 lofi:['312 0 222 222',scene.field],
 ambient:['362 0 222 222',scene.peak],
 brown:['378 0 222 222',scene.coast],
 piano:['0 0 160 160','<path fill="#ecd5c5" d="M0 0H160V160H0Z"/><circle cx="106" cy="36" r="27" fill="#f6a564"/><path d="M32 64V29L69 20V54M33 38 69 29" stroke="#243f43" stroke-width="5" fill="none"/><ellipse cx="23" cy="64" rx="12" ry="9" fill="#243f43"/><ellipse cx="60" cy="54" rx="12" ry="9" fill="#243f43"/><g transform="rotate(-19 80 98)"><path fill="#1c3437" d="M-36 86H201V207H-36Z"/>'+Array.from({length:11},(_,i)=>'<path fill="#fff8e5" d="M'+(i*21-38)+' 94h19v92h-19Z"/>'+([2,6].includes(i%7)?'':'<path fill="#213435" d="M'+(i*21-24)+' 92h12v58h-12Z"/>')).join('')+'</g>'],
 rain:['0 0 160 160','<path fill="#637f91" d="M0 0H160V160H0Z"/>'+Array.from({length:66},(_,i)=>'<path d="M'+(i*129%174)+' '+(i*43%166)+'l-4 12" stroke="#bdd5d9" stroke-width="1.9"/>').join('')+'<path d="M82 34V121a10 10 0 1 1-20 0" stroke="#22394d" fill="none" stroke-width="6" stroke-linecap="round"/><path d="M19 94C19 22 143 22 143 94Q119 80 106 94Q82 82 57 94Q42 80 19 94" fill="#f9b052"/><path d="M57 94Q55 53 82 40Q108 52 106 94Q79 81 57 94" fill="#ffe6a5"/>']
}


 const faces={letters:'Baş harfler',coffee:'Kahve',plant:'Bitki',star:'Yıldız',book:'Kitap',music:'Müzik'}
 const pickCover=p=>Object.hasOwn(covers,p.landscape)?p.landscape:'field'
 const vars=k=>({'--scene':covers[k][1],'--ink':covers[k][2],'--badge':covers[k][3]})
 const face=p=>Object.hasOwn(faces,p.symbol)?p.symbol:'letters'
 function Mark({profile:p}){
  const name=(p.name||'').trim().split(/\s+/).map(w=>Array.from(w)[0]).slice(0,2).join('').toLocaleUpperCase('tr')
  return h('span',{className:'nk-mark',style:vars(pickCover(p))},face(p)==='letters'?name||'?':h(paper.Drawing,{kind:face(p)}))
 }
 function Edit({p,onClose,onSave}){
  const [user,set]=state(p)
  const valid=!!user.name?.trim()
  const save=()=>{if(!valid)return;onSave({...user,name:user.name.trim()});onClose()}
  const field=(label,k,ph)=>el('label','field',sp('',label),h('input',{value:user[k]||'',onChange:e=>set({...user,[k]:e.target.value}),placeholder:ph,onKeyDown:e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)save()}}))
  return h(Dialog,{title:'Profili düzenle',onClose,actions:group(btn('nk-soft','Vazgeç',onClose,'Vazgeç'),btn('nk-primary','Kaydet',save,'Kaydet',{disabled:!valid}))},
   div('nk-edit',el('label','field',sp('','Profil simgesi')),div('nk-symbols',...Object.entries(faces).map(([k,label])=>btn('nk-choice',label,()=>set({...user,symbol:k}),h(Mark,{profile:{...user,symbol:k}}),{key:k,'aria-pressed':face(user)===k}))),
   field('Ad soyad','name','Adın'),field('Okul, bölüm veya iş yeri','school','İsteğe bağlı'),
   div('nk-pair',field('Sınıf','year','İsteğe bağlı'),field('Dönem','term','İsteğe bağlı'))))
 }
 function Hero({ctx,dialog}){
   const profile=ctx.state.profile,k=pickCover(profile)
   const [open,show]=state(false)
   const info=[profile.school,profile.year,profile.term].filter(x=>x?.toString().trim()).join(' · ')
   const choose=c=>{ctx.update(s=>{s.profile.landscape=c});show(false)}
   return group(h('header',{className:'nk-hero nk-'+k,style:vars(k)},
    svg('nk-scene','0 0 740 222',scene[k]),
    div('nk-bio',div('nk-portrait',h(Mark,{profile})),div('nk-heading',el('h1','',profile.name),info&&el('p','',info),
     btn('nk-modify','Profili düzenle',()=>dialog({t:'edit'}),group(icon('edit',16),'Profili düzenle')))),
    btn('nk-cover','Kapağı değiştir',()=>show(true),group(icon('image',17),sp('','Kapağı değiştir')))),
    open&&h(Dialog,{title:'Profil kapağı',onClose:()=>show(false)},div('nk-covers',
      ...Object.entries(covers).map(([id,v])=>btn('nk-option',v[0],()=>choose(id),group(svg('','0 0 740 222',scene[id]),sp('',v[0],id===k&&icon('check',16))),{key:id,'aria-pressed':id===k}))))
   )
 }
 function BookList({ctx,dialog}){
  const [query,setQuery]=state(''),[search,showSearch]=state(false)
  const all=ctx.state.courses
  const lower=v=>v.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
  const list=all.filter(c=>lower(c.name).includes(lower(query.trim())))
  const add=()=>dialog({t:'course'})
  return el('section','nk-books',
   div('nk-sectionhead',el('h2','','Defterlerim',sp('nk-number',list.length)),div('nk-row',all.length>3&&tool(search?'close':'search',search?'Aramayı kapat':'Defter ara',()=>{showSearch(!search);setQuery('')},'nk-find',{'aria-expanded':search}),btn('nk-primary','Defter ekle',add,group(icon('plus',17),'Defter ekle')))),
   search&&h('input',{className:'nk-query',autoFocus:true,type:'search','aria-label':'Defter adı',value:query,placeholder:'Defter adıyla ara',onChange:e=>setQuery(e.target.value),onKeyDown:e=>{if(e.key==='Escape'){setQuery('');showSearch(false)}}}),
   div('nk-shelf',...list.map(c=>{
    const dates=exams(c)
    return h('article',{className:'nk-book',key:c.id,style:{'--ink-color':colors[c.color]||'var(--pri)'}},
     btn('nk-open',c.name+' defterini aç',()=>ctx.go('course',{courseId:c.id}),group(
       sp('nk-mini',h(paper.Drawing,{kind:paper.chooseIcon(c)})),
       sp('nk-copy',el('b','',c.name),sp('nk-note',(c.topics?.length||0)+' konu')))),
     dates.length?div('nk-dates',...dates.map((a,j)=>h('span',{key:a.id||j,className:days(a.date)<0?'nk-past':''},icon('calendar',14),a.type+' · '+format(a.date)))):null,
     btn('nk-manage',c.name+' defterini ve sınavlarını düzenle',()=>dialog({t:'exams',c}),group(icon('edit',16),sp('','Düzenle'))))
   }),!list.length&&div('nk-nothing',h(paper.Drawing,{kind:'book'}),el('p','',!all.length?'Henüz bir defter eklemedin.':'Eşleşen defter bulunamadı.'),!all.length?btn('nk-soft','İlk defterini ekle',add,'İlk defterini ekle'):btn('nk-soft','Aramayı temizle',()=>setQuery(''),'Aramayı temizle'))))
 }
 const row=(glyph,label,act,value,opts={})=>{
  const inside=group(sp('nk-tile',icon(glyph,18)),sp('nk-label',label),value&&sp('nk-value',value),act&&!opts.role&&icon('right',15))
  return act?btn('nk-pref',label,act,inside,opts):div('nk-pref',inside)
 }
 function Prefs({ctx,dialog}){
   const [preferences,showPrefs]=state('')
   const {reminders:rem={},usage}=ctx.state
   const [current]=radio()
   const [night,theme]=state(document.documentElement.dataset.paper==='night')
   const [open,set]=state(false)
   const r=[rem.w1?'1 hafta':'',rem.d3?'3 gün':'',rem.d1?'1 gün':''].filter(Boolean)
   const cloud=ctx.synced==='bulut'
   effect(()=>{const root=document.documentElement,change=()=>theme(root.dataset.paper==='night'),ob=new MutationObserver(change);ob.observe(root,{attributes:true,attributeFilter:['data-paper']});return()=>ob.disconnect()},[])
   return el('aside','nk-settings',
    el('section','',div('nk-sectionhead',el('h2','','Tercihler')),div('nk-prefs',
     row('music','Çalışma radyosu',()=>document.querySelector('.nk-radio-trigger')?.click(),sp('nk-linkaudio',current.playing&&h(Eq),stations.find(i=>i.id===current.station)?.name)),
     row('widgets','Takvim ve widget ayarları',()=>showPrefs('look')),
     row('widgets','Widget’ları aç',()=>ctx.go('widgets')),
     row('bell','Hatırlatıcılar',()=>showPrefs('bell'),r.join(', ')||'Kapalı'),
     row('moon','Koyu tema',()=>paper.changeTheme(night?'day':'night'),sp('nk-switch'),{role:'switch','aria-checked':night}))),
    el('section','',div('nk-sectionhead',el('h2','','Hesap ve veriler')),div('nk-prefs',
     ctx.authUser&&row('email','E-posta',null,ctx.authUser.email),
     row(cloud?'cloud':'data','Kayıt yeri',null,cloud?'Hesabın':'Bu tarayıcı'),
     row('doc','Oluşturulan çıktı',null,String(usage?.count||0)),
     row('privacy','Veriler ve gizlilik',()=>set(true)),
     auth&&row('logout','Çıkış yap',()=>auth.auth.signOut()))),
    preferences&&h(AgendaPrefs,{ctx,reminder:preferences==='bell',onClose:()=>showPrefs('')}),
    open&&h(Dialog,{title:'Veriler ve gizlilik',onClose:()=>set(false)},div('nk-private',
     row('doc','Aydınlatma metni',()=>{set(false);ctx.openLegal('aydinlatma')},'KVKK'),
     row('privacy','Çerez politikası',()=>{set(false);ctx.openLegal('cerez')}),
     div('nk-risk',row('trash','Bütün verilerimi sil',()=>{set(false);dialog({t:'reset'})}),
      auth&&ctx.authUser&&row('trash','Hesabımı sil',()=>{set(false);dialog({t:'delacc'})})))))
 }
 function Profile({ctx,dialog}){
   const [panel,set]=state('prefs')
   return el('main','page nk-profile rise',h(Hero,{ctx,dialog}),
    div('nk-tabs',...['prefs','books'].map((v,i)=>btn('',i?'Defterlerim':'Ayarlar',()=>set(v),i?'Defterlerim':'Ayarlar',{key:v,'aria-pressed':panel===v}))),
    div('nk-layout nk-tab-'+panel,h(Prefs,{ctx,dialog}),h(BookList,{ctx,dialog})))
 }


 const details={lofi:'Elektrikli piyano ve ritim',piano:'Yavaş solo piyano',ambient:'Yumuşak ses katmanları',rain:'Pencereye vuran yağmur',brown:'Kahverengi gürültü'}
 function Sleeve({station}){return svg('nk-sleeve',...sleeves[station])}
 function Eq(){return sp('eq on',el('i',''),el('i',''),el('i',''))}
 // The sleep timer keeps working when a full screen canvas temporarily replaces the top bar.
 let deadline=0,alarm,stopListening
 function sleep(engine,mins){
  clearTimeout(alarm);stopListening?.();stopListening=null
  deadline=mins?Date.now()+mins*60000:0
  if(mins){
   const finish=()=>{if(deadline&&Date.now()>=deadline){sleep(engine,0);engine.pause()}}
   alarm=setTimeout(finish,mins*60000+20)
   document.addEventListener('visibilitychange',finish)
   const off=engine.subscribe(s=>{if(!s.playing&&!s.loading)sleep(engine,0)})
   stopListening=()=>{off();document.removeEventListener('visibilitychange',finish)}
  }
 }
 function Radio(){
  const [s,engine]=radio(),[open,show]=state(false),[more,expand]=state(''),[left,seconds]=state(0)
  const root=ref(null),trigger=ref(null),lastVol=ref(s.vol||.6),sheet=ref(null)
  const idx=Math.max(0,stations.findIndex(st=>st.id===s.station)),ch=stations[idx]
  const remaining=()=>seconds(Math.max(0,Math.ceil((deadline-Date.now())/1000)))
  const close=(focus=false)=>{show(false);expand('');if(focus)trigger.current?.focus({preventScroll:true})}
  const toggle=()=>{expand('');engine.toggle()}
  const play=n=>{expand('');engine.play(stations[(n+stations.length)%stations.length].id)}
  effect(()=>{
   if(!open)return
   const event=e=>{if(!root.current?.contains(e.target))close()}
   const key=e=>{
    if(e.key==='Escape'){if(more)expand('');else close(true)}
    if(e.key==='Tab'&&sheet.current){
     const set=sheet.current.querySelectorAll('button:not([disabled]),input')
     if(e.shiftKey&&document.activeElement===set[0]){e.preventDefault();set[set.length-1].focus()}
     if(!e.shiftKey&&document.activeElement===set[set.length-1]){e.preventDefault();set[0].focus()}
    }
   }
   document.addEventListener('pointerdown',event);document.addEventListener('keydown',key)
   return()=>{document.removeEventListener('pointerdown',event);document.removeEventListener('keydown',key)}
  },[open,more])
  effect(()=>{
    if(open){sheet.current?.querySelector('.nk-mainplay')?.focus({preventScroll:true});remaining()
     const id=setInterval(remaining,1000);return()=>clearInterval(id)}
  },[open])
  effect(()=>{if(s.vol)lastVol.current=s.vol;remaining()},[s.playing,s.vol])
  const chooseTime=min=>{if(min&&!s.playing)engine.play();sleep(engine,min);remaining();expand('')}
  const time=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  const stateText=s.loading?'Sesler yükleniyor…':s.playing?s.title||'Çalıyor':s.title?'Duraklatıldı':details[ch.id]
  const extra=k=>()=>expand(more===k?'':k)
  return h('div',{className:'nk-radio',ref:root},
   btn('radiobtn nk-radio-trigger'+(s.playing||open?' on':''),s.playing?'Çalışma radyosu · '+ch.name+' çalıyor':'Çalışma radyosu',()=>open?close():show(true),s.playing?h(Eq):icon('music',21),{ref:trigger,'aria-expanded':open,'aria-haspopup':'dialog'}),
   open&&group(h('div',{className:'nk-shade',onClick:()=>close(true)}),
   h('section',{className:'nk-player pop nk-on-'+ch.id,'aria-label':'Çalışma radyosu',role:'dialog',ref:sheet},
    div('nk-phead',el('h2','','Çalışma radyosu'),tool('info','Sesler hakkında',extra('info'),'',{'aria-expanded':more==='info'}),tool('close','Paneli kapat',()=>close(true))),
    more==='info'&&div('nk-message','Müzik cihazında üretilir. Ses dosyaları yoksa tarayıcının sentezlediği enstrümanlar kullanılır.',el('small','','Piyano, elektrikli piyano ve pad örnekleri · '+license.slice(license.indexOf('FluidR3')))),
    div('nk-console',
     div('nk-now',div('nk-jacket'+(s.playing&&!s.loading?' nk-spinning':''),sp('nk-vinyl'),h(Sleeve,{station:ch.id})),
      h('div',{className:'nk-track','aria-live':'polite'},el('h3','',ch.name),el('p','',stateText))),
     div('nk-controls',
      tool('timer','Kapanma zamanlayıcısı',extra('timer'),'nk-timer'+(left?' nk-active':''),{'aria-expanded':more==='timer'}),
      div('nk-transport',tool('prev','Önceki kanal',()=>play(idx-1)),tool(s.playing?'pause':'play',s.playing?'Duraklat':'Çal',toggle,'nk-mainplay'),tool('next','Sonraki kanal',()=>play(idx+1))),
      tool('repeat','Yeni parça',()=>play(idx),'nk-regenerate',{disabled:s.loading||!s.playing})),
     div('nk-volume',tool(s.vol?'vol':'mute',s.vol?'Sessize al':'Sesi aç',()=>engine.setVol(s.vol?0:lastVol.current)),
      h('input',{type:'range','aria-label':'Ses seviyesi',min:0,max:100,step:1,value:Math.round(s.vol*100),style:{'--vol':Math.round(s.vol*100)+'%'},onChange:e=>engine.setVol(Number(e.target.value)/100)}),
      sp('','%'+Math.round(s.vol*100))),
     more==='timer'&&div('nk-timer-box',el('b','','Müziği otomatik durdur'),div('nk-row',...[15,25,45,60].map(m=>btn('',m+' dakika',()=>chooseTime(m),m+' dk',{key:m}))),!s.playing&&el('small','','Süreyi seçtiğinde müzik başlar.')),
     !!left&&div('nk-sleep',icon('timer',15),'Kalan süre '+time,btn('','Zamanlayıcıyı iptal et',()=>chooseTime(0),'İptal et'))),
    s.error&&el('p','warnbox',s.error),
    el('h3','nk-channels','Kanallar'),
    div('nk-channel-list',...stations.map((st,j)=>btn('nk-channel',st.name,()=>j===idx?toggle():play(j),group(h(Sleeve,{station:st.id}),
     sp('nk-track',el('b','',st.name),el('small','',details[st.id])),
     j===idx&&s.playing?h(Eq):icon('play',15)),{key:st.id,'aria-pressed':j===idx&&s.playing,'data-selected':j===idx,'data-id':st.id})))
   )))
 }
// A single study session follows the user between the navigation bar and full-screen views.
 const clockKey=(window.__lookDemo?'uniquenot.demo':'uniquenot')+'.study.v1'
 const blank={mode:'down',duration:1500000,down:0,up:0,since:0,sound:false}
 function readClock(){
  try{
   const v=JSON.parse(sessionStorage.getItem(clockKey))
   if(v&&['down','up'].includes(v.mode)&&[v.duration,v.up,v.down,v.since].every(n=>Number.isSafeInteger(n)&&n>=0)&&v.duration>=1000&&v.duration<=10800000)return v
  }catch{}
  return {...blank}
 }
 let saved=readClock(),bellCtx
 function unlockBell(){
  try{bellCtx??=new (window.AudioContext||window.webkitAudioContext)();bellCtx.resume().catch(()=>{})}catch{}
 }
 function ring(){
  const c=bellCtx
  if(!c||c.state!=='running')return
  for(const [freq,offset] of [[659,.02],[880,.23]]){
   const o=c.createOscillator(),a=c.createGain(),t=c.currentTime+offset
   o.frequency.value=freq;a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(.075,t+.025);a.gain.exponentialRampToValueAtTime(.0001,t+.96)
   o.connect(a);a.connect(c.destination);o.start(t);o.stop(t+1)
  }
 }
 const pad2=n=>String(n).padStart(2,'0')
 const asTime=t=>[...(t>=3600?[pad2(Math.floor(t/3600))]:[]),pad2(Math.floor(t/60)%60),pad2(t%60)].join(':')
 const ticks=Array.from({length:60},(_,i)=>'<path d="M120 19v'+(i%5?4:8)+'" stroke-width="'+(i%5?1.1:1.9)+'" transform="rotate('+i*6+' 120 120)"/>').join('')
 const dialArt='<g stroke="currentColor" stroke-linecap="round" opacity=".46">'+ticks+'</g>'
 // Cropped landscape on the lower rim of the dial.
 const horizon='<path fill="#cbd88f" d="M0 45Q50 9 105 36T192 19T235 15V98H0Z"/><path fill="#99b688" d="M0 19Q18 5 53 22T145 28T240 23V90H0Z"/><path fill="#63886d" d="M0 45Q41 18 110 47T238 34V98H0Z"/><path fill="#305c4c" d="M0 76Q48 33 132 57T240 44V98H0Z"/>'+trees([[60,43,19],[72,42,28],[83,45,15],[170,46,24],[183,42,35],[192,42,21]],'#2b5445')+'<path d="M104 76Q170 50 126 43T122 36Q105 42 127 46T71 76" fill="#fee3a0"/>'
 function Clock({quiet=false}){
   const [v,set]=state(()=>saved),[open,show]=state(false),[notice,tell]=state(false)
   const [custom,edit]=state(false),[mins,minute]=state(''),[secs,second]=state('')
   const root=ref(),trigger=ref(),main=ref(),isDown=v.mode==='down',running=v.since>0
   const used=()=>v[v.mode]+(running?Math.max(0,Date.now()-v.since):0)
   const read=()=>isDown?Math.max(0,Math.ceil((v.duration-used())/1000)):Math.floor(used()/1000)
   const [value,paint]=state(read)
   const done=isDown&&!running&&v.down===v.duration
   const update=patch=>{
     const next={...v,...patch};saved=next
     try{sessionStorage.setItem(clockKey,JSON.stringify(next))}catch{}
     set(next)
   }
   effect(()=>{
    let timer
    const refresh=()=>{
     clearTimeout(timer)
     const n=read();paint(n)
     if(!running)return
     if(isDown&&n===0){
      if(saved!==v)return
      update({down:v.duration,since:0})
      tell(true);if(v.sound)ring()
      return
     }
     const remainder=(isDown?v.duration-used():used())%1000
     timer=setTimeout(refresh,(isDown?(remainder||1000):1000-remainder)+3)
    }
    refresh()
    if(running){
     document.addEventListener('visibilitychange',refresh);window.addEventListener('pageshow',refresh)
     return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh)}
    }
   },[v])
   effect(()=>{if(!notice)return;const id=setTimeout(()=>tell(false),7000);return()=>clearTimeout(id)},[notice])
   const close=(focus=false)=>{show(false);edit(false);if(focus)trigger.current?.focus({preventScroll:true})}
   effect(()=>{
    if(!open)return
    main.current?.focus({preventScroll:true})
    const outside=e=>{if(!root.current?.contains(e.target))close()}
    const key=e=>{
     if(e.key==='Escape'){e.preventDefault();close(true)}
     if(e.key==='Tab'&&root.current){
      const controls=root.current.querySelectorAll('.fc-panel button:not([disabled]),.fc-panel input')
      const first=controls[0],last=controls[controls.length-1]
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
     }
    }
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key)
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key)}
   },[open])
   const banner=notice&&(!open||quiet)&&div('fc-notice',icon('timer'),h('span',{role:'status'},'Çalışma süresi doldu.'),tool('close','Bildirimi kapat',()=>tell(false)))
   if(quiet)return banner||null
   const reset=()=>{update({since:0,[v.mode]:0});tell(false);edit(false)}
   const toggle=()=>{
    tell(false);edit(false)
    if(v.sound&&isDown)unlockBell()
    if(running){update({[v.mode]:isDown?Math.min(v.duration,used()):used(),since:0});return}
    update({[v.mode]:done?0:v[v.mode],since:Date.now()})
   }
   const mode=m=>{
    if(v.mode===m)return
    tell(false);edit(false);update({mode:m,since:0,[v.mode]:isDown?Math.min(v.duration,used()):used()})
   }
   const duration=ms=>{edit(false);tell(false);update({duration:ms,down:0,since:0})}
   const changeTime=()=>{minute(String(Math.floor(v.duration/60000)));second(pad2(v.duration/1000%60));edit(!custom)}
   const length=(Number(mins)*60+Number(secs))*1000
   const valid=Number(secs)<60&&length>=1000&&length<=10800000
   const input=(text,val,fn,max)=>el('label','',sp('',text),h('input',{value:val,type:'text',inputMode:'numeric',maxLength:max,placeholder:'00',onFocus:e=>e.currentTarget.select(),onChange:e=>fn(e.target.value.replace(/\D/g,'').slice(0,max))}))
   const progress=isDown?Math.min(1,value*1000/v.duration):value%60/60
   const caption=custom?'Süre seç':done?'Süre doldu':running?(isDown?'Odaklan':'Geçen süre'):v[v.mode]?'Duraklatıldı':isDown?'Odak süresi':'Kronometre'
   const action=running?'Duraklat':done?'Tekrar başlat':v[v.mode]?'Devam et':'Başlat'
   const time=asTime(value),presets=[5,25,50]
   const preset=presets.includes(v.duration/60000)
   return h('div',{className:'fc-clock',ref:root},
    btn('fc-trigger'+(running?' fc-live':done?' fc-end':''),'Çalışma sayacı',()=>{if(open)close();else{show(true);tell(false);if(v.sound)unlockBell()}},
      group(icon('timer',18),sp('fc-time',time)),{'aria-haspopup':'dialog','aria-expanded':open,ref:trigger,'aria-label':'Çalışma sayacı · '+time+(done?' · Süre doldu':'')}),
    banner,
    open&&group(h('div',{className:'nk-shade',onClick:()=>close(true)}),
     h('section',{className:'fc-panel pop',role:'dialog','aria-label':'Çalışma sayacı'},
      div('nk-phead',el('h2','','Çalışma sayacı'),
       isDown&&tool(v.sound?'vol':'mute',v.sound?'Bitiş sesini kapat':'Bitiş sesini aç',()=>{if(!v.sound)unlockBell();update({sound:!v.sound})},'fc-sound',{'aria-pressed':v.sound}),
       tool('close','Sayacı gizle',()=>close(true))),
      div('fc-tabs',...['down','up'].map((m,i)=>btn('',i?'Kronometre':'Geri sayım',()=>mode(m),i?'Kronometre':'Geri sayım',{key:m,'aria-pressed':v.mode===m,disabled:running&&v.mode!==m}))),
      div('fc-face',
       svg('fc-ticks','0 0 240 240',dialArt),
       h('svg',{viewBox:'0 0 240 240',className:'fc-hand','aria-hidden':true},
        h('circle',{cx:120,cy:120,r:111,fill:'none',stroke:'var(--bd)',strokeWidth:6}),
        h('circle',{cx:120,cy:120,r:111,fill:'none',stroke:'var(--pri)',strokeWidth:6,pathLength:100,strokeDasharray:(progress*100)+' 100',strokeLinecap:'round',transform:'rotate(-90 120 120)'}),
        h('circle',{cx:120,cy:9,r:6,fill:'var(--accent)',stroke:'var(--sf)',strokeWidth:2,transform:'rotate('+360*progress+' 120 120)'})),
       div('fc-illustration',svg('','0 0 240 82',horizon)),
       sp('fc-status',caption),
       h('output',{role:'timer','aria-live':'off',className:'fc-digits'+(time.length>5?' fc-hour':'')},time)),
      isDown&&!running&&div('fc-preset',...presets.map(n=>btn('',n+' dakika',()=>duration(n*60000),n+' dk',{key:n,'aria-pressed':!custom&&v.duration===n*60000})),
       btn('','Özel süre',changeTime,'Özel',{'aria-expanded':custom,'aria-pressed':custom||!preset})),
      custom?h('form',{className:'fc-custom',onSubmit:e=>{e.preventDefault();if(valid)duration(length)}},
       div('nk-row',input('Dakika',mins,minute,3),input('Saniye',secs,second,2),h('button',{disabled:!valid,className:'nk-btn nk-primary',type:'submit'},'Uygula')),
       !valid&&el('small','','1 saniye ile 180 dakika arasında bir süre gir. Saniye 59’u geçemez.')):
      div('fc-actions',btn('nk-primary fc-toggle',action,toggle,group(icon(running?'pause':'play',16),action),{ref:main}),tool('repeat','Sıfırla',reset,'fc-reset',{disabled:!running&&!v[v.mode]}))
     )))
 }
 return {Profile,Edit,Mark,Radio,Clock}
 }
 return {ui,voice,bank}
})()
