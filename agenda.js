/* uniquenot • Takvim ve etkileşimli widget'lar */
window.UniAgenda = function({R,dialog,days,exams,outputs,snippets,id,star,types,chooseIcon,Drawing}){
 const h=R.createElement, {useState:state,useEffect:effect}=R;
 const tag=(name,c,...kids)=>h(name,{className:c},...kids), div=(c,...kids)=>tag('div',c,...kids), sp=(c,...kids)=>tag('span',c,...kids);
 const paths={
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18L18 6',
 bell:'M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4z M10 20q2 3 4 0M12 2v1',
 grid:'M3 3h7v7H3zM14 3h7v4h-7zM3 14h7v7H3zM14 11h7v10h-7z',
 check:'M4 12l5 5L20 6',edit:'M4 15l12-12q1-1 2 0l3 3q1 1 0 2L9 20l-7 2zM14 5l5 5',
 date:'M4 5h16q1 0 1 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 1-2M7 3v4M17 3v4M3 10h18M7 14h1m3 0h1m3 0h1M7 17h1m3 0h1',
 arrow:'M5 19L19 5M7 5h12v12',tune:'M3 7h5m5 0h8M3 17h9m5 0h4M13 7a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0M17 17a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0',
 book:'M6 3h14v18H6a2 2 0 0 1 0-4h14M4 19V5a2 2 0 0 1 2-2M9 3v8l3-2 3 2V3',
 flip:'M20 9a8 8 0 0 0-14-3L3 9m0-6v6h6M4 15a8 8 0 0 0 14 3l3-3m0 6v-6h-6',
 spark:'M10 4Q10 12 2 13q8 0 8 9 1-9 9-9-8-1-9-9M18 2v6m-3-3h6',
 task:'M18 12v7q0 2-2 2H5q-2 0-2-2V7q0-2 2-2h9M8 11l4 4L22 4',
 down:'M5 9l7 7 7-7',time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 delete:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7'
 };
 const icon=(name,n=19)=>h('svg',{width:n,height:n,viewBox:'0 0 24 24',stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round',fill:'none','aria-hidden':true},h('path',{d:paths[name]}));
 const btn=(c,name,onClick,inside,rest)=>h('button',{type:'button',className:'ag-btn '+c,title:name,'aria-label':name,onClick,...rest},inside);
 const ib=(name,path,fn,rest)=>btn('ag-icon',name,fn,icon(path),rest);
 const label=(name,input)=>tag('label','field',sp('',name),input);
 const pad=n=>String(n).padStart(2,'0'), keyDate=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
 const when=s=>new Date(s+'T12:00:00'), fmt=(s,opt)=>when(s).toLocaleDateString('tr-TR',opt);
 const long=s=>fmt(s,{day:'numeric',month:'long',weekday:'long'}), short=s=>fmt(s,{day:'numeric',month:'short'});
 const shift=(s,n)=>{let d=when(s);d.setDate(d.getDate()+n);return keyDate(d)};
 const theme=c=>({'--ag-color':'var(--a-'+(c?.color||'indigo')+',var(--a-indigo))'});
 const course=(ctx,item)=>ctx.state.courses.find(c=>c.id===item.course);
 function useToday(){
  const [now,setNow]=state(()=>keyDate(new Date()));
  effect(()=>{let fn=()=>setNow(keyDate(new Date())),timer=setInterval(fn,30000);window.addEventListener('focus',fn);return()=>{clearInterval(timer);window.removeEventListener('focus',fn)}},[]);
  return now
 }
 const tasks=(ctx,date,today)=>ctx.state.todos.filter(t=>t.date?t.date===date:t.due==='today'&&date===today);
 const toggle=(ctx,t)=>ctx.update(d=>{let row=d.todos.find(x=>x.id===t.id);if(row)row.done=!row.done});
 const pct=list=>list.length?Math.round(list.filter(t=>t.done).length/list.length*100):0;
 function Ring({list}){
  let p=pct(list);
  return div('ag-ring',h('svg',{viewBox:'0 0 90 90','aria-hidden':true},
   h('circle',{cx:45,cy:45,r:37,fill:'none',stroke:'var(--ag-track)',strokeWidth:8}),
   h('circle',{cx:45,cy:45,r:37,fill:'none',stroke:'currentColor',strokeWidth:8,strokeLinecap:'round',pathLength:100,strokeDasharray:p+' 100',transform:'rotate(-90 45 45)',opacity:p?1:0})),sp('', '%'+p))
 }
 // Landscape printed across the top edge of a calendar sheet.
 const Vista=R.memo(function Vista(){
  const draw=(d,f,extras={})=>h('path',{d,fill:f,...extras});
  const tree=(x,y,s,c,i)=>h('g',{key:i,transform:'translate('+x+' '+y+') scale('+s+')',fill:c},
   h('path',{d:'M-1 1v-14l-12 2 7-9-6 1 7-10-4 1 6-10-3 1L0-52 6-37l-3-1 6 10-4-1 7 10-6-1 8 9-13-2V1z'}));
  let trees=Array.from({length:46},(_,i)=>{let x=305+i*10,y=197-70*Math.pow(i/45,1.65)+6*Math.sin(i*.31);return tree(x,y,.27+.45*Math.abs(Math.sin(i*14.4)), 'var(--ag-wood)',i)});
  return h('svg',{className:'ag-art',viewBox:'0 0 760 220',preserveAspectRatio:'xMaxYMax slice','aria-hidden':true},
    h('rect',{width:760,height:220,fill:'var(--ag-sky)'}),
    h('circle',{cx:552,cy:86,r:59,fill:'var(--ag-sun)',opacity:.15}),
    h('circle',{cx:552,cy:86,r:47,fill:'var(--ag-sun)'}),
    h('g',{className:'ag-stars',fill:'#ffe8b7'},...[315,366,416,495,587,618,674,712,737].map((x,i)=>h('path',{key:x,transform:'translate('+x+' '+(i*41%54+24)+') scale('+(i%3===0?1:.5)+')',d:'M0-7Q0 0-6 0Q0 0 0 7Q0 0 6 0Q0 0 0-7'}))),
    draw('M368 68q23-2 53-11l13 1 34 9-72 4zm112 17q40-4 64-1l-32 3h-42zm131-34q42-10 71-5l34 8-61-2-72 3z','var(--ag-cloud)',{opacity:.8}),
    draw('M169 188L310 126l24-8 23-14 28 13 42-16 22-17 41 27 15 4 28-8 36 11L669 63l59 35 38-18v150H0z','var(--ag-peak)'),
    draw('M289 165l88-24 52-12 38-20 36 14 47 17 100-54 27-7 22-16 21 14 40-14v161H136Z','var(--ag-mid)'),
    draw('M267 151q106-33 189-4l122 35 120 32-127 12H0v-53z','var(--ag-hill)'),
    draw('M216 179C338 152 364 159 463 168S634 97 760 106v114H50z','var(--ag-back)'),
    ...trees,
    draw('M260 221C422 151 498 212 621 160Q706 126 760 117v110z','var(--ag-wood)'),
    draw('M0 154Q135 124 276 158C356 180 430 202 553 220H0z','var(--ag-field)'),
    draw('M176 222C284 181 417 185 509 198S685 175 760 167v58z','var(--ag-near)'),
    draw('M396 220Q429 207 472 205T538 191Q523 205 483 208T441 220Z','var(--ag-light)',{opacity:.8}),
    ...[[633,188,1.12],[659,187,1.58],[704,185,2.13],[739,193,1.46],[759,189,2.35],[604,191,.74],[684,193,1.08],[574,194,.62]].map(([x,y,s],i)=>tree(x,y,s,'var(--ag-front)',i+50)),
    draw('M486 220Q593 201 667 182L760 166V226Z','var(--ag-front)'),
    draw('M453 54q7 0 12 6 2-7 9-9m-42 14q6 1 8 5 4-5 7-5m24-25q5 1 8 5 3-5 7-6','none',{stroke:'var(--ag-bird)',strokeWidth:1.8,strokeLinecap:'round'}),
    draw('M280 192q78-31 161-6m-135 9q50-16 107-10m243 23 37-9m-61 14 24-5','none',{stroke:'var(--ag-light)',strokeWidth:1.25,opacity:.54}))
 });
 const looks={glass:'Cam',print:'Baskı',space:'Kozmos',book:'Defter'};
 const widgetLooks={glass:'Cam',topic:'Konu',book:'Defter'};
 const styleKey='uniquenot.panel.v2';
 function getStyle(key){
  try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}
 }
 function useSkin(widgets=false,passive=false){
  const choices=widgets?widgetLooks:looks;
  const key=widgets?(window.__lookDemo?'uniquenot.demo.widgets.v1':'uniquenot.widgets.v1'):styleKey;
  const [pref,set]=state(()=>{
   const saved=getStyle(key),old=widgets?getStyle(styleKey):saved;
   const mode=saved.mode;
   return {mode:Object.hasOwn(choices,mode)?mode:'book',
    alpha:Math.min(85,Math.max(10,Number(saved.alpha??old.alpha)||64)),topicId:saved.topicId}
  });
  R.useLayoutEffect(()=>{
    if(passive)return;
    const el=document.documentElement;
    el.dataset.look=pref.mode;el.style.setProperty('--ice',((100-pref.alpha)/100).toFixed(2));
    try{localStorage.setItem(key,JSON.stringify(pref))}catch{}
    return ()=>{delete el.dataset.look;el.style.removeProperty('--ice')}
  },[pref,key]);
  return {pref,set,choices}
 }
 function Chooser({skin}){
   const {pref,set}=skin,[visible,show]=state(false);
   return div('looks',h('div',{className:'look-row',role:'group','aria-label':'Tasarım'},
    ...Object.entries(skin.choices).map(([k,name])=>btn('look look-'+k,name,()=>{set({...pref,mode:k});show(false)},[sp('look-dot'),name],{key:k,'aria-pressed':k===pref.mode,'data-mode':k})),
    pref.mode==='glass'&&btn('look-adjust','Şeffaflığı ayarla',()=>show(!visible),icon('tune',17),{'aria-expanded':visible})),
    visible&&pref.mode==='glass'&&tag('label','look-range',sp('','Şeffaflık'),h('input',{type:'range',min:'10',max:'85',step:'1',value:pref.alpha,onChange:e=>set({...pref,alpha:Number(e.target.value)})}),sp('','%'+pref.alpha)))
 }
 function Illustration({skin}){
  if(skin.pref.mode==='book')return h(Vista);
  if(skin.pref.mode==='glass')return h('div',{'aria-hidden':true,className:'prism'},...Array.from({length:13},(_,i)=>h('i',{key:i,style:{'--n':i}})));
  if(skin.pref.mode==='print')return h('div',{'aria-hidden':true,className:'press-art'},h('i'),h('i'),h('i'));
  return h('div',{className:'planet-art','aria-hidden':true},h('i',{className:'orb-ring'}),h('i',{className:'orb'}),h('i',{className:'orb-ring front'}),
   ...Array.from({length:9},(_,i)=>h('i',{className:'pin-star',key:i,style:{top:(10+i*31%83)+'%',left:(1+i*47%99)+'%',width:(i%4===2?12:5)+'px'}})))
 }
 const header=(title,actions,skin)=>div('ag-header',div('u-headline',tag('h1','',title,h(star))),div('ag-actions',...actions));
 function Head({ctx,widgets,open,skin}){
   return header(widgets?"Widget’lar":"Takvim",widgets?[
    btn('ag-soft','Takvim',()=>ctx.go('calendar'),[icon('date'),sp('ag-label','Takvim')]),

   ]:[
    btn('ag-soft ag-widget-link','Widget’lar',()=>ctx.go('widgets'),[icon('grid'),sp('ag-label','Widget’lar')]),

    btn('ag-primary','Yeni plan',()=>open({kind:'task'}),[icon('plus'),sp('','Yeni plan')])
   ],skin)
 }
 function Checklist({ctx,list,open,compact}){
  return div('ag-list'+(compact?' ag-compact':''),...list.map(t=>{
   const c=course(ctx,t);
   return h('div',{key:t.id,className:'ag-row'+(t.done?' ag-done':''),style:theme(c)},
    tag('label','ag-tick',h('input',{type:'checkbox',checked:!!t.done,onChange:()=>toggle(ctx,t),'aria-label':t.text}),sp('',icon('check',15))),
    btn('ag-tasktext',t.text+' · düzenle',()=>open({kind:'task',item:t}),[sp('',t.text),!compact&&c&&tag('small','',c.name)]),
    !compact&&ib('Görevi düzenle','edit',()=>open({kind:'task',item:t})))
  }))
 }
 function PlanEditor({ctx,opts,onClose,onDate,today}){
  const item=opts.item,notebooks=ctx.state.courses;
  const [kind,setKind]=state(opts.kind),[date,setDate]=state(item?.date||opts.date||today),[week,setWeek]=state(item?item.due==='week'&&!item.date:!!opts.week);
  const [book,setBook]=state(item?.course?.id||item?.course||''),[name,setName]=state(item?.text||''),[type,setType]=state(item?.type||types[0]||'Vize'),[confirm,ask]=state(false);
  const exam=kind==='exam',target=exam?(book||notebooks[0]?.id):book;
  function commit(remove=false){
    const taskId=item?.id||id(exam?'x':'d');
    ctx.update(d=>{
     if(exam){
      let c=d.courses.find(b=>b.id===target);
      if(item){let old=d.courses.find(b=>b.id===item.course.id);if(old)old.exams=(old.exams||[]).filter(x=>x.id!==item.id)}
      if(!remove&&c)(c.exams||=[]).push({id:taskId,type:type.trim(),date});
     }else if(remove)d.todos=d.todos.filter(t=>t.id!==taskId);
     else {
      const row={id:taskId,text:name.trim(),course:book,due:week?'week':'today',done:item?.done||false};
      if(!week)row.date=date;
      const idx=d.todos.findIndex(x=>x.id===taskId);
      if(idx<0)d.todos.unshift(row);else d.todos[idx]={...d.todos[idx],...row,date:row.date||null}
     }
    });
    if(!remove)onDate(exam||!week?date:null);
    onClose()
  }
  let validDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>='1900-01-01';
  let ok=exam?!!(target&&type.trim()&&validDate):!!(name.trim()&&(week||validDate));
  return h(dialog,{title:item?(exam?'Sınavı düzenle':'Görevi düzenle'):'Yeni plan',onClose,actions:[
    item&&btn('ag-remove',confirm?'Silmeyi onayla':'Sil',()=>confirm?commit(true):ask(true),confirm?'Evet, sil':icon('delete')),
    btn('ag-soft','Vazgeç',onClose,'Vazgeç'),btn('ag-primary',item?'Kaydet':'Ekle',()=>commit(),item?'Kaydet':'Ekle',{disabled:!ok})]},
    !item&&div('ag-tabs',...['task','exam'].map((k,i)=>btn(k===kind?'active':'',i?'Sınav':'Görev',()=>setKind(k),i?'Sınav':'Görev',{'aria-pressed':k===kind}))),
    exam?div('ag-form',label('Sınav türü',h('input',{value:type,maxLength:70,placeholder:'Final, vize, sunum…',list:'ag-names',onChange:e=>setType(e.target.value)})),h('datalist',{id:'ag-names'},types.map(t=>h('option',{key:t,value:t}))),!notebooks.length&&div('ag-empty','Sınav eklemek için önce bir defter oluştur.',btn('ag-link','Defterlere git',()=>ctx.go('folders'),'Defterlere git'))):
    label('Görev',h('input',{autoFocus:true,value:name,onChange:e=>setName(e.target.value),maxLength:220,placeholder:'Ne yapacaksın?',onKeyDown:e=>{if(ok&&e.key==='Enter')commit()}})),
    label('Defter',h('select',{value:target||'',onChange:e=>setBook(e.target.value)},!exam&&h('option',{value:''},'Defter yok'),...notebooks.map(c=>h('option',{key:c.id,value:c.id},c.name)))),
    !exam&&tag('label','ag-flex',h('input',{type:'checkbox',checked:week,onChange:e=>setWeek(e.target.checked)}),'Bu hafta, gün seçmeden'),
    (exam||!week)&&label('Tarih',h('input',{type:'date',value:date,min:'1900-01-01',max:'9999-12-31',onChange:e=>setDate(e.target.value)})))
 }
 function Reminder({ctx,onClose}){
  const [settings,set]=state({...ctx.state.reminders});
  return h(dialog,{title:'Sınav hatırlatıcıları',onClose,actions:[btn('ag-soft','Vazgeç',onClose,'Vazgeç'),btn('ag-primary','Kaydet',()=>{ctx.update(d=>{d.reminders=settings});onClose()},'Kaydet')]},
   ...[['w1','1 hafta önce'],['d3','3 gün önce'],['d1','1 gün önce']].map(([k,text])=>tag('label','switch',sp('',text),h('input',{type:'checkbox',role:'switch',checked:!!settings[k],onChange:e=>set({...settings,[k]:e.target.checked})}),h('i',{'aria-hidden':true}))),
   label('Hatırlatma saati',h('input',{type:'time',value:settings.time||'',onChange:e=>set({...settings,time:e.target.value})})),
   tag('p','muted sm','Seçtiğin gün ve saatleri takvimde görebilirsin. Telefon bildirimi gönderilmez.'))
 }
 function ExamList({list,ctx,open,select,compact=false}){
  return div('ag-exams',...list.map(x=>h('div',{key:x.course.id+x.id,className:'ag-exam',style:theme(x.course)},
   btn('ag-datebox',long(x.date),()=>select(x.date),[tag('b','',when(x.date).getDate()),sp('',fmt(x.date,{month:'short'}))]),
   btn('ag-examname',x.course.name+' defterini aç',()=>ctx.go('course',{courseId:x.course.id}),[tag('b','',x.course.name),sp('',x.type,' · ',fmt(x.date,{weekday:'long'}))]),
   compact?ib(x.course.name+' tarihine git','next',()=>select(x.date)):ib(x.course.name+' sınavını düzenle','edit',()=>open({kind:'exam',item:x}))
  )))
 }
 function Calendar({ctx}){
  const skin=useSkin();
  const today=useToday(),[chosen,setDate]=state(ctx.route?.date||today),[week,setWeek]=state(false),[modal,set]=state(null);
  const all=exams(ctx.state),up=all.filter(x=>x.date>=today),list=week?ctx.state.todos.filter(t=>t.due==='week'&&!t.date):tasks(ctx,chosen,today);
  const current=when(chosen),y=current.getFullYear(),m=current.getMonth(),first=new Date(y,m,1,12),count=new Date(y,m+1,0).getDate(),start=(first.getDay()+6)%7;
  function pick(day){setDate(day);setWeek(false)}
  function month(n){pick(keyDate(new Date(y,m+n,Math.min(current.getDate(),new Date(y,m+n+1,0).getDate()),12)))}
  function open(data){set({date:chosen,week,...data})}
  const selected=week?[]:all.filter(x=>x.date===chosen);
  const done=list.filter(t=>t.done).length;
  const reminder=ctx.state.reminders||{}, notices=week?[]:all.filter(x=>({1:reminder.d1,3:reminder.d3,7:reminder.w1})[days(x.date)-days(chosen)]);
  const cells=Array.from({length:Math.ceil((count+start)/7)*7},(_,i)=>{
   const d=shift(keyDate(first),i-start),q=all.filter(x=>x.date===d),todo=tasks(ctx,d,today),active=chosen===d;
   const info=[long(d),...q.map(e=>e.course.name+' '+e.type),...todo.map(t=>t.text)].join(', ');
   todo.sort((a,b)=>Number(a.done)-Number(b.done));
   const items=[...q.map(x=>({text:x.course.name,c:x.course,exam:true})),...todo.map(x=>({text:x.text,c:course(ctx,x),done:x.done}))];
   return btn('ag-day'+(active?' picked':'')+(today===d?' today-mark':'')+(i<start||i>=start+count?' adjacent':'')+(items.length?' has-plan':''),info,()=>pick(d),[
     sp('ag-num',when(d).getDate()),
     sp('ag-chips',...items.slice(0,2).map(x=>h('i',{className:'ag-chip'+(x.exam?' exam':'')+(x.done?' done':''),style:theme(x.c)},x.text)),items.length>2&&sp('ag-more','+'+(items.length-2)))
    ],{key:d,'aria-pressed':active,'aria-current':today===d?'date':undefined,'data-date':d})
  });
  return tag('main','page rise ag ag-planner ag-'+(ctx.state.agendaWidgets?.tone||'pine'),h(Head,{ctx,open,skin}),
   div('ag-columns',
    div('ag-calendar',
     div('ag-binding',...Array.from({length:10},(_,i)=>h('i',{key:i}))),
     div('ag-print',h(Illustration,{skin}),div('ag-month',tag('h2','',fmt(chosen,{month:'long'}),' ',sp('',y)),
       div('ag-nav',ib('Önceki ay','prev',()=>month(-1)),btn('ag-now','Bugün',()=>pick(today),'Bugün'),ib('Sonraki ay','next',()=>month(1))))),
     div('ag-month-grid',...['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(x=>sp('ag-dow',x)),...cells),
     div('ag-key',sp('ag-k-exam','Sınav'),sp('ag-k-task','Görev'),sp('ag-k-done','Tamamlandı'))
    ),
    div('ag-side',
     tag('section','ag-box ag-agenda',
      div('ag-between',div('',sp('ag-kicker',week?'HAFTALIK LİSTE':chosen===today?'BUGÜN':fmt(chosen,{weekday:'long'}).toLocaleUpperCase('tr')),tag('h2','',week?'Bu hafta':shortDay(chosen))),h(Ring,{list})),
      div('ag-chooser',...['Günlük','Bu hafta'].map((v,i)=>btn(week===!!i?'active':'',v,()=>setWeek(!!i),v,{'aria-pressed':week===!!i})),sp('ag-fraction',done+' / '+list.length+' tamamlandı')),
      ...notices.map(x=>btn('ag-notice',x.course.name+' hatırlatması',()=>pick(x.date),[icon('bell',15),sp('',x.course.name,' · ',x.type,' · ',short(x.date),reminder.time?'   ·   '+reminder.time:'')])),
      selected.length>0&&h(ExamList,{ctx,list:selected,open,select:pick}),
      list.length?h(Checklist,{list,ctx,open}):!selected.length&&tag('p','ag-empty',week?'Bu haftaya ait görev yok.':chosen===today?'Bugün için plan yok.':'Seçilen gün için plan yok.'),
      btn('ag-link','Görev ekle',()=>open({kind:'task'}),[icon('plus',17),'Görev ekle'])
     ),
     tag('section','ag-box ag-next',
      div('ag-between',tag('h3','','Yaklaşan sınavlar'),ib('Sınav ekle','plus',()=>open({kind:'exam'}))),
      up.length?h(ExamList,{list:up,ctx,open,select:pick}):div('ag-empty','Yaklaşan sınav yok.',btn('ag-link','Sınav ekle',()=>open({kind:'exam'}),'Sınav ekle'))
     )
    )
   ),
   modal&&(modal.kind==='bell'?h(Reminder,{ctx,onClose:()=>set(null)}):h(PlanEditor,{ctx,opts:modal,today,onClose:()=>set(null),onDate:d=>d?pick(d):setWeek(true)}))
  )
 }
 function shortDay(s){return fmt(s,{day:'numeric',month:'long'})}
 const sections={next:'Sınav sayacı',today:'Bugünün planı',note:'Not kartları',quiz:'Bilgi kartları',agenda:'Sınav takvimi'};
 const themes={pine:'Orman',clay:'Gün batımı',moon:'Gece'};
 function Design({current,setDesign,onClose,skin}){
  const [data,change]=state(current);
  const calendar=useSkin(false,true),widgets=useSkin(true,true);
  const [cal,changeCal]=state(calendar.pref),[wid,changeWid]=state(widgets.pref);
  const save=()=>{
   setDesign(data);
   try{
    localStorage.setItem(styleKey,JSON.stringify(cal));
    localStorage.setItem('uniquenot.widgets.v1',JSON.stringify(wid));
   }catch{}
   onClose()
  };
  return h(dialog,{title:'Takvim ve widget ayarları',onClose,actions:[btn('ag-soft','Vazgeç',onClose,'Vazgeç'),btn('ag-primary','Kaydet',save,'Kaydet')]},
   div('study-looks',tag('b','','Takvim görünümü'),h(Chooser,{skin:{pref:cal,set:changeCal,choices:looks}}),
     tag('b','','Widget görünümü'),h(Chooser,{skin:{pref:wid,set:changeWid,choices:widgetLooks}})),
   (cal.mode==='book'||wid.mode==='book')&&tag('b','','Manzara'),(cal.mode==='book'||wid.mode==='book')&&div('ag-design',...Object.entries(themes).map(([k,v])=>btn('ag-choice ag-'+k+(k===data.tone?' active':''),v,()=>change({...data,tone:k}),[div('ag-scene',h(Vista)),sp('',v)],{'aria-pressed':k===data.tone}))),
   tag('b','','Görünen widget’lar'),...Object.entries(sections).map(([k,v])=>tag('label','switch',sp('',v),h('input',{type:'checkbox',role:'switch',checked:!data.off.includes(k),disabled:data.off.length===4&&!data.off.includes(k),onChange:e=>change({...data,off:e.target.checked?data.off.filter(x=>x!==k):[...data.off,k]})}),h('i',{'aria-hidden':true}))))
 }
 function Deck({cards,quiz,ctx,active}){
  const [index,setIndex]=state(0),[back,flip]=state(false),p=R.useRef(null);
  let i=Math.min(index,cards.length-1),item=cards[i];
  const turn=n=>{flip(false);setIndex(Math.max(0,Math.min(cards.length-1,i+n)))};
  const title=quiz?'Bilgi kartı':'Not kartı';
  return h('section',{className:'ag-panel ag-deck '+(quiz?'ag-quiz':'ag-note'),onTouchStart:e=>{p.current=e.touches[0]},onTouchEnd:e=>{
    const start=p.current,end=e.changedTouches[0];if(!start||!end)return;
    const dx=end.clientX-start.clientX;if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(end.clientY-start.clientY))turn(dx<0?1:-1);p.current=null
   },onKeyDown:e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}}},
   div('ag-between',sp('ag-wtitle',icon(quiz?'spark':'book'),title),item&&ib('Konuyu aç','arrow',()=>ctx.go('topic',{topicId:item.topicId,sel:quiz?'cards':'note'}))),
   item?h(R.Fragment,null,
    !active&&sp('ag-origin',item.topic),
    quiz?btn('ag-flip',back?'Soruyu göster':'Yanıtı göster',()=>flip(!back),[
      h('strong',{key:i+'-'+back,className:'ag-fade'},back?item.back:item.title),sp('ag-reveal',icon('flip',16),back?'Soruyu göster':'Yanıtı göster')
    ]):h('div',{key:i,className:'ag-copy ag-fade'},tag('h3','',item.title),...item.lines.map((line,j)=>h('p',{key:j},String(line).replace(/^[→★⚠•]\s*/,'')))),
    div('ag-controls',ib('Önceki kart','prev',()=>turn(-1),{disabled:i===0}),sp('',i+1,' / ',cards.length),ib('Sonraki kart','next',()=>turn(1),{disabled:i===cards.length-1}))
   ):active?div('ag-empty',quiz?'Bu konuda henüz bilgi kartı yok.':'Bu konuda henüz not yok.',btn('ag-link','Konuyu aç',()=>ctx.go('topic',{topicId:active.t.id,sel:quiz?'cards':'note'}),[sp('','Konuyu aç'),icon('arrow',16)])):div('ag-empty',quiz?'Oluşturduğun bilgi kartları burada görünür.':'Bir not oluşturduğunda ilk kartın burada görünür.',btn('ag-link','Defterlere git',()=>ctx.go('folders'),'Defterlere git'))
  )
 }
 // Topic-specific ink and paper. Illustrations use only local paths and notebook art.
 const palettes={
  leaf:['#e0efdb','#194f40','#497b50','#ffd16b'],
  sky:['#deebff','#243f72','#4369b5','#ffb14e'],
  ochre:['#ffedcc','#653920','#a95b30','#ffbf42'],
  rose:['#f8e2de','#6d2b38','#aa5158','#f39869'],
  iris:['#ece3fc','#4c3570','#7a5ba4','#ffbd64'],
  lagoon:['#d7f1ec','#164d51','#287677','#ffbf60']
 };
 function subject(c,t){
  const words=(t?.name||'').toLocaleLowerCase('tr');
  const match=chooseIcon({name:words});
  let kind=match!=='book'?match:c?chooseIcon(c):'book';
  if(/güneş sistemi|gezegen|yörünge|solar system|galaksi|dünya ve ay/.test(words))kind='star';
  if(/üçgen|integral|türev|trigonometri|sayılar|denklemler|fonksiyon/.test(words))kind='maths';
  if(/yaprak|çiçek|tohum|fotosentez|ormancılık/.test(words))kind='plant';
  if(/molekül|asitler|periyodik|reaksiyon|organik kimya/.test(words))kind='flask';
  if(/hücre|sinir sistemi|sindirim|dolaşım/.test(words))kind='heart';
  if(/kelime|grammar|sözcük|sözlük/.test(words))kind='chat';
  if(/gelir|gider|maliyet|bilanço/.test(words))kind='chart';
  if(/gıda alerji|besin alerji/.test(words))kind='apple';
  if(kind==='none')kind='book';
  const palette=({plant:'leaf',maths:'sky',star:'ochre',apple:'rose',chart:'leaf',chat:'iris',palette:'rose',atom:'iris',pills:'lagoon',flask:'lagoon',plane:'sky',music:'iris',heart:'rose',code:'sky',calendar:'iris',book:null})[kind]||
     ({indigo:'leaf',sky:'sky',navy:'sky',violet:'iris',amber:'ochre',rose:'rose',berry:'rose',teal:'lagoon',emerald:'leaf',lemon:'ochre',sand:'ochre'})[c?.color]||'leaf';
  const [tint,ink,mid,gold]=palettes[palette];
  return {kind,style:{'--tw-bg':tint,'--tw-ink':ink,'--tw-mid':mid,'--tw-gold':gold}}
 }
 const TP=(d,fill='none',other={})=>h('path',{d,fill,...other});
 const TC=(cx,cy,r,fill,other={})=>h('circle',{cx,cy,r,fill,...other});
 const TG=(transform,...kids)=>h('g',{transform},...kids);
 const ink='var(--tw-ink)',mid='var(--tw-mid)',gold='var(--tw-gold)';
 function Sprig(){
  const leaf=(x,y,a,s,color,i)=>h('g',{transform:'translate('+x+' '+y+') rotate('+a+') scale('+s+')',key:i},
   TP('M0 0C-49-24-37-67-9-104Q-4-110 0-125C15-91 59-47 0 0Z',color,{stroke:ink,strokeWidth:1.45}),
   TP('M0 7Q8-48 0-115M1-17Q-11-23-22-40M3-30Q18-37 23-59M4-46Q-16-58-18-76M4-62Q15-70 14-84M3-81L-6-94', 'none',{stroke:color===ink?'#c7e2a0':ink,strokeWidth:1.55}),
   TP('M-2-6Q-41-43-11-90Q-22-45-2-6','#f7ffc7',{opacity:.22})
  );
  return h('g',null,
   TC(237,105,84,gold,{opacity:.83}),
   TC(237,105,93,'none',{stroke:'#fffdf1',strokeWidth:1.4,strokeDasharray:'2 6'}),
   TP('M37 253C85 217 154 250 242 223C309 201 351 202 352 231C354 270 300 282 220 283C133 284 3 279 37 253Z','#b5d5a6'),
   TP('M42 261Q108 220 198 239C271 254 334 217 343 234C366 277 246 290 153 283Q68 280 42 261Z','#83af80'),
   TP('M74 270Q115 236 225 242Q287 245 317 267Q283 288 200 290Q114 290 74 270Z','#517f62'),
   TP('M102 275Q165 238 297 275M66 263Q93 241 165 245M273 239Q320 227 331 227','none',{stroke:'#e1ecc7',strokeWidth:1.1,opacity:.64}),
   TP('M205 245Q189 192 211 135Q221 101 208 55M201 198Q177 164 137 146M205 155Q230 124 266 122M210 143L170 98M200 214Q226 183 270 180','none',{stroke:ink,strokeWidth:4.1}),
   ...[[209,75,-4,.58,'#3f7950'],[181,110,-45,.8,'#8fbd75'],[240,129,53,.89,ink],[161,156,-68,.86,ink],[251,184,66,.74,'#b5d56a'],[201,214,-62,.64,'#73a359'],[213,124,24,.54,'#5e9854']].map((v,i)=>leaf(...v,i)),
   TP('M204 245Q198 262 186 269L176 282M199 254L213 270L219 284M198 259L163 268L144 275M206 252Q222 245 242 266L264 272M221 255L242 252M184 271L167 278M203 264L197 285M214 273L235 279','none',{stroke:'#f4e8bb',strokeWidth:2}),
   h('g',{stroke:ink,strokeWidth:1.25},TP('M129 72L87 52H50M153 189L114 213H67M289 103L323 72H368','none',{strokeDasharray:'3.5 3'}),TC(47,52,3,ink),TC(66,213,3,ink),TC(367,72,3,ink)),
   ...[[310,155,1],[72,90,.65],[340,131,.56],[170,29,.58],[101,189,.56]].map(([x,y,s],k)=>h('path',{key:k,d:'M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11',transform:'translate('+x+' '+y+') scale('+s+')',fill:ink})))
 }
 function Geometry(){
  return h('g',null,
    TC(216,137,110,'#acc7f0'),TC(216,137,119,'none',{stroke:mid,strokeDasharray:'2 6'}),
    h('g',{stroke:ink,strokeWidth:2.2},TP('M83 207L201 40L279 224L83 207Z','#dbeaff',{fillOpacity:.8}),
     TP('M201 40L220 217L279 224Z','#7599d2'),TP('M83 207L220 217L278 224L160 253Z','#b2cdf2'),
     TP('M201 40L160 253L83 207M201 40L166 149L279 224M166 149L83 207','none',{strokeDasharray:'5 5'}),
     TC(283,179,52,gold),h('ellipse',{cx:283,cy:179,rx:52,ry:17,transform:'rotate(-21 283 179)',fill:'none',strokeDasharray:'4 4',strokeWidth:1.2}),
     TP('M41 231L92 243L49 263Z','#78bdaf'),TP('M100 76L136 51L147 92Z','#ffffff')),
    TG('rotate(-42 115 172)',h('rect',{x:9,y:154,width:207,height:32,rx:3,fill:'#f9db84',stroke:ink,strokeWidth:1.7}),
     ...Array.from({length:26},(_,i)=>h('path',{d:'M'+(18+i*7.5)+' 155v'+(i%5?8:15),stroke:ink,key:i}))),
    TP('M72 108h14M79 101v14M300 66h24M312 54v24M316 259l13-14M316 245l13 14','none',{stroke:ink,strokeWidth:2.3})
   )
 }
 function Orbits(){
  return h('g',null,TC(205,143,103,'#ffdf99'),
   TG('rotate(-31 204 148)',...Array.from({length:5},(_,i)=>h('ellipse',{key:i,cx:204,cy:148,rx:68+i*34,ry:32+i*17,fill:'none',stroke:ink,opacity:.54,strokeWidth:1.2,strokeDasharray:i%2?'4 4':'none'}))),
   TC(203,143,51,'#e87c31'),TC(201,141,44,'#ffb51e'),TP('M169 136Q178 109 204 107','none',{stroke:'#fff0aa',strokeWidth:5}),
   TC(82,182,20,'#387a84'),TC(76,177,10,'#55979d'),TC(127,83,9,'#cf683d'),TC(282,202,11,'#356f55'),
   TG('rotate(-28 289 68)',TC(289,68,35,'#a95432'),TP('M253 60C200 69 296 100 338 72Q349 64 322 60','none',{stroke:ink,strokeWidth:6}),TP('M266 52H312M262 61H317','none',{stroke:'#ffc27f',strokeWidth:3})),
   ...[[80,70],[120,215],[339,147],[190,235],[181,30]].map(([x,y],i)=>h('path',{key:i,d:'M0-10Q1 0 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10Z',transform:'translate('+x+' '+y+')',fill:ink})))
 }
 function Motif({kind}){
   const fallback=h('g',null,
    TC(222,139,112,gold,{opacity:.6}),
    TP('M48 175C1 102 64 54 162 58S356 74 370 181Q355 269 249 270T48 175Z',mid,{opacity:.14}),
    TG('rotate(-11 200 146)',h('rect',{x:104,y:48,width:189,height:211,rx:15,fill:mid,stroke:ink,strokeWidth:1.5})),
    TG('rotate(7 200 146)',h('rect',{x:115,y:40,width:185,height:203,rx:12,fill:'#fffbeb',stroke:ink,strokeWidth:1.75}),
     ...Array.from({length:9},(_,i)=>h('path',{key:i,d:'M'+(129+i*19)+' 50v-17',stroke:ink,strokeWidth:4})),
     h('svg',{x:128,y:74,width:160,height:143,viewBox:'0 0 120 108',color:ink},h(Drawing,{kind}))),
    TP('M63 93h18m-9-9v18M327 168h18m-9-9v18M68 200l16 14m-14 1 13-17M332 50l-10 17m25-6-15 13','none',{stroke:ink,strokeWidth:2.2}),
    TC(333,207,7,mid),TC(80,139,8,gold));
   return h('svg',{viewBox:'0 0 380 296','aria-hidden':true,className:'tw-illustration',strokeLinecap:'round',strokeLinejoin:'round',preserveAspectRatio:'xMidYMid meet'},
     kind==='plant'?TG('translate(8 10) scale(.94)',h(Sprig)):kind==='maths'?h(Geometry):kind==='star'?h(Orbits):fallback)
 }
 function useTopic(db,skin){
  const items=R.useMemo(()=>db.courses.flatMap(c=>(c.topics||[]).map(t=>({c,t}))),[db.courses]);
  const wanted=skin.pref.topicId??window.__exampleTopic;
  let index=items.findIndex(x=>x.t.id===wanted);
  if(index<0&&items.length)index=items.reduce((best,entry,i)=>Number(entry.t.updated||0)>Number(items[best].t.updated||0)?i:best,0);
  const active=items[index];
  const choose=i=>{if(items.length)skin.set({...skin.pref,topicId:items[(i+items.length)%items.length].t.id})};
  return {active,items,choose,index,...subject(active?.c,active?.t)}
 }
 function TopicHero({ctx,focus,notes,questions}){
   const {active,items,index,choose,kind}=focus;
   const {c,t}=active||{};
   const open=()=>t?ctx.go('topic',{topicId:t.id,sel:notes.length?'note':questions.length?'cards':'note'}):ctx.go('folders');
   const navigation=items.length>1;
   const counts=[notes.length&&notes.length+' not kartı',questions.length&&questions.length+' bilgi kartı'].filter(Boolean).join('  ·  ');
   return tag('section','tw-focus ag-panel',
    h('div',{className:'tw-poster',key:t?.id||'empty'},h(Motif,{kind})),
    div('tw-body',
     t?tag('label','tw-pick',icon('book',17),sp('',c.name),navigation&&icon('down',16),
      h('select',{'aria-label':'Konu değiştir',disabled:!navigation,value:String(index),onChange:e=>choose(+e.target.value)},
       ...items.map(({c,t},i)=>h('option',{key:t.id,value:String(i)},c.name+' · '+t.name)))):sp('ag-wtitle',icon('book'),'Konu'),
     h('div',{className:'tw-title','aria-live':'polite'},h('h2',{title:t?.name},t?.name||'İlk konunu ekle'),
      tag('p','',t?(counts||'Henüz kart yok.'):'Bir deftere konu eklediğinde bu alan ona göre değişir.')),
     div('tw-controls',btn('tw-open',t?'Konuyu aç':'Defterlere git',open,[sp('',t?'Konuyu aç':'Defterlere git'),icon('arrow',17)]),
      navigation&&div('tw-skip',ib('Önceki konu','prev',()=>choose(index-1)),ib('Sonraki konu','next',()=>choose(index+1)))))
    )
 }
 function Dates({ctx,up,open,select,counter,agenda}){
  const next=up[0],left=next&&days(next.date),future=up.slice(counter?1:0,4);
  return tag('section','ag-panel tw-dates',
   div('ag-between',sp('ag-wtitle',icon('date'),agenda?'Sınav takvimi':'Sıradaki sınav'),ib('Takvimi aç','arrow',()=>ctx.go('calendar'))),
   counter&&next&&btn('tw-deadline','Sınav tarihine git',()=>select(next.date),[
    div('tw-date-info',tag('b','',next.course.name),sp('',next.type,' · ',shortDay(next.date))),
    div('tw-until',tag('strong','',left>0?left:'Bugün'),left>0&&sp('','gün kaldı'))
   ]),
   agenda&&future.length>0&&h(ExamList,{list:future,ctx,select,compact:true}),
   !next&&div('ag-empty','Yaklaşan sınav yok.',btn('ag-link','Sınav ekle',()=>open({kind:'exam'}),'Sınav ekle'))
  )
 }
 function Widgets({ctx}){
  const skin=useSkin(true),related=skin.pref.mode==='topic',focus=useTopic(ctx.state,skin);
  const active=related?focus.active:null;
  const {state:db,go}=ctx,today=useToday(),list=tasks(ctx,today,today),up=exams(db).filter(x=>x.date>=today),next=up[0];
  const [modal,set]=state(null),prefs={tone:'pine',off:[],...db.agendaWidgets};
  const open=opts=>set({date:today,...opts});
  const notes=[],questions=[];
  for(let c of db.courses)for(let t of c.topics||[]){
   if(active&&t.id!==active.t.id)continue;
   const origin={topic:c.name+' · '+t.name,topicId:t.id},note=outputs(t,'note').at(-1)?.data,quiz=outputs(t,'cards').at(-1)?.data;
   if(note)for(let card of snippets(note,4))notes.push({...origin,...card});
   if(quiz?.cards)for(let card of quiz.cards.slice(0,8))questions.push({...origin,title:card.front,back:card.back})
  }
  const select=date=>go('calendar',{date}),panels={
   next:tag('section','ag-panel ag-hero ag-'+prefs.tone,h(Illustration,{skin}),div('ag-hero-text',
     sp('ag-wtitle',icon('date'),'Sıradaki sınav'),
     next?h(R.Fragment,null,h('h2',{title:next.course.name},next.course.name),sp('ag-eventmeta',next.type,' · ',long(next.date)),div('ag-counter',days(next.date)?tag('strong','',days(next.date)):tag('strong','ag-todaytext','Bugün'),days(next.date)>0&&sp('','gün kaldı'))):h(R.Fragment,null,tag('h2','','Sınav planla'),btn('ag-call','Sınav ekle',()=>open({kind:'exam'}),[icon('plus'),'Sınav ekle']))),next&&ib('Sınav tarihine git','arrow',()=>select(next.date))),
   today:tag('section','ag-panel ag-tasks',
    div('ag-between',sp('ag-wtitle',icon('task'),'Bugünün planı'),ib('Görev ekle','plus',()=>open({kind:'task'}))),
    div('ag-taskbody',div('ag-score',h(Ring,{list}),sp('',list.filter(t=>t.done).length,' / ',list.length,' görev')),
     list.length?h(Checklist,{ctx,list,compact:true,open}):div('ag-empty','Bugün için görev yok.',btn('ag-link','Görev ekle',()=>open({kind:'task'}),'Görev ekle')))),
   note:h(Deck,{ctx,cards:notes,active}),quiz:h(Deck,{ctx,cards:questions,quiz:true,active}),
   agenda:tag('section','ag-panel ag-all',div('ag-between',sp('ag-wtitle',icon('date'),'Sınav takvimi'),ib('Takvimi aç','arrow',()=>go('calendar'))),
    up.length?h(ExamList,{ctx,list:up.slice(0,4),select,compact:true}):div('ag-empty','Yaklaşan sınav yok.',btn('ag-link','Sınav ekle',()=>open({kind:'exam'}),'Sınav ekle')))
  };
  const shown=Object.keys(panels).filter(k=>!prefs.off.includes(k));
  const counter=shown.includes('next'),agenda=shown.includes('agenda');
  const children=related?[
    h(TopicHero,{key:'topic',ctx,focus,notes,questions}),
    shown.includes('today')&&R.cloneElement(panels.today,{key:'today'}),
    ...['note','quiz'].filter(k=>shown.includes(k)).map(k=>R.cloneElement(panels[k],{key:k+'-'+(active?.t.id||'empty')})),
    (counter||agenda)&&h(Dates,{ctx,up,open,select,counter,agenda,key:'exams'})
  ].filter(Boolean):shown.map(k=>R.cloneElement(panels[k],{key:k}));
  return h('main',{className:'page rise ag ag-widgets',style:related?focus.style:undefined},h(Head,{widgets:true,ctx,open,skin}),
   div(related?'tw-board tw-count-'+children.length:'ag-board count-'+shown.length,...children),
   modal&&(modal.kind==='design'?h(Design,{skin,current:prefs,setDesign:v=>ctx.update(d=>{d.agendaWidgets=v}),onClose:()=>set(null)}):h(PlanEditor,{ctx,opts:modal,today,onClose:()=>set(null),onDate:()=>{}}))
  )
 }
 function Preferences({ctx,onClose,reminder}){
  return reminder?h(Reminder,{ctx,onClose}):h(Design,{current:{tone:'pine',off:[],...ctx.state.agendaWidgets},setDesign:v=>ctx.update(d=>{d.agendaWidgets=v}),onClose})
 }
 return {Calendar,Widgets,Preferences}
};
