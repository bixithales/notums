'use strict';
// Yalnızca bu paketin derlenmiş React sürümü için. Beklenen kod yoksa durur.
// Bu işlevler build.cjs tarafından uygulamanın kendi kapsamına gömülür.
function useCheckedNotebook(account) {
  const key = pse + ':' + account.id;
  const [state, setState] = Th.useState(null);
  const [readError, setReadError] = Th.useState(false);
  const [saveErr, setSaveErr] = Th.useState(null);
  const [attempt, setAttempt] = Th.useState(0);
  const active = Th.useRef(null);
  // A document is complete only after both its scene and its notebook index are acknowledged.
  const pendingImport = Th.useRef(null);

  Th.useEffect(() => {
    const token = {ready:false, loaded:null, firstInsert:false, user:account.id};
    active.current = token;
    setReadError(false);
    setState(null);
    (async () => {
      try {
        const result = await li.from('user_state').select('data').eq('user_id',token.user).maybeSingle();
        if (active.current !== token) return;
        if (!result || result.error != null || result.data === undefined ||
          (result.status != null && (result.status < 200 || result.status >= 300))) {
          throw Error('read');
        }
        let draft;
        if (result.data === null) {
          // Bulutta satır görünmediğinde önceki yerel defteri asla sıfırlama.
          if (result.error !== null || localStorage.getItem(key) !== null) throw Error('uncertain');
          draft = nO({name:account.user_metadata?.name, school:account.user_metadata?.school});
          // Sadece ilk kullanıcı değişikliğinde INSERT. Çakışırsa üzerine yazma.
          token.firstInsert = true;
        } else {
          const raw = result.data.data;
          if (!raw || !Array.isArray(raw.courses)) throw Error('shape');
          draft = iO(raw);
        }
        token.loaded = draft;
        token.ready = true;
        setState(draft);
      } catch {
        if (active.current !== token) return;
        token.ready = false;
        setReadError(true);
      }
    })();
    return () => {
      token.ready = false;
      pendingImport.current?.finish(false);
      pendingImport.current=null;
      if (active.current === token) active.current = null;
    };
  }, [account.id,attempt]);

  Th.useEffect(() => {
    const token = active.current;
    if (!token?.ready || token.user !== account.id || !state || state === token.loaded) return;
    UIA(key,state);
    const timer = setTimeout(() => {
      RO('state:'+token.user,async () => {
        if (!token.ready || active.current !== token) return;
        const row = {user_id:token.user, data:state, updated_at:new Date().toISOString()};
        const pending=pendingImport.current;
        const confirm=ok=>{
          if(pending && pendingImport.current===pending && pending.present(state)){
            pendingImport.current=null;
            pending.finish(ok);
          }
        };
        try {
          const table = li.from('user_state');
          const saved = token.firstInsert ? await table.insert(row) : await table.upsert(row);
          if (!saved || saved.error) throw Error('write');
          token.firstInsert = false;
          if (active.current === token) setSaveErr(null);
          confirm(true);
        } catch {
          confirm(false);
          if (active.current === token) setSaveErr('Defterler buluta kaydedilemedi. Bu sekmeyi açık tut ve bağlantını kontrol et.');
        }
      });
    },pendingImport.current?0:1000);
    return () => clearTimeout(timer);
  },[state,key,account.id]);

  const update = Th.useCallback(fn => setState(old => {
    if (!old) return old;
    const next = structuredClone(old);
    fn(next); next.updatedAt = Date.now(); return next;
  }),[]);
  const reset = Th.useCallback(() => setState(old => old ? {...nO(old.profile),updatedAt:Date.now()} : old), []);
  const indexImport=(change,present)=>new Promise(finish=>{
    if(!active.current?.ready||pendingImport.current)return finish(false);
    pendingImport.current={present,finish};
    update(change);
  });
  return {state,update,indexImport,reset,synced:'bulut',saveErr,readError,retryRead:()=>setAttempt(x=>x+1)};
}

function readFailureScreen(retry) {
  const h = Th.createElement;
  return h('main',{className:'authwrap'},
    h('section',{role:'alert',style:{maxWidth:'27rem',margin:'1rem',padding:'1.5rem',border:'1px solid #adb9b340',borderRadius:'20px',textAlign:'center'}},
      h('h2',{style:{fontSize:20,margin:'0 0 12px'}},'Defterler yüklenemedi'),
      h('p',{style:{lineHeight:1.55,margin:'0 0 20px'}},'Defter listesini doğrulayamadığımız için otomatik kayıt durduruldu. Bağlantını kontrol et. Bu cihazdaki verileri silme.'),
      h('button',{type:'button',onClick:retry,style:{background:'#1d473e',border:'none',color:'#fff',padding:'12px 22px',borderRadius:12,fontWeight:600,cursor:'pointer'}},'Tekrar dene')));
}

module.exports = function applyGuard(one,original) {
  const start = original.indexOf('function TIA(e){');
  const end = original.indexOf('var oLe=',start);
  if(start<0 || end<start || end-start>3400) throw Error('Defter kodu bu sürümle uyumlu değil.');
  const previous = original.slice(start,end);
  const digest=require('node:crypto').createHash('sha256').update(previous).digest('hex');
  if(digest!=='3bb73f94746cd6a896ca2cf16771509f78c68aa83e3254f15eacdcf9d90f7f5f') throw Error('Defter kodunda değişiklik var. Uyum incelemesi gerekli.');
  // Oturum değişince ana bileşen hesap kimliğiyle tekrar bağlanıyor.
  const offline = previous.replace('function TIA(e){','function useLocalNotebook(e){');
  const readStart=offline.indexOf('if(li&&e)return s.current=!1');
  const readEnd=offline.indexOf('if(!li){let C=setTimeout',readStart);
  if(readStart<0 || readEnd<0) throw Error('Yerel kullanım kodu bulunamadı.');
  one(previous, useCheckedNotebook.toString()+'\n'+readFailureScreen.toString()+'\n'+
    offline.slice(0,readStart)+offline.slice(readEnd)+
    'function TIA(e){return li&&e?useCheckedNotebook(e):useLocalNotebook(e)}');
  one('saveErr:n}=TIA(e)','saveErr:n,readError:blockedRead,retryRead:tryRead}=TIA(e)');
  one('openLegal:t};if(!A)return','openLegal:t};if(blockedRead)return readFailureScreen(tryRead);if(!A)return');
};
