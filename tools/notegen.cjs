'use strict';
// Not üretimini notegen.js modülüne bağlar. Plan → bölümler → tekrar ayıklama → son okuma.
module.exports=(one,js)=>{
 // Sunucuya şema, önbellek parçaları, model katmanı ve düşünme düzeyi gider.
 one('body:JSON.stringify({prompt:r,images:i}),signal:A.signal','body:JSON.stringify(window.UniNoteGen?window.UniNoteGen.wire(r,i,A):{prompt:r,images:i}),signal:A.signal');
 // Model güvenlik nedeniyle yanıt vermezse anlaşılır hata göster.
 one('if(!d.trim())throw{code:"empty_completion"};return{text:d,truncated:C==="max_tokens"}','if(C==="refusal")throw{code:"refused"};if(!d.trim())throw{code:"empty_completion"};return{text:d,truncated:C==="max_tokens"}');
 // Ders notu: yeni akış.
 const start=js.indexOf('async function vPa(e,t,A,a){'),end=js.indexOf('async function $IA(',start);
 if(start<0||end<0)throw Error('Not üretimi bulunamadı');
 one(js.slice(start,end),'async function vPa(e,t,A,a){return window.UniNoteGen.note(e,t,A,a,{model:UO})}');
 // Diğer çıktılar: kesin JSON biçimi ve tekrar kağıdında aynı temizlik.
 one('let i=NO[e](t,A),n={...UO,signal:a.signal,cache:A.fresh?!1:void 0};return a.onText&&(n.onText=({text:u})=>a.onText(u)),n.cache===void 0&&delete n.cache,r.json(i,n)}',
     'let i=NO[e](t,A),n={...UO,...window.UniNoteGen?.extras(e),signal:a.signal,cache:A.fresh?!1:void 0};return a.onText&&(n.onText=({text:u})=>a.onText(u)),n.cache===void 0&&delete n.cache,r.json(i,n).then(j=>window.UniNoteGen?window.UniNoteGen.post(e,j):j)}');
 // Uygulama her alandan öğrenci için.
 one('Bir eczac\\u0131l\\u0131k/t\\u0131p \\xF6\\u011Frencisi i\\xE7in','Bir \\xFCniversite \\xF6\\u011Frencisi i\\xE7in');
};

// Akan not düzeni: bölüm şeridi yerine sade renkli başlık, kutusuz metin.
// Tablo, akış, karşılaştırma ve görsel aynı kalır; yalnızca içerik gerektirince gelir.
module.exports.flow=(one,js)=>{
 one('function CpA(e,t="noktali",A=null){Zu=[];','var UNIFLOW=!1;function CpA(e,t="noktali",A=null){Zu=[];UNIFLOW=e.layout==="akis";');
 const head='gpA(a,`${n+1} \\u2022 ${String(i.head||"").replace(/^\\s*\\d+\\s*[•.)-]\\s*/,"").toUpperCase()}`,u)';
 one(head,'gpA(a,UNIFLOW?String(i.head||"").replace(/^\\s*\\d+\\s*[•.)-]\\s*/,""):`${n+1} \\u2022 ${String(i.head||"").replace(/^\\s*\\d+\\s*[•.)-]\\s*/,"").toUpperCase()}`,u)');
 one('created:n.created||1};return _O(a,t,r)}function hpA(','created:n.created||1};return UNIFLOW=!1,_O(a,t,r)}function hpA(');
 one(',i=e==="test"?hpA(t.data,',',i=(UNIFLOW=!1,e==="test")?hpA(t.data,');
 one('function gpA(e,t,A){e.head((a,r)=>{let[,i]=ks[A];return QC(a,r,n0,62,i,i),nd(a+20,r+12,t,32,iQ),62})}',
  'function gpA(e,t,A){e.head((a,r)=>{let[,i,dk]=ks[A];if(UNIFLOW){let L=gc(t,34,n0-20,""),y=r+10;for(let s of L)nd(a+4,y,s,34,dk),y+=42;let w=Math.min(n0-8,Math.max(...L.map(s=>s.length))*34*.56+16);QC(a+2,y+2,w,7,i,i,1);return y-r+16}return QC(a,r,n0,62,i,i),nd(a+20,r+12,t,32,iQ),62})}');
 one('function yse(e,t,A,a,r,i,{fill:n,band:u=!0,fs:o=22,tfs:s=25}={}){let[l,g,d]=ks[i],',
  'function yse(e,t,A,a,r,i,{fill:n,band:u=!0,fs:o=22,tfs:s=25}={}){if(UNIFLOW&&!n){let[,,dk]=ks[i],h=t;if(a){for(let B of gc(a,s,A-10))nd(e+4,h,B,s,dk),h+=s*1.25;h+=6}return TO(e+6,h,r,A-12,dk,o)+4-t}let[l,g,d]=ks[i],');
};
