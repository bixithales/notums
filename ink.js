/* Kısmi silgi. Clip the centre line against the swept disk, then keep the
   remaining stroke fragments as editable, pressure-aware Excalidraw elements. */
window.UniInk=(()=>{
 const limit=(v,a,b)=>Math.max(a,Math.min(b,v))
 const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
 const interpolate=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
 function range(p,q,a,b,r){
  const vx=q[0]-p[0],vy=q[1]-p[1],v2=vx*vx+vy*vy
  let low=2,high=-1
  function include(l,h){if(l<=h&&h>=0&&l<=1){low=Math.min(low,Math.max(0,l));high=Math.max(high,Math.min(1,h))}}
  function disk(center){
   const x=p[0]-center[0],y=p[1]-center[1],d=x*vx+y*vy
   if(v2<1e-12){if(x*x+y*y<=r*r)include(0,1);return}
   const det=d*d-v2*(x*x+y*y-r*r)
   if(det<0)return
   const span=Math.sqrt(det);include((-d-span)/v2,(-d+span)/v2)
  }
  disk(a)
  const length=len(a,b)
  if(length>1e-6){
   disk(b)
   const ux=(b[0]-a[0])/length,uy=(b[1]-a[1])/length
   let start=0,stop=1
   function slab(origin,delta,min,max){
    if(Math.abs(delta)<1e-10){if(origin<min||origin>max)stop=-1;return}
    const x=(min-origin)/delta,y=(max-origin)/delta
    start=Math.max(start,Math.min(x,y));stop=Math.min(stop,Math.max(x,y))
   }
   const x=p[0]-a[0],y=p[1]-a[1]
   slab(x*ux+y*uy,vx*ux+vy*uy,0,length)
   slab(y*ux-x*uy,vy*ux-vx*uy,-r,r)
   include(start,stop)
  }
  return low<=high?[low,high]:null
 }
 function box(points){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for(const [x,y]of points){left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom)}
  return {left,top,right,bottom}
 }
 const overlaps=(s,a,b,r)=>!(s.right<Math.min(a[0],b[0])-r||s.left>Math.max(a[0],b[0])+r||s.bottom<Math.min(a[1],b[1])-r||s.top>Math.max(a[1],b[1])+r)
 function stroke(e){
  if(e.isDeleted||e.locked||!e.points?.length||e.groupIds?.length&&e.boundElements?.length)return
  if(e.type!=='freedraw'&&!(e.type==='line'&&!e.startBinding&&!e.endBinding&&!e.boundElements?.length&&e.backgroundColor==='transparent'&&len(e.points[0],e.points.at(-1))>1))return
  const {left,right,top,bottom}=box(e.points),mx=(left+right)/2,my=(top+bottom)/2,c=Math.cos(e.angle),s=Math.sin(e.angle)
  const pts=e.points.map(([x,y],i)=>[e.x+mx+(x-mx)*c-(y-my)*s,e.y+my+(x-mx)*s+(y-my)*c,e.pressures?.[i]??.5])
  if(pts.length===1)pts.push(pts[0].slice())
  return {pts,bounds:box(pts),e}
 }
 function cut(item,a,b,distance){
  const {pts,e}=item
  // The marker has flat ends. Only round ends need extra clearance.
  const radius=distance+(e.customData?.inkTip==='marker'?0:e.type==='freedraw'?2.125:.5)*e.strokeWidth
  if(!overlaps(item.bounds,a,b,radius))return null
  let batch=[],out=[],hit=false
  const finish=()=>{if(batch.length>1)out.push(batch);batch=[]}
  for(let i=1;i<pts.length;i++){
   const p=pts[i-1],q=pts[i],part=range(p,q,a,b,radius)
   if(!batch.length)batch.push(p)
   if(!part){batch.push(q);continue}
   hit=true
   if(part[0]>1e-6)batch.push(interpolate(p,q,part[0]))
   finish()
   if(part[1]<1-1e-6)batch.push(interpolate(p,q,part[1]),q)
  }
  if(!hit)return null
  finish()
  return out.map((pts,i)=>{
   const [x,y]=pts[0],points=pts.map(p=>[p[0]-x,p[1]-y]),bounds=box(pts)
   const n={...e,x,y,points,angle:0,width:bounds.right-bounds.left,height:bounds.bottom-bounds.top,version:e.version+1,versionNonce:Math.floor(Math.random()*2147483647),updated:Date.now()}
   if(i){n.id=crypto.randomUUID?.()||('cut'+Date.now()+Math.random().toString(36).slice(2));n.index=null;n.boundElements=null}
   if(e.type==='freedraw'){n.pressures=e.simulatePressure?[]:pts.map(p=>p[2]);n.lastCommittedPoint=points.at(-1)}
   else n.lastCommittedPoint=null
   return {pts,bounds,e:n}
  })
 }
 function eraser(api,body,settings){
  const controller=new AbortController()
  const on=(target,key,fn)=>target.addEventListener(key,fn,{capture:true,passive:false,signal:controller.signal})
  const ring=document.createElement('div');ring.className='in-ring';ring.hidden=true;body.append(ring)
  let job,frame=0
  const point=(e,v)=>[(e.clientX-v.offsetLeft)/v.zoom.value-v.scrollX,(e.clientY-v.offsetTop)/v.zoom.value-v.scrollY]
  const enabled=()=>settings.current.partial&&!api.getAppState().viewModeEnabled&&api.getAppState().activeTool.type==='eraser'
  const cursor=e=>{
   const d=settings.current.diameter,v=api.getAppState()
   ring.style.width=ring.style.height=d+'px'
   ring.style.transform='translate('+(e.clientX-v.offsetLeft-d/2)+'px,'+(e.clientY-v.offsetTop-d/2)+'px)'
   ring.hidden=false
  }
  function render(final){
   if(!job?.dirty)return
   const elements=[]
   for(const row of job.rows){
    if(row.parts)for(const part of row.parts)elements.push(part.e)
    else elements.push(row.original)
   }
   if(final)api.inkCommit()
   api.updateScene({elements})
  }
  function sweep(e){
   const end=point(e,job.view),start=job.last||end
   job.last=end
   for(const row of job.rows){
    if(!row.parts)continue
    const original=row.parts
    let next
    for(let i=0;i<original.length;i++){
     const piece=original[i],parts=cut(piece,start,end,job.radius)
     if(parts){
      next??=original.slice(0,i);next.push(...parts)
     }else if(next)next.push(piece)
    }
    if(next){row.parts=next;job.dirty=true;job.changed=true}
   }
  }
  const stop=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
  on(body,'pointerdown',e=>{
   if(job||!enabled()||!e.target.matches('canvas.interactive')||e.button!==0)return
   stop(e)
   const view=api.getAppState()
   const radius=settings.current.diameter/(2*view.zoom.value)
   const corner=[-view.scrollX,-view.scrollY],far=[corner[0]+view.width/view.zoom.value,corner[1]+view.height/view.zoom.value]
   job={id:e.pointerId,view,radius,rows:api.getSceneElementsIncludingDeleted().map(original=>{
    const {x,y,width,height,angle,strokeWidth}=original
    // Unrotated strokes start anywhere inside their bounding box.
    if(!angle&&!overlaps({left:x-width,right:x+width,top:y-height,bottom:y+height},corner,far,radius+strokeWidth*3))return {original}
    const path=stroke(original)
    return {original,parts:path?[path]:null}
   })}
   try{e.target.setPointerCapture(e.pointerId)}catch{}
   cursor(e);sweep(e)
   frame=requestAnimationFrame(()=>{frame=0;render(false)})
  })
  on(body,'pointermove',e=>{
   if(!job){if(enabled()&&e.target.matches('canvas.interactive')&&e.pointerType!=='touch')cursor(e);else ring.hidden=true;return}
   if(e.pointerId!==job.id)return
   stop(e);cursor(e)
   const samples=e.getCoalescedEvents?.()
   if(samples?.length)for(const sample of samples)sweep(sample)
   else sweep(e)
   if(job.changed&&!frame)frame=requestAnimationFrame(()=>{frame=0;render(false);if(job)job.changed=false})
  })
  function finish(e){
   if(!job||e&&job.id!==e.pointerId)return
   if(e){stop(e);if(e.type==='pointerup')sweep(e)}
   cancelAnimationFrame(frame);frame=0
   render(true);job=null;ring.hidden=true
  }
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])on(body,kind,finish)
  on(body,'pointerleave',()=>{ring.hidden=true})
  on(window,'blur',e=>{if(e.target===window)finish()})
  return ()=>{cancelAnimationFrame(frame);controller.abort();ring.remove()}
 }

 function style(e,base){
  const k=e.customData?.inkTip
  if(!k)return base
  const even={...base,thinning:0,smoothing:.38,streamline:.28}
  if(k==='fine')return even
  if(k==='marker')return {...even,start:{cap:false},end:{cap:false},streamline:.47}
  if(k==='brush')return {...base,thinning:.87,smoothing:.64,streamline:.62,start:{taper:base.size*.36},end:{taper:base.size*.85}}
  if(k==='ink')return {...base,thinning:.53,streamline:.38,smoothing:.48}
  return base
 }
 const defaults={
  classic:{color:'#1e1e1e',size:8.5,opacity:100},
  fine:{color:'#202b30',size:4,opacity:100},ink:{color:'#254485',size:6,opacity:100},
  brush:{color:'#7755a3',size:12,opacity:100},marker:{color:'#ffca28',size:36,opacity:42},
  tip:'classic',partial:true,diameter:26
 }
 const names={classic:'Klasik',fine:'İnce uç',ink:'Dolma kalem',brush:'Fırça',marker:'Fosforlu kalem'}
 const storeKey='uniquenot.kalem.v1'
 function load(){
  let value
  try{value=JSON.parse(localStorage.getItem(storeKey))}catch{}
  if(!value)return defaults
  const v={...defaults}
  for(const t of Object.keys(names)){
   const a=value[t]
   if(a&&/^#[0-9a-f]{6}$/i.test(a.color)&&a.size>=1&&a.size<=(t==='marker'?80:24)&&a.opacity>=0&&a.opacity<=100)v[t]=a
  }
  if(Object.hasOwn(names,value.tip))v.tip=value.tip
  if(typeof value.partial==='boolean')v.partial=value.partial
  if(value.diameter>=6&&value.diameter<=80)v.diameter=value.diameter
  return v
 }
 // The normal Excalidraw state remains authoritative for color, width and opacity.
 // Keep the settings for shapes separate so a highlighter never changes a rectangle.
 function connect(app,api,body,R){
  const settings={current:load()}
  const h=R.createElement
  let drawing=false,previous=null
  const write=changes=>{
   settings.current={...settings.current,...changes}
   try{localStorage.setItem(storeKey,JSON.stringify(settings.current))}catch{}
  }
  const values=s=>({currentItemStrokeColor:s.currentItemStrokeColor,currentItemOpacity:s.currentItemOpacity,currentItemStrokeWidth:s.currentItemStrokeWidth})
  const restore=()=>{
   const prefs=settings.current,n=prefs[prefs.tip]
   app.setState({currentItemStrokeColor:n.color,currentItemOpacity:n.opacity,currentItemStrokeWidth:n.size/4.25})
  }
  const cursor=()=>body.classList.toggle('in-erase',settings.current.partial&&!api.getAppState().viewModeEnabled&&api.getAppState().activeTool.type==='eraser')
  const sync=()=>{
   const s=api.getAppState()
   if(s.isLoading)return
   const free=s.activeTool.type==='freedraw'
   cursor()
   if(free!==drawing){
    drawing=free
    if(free){previous=values(s);restore()}
    else if(previous){app.setState(previous);previous=null}
    return
   }
   if(!drawing)return
   const prefs=settings.current,k=prefs.tip,n=prefs[k]
   const color=s.currentItemStrokeColor,opacity=s.currentItemOpacity,size=s.currentItemStrokeWidth*4.25
   if(color!==n.color||opacity!==n.opacity||Math.abs(size-n.size)>1e-6)write({[k]:{color,opacity,size}})
  }
  const paths={
   classic:'M2 14C5 14 6 3 9 4s-3 12 1 12c2 0 4-6 5-6 1 0 0 4 3 3',
   fine:'M4 16l.7-3.8L14 3a1.4 1.4 0 0 1 2 2l-9.3 9.3L4 16ZM12 5l2 2M9 16h7',
   ink:'M3 17l2-9 7-2 2 2-2 7-9 2Zm0 0 5.5-5.5M11 5l2-2 4 4-2 2M9.8 10a1.2 1.2 0 1 1-1.7 1.7A1.2 1.2 0 0 1 9.8 10Z',
   brush:'M7 11c2-3 8-9 10-8s-5 9-7 10m-3-2c-4 0-2 4-5 6 4 0 8 0 8-4l-3-2Z',
   marker:'M5 10l8-8 5 5-8 8-5-5ZM6 11l-3 3 3 1 2-2M2 18h15'
  }
  const icon=k=>h('svg',{viewBox:'0 0 20 20',width:19,height:19,fill:'none',stroke:'currentColor',strokeWidth:1.45,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[k]}))
  function Options({kind,view}){
   const [,refresh]=R.useReducer(n=>n+1,0)
   const pref=settings.current,tip=pref.tip
   const choice=(key,label,selected,fn,child)=>h('label',{key,className:selected?'active':'',title:label},
    h('input',{type:'radio',name:'paper-'+kind,'aria-label':label,checked:selected,onChange:()=>{fn();refresh()}}),child)
   const slider=(label,value,min,max,step,action,suffix='')=>h('div',{className:'uni-ink-range'},
    h('input',{type:'range',className:'range-input','aria-label':label,min,max,step,value,style:{'--ink-progress':(value-min)*100/(max-min)+'%'},onChange:e=>action(+e.target.value)}),
    h('output',null,Number(value.toFixed(2)).toLocaleString('tr-TR')+suffix))
   if(kind==='tip')return h('fieldset',{className:'uni-ink-tip'},
    h('legend',null,'Kalem · '+names[tip]),
    h('div',{className:'buttonList'},Object.entries(names).map(([k,label])=>
     choice(k,label,k===tip,()=>{write({tip:k});restore()},icon(k)))))
   if(kind==='size')return slider('Kalem kalınlığı',view.currentItemStrokeWidth*4.25,1,tip==='marker'?80:24,.25,v=>app.setState({currentItemStrokeWidth:v/4.25}))
   return h('div',{className:'panelColumn uni-ink-eraser'},
    h('fieldset',null,h('legend',null,'Silgi'),
     h('div',{className:'buttonList'},[true,false].map(partial=>
      choice(String(partial),partial?'Kısmi silgi':'Tam silgi',pref.partial===partial,()=>{write({partial});cursor()},partial?'Kısmi':'Tam')))),
    pref.partial&&h('fieldset',null,h('legend',null,'Silgi çapı'),
     slider('Silgi çapı',pref.diameter,6,80,1,v=>{write({diameter:v});refresh()},' px')))
  }
  const controller={
   stamp(e){
    const k=settings.current.tip
    if(k!=='classic')e.customData={...e.customData,inkTip:k}
   },
   render:(kind,view)=>h(Options,{kind,view,key:kind})
  }
  app.paperInk=controller
  const stop=eraser(api,body,settings),off=api.onChange(sync)
  sync()
  return ()=>{off?.();stop();body.classList.remove('in-erase');if(app.paperInk===controller)delete app.paperInk}
 }
 return {connect,style}
})()
