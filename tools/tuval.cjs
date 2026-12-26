'use strict';

// Only requests opening an editable drawing are strict. Optional gallery
// thumbnails may be absent and should not prevent using the rest of the app.
async function checkedScene(user,key,expectExisting) {
  const response = await li.from('user_scenes').select('data').eq('user_id',user).eq('key',key).maybeSingle();
  if (gx !== user || !response || response.error !== null || (response.status!=null && (response.status<200 || response.status>=300))) throw Error('scene-read');
  if (response.data === null && !expectExisting) return null;
  const scene = response.data?.data;
  if (!Array.isArray(scene?.elements)) throw Error('scene-unavailable');
  return scene;
}
function sceneWarning(retry,back) {
  const h=Th.createElement;
  return h('main',{className:'authwrap'}, h('section',{className:'authcard',role:'alert'},
    h('h2',null,'Tuval yüklenemedi'),
    h('p',null,'Çizimlerini doğrulayamadık. Bağlantını kontrol edip tekrar dene.'),
    h('button',{className:'btn pri',type:'button',onClick:retry},'Tuvali tekrar yükle'),
    h('button',{className:'btn',type:'button',onClick:back},'Geri dön')));
}
function queueScene(user,key,data,done) {
  // Capture the owner before queuing. Never substitute the next account.
  RO(key,async()=>{
    if (gx!==user) return done?.(false);
    let failure=null;
    try {
      const result=await li.from('user_scenes').upsert({user_id:user,key,data,updated_at:new Date().toISOString()});
      if(!result || result.error) throw result?.error || Error('scene-write');
    } catch(reason) {
      failure = /too large|payload|413/i.test(reason?.message||'')
        ? 'Çizim kaydedilemedi. Belge çok büyük.'
        : 'Çizim kaydedilemedi. Bu sekmeyi açık tut ve bağlantını kontrol et.';
    }
    if (gx!==user) return done?.(false);
    window.dispatchEvent(new CustomEvent('scene-save',{detail:failure}));
    done?.(!failure);
  });
  return true;
}
module.exports=function patchScenes(one,original){
  const start=original.indexOf('function aQ(e,t,A){'),end=original.indexOf('let i=UIA(pse+":"+a,r)',start);
  if(start<0||end<=start||end-start>750)throw Error('Çizim kodu uyuşmuyor.');
  one(original.slice(start,end),[checkedScene,sceneWarning,queueScene].map(f=>f.toString()).join('\n')+
    '\nfunction aQ(e,t,A,done){let a=oLe(e,t),r={...A,at:Date.now()};if(li&&gx)return queueScene(gx,a,r,done);');
  one('let i=await pC(e.id,yE(t,A)).catch(()=>null);if(i?.elements)return i',
      'let i=a.strict&&li&&gx?await checkedScene(gx,oLe(e.id,yE(t,A)),(t==="own"&&e.hasOwn)||t==="doc"||A?.edited===true):await pC(e.id,yE(t,A)).catch(()=>null);if(i?.elements)return i');
  one('paperVersion=(0,It.useRef)(null),y=L4A(',
      'paperVersion=(0,It.useRef)(null),seq=It.useRef(0),[sceneError,setSceneError]=It.useState(false),[attempt,reloadScene]=It.useState(0),y=L4A(');
  one('return n&&s0e(n,u,s,{ownPaper:t?i.ownPaper:null}).then(S=>',
      'return n&&s0e(n,u,s,{ownPaper:t?i.ownPaper:null,strict:true}).then(S=>');
  one('N&&p(N)}),()=>{U=!0}},[n?.id,u,s?.id]);let x=()=>',
      'N&&p(N)}).catch(()=>{if(!U)setSceneError(true)}),()=>{U=!0}},[n?.id,u,s?.id,attempt]);let x=()=>');
  one('let G=()=>{if(o&&Q.current&&k(),i.back)',
      'if(sceneError)return sceneWarning(()=>{setSceneError(false);reloadScene(z=>z+1)},()=>r(i.from==="canvas"?"canvas":"topic",{topicId:n.id}));let G=()=>{if(o&&Q.current&&k(),i.back)');
  one('let U=aQ(n.id,l,{...x(),...g?.lines?{lines:g.lines}:{}});',
      'const ticket=++seq.current;let U=aQ(n.id,l,{...x(),...g?.lines?{lines:g.lines}:{}},ok=>{if(ticket===seq.current)B(ok?"Kaydedildi":"Kaydedilemedi")});');
  one('Q.current=!1,B(U?"Kaydedildi":','Q.current=!1,B(U?(li&&gx?"Kaydediliyor…":"Kaydedildi"):');
  one('B("Kaydediliyor\\u2026"),clearTimeout(m.current),m.current=setTimeout(k,1500)',
      'seq.current++,B("Kaydediliyor…"),clearTimeout(m.current),m.current=setTimeout(k,1500)');
};
