'use strict';
module.exports=(one,js)=>{
 function patch(name,change){
  const start=js.indexOf('function '+name+'('),end=js.indexOf('function ',start+10);
  if(start<0||end<0)throw Error(name);
  const f=js.slice(start,end);
  let out=f;
  change((a,b)=>{
   if(!out.includes(a))throw Error('Missing '+name+' anchor '+a.slice(0,70));
   out=out.replaceAll(a,()=>b);
  });
  one(f,out);
 }
 one('const Study=window.UniStudy({R:', 'const Sources=window.UniSources({R:It.default,Dialog:wE,load:s0e,plain:PRe,readPdf:jIA,raster:VIA,recognize:epA,err:MO,Options:S4A,defaults:ORe,kinds:So,id:ld,importFile:(f,report)=>B4A([f],opA,report),saveCanvas:(tid,scene)=>li&&gx?new Promise(done=>aQ(tid,"own",scene,done)):aQ(tid,"own",scene)});const Study=window.UniStudy({Sources,R:');
 one('window.UniStudio({R:', 'window.UniStudio({Sources,R:');
 patch('hWa',edit=>{
  edit('let M=E0e(s),','let M=true,');
  edit('S=(T={})=>n(s.id,l,l==="review"||l==="map"?x4A(s):M,','S=(chosenText,T={})=>n(s.id,l,chosenText,');
  edit('chosenText,{name:s.name,style:s.style','chosenText,{name:"",style:s.style');
  edit('EJ[l]?v("gen"):S()','v("gen")');
  edit('D==="gen"&&(0,J.jsx)(CWa,{kind:l,onClose:()=>v(null),onRun:T=>S(T)})','D==="gen"&&(0,J.jsx)(Sources.Pick,{kind:l,topic:s,session:e.chat,onClose:()=>v(null),onRun:S})');
  edit('Bu konunun kay\\u0131tl\\u0131 kayna\\u011F\\u0131ndan olu\\u015Fturabilirsin, yeniden y\\xFCklemen gerekmez.','Belge, not veya bir sohbet yanıtı seçerek oluştur.');
  const old=js.slice(js.indexOf('s.source?.name?'+String.fromCharCode(96)+'Kaynak: '),js.indexOf('"Kaynak eklenmedi"," \\u2022 g')+'"Kaynak eklenmedi"'.length);
  if(old.length>240||!old)throw Error('Topic caption');
  edit(old,'Ni(s,"doc").length?Ni(s,"doc").length+" belge":s.source?.name||"Kaynak seçebilirsin"');
  edit('c0e(l,x)]','c0e(l,x),x.origin?" · "+x.origin:""]');
  edit('Fu(T,s.id).topic.hasOwn=!1','Fu(T,s.id).topic.hasOwn=!1,delete Fu(T,s.id).topic.canvasImports');
  edit('K.outputs.doc=Ni(K,"doc").filter(O=>O.id!==D.it.id)','K.outputs.doc=Ni(K,"doc").filter(O=>O.id!==D.it.id);if(D.it.sourceKey){if(K.source?.key===D.it.sourceKey)delete K.source;K.sourceArchive=(K.sourceArchive||[]).filter(src=>src.key!==D.it.sourceKey)}');
 });
 patch('KWa',edit=>{
  for(const obj of ['ne','Re'])edit(obj+'.usage.count+=1','('+obj+'.usage??={month:new Date().toISOString().slice(0,7),count:0,limit:0}).count+=1');
  edit('personal:!!q.focus,label:q.label','personal:!!q.focus,origin:q.origin,label:q.label');
  edit('let fe=z;fe?a','const sourceKey=ld("src"),origin=q.files?.map(f=>f.name).join(", ")||"Metin dökümü";let fe=z;fe?a');
  edit('he.source={kind:q.kind','if(he.source?.text)he.sourceArchive=[...he.sourceArchive||[],{...he.source,key:he.source.key||ld("src")}];he.source={key:sourceKey,kind:q.kind');
  edit('files:Re,silent:!0,source:!0','files:Re,silent:!0,source:!0,sourceKey');
  edit('Ye,be,{name:P,style:ee','Ye,be,{origin,name:P,style:ee');
  edit('silent:V,source:ee})','silent:V,source:ee,sourceKey})');
  edit('if(ee)fe.source=true;','if(sourceKey)fe.sourceKey=sourceKey;if(ee)fe.source=true;');
 });
 patch('w4A',edit=>{
  edit('u!=="doc"&&N&&p(N)','u!=="doc"&&N&&S.elements.find(Y=>Y.customData?.paper)?.fileId?.startsWith("paper-")&&p(N)');
  edit('N.type==="image"&&N.customData?.paper?{...N,fileId:S','N.type==="image"&&N.customData?.paper&&N.fileId?.startsWith("paper-")?{...N,fileId:S');
  edit('if(S)delete S.edited','if(S){delete S.edited;delete S.imports}');
  edit('N.hasOwn=true;N.canvasAt=N.updated;', 'N.hasOwn=true;N.canvasAt=N.updated;if(g.imports)N.canvasImports=g.imports;');
  edit('Y&&(u==="doc"?','if(Y&&g.imports)Y.imports=g.imports;Y&&(u==="doc"?');
  edit('change:M,add:R,explain:', 'change:M,add:R,append:async(file,report)=>{const incoming=await Sources.importFile(file,report);if(!C.current)return;const api=C.current,old=api.getSceneElements(),sheets=u3({elements:old}),last=sheets.at(-1),offset=last?last.y+last.height+GO:0,width=last?.width||ud,ratio=width/ud;const extra=u3(incoming).map((page,j)=>({...page,id:ld("pg"),x:last?.x||0,y:offset+page.y*ratio,width,height:page.height*ratio,customData:{page:sheets.length+j,paper:true}}));g.lines=[...Array.from({length:sheets.length},(_,j)=>g.lines?.[j]||[]),...extra.map((_,j)=>incoming.lines?.[j]||[])];g.imports=[...(g.imports||(t?n.canvasImports:s.imports)||[]),{id:ld("src"),name:file.name,ids:extra.map(pg=>pg.fileId)}];api.addFiles(Object.values(incoming.files));api.updateScene({elements:[...old,...extra]});k()},explain:');
 });
};
