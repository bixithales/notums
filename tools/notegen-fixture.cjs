'use strict';
// Tarayıcı testi için not üretimi yanıtları: isteğin şemasına göre plan, bölüm ya da son okuma döner.
const assert=require('node:assert/strict');
const plan={konu:'Hücre zarı',title:'HÜCRE ZARINDAN TAŞIMA',subtitle:'Biyoloji • Zar taşıma mekanizmaları',kavramlar:['Difüzyon','Ozmoz','Na⁺/K⁺ pompası'],
 sections:[{head:'Pasif taşıma',theme:'blue',kapsam:'Enerji harcamayan taşıma',anahtar:['difüzyon','ozmoz']},{head:'Aktif taşıma',theme:'orange',kapsam:'ATP harcayan taşıma',anahtar:['pompa']}],notes:['Kaynakta "ozmos" yazıyor, doğrusu "ozmoz" (?)']};
const sections=[
 {blocks:[{type:'box',title:'Difüzyon',lines:['→ Maddeler yüksek derişimden düşüğe kendiliğinden geçer.','★ Enerji harcanmaz.']},
  {type:'box',title:'Ozmoz',lines:['→ Suyun yarı geçirgen zardan geçişidir.','⚠ Çözünen değil, su hareket eder.']},
  {type:'table',title:'Pasif taşıma türleri',rows:[['Tür','Taşıyıcı','Örnek'],['Basit difüzyon','Yok','O₂, CO₂'],['Kolaylaştırılmış','Kanal/taşıyıcı','Glikoz'],['Ozmoz','Akuaporin','Su']]}]},
 {blocks:[{type:'flow',title:'Na⁺/K⁺ pompası',steps:[{baslik:'3 Na⁺ bağlanır',aciklama:'hücre içinden'},{baslik:'ATP yıkılır',aciklama:'pompa fosforlanır'},{baslik:'Na⁺ dışarı',aciklama:'şekil değişir'},{baslik:'2 K⁺ içeri',aciklama:'pompa eski hâline döner'}],labels:['','','']},
  {type:'multi',cards:[{title:'Pasif',lines:['→ ATP yok','→ Derişim farkı yönünde']},{title:'Aktif',lines:['→ ATP gerekir','→ Derişim farkına karşı']}]},
  {type:'callout',lines:['★ KURAL: Derişim farkına karşı taşıma enerji ister ister.']},
  {type:'box',title:'Tekrar',lines:['★ Enerji harcanmaz.']}]}];
let n=0;
module.exports=sent=>{
 const p=sent.format?.schema?.properties||{};
 if(p.kavramlar)return JSON.stringify(plan);
 if(p.blocks)return JSON.stringify(sections[/YALNIZCA 2\./.test(sent.parts?.[1]?.text||'')?1:0]);
 if(p.islemler)return JSON.stringify({islemler:[{id:'s1.b2.l0',islem:'degistir',yeni:'★ KURAL: Derişim farkına karşı taşıma enerji ister.'}],uyarilar:[]});
 return JSON.stringify({blocks:[]});
};
module.exports.check=async({p,aiRequests,shot})=>{
 assert(aiRequests.some(x=>x.includes('NOTUN TAM PLANI')));
 await p.locator('.sd-card').first().click();
 await p.waitForTimeout(1500);
 const body=await p.evaluate(()=>document.body.innerText);
 await shot('notegen');
};
