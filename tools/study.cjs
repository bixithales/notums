'use strict';
// The client is generated from an upstream bundle. Only patch known anchors.
module.exports=function study(one,client){
 const range=(start,end,after,convert)=>{
   const pos=client.indexOf(after),i=client.indexOf(start,pos),j=client.indexOf(end,i+start.length);
   if(pos<0||i<0||j<i||j-i>20000)throw Error('Unrecognized study code: '+start);
   const before=client.slice(i,j);
   one(before,convert(before));
 };
 const replace=(text,key,value)=>{
  if(!text.includes(key))throw Error('Missing study anchor: '+key);
  return text.replace(key,()=>value);
 };
 one('function uWa({route:e,go:t,state:A,back:a})',
   'const Study=window.UniStudy({R:It.default,Dialog:wE,ask:WR,makeId:ld,render:TRe,scene:o0e,load:s0e,pages:u3,source:E0e,err:MO,validate:apA});function uWa({route:e,go:t,state:A,back:a})');
 one('["canvas","Tuval",Zm]],i={course:', '["canvas","Tuval",Zm],["chat","Sohbet",Study.Icon]],i={course:');
 one('widgets:TWa,canvas:DWa,solve:xWa}', 'widgets:TWa,canvas:DWa,solve:xWa,chat:Study.Chat}');
 one('}},[a,F,k,B]),_={state:A,','}},[a,F,k,B]),sessionChat=It.useRef({messages:[]}),_={chat:sessionChat.current,state:A,');
 // Direct import writes a scene before navigating. A failed write leaves the file selected.
 range('let te=await B4A(q,opA,X)',',S=(0,It.useRef)(U);','function KWa(',()=>String.raw`let te=await B4A(q,opA,X),ae=z||ld("t"),base=q[0].name.replace(/\.[^.]+$/,"");
 const fe={id:ld("d"),name:q.length===1?base:base+" +"+(q.length-1),pages:te.pages,at:Date.now()};
 if(ee)fe.source=true;if(te.lines)fe.text=true;
 X?.("Belge kaydediliyor");
 const scene={elements:te.elements,files:te.files,lines:te.lines};
 const ok=li&&gx?await new Promise(done=>aQ(ae,yE("doc",fe),scene,done)):aQ(ae,yE("doc",fe),scene);
 if(!ok)throw Error("Belge kaydedilemedi. Bağlantını ve dosya boyutunu kontrol et.");
 a(be=>{
  if(!z)be.courses.find(ne=>ne.id===O).topics.unshift({id:ae,name:P||base,updated:Date.now(),outputs:{}});
  const ne=Fu(be,ae)?.topic;
  if(ne){ne.outputs.doc=[...Ni(ne,"doc"),fe];ne.updated=Date.now()}
 });
 if(!V)F("edit",{topicId:ae,kind:"doc",itemId:fe.id});return fe},[a,F])`);
 one('icon:Nh,onClick:()=>s({type:"edit"}),children:"D\\xFCzenle"}),(0,J.jsx)(LA,{kind:"pri",icon:wl',
   'icon:Nh,onClick:()=>s({type:"edit"}),children:"D\\xFCzenle"}),(0,J.jsx)(LA,{icon:ER,onClick:()=>s({type:"doc"}),children:"Kaynak üzerine yaz"}),(0,J.jsx)(LA,{kind:"pri",icon:wl');
 one('let[r,i]=(0,It.useState)(a||e?.topics[0]?.id||"")','let[r,i]=(0,It.useState)(a||"")');
 one('h=o.length&&(r||n.trim())&&!l','h=o.length&&!l');
 one('children:"Yeni konunun ad\\u0131"}),(0,J.jsx)("input",{value:n,onChange:f=>u(f.target.value)})','children:"Yeni konunun adı"}),(0,J.jsx)("input",{value:n,onChange:f=>u(f.target.value),placeholder:"Boş bırakırsan dosya adı kullanılır"})');
 one('catch{C("Belge okunamad\\u0131. PDF ya da JPG/PNG dosyas\\u0131 se\\xE7.")','catch(err){C(err?.message?.startsWith("Belge kaydedilemedi")?err.message:"Belge okunamadı. PDF ya da JPG/PNG dosyası seç.")');
 one('"Tek dosya"})]})]})]})]}),','"Tek dosya"})]})]}),C!=="audio"&&B.length>0&&(0,J.jsx)(Study.Import,{ctx:e,files:B,course:n,topic:s,title:g})]})]}),');
 one(':"Kaynak eklenmedi"," \\u2022 g',':Ni(s,"doc").length?Ni(s,"doc").length+" belge":"Kaynak eklenmedi"," \\u2022 g');
 one('M.length," \\xE7\\u0131kt\\u0131 olu\\u015Ftur"','M.length||"AI ile"," çıktı oluştur"');
 one('children:"En az birini se\\xE7"','children:"İsteğe bağlı"');
 one('children:"Kayna\\u011F\\u0131n\\u0131 ekle, ne \\xE7\\u0131kar\\u0131laca\\u011F\\u0131n\\u0131 se\\xE7. Hepsi ayn\\u0131 konunun i\\xE7inde toplan\\u0131r."',
     'children:"Kaynağının üzerine yaz veya yapay zekâyla çalışma notları oluştur."');
 one('[l,g]=(0,It.useState)(r.sel||"note")','[l,g]=(0,It.useState)(r.sel||(s&&Ni(s,"doc").length&&!Nx.some(kind=>Ni(s,kind).length)?"doc":"note"))');
 // Keep the selected note's action menu. Each note has its own opening control.
 one('className:Ai("sets",F.length===1&&k?.status!=="run"&&"u-single")','className:Ai("sets",l==="note"?"study-sets":F.length===1&&k?.status!=="run"&&"u-single")');
 one('[...K].reverse().map(O=>(0,J.jsxs)("button",{className:Ai("set"', 'l==="note"?K.map((O,index)=>(0,J.jsx)(Study.Card,{item:O,number:index+1,topic:s,active:x?.id===O.id,select:()=>C(O.id),open:()=>a("edit",{topicId:s.id,kind:l,itemId:O.id})},O.id)):[...K].reverse().map(O=>(0,J.jsxs)("button",{className:Ai("set"');
 one('l==="test"?(0,J.jsx)(fWa,{t:x.data,last:N})','l==="note"?null:l==="test"?(0,J.jsx)(fWa,{t:x.data,last:N})');
 one('l==="test"?(0,J.jsx)(LA,{kind:"pri",icon:QR','l==="note"&&(0,J.jsx)(LA,{icon:Nh,onClick:()=>a("edit",{topicId:s.id,kind:l,itemId:x.id}),children:"Üzerine yaz"}),l==="test"?(0,J.jsx)(LA,{kind:"pri",icon:QR');
 // A document page is itself a locked image. Never replace it with paper.
 range('function w4A({ctx:e,own:t})','var KRe=','function w4A(',f=>{
   const bar=f.indexOf('children:[t?(0,J.jsx)(StudioBar,');
   const old=f.indexOf(':(0,J.jsxs)("header",{className:"fhead"',bar);
   const end=f.indexOf(',i.page!=null',old);
   if(bar<0||old<0||end<0)throw Error('Missing shared toolbar');
   f=f.slice(0,bar)+'children:['+f.slice(bar+'children:[t?'.length,old)+f.slice(end);
   const edits=[
    ['o=t||u==="doc"','o=true'],
    ['if(t){let token=C.current.paperNonce()','if(o){let token=C.current.paperNonce()'],
    ['if(first&&n.hasOwn)return','if(first&&(!t||n.hasOwn))return'],
    ['className:t?"focus st-editor":"focus"','className:"focus st-editor"'],
    ['id:t?"st-paper-view":void 0','id:"st-paper-view"'],
    ['studio:t,viewBg:t?','studio:true,viewBg:'],
    ['):void 0,onApi:U=>C.current=U', '),onApi:U=>C.current=U'],
    ['N&&p(N)','u!=="doc"&&N&&p(N)'],
    ['StudioBar,{ctx:e,topic:n,doc:g','StudioBar,{ctx:e,topic:t?n:{...n,name:s.name||s.data?.title||n.name},canChange:u!=="doc",restore:!t&&u!=="doc"&&s.edited?()=>{if(!confirm("Kaydettiğin düzenlemeler silinsin ve ilk sürüme dönülsün mü?"))return;clearTimeout(m.current);Q.current=false;pE(n.id,l);a(U=>{const S=Ni(Fu(U,n.id).topic,u).find(N=>N.id===s.id);if(S)delete S.edited});r("topic",{topicId:n.id,sel:u,itemId:s.id})}:null,doc:g'],
    ['Lx(x(),n.name,E)','Lx(x(),s?.name||s?.data?.title||n.name,E)'],
    ['a(N=>{Fu(N,n.id).topic.paper=U})','a(N=>{const topic=Fu(N,n.id).topic;if(t)topic.paper=U;else{const item=Ni(topic,u).find(z=>z.id===s.id);if(item)item.paper=U}})'],
    ['const ticket=++seq.current','const pageCount=u3(x()).length,ticket=++seq.current'],
    ['Y.at=Date.now()','(Y.at=Date.now(),Y.pages=pageCount)'],
    ['S=U.filter(_=>_.type==="image"&&_.customData?.paper).length,N=GRe(I,S+1),Y=N.elements[S];',
     'sheets=u3({elements:U}),S=sheets.length,last=sheets.at(-1),N=GRe(I),Y={...N.elements[0],id:ld("pg"),x:last?.x||0,y:last?last.y+last.height+GO:0,width:last?.width||ud,height:(last?.width||ud)*BI/ud,customData:{page:S,paper:true}};'],
    ['!t&&C.current.scrollToContent(Y,{fitToContent:!0,animate:!0}),k()','k()'],
    ['(0,It.useEffect)(()=>()=>{clearTimeout(m.current)},[])','(0,It.useEffect)(()=>{const flush=()=>{if(Q.current&&C.current)k()};const hide=()=>{if(document.hidden)flush()};window.addEventListener("pagehide",flush);window.addEventListener("popstate",flush,true);document.addEventListener("visibilitychange",hide);return()=>{window.removeEventListener("pagehide",flush);window.removeEventListener("popstate",flush,true);document.removeEventListener("visibilitychange",hide);clearTimeout(m.current)}},[g])']
   ];
   for(const [key,value] of edits)f=replace(f,key,value);
   return f;
 });
};
