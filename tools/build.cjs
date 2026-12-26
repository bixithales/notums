// This repository stores a prebuilt web client. Rebuild from the exact upstream
// version already in Git rather than applying transformations twice.
'use strict';
const fs=require('node:fs'), path=require('node:path'), {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const base='faf34df2f1b66889ca9c6f000812edc9b0b6d0e4';
const upstream = name => execFileSync('git',['show',base+':'+name],{cwd:root,encoding:'utf8',maxBuffer:24*1024*1024});
const files = new Map();
const put=(name,body)=>files.set(name,body);
let js=upstream('app.js');
function one(a,b){
 let i=js.indexOf(a);
 if(i<0||i!==js.lastIndexOf(a))throw Error('Bu sürümle eşleşmeyen kod: '+a.slice(0,70));
 js=js.slice(0,i)+b+js.slice(i+a.length)
}
function between(a,b,v,after=0){
 let i=js.indexOf(a,after),j=js.indexOf(b,i+a.length);
 if(i<0||j<0)throw Error('Bağlantı bulunamadı: '+a);
 js=js.slice(0,i)+v+js.slice(j);
}

// Loaded into the Excalidraw closure below. Keep a single in-progress
// freedraw element, so undo, erasing and scene storage stay native.
function createHoldLine(mutate){
 const DELAY=420, MIN_LENGTH=44, JITTER=4, AXIS=Math.tan(4*Math.PI/180);
 const drawing=new WeakMap();
 function clear(editor){
   const s=drawing.get(editor);
   if(!s)return;
   clearTimeout(s.timer);
   s.events.abort();
   drawing.delete(editor)
 }
 function start(editor,el,event){
   clear(editor);
   const pointer=event.pointerId;
   const s={el,events:new AbortController(),timer:0,locked:false,x:0,y:0,pressure:.13};
   drawing.set(editor,s);
   const stop=()=>clear(editor), options={signal:s.events.signal,capture:true};
   window.addEventListener('blur',stop,{signal:s.events.signal});
   window.addEventListener('pointercancel',stop,options);
   window.addEventListener('pointerdown',ev=>{if(ev.pointerId!==pointer)stop()},options);
   window.addEventListener('pointerup',()=>{clearTimeout(s.timer);s.events.abort()},options);
   document.addEventListener('visibilitychange',stop,options)
 }
 function looksStraight(points,z){
   const [x,y]=points[points.length-1], len=Math.hypot(x,y);
   if(len*z<MIN_LENGTH)return false;
   const limit=Math.min(30/z,Math.max(6/z,len*.115));
   let best=0;
   for(const [a,b] of points){
     const along=(a*x+b*y)/len;
     if(Math.abs(a*y-b*x)/len>limit || best-along>Math.max(7/z,len*.065))return false;
     best=Math.max(best,along)
   }
   return true
 }
 function align(s,x,y,final=false){
   if(Math.abs(y)<=Math.abs(x)*AXIS)y=0;
   else if(Math.abs(x)<=Math.abs(y)*AXIS)x=0;
   const end=[x,y];
   mutate(s.el,{points:[[0,0],end],pressures:[s.pressure,s.pressure],simulatePressure:false,lastCommittedPoint:end},final);
 }
 function move(editor,el,x,y){
   const s=drawing.get(editor);
   if(!s||el!==s.el)return false;
   if(s.locked){align(s,x,y);editor.setState({newElement:el});return true}
   const z=editor.state.zoom.value;
   if(Math.hypot(x-s.x,y-s.y)*z<JITTER&&s.timer)return false;
   clearTimeout(s.timer);s.timer=0;s.x=x;s.y=y;
   if(Math.hypot(x,y)*z<MIN_LENGTH)return false;
   s.timer=setTimeout(()=>{
     s.timer=0;
     if(editor.state.newElement!==el||editor.state.activeTool.type!=='freedraw'||!editor.interactiveCanvas?.isConnected||el.isDeleted||editor.state.zoom.value!==z||!looksStraight(el.points,z))return;
     const forces=el.pressures.filter(v=>v>0);
     if(forces.length)s.pressure=Math.max(.2,Math.min(.88,forces.reduce((a,b)=>a+b,0)/forces.length));
     s.locked=true;
     align(s,...el.points[el.points.length-1]);
     editor.setState({newElement:el})
   },DELAY);
   return false
 }
 function finish(editor,el,x,y){
   const s=drawing.get(editor);clear(editor);
   if(!s?.locked||el!==s.el)return false;
   align(s,x,y,true);return true
 }
 return {start,move,finish}
}
one('(()=>{var dmA=Object.create;', '(()=>{const paperHoldLine=('+createHoldLine.toString()+')((...args)=>eA(...args));var dmA=Object.create;');
one('pressures:f?[]:[l.pressure]});this.scene.insertElement(E),','pressures:f?[]:[l.pressure]});paperHoldLine.start(this,E,l);this.scene.insertElement(E),');
one('h=g.length>0&&g[g.length-1];if(!(h&&h[0]===d&&h[1]===C))','h=g.length>0&&g[g.length-1];if(!paperHoldLine.move(this,l,d,C)&&!(h&&h[0]===d&&h[1]===C))');
one('let p=a.simulatePressure?[]:[...a.pressures,A.pressure];eA(a,','if(paperHoldLine.finish(this,a,E,I)){this.actionManager.executeAction(AI);return}let p=a.simulatePressure?[]:[...a.pressures,A.pressure];eA(a,');
one('function uWa({route:e,go:t,state:A,back:a})','const UniquePaper=window.UniPaper({React:It.default,Options:s3,Exam:AWa,count:eWa,colors:Ph});function uWa({route:e,go:t,state:A,back:a})');
one('className:"tright",children:[(0,J.jsx)(nWa,{}),(0,J.jsx)(rWa,{state:A,go:t})','className:"tright",children:[(0,J.jsx)(rWa,{state:A,go:t}),(0,J.jsx)(NookClock,{}),(0,J.jsx)(nWa,{}),(0,J.jsx)(UniquePaper.Theme,{})');
js=js.replaceAll('className:"authcard rise",children:[(0,J.jsx)("img",{src:l0e','className:"authcard rise",children:[(0,J.jsx)(UniquePaper.Theme,{}),(0,J.jsx)(UniquePaper.Stack,{}),(0,J.jsx)("img",{src:l0e');
one('[r,i]=(0,It.useState)("grid"),[n,u]=(0,It.useState)("order")','[r,i]=UniquePaper.useSetting("gorunum",["grid","list"]),[n,u]=UniquePaper.useSetting("sirala",["order","recent","exam","az"])');
one('className:"page rise",children:[(0,J.jsxs)("div",{className:"phead",children:[(0,J.jsxs)("div",{children:[(0,J.jsx)("h1",{children:"Dersler"})','className:"page rise u-home",children:[(0,J.jsxs)("div",{className:"phead",children:[(0,J.jsxs)("div",{className:"u-headline",children:[(0,J.jsxs)("h1",{children:["Derslerim",(0,J.jsx)(UniquePaper.Star,{})]})');
between('h&&(0,J.jsxs)("div",{className:"banner rise"','t.courses.length===0&&','',js.indexOf('function oWa('));
between('children:l.map((B,f)=>(0,J.jsxs)("div",{className:"fcard lift"','o?.type==="new"&&','children:l.map((B,f)=>(0,J.jsx)(UniquePaper.Course,{course:B,order:f,open:()=>a("course",{courseId:B.id}),edit:{icon:Nh,action:()=>s({type:"edit",c:B})},remove:{icon:i0,action:()=>s({type:"del",c:B})}},B.id))}),');
one('Ph={indigo:"#4F46E5",sky:"#0284C7",emerald:"#059669",amber:"#D97706",violet:"#7C3AED",rose:"#E11D48"}','Ph={indigo:"#3d6659",sky:"#426682",emerald:"#586f3f",amber:"#9f5531",violet:"#6e5988",rose:"#984f51",navy:"#263e68",sand:"#8e674b",teal:"#206965",slate:"#46515d",lemon:"#946420",berry:"#893d68"}');
one('TRe(e,0,"image/png",.45)','TRe(e,0,"image/png",.7)');
one('className:"vtabs","aria-label"','className:"vtabs",onFocus:e=>{if(e.target?.matches(".vtab"))e.target.scrollIntoView({block:"nearest",inline:"nearest"})},"aria-label"');
one('className:Ai("vtab",l===T&&"on")','className:Ai("vtab",l===T&&"on"),ref:node=>{if(node&&l===T&&node.parentElement.scrollWidth>node.parentElement.clientWidth){let p=node.parentElement;if(node.offsetLeft-p.scrollLeft<p.offsetLeft||node.offsetLeft+node.offsetWidth-p.scrollLeft>p.offsetLeft+p.clientWidth)p.scrollLeft=node.offsetLeft-p.offsetLeft-8}}');
one('className:"vscroll",ref:C,children:[a,e?', 'className:"vscroll",ref:C,children:[e&&(0,J.jsx)(UniquePaper.Zoom,{scroll:C}),a,e?');
one('className:"sets",children:[(0,J.jsx)("div",{className:"setgroups"', 'className:Ai("sets",F.length===1&&k?.status!=="run"&&"u-single"),children:[(0,J.jsx)("div",{className:"setgroups"');

// Defterler ana sayfası ve form. İsteğe bağlı kapak alanları defter kaydında saklanır.
between(',g=(B,f)=>A(E=>{let I=E.courses.findIndex',';return(0,J.jsxs)("main",{className:"page rise u-home"','',js.indexOf('function oWa('));
one('[n,u]=(0,It.useState)(e?.color||"indigo"),[o,s]=','[n,u]=(0,It.useState)(e?.color||"indigo"),[paperLook,setPaperLook]=It.useState(()=>({coverStyle:e?UniquePaper.treatment(e):"linen",coverIcon:e?.coverIcon||"auto"})),[o,s]=');
one('A({name:r.trim(),color:n,exams:o.filter','A({name:r.trim(),color:n,...paperLook,exams:o.filter');
one('e?.exams?.length?e.exams.map(C=>({...C})):[{id:ld("x"),type:"Final",date:""}]','e?.exams?.map(C=>({...C}))||[]');
const formStart=js.indexOf('function fJ({c:');
between('children:[(0,J.jsx)("p",{className:"muted"','(0,J.jsxs)("label",{className:"field",children:[','children:[',formStart);
one('(0,J.jsxs)("div",{className:"field",children:[(0,J.jsx)("span",{children:"Renk"}),(0,J.jsx)(tWa,{value:n,onChange:u})]})','(0,J.jsx)(UniquePaper.Designer,{name:r,color:n,setColor:u,choice:paperLook,onChoose:setPaperLook})');
const startLabels=js.indexOf('function aWa(');
const words=[
 ['Derslerim','Defterlerim'],['Dersler','Defterler'],['Yeni ders','Yeni defter'],['Ders','Defter'],[' ders • ',' defter • '],
 ['Henüz dersin yok','Henüz defterin yok'],['Her ders için bir klasör aç, notlarını konulara göre topla.','Derslerini, projelerini ve günlük notlarını ayrı defterlerde topla.'],
 ['İlk dersi ekle','İlk defterini oluştur'],['Dersi sil','Defteri sil'],['Dersi düzenle','Defteri düzenle'],['Dersi ekle','Defteri ekle'],['Ders adı','Defter adı'],
 ['Örn. Farmakoloji','Örn. Matematik, Toplantılar, Günlük'],['sınav takvimin bunlardan oluşur','isteğe bağlı'],['Ders işlemleri','Defter işlemleri'],
 ['Başka derse taşı','Başka deftere taşı'],['Hangi derse?','Hangi deftere?'],['Taşımak için önce başka bir ders ekle.','Taşımak için önce başka bir defter ekle.'],
 ['Derslere dön','Defterlere dön'],['Yeni ders…','Yeni defter…'],['Yeni dersin adı','Yeni defterin adı'],['Bu dönem derslerim','Defterlerim'],['Ders ekle','Defter ekle'],
 ['Henüz ders eklemedin.','Henüz defter eklemedin.'],['Derslerine girdiğin sınav tarihlerinden oluşturuldu.','Defterlerine eklediğin sınavlar burada görünür.'],
 ['Derslerine sınav tarihi ekle.','Defterlerine sınav tarihi ekle.'],['Ders yok','Defter yok'],['Ana ekran önizlemesi','Kartlar ve görünüm'],['Ara: ders, konu, not, soru','Defter veya not ara']
];
function esc(word){return word.replace(/[^\x00-\x7f]/g,x=>{const n=x.charCodeAt(0);return (n<256?'\\x':'\\u')+n.toString(16).toUpperCase().padStart(n<256?2:4,'0')})}
let part=js.slice(startLabels);
for(const [old,next] of words)part=part.replaceAll('"'+esc(old)+'"','"'+next+'"');
part=part.replaceAll(esc('başka derse taşı'),"başka deftere taşı").replaceAll(' dersi ve i',' defteri ve i').replaceAll('Bu derste hen','Bu defterde hen').replace('["calendar","'+esc("Sınav takvimi")+'",QD]','["calendar","Takvim",QD]');
js=js.slice(0,startLabels)+part;
// Keep the original embedded not. mark and browser icon.
// Calendar and widgets use the same course records, tasks and navigation as the original app.
between('function UWa({ctx:e})','function YWa({openLegal:e})','const {Calendar:UWa,Widgets:TWa,Preferences:AgendaPreferences}=window.UniAgenda({R:It.default,dialog:wE,days:Kh,exams:JRe,outputs:Ni,snippets:fpA,id:ld,star:UniquePaper.Star,types:p4A,chooseIcon:UniquePaper.chooseIcon,Drawing:UniquePaper.Drawing});');
// The existing solver, storage, scene editor and PDF export stay in the app.
between('function xWa({ctx:e})','async function FWa(e)', 'const {SolvePage:xWa,Reader:QsReader,Switch:QsSwitch}=window.UniSolve({R:It.default,Menu:s3,Confirm:o3,remove:pE,load:pC,Thumb:EN,trash:i0,pen:Nh});');
const viewer=js.indexOf('function SWa({ctx:e})');
const writer=js.indexOf('function LWa({ctx:e})',viewer);
if(viewer<0||writer<0)throw Error('Soru sayfası bulunamadı');
const focusJS=js.slice(viewer,writer)
 .replace('className:"focus"','className:"focus qs-view"')
 .replace('className:"ftitle"','className:"ftitle qs-title"')
 .replace('[C,h]=(0,It.useState)(!1);if','[C,h]=(0,It.useState)(!1),[sheet,setSheet]=It.useState(!!r.paper),steps=!!n?.data?.sorular?.length;if')
 .replace('removeAllRanges(),d(!0)','removeAllRanges(),setSheet(true),d(!0)')
 .replace('(0,J.jsx)(M4A,{scene:u,','steps&&(0,J.jsx)(QsSwitch,{sheet:sheet,change:v=>{d(false);setSheet(v)}}),steps&&!sheet?(0,J.jsx)(QsReader,{q:n,scene:u},n.id):(0,J.jsx)(M4A,{scene:u,')
 .replace('items:[{label:"'+esc('Yeniden çöz')+'",icon:Xv,onClick:B}', 'items:[u?.files?.qphoto&&!window.__lookDemo&&{label:"Yeniden çöz",icon:Xv,onClick:B}')
 .replace('n.alan,"'+esc('Takıldığın yeri seç ya da çerçevele, daha basit anlatayım')+'"','n.alan,steps&&!sheet?"Adım adım çözüm":"Çizim ve notlar"');
if(!focusJS.includes('steps&&!sheet?(')||!focusJS.includes('[sheet,setSheet]'))throw Error('Okuma görünümü eklenemedi');
js=js.slice(0,viewer)+focusJS+js.slice(writer).replace('a("solved",{solveId:i.id})','a("solved",{solveId:i.id,paper:true})');
// Preserve the bookmark even if a replacement is generated from the original photo.
one('let Ye={id:ne,title:fe.title,alan:fe.alan,at:Date.now(),data:fe,note:z||void 0}', 'let Ye={id:ne,title:fe.title,alan:fe.alan,at:Date.now(),data:fe,note:z||void 0,...(Re.solves?.find(s=>s.id===ne)?.favorite?{favorite:true}:{})}');
// Replace just the canvas gallery and the header used by handwritten pages.
between('function DWa({ctx:e})','var fN=e=>e.solves||[];', 'const {Gallery:DWa,Toolbar:StudioBar}=window.UniStudio({R:It.default,Dialog:wE,Confirm:o3,Menu:s3,load:pC,remove:pE,pdf:Lx,render:TRe,pages:u3,types:bse,colors:Ph,star:UniquePaper.Star,trash:i0,goIcon:CI,downloadIcon:EE,makeId:ld});');
const editStart=js.indexOf('function w4A({ctx:e,own:t})');
const barStart=js.indexOf('(0,J.jsxs)("header",{className:"fhead"',editStart);
const barEnd=js.indexOf(',i.page!=null',barStart);
if(editStart<0||barStart<0||barEnd<0||barEnd-editStart>9000)throw Error('Tuval başlığı bulunamadı.');
const bar='(0,J.jsx)(StudioBar,{ctx:e,topic:n,doc:g,editor:C,surface:v,back:G,status:h,paper:I,change:M,add:R,explain:()=>D(true),progress:f,download:async()=>{E("Hazırlanıyor");try{let result=await Lx(x(),n.name,E);e.toast(result.msg)}finally{E(null)}}})';
js=js.slice(0,editStart)+js.slice(editStart,barStart)
 .replace('className:"focus"','className:t?"focus st-editor":"focus"')
 .replace('s0e(n,u,s).then','s0e(n,u,s,{ownPaper:t?i.ownPaper:null}).then')
 .replace('n?.paper&&n.paper!=="noktali"?n.paper:"kareli"','i.ownPaper||n?.paper||"kareli"')
 .replace('if(N.updated=Date.now(),t)N.hasOwn=!0;','if(N.updated=Date.now(),t){N.hasOwn=true;N.canvasAt=N.updated;}')
 // The editor sends viewport and selection changes too. Only mark actual canvas edits as dirty.
 .replace('Q=(0,It.useRef)(!1),y=L4A','Q=(0,It.useRef)(!1),lastStroke=(0,It.useRef)(null),paperVersion=(0,It.useRef)(null),y=L4A')
 .replace('if(!Q.current){Q.current=!0;return}', 'if(t){let token=C.current.paperNonce(),view=C.current.getAppState();if(token===paperVersion.current&&!view.newElement&&!view.editingTextElement&&!view.selectedElementsAreBeingDragged)return;paperVersion.current=token;let items=C.current.getSceneElements();if(!items.length&&lastStroke.current===null)return;let key=items.map(z=>z.id+"@"+z.version+"."+z.versionNonce).join(",");if(key===lastStroke.current)return;let first=lastStroke.current===null;lastStroke.current=key;if(first&&n.hasOwn)return;Q.current=true}else if(!Q.current){Q.current=!0;return}')
 .replace('if(!C.current)return;let U=aQ(n.id,l,','if(!C.current)return;clearTimeout(m.current);let U=aQ(n.id,l,')
 .replace('C.current.scrollToContent(Y,{fitToContent:!0,animate:!0})','!t&&C.current.scrollToContent(Y,{fitToContent:!0,animate:!0})')
 .replaceAll('setTimeout(k,300)','k()')
 +'t?'+bar+':'+js.slice(barStart,barEnd)+js.slice(barEnd);
one('if(t==="own")return GRe(e.paper||"kareli");','if(t==="own")return GRe(a.ownPaper||e.paper||"kareli");');
one('className:"cbody",ref:v,children:g?(0,J.jsx)(YRe,{scene:g,onApi:','className:"cbody",id:t?"st-paper-view":void 0,ref:v,children:g?(0,J.jsx)(YRe,{scene:g,studio:t,viewBg:t?(document.documentElement.dataset.paper==="night"?"#303c39":"#edf2f0"):void 0,onApi:');
one('function YRe({scene:e,onApi:t,onChange:A,viewBg:a="#eef0f4"})','function YRe({scene:e,onApi:t,onChange:A,studio:studioMode=false,viewBg:a="#eef0f4"})');
one('i=n=>{t?.(n),n&&setTimeout(()=>{let u=r.current?.clientWidth','i=n=>{t?.(n),n&&!studioMode&&setTimeout(()=>{let u=r.current?.clientWidth');
one('getSceneElements:this.getSceneElements,getAppState:()=>this.state','getSceneElements:this.getSceneElements,paperNonce:()=>this.scene.getSceneNonce(),getAppState:()=>this.state');
// Keep the existing account operations, authorization, and notebook dialogs.
between('function nWa(){','const UniquePaper=', '');
one('function uWa({route:e,go:t,state:A,back:a})',
 'const {Clock:NookClock,Radio:nWa,Profile:NookProfile,Edit:MWa,Mark:NookMark}=window.UniNook.ui({R:It.default,paper:UniquePaper,AgendaPrefs:props=>It.default.createElement(AgendaPreferences,props),Dialog:wE,radio:iWa,stations:Poe,license:VEA,exams:g0e,days:Kh,format:Mx,colors:Ph,auth:li});function uWa({route:e,go:t,state:A,back:a})');
one('A.profile.name}`,children:n','A.profile.name}`,children:(0,J.jsx)(NookMark,{profile:A.profile})');
between('function RWa({ctx:e})','n?.t==="edit"&&(0,J.jsx)(MWa,',
 'function RWa({ctx:e}){let{state:t,update:A,go:a,reset:r,synced:i}=e,[n,u]=It.useState(null),o=t.profile;return(0,J.jsxs)(J.Fragment,{children:[(0,J.jsx)(NookProfile,{ctx:e,dialog:u}),');
between('function MWa({p:e,onClose:t,onSave:A})','const {Calendar:UWa','');
one('await q_a(A,i,location.href,this.cache)','await window.UniNook.bank(A,i,this.cache,q_a)');
one('let u=this.bufs[t];if(!u)return;let o=u[0];','let u=this.bufs[t];if(u?.local)return window.UniNook.voice(this,t,A,a,r,i,n);if(!u)return;let o=u[0];');
one('this.unlockIOS(),this.graph();let A=this.ctx;', 'try{this.graph();this.unlockIOS()}catch{this.set({error:"Ses sistemi başlatılamadı.",playing:false,loading:false});return}let A=this.ctx;');
// Release background sources and their sample buffers after switching channels.
one('return a.buffer=t,a.loop=!0,a.connect(A),a}filter(t,A,a=.7,r)','return (this.noiseLoops??=[]).push(a),a.buffer=t,a.loop=!0,a.connect(A),a}filter(t,A,a=.7,r)');
one('this.bus.disconnect(),this.wet.disconnect()', 'this.bus.disconnect(),this.wet.disconnect();for(let source of this.noiseLoops||[]){try{source.stop();source.disconnect()}catch{}}this.noiseLoops=[]');
one('this.keep?.pause(),this.keep=null','this.keep?.pause(),this.keep&&URL.revokeObjectURL(this.keep.src),this.keep=null');
one('className:"app",children:[l.name==="edit"?','className:"app",children:[(l.name==="edit"||l.name==="own"||K)&&(0,J.jsx)(NookClock,{quiet:true}),l.name==="edit"?');
// A tip is stored with its Excalidraw stroke so the editor, thumbnails and PDF
// use the same native path. Normal drawings retain Excalidraw's defaults.
one('paperHoldLine.start(this,E,l);', 'this.paperInk?.stamp(E);paperHoldLine.start(this,E,l);');
one('return H8A(oKe(t,A))','return H8A(oKe(t,window.UniInk.style(e,A)))');
one('paperNonce:()=>this.scene.getSceneNonce(),',
 'paperNonce:()=>this.scene.getSceneNonce(),inkConnect:(api,body,R)=>window.UniInk.connect(this,api,body,R),inkCommit:()=>this.store.shouldCaptureIncrement(),');
// Keep the Excalidraw toolbar, mobile edit button and shape actions panel.
// Eraser options are available only on a page with the ink extension attached.
one('$Z=(e,t)=>!!(!e.viewModeEnabled', '$Z=(e,t,app)=>!!(!e.viewModeEnabled');
one('e.activeTool.type!=="selection"&&e.activeTool.type!=="eraser"&&e.activeTool.type!=="hand"&&e.activeTool.type!=="laser")||xr(t,e).length',
    'e.activeTool.type!=="selection"&&(e.activeTool.type!=="eraser"||app?.paperInk)&&e.activeTool.type!=="hand"&&e.activeTool.type!=="laser")||xr(t,e).length');
one('PanelComponent:({elements:e,appState:t,updateData:A})=>(0,U7e.jsx)(si,{visible:$Z(t,Un(e)),',
    'PanelComponent:({elements:e,appState:t,updateData:A,app:host})=>(0,U7e.jsx)(si,{visible:$Z(t,Un(e),host),');
one('&&$Z(e,t)?(0,Dn.jsx)(EP,','&&$Z(e,t,C)?(0,Dn.jsx)(EP,');
one('let R=$Z(t,r),U=t.stats.open','let R=$Z(t,r,f),U=t.stats.open');
// Render directly in the original panel on both large and small screens.
one('C=!i&&Lh(e,a);return(0,Ta.jsxs)("div",{className:"panelColumn",children:[',
    'C=!i&&Lh(e,a);const notes=a.paperInk,writing=notes&&e.activeTool.type==="freedraw";if(notes&&e.activeTool.type==="eraser")return notes.render("eraser",e);return(0,Ta.jsxs)("div",{className:"panelColumn",children:[writing&&notes.render("tip",e),');
one('&&A("changeStrokeWidth"),(e.activeTool.type==="freedraw"', '&&A("changeStrokeWidth"),writing&&notes.render("size",e),(e.activeTool.type==="freedraw"');
require('./defter-koruma.cjs')(one,js);
require('./tuval.cjs')(one,js);
require('./study.cjs')(one,js);
require('./sources.cjs')(one,js);
one('const Sources=window.UniSources({R:', 'const Sources=window.UniSources({render:TRe,R:');
one('const Study=window.UniStudy({Sources,R:',
 'const Transfer=window.NotTransfer({R:It.default,Dialog:wE,id:ld,pages:window.NotPages({pdf:data=>{ZIA();return dx.getDocument({data,isEvalSupported:false,stopAtErrors:true})},lines:kPa,width:ud,pack:batch=>B4A([{type:"application/pdf"}],async()=>batch),stroke:tWe,shapes:Rh}),write:(owner,tid,item,scene)=>{if(!li||!owner||gx!==owner)return false;return new Promise(done=>aQ(tid,yE("doc",item),scene,done))}});const Study=window.UniStudy({Sources,R:');
one('saveErr:n,readError:blockedRead','indexImport,saveErr:n,readError:blockedRead');
one('update:a,reset:r,synced:i,route:l,go:F','update:a,indexImport,reset:r,synced:i,route:l,go:F');
one('(0,J.jsx)(LA,{kind:"pri",icon:rg,onClick:()=>s({type:"new"}),children:"Yeni defter"})',
 '(0,J.jsx)(Transfer,{ctx:e}),(0,J.jsx)(LA,{kind:"pri",icon:rg,onClick:()=>s({type:"new"}),children:"Yeni defter"})');
const checkConfig = `if (!window.NOT_CONFIG?.supabaseUrl || !window.NOT_CONFIG?.supabaseAnonKey) {
 const screen = document.createElement('main');
 screen.className = 'authwrap';
 const notice = document.createElement('p');
 notice.role='alert';
 notice.textContent='Bağlantı ayarları yüklenemedi. Defterlerine erişmek için yeniden dene.';
 const retry = document.createElement('button');
 retry.type='button'; retry.className='btn pri'; retry.textContent='Yeniden dene';
 retry.addEventListener('click',()=>location.reload());
 screen.append(notice,retry); document.getElementById('root').replaceChildren(screen);
} else {`;
put('app.js',checkConfig+'\n'+js+'\n}\n');
let css=upstream('app.css');
let idx=css.indexOf(':root{--pri:');
if(idx<0)throw Error("app.css");
const prefix=css.slice(0,idx),content=css.slice(idx);
const hue={
 '#eef0f4':'var(--soft)','#fafbfc':'var(--sunken)','#f1f3f6':'var(--soft)','#f8f9fb':'var(--sunken)','#f5f6f8':'var(--sunken)','#f3f4f7':'var(--soft)','#f1f2f5':'var(--soft)','#e9ecf1':'var(--desk)','#f1f3f7':'var(--soft)','#edeff6':'var(--soft)','#e3e6ec':'var(--bd)','#d5dae1':'var(--bd2)','#c9ced6':'var(--bd2)',
 '#fef2f2':'var(--red-bg)','#fee2e2':'var(--red-bg)','#fecaca':'var(--red-line)','#ecfdf5':'var(--green-bg)','#d1fae5':'var(--green-line)','#a7f3d0':'var(--green-line)','#f0fdf4':'var(--green-bg)','#fffbeb':'var(--warns)','#fde68a':'var(--ochre-line)','#fed7aa':'var(--ochre-line)','#78350f':'var(--warn)','#7c2d12':'var(--warn)','#b91c1c':'var(--bad)','#065f46':'var(--ok)',
 '#312e81':'var(--pri)','#4338ca':'var(--pri-h)','#3730a3':'var(--pri)','#fafaff':'var(--pri-s)','#c7d2fe':'var(--ring)','#4f46e54d':'#244c3522','#4f46e514':'#244c3514','#fff':'var(--sf)','#fffffff5':'var(--sf)'
};
const skin=content.replace(/([^{}]+)\{([^{}]*)\}/g,(whole,sel,rules)=>{
 if(/^(:root|\.sheet|\.thumb|\.paper \.pv|\.excal|\.sw\.on|\.stpv|\.check |\.switch i|\.ftile|\.figbusy|\.stylepick|\.widget\.large|@font-face)/.test(sel))return whole;
 return sel+'{'+rules.replace(/#[0-9a-f]{3,8}\b/gi,(v,pos)=>{
 if(v==='#fff'&&/(color|fill|stroke):$/.test(rules.slice(0,pos)))return v;
 return hue[v.toLowerCase()]||v;
 })+'}'
});
put('app.css',prefix+skin);
const html=upstream('index.html').replace('#F5F6F8','#ffffff').replace('href="app.css">','href="app.css">\n<link rel="stylesheet" href="paper.css">\n<script src="paper.js"></script>\n<link rel="stylesheet" href="agenda.css">\n<script src="agenda.js"></script>\n<link rel="stylesheet" href="solve.css">\n<script src="solve.js"></script>\n<link rel="stylesheet" href="studio.css">\n<script src="studio.js"></script>\n<link rel="stylesheet" href="nook.css">\n<script src="nook.js"></script>\n<link rel="stylesheet" href="ink.css">\n<script src="ink.js"></script>');
put('index.html',html.replace('</head>','<link rel="stylesheet" href="study.css">\n<link rel="stylesheet" href="transfer.css">\n<script src="archive.js"></script>\n<script src="transfer-pages.js"></script>\n<script src="transfer.js"></script>\n<script src="sources.js"></script>\n<script src="study.js"></script>\n</head>'));
put('manifest.webmanifest',upstream('manifest.webmanifest').replace('Kaynağından el çizimi not, test, klasik sınav ve bilgi kartı','Derslerini, projelerini ve günlük notlarını kişiselleştirebildiğin defterlerde düzenle.').replaceAll('#F5F6F8','#ffffff'));
for(const [name,body] of files){
 const output=path.join(root,name);
 if(process.argv.includes('--check')){
   if(fs.readFileSync(output,'utf8').replaceAll('\r\n','\n')!==body.replaceAll('\r\n','\n'))throw Error('Stale output: '+name);
 } else fs.writeFileSync(output,body);
}
