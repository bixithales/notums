// Reuse the app's document format. Each yielded batch is a complete, independently saved document.
window.NotPages=function({pdf,lines,width,pack,stroke,shapes}){
 const limit=10
 function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=Math.round(w);c.height=Math.round(h)
  if(!c.width||!c.height||c.width*c.height>6000000)throw Error('Sayfa boyutları desteklenmiyor.')
  const ctx=c.getContext('2d')
  ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
  return ctx
 }
 function finish(ctx,lines=[],objects=[]){
  const c=ctx.canvas,url=c.toDataURL('image/jpeg',.82),w=c.width,h=c.height
  c.width=c.height=0
  if(url.length<20)throw Error('Sayfa görsele dönüştürülemedi.')
  return {url,w,h,lines,objects}
 }
 const num=(v,d=0)=>Number.isFinite(v)?v:d
 const color=(c,d)=>/^#(?:[a-f\d]{3}|[a-f\d]{6}|[a-f\d]{8})$/i.test(c)?c:d
 function ink(points,style,pressures=[]){
  const [x,y]=points[0],xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  return stroke({...style,type:'freedraw',x,y,width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys),
   points:points.map(p=>[p[0]-x,p[1]-y]),simulatePressure:pressures.length!==points.length,pressures,roughness:0,locked:false})
 }
 function annotations(list,view){
  // Never disable PDF appearances if an annotation cannot be converted.
  if(!list.length||list.length>4000)return []
  const paths=[]
  let count=0
  for(const a of list){
   if(a.subtype!=='Ink'||!a.inkLists?.length||a.annotationFlags&35||a.noHTML||a.hasOwnCanvas)return []
   const scale=width/view.width
   const style={strokeWidth:Math.max(.6,(a.borderStyle?.width||1)*scale*view.scale),
    strokeColor:a.color?.length===3?'#'+Array.from(a.color,v=>v.toString(16).padStart(2,'0')).join(''):'#262626',opacity:Math.round(100*num(a.opacity,1))}
   for(const path of a.inkLists){
    count+=path.length
    if(path.length<2||path.length>24000||count>120000||paths.length>=5000)return []
    const points=Array.from(path,p=>view.convertToViewportPoint(p.x,p.y).map(v=>v*scale))
    if(points.some(([x,y])=>!Number.isFinite(x+y)||x<0||x>width||y<0||y>view.height*scale))return []
    paths.push(ink(points,style))
   }
  }
  return paths
 }
 async function* portable(bytes,editable,report,stop){
  const task=pdf(bytes)
  try{
   const doc=await task.promise
   if(!doc.numPages||doc.numPages>2000)throw Error('PDF’yi daha küçük belgelere böl.')
   for(let i=1;i<=doc.numPages;i++){
    if(stop())return
    report(i,doc.numPages)
    const page=await doc.getPage(i)
    const base=page.getViewport({scale:1})
    const view=page.getViewport({scale:Math.min(2,1450/base.width,2450/base.height)})
    const ctx=canvas(view.width,view.height)
    const objects=editable?annotations(await page.getAnnotations({intent:'display'}),view):[]
    await page.render({canvasContext:ctx,viewport:view,...(objects.length?{annotationMode:0}:{})}).promise
    const result=finish(ctx,await lines(page,view),objects)
    page.cleanup()
    yield result
   }
  }finally{await task.destroy()}
 }
 function* textPages(text,ext){
  if(/^html?$/.test(ext)){
   const tpl=document.createElement('template')
   tpl.innerHTML=text
   tpl.content.querySelectorAll('script,style,noscript,svg,iframe,object,template,head').forEach(el=>el.remove())
   tpl.content.querySelectorAll('p,li,div,br,h1,h2,h3,h4,h5,h6,tr,td,article,section').forEach(el=>el.append('\n'))
   text=tpl.content.textContent.replace(/\n\s*\n/g,'\n\n')
  }
  text=text.trim()
  if(!text||text.includes('\0'))throw Error('Okunabilir metin yok. UTF-8 metni veya PDF seç.')
  const ctx=canvas(1,1)
  ctx.font='29px Arial'
  let page=[]
  function paint(){
   const paper=canvas(1200,1698)
   paper.font=ctx.font;paper.fillStyle='#1e312a'
   const rows=page.map((t,i)=>{
    paper.fillText(t,84,110+i*45)
    return {t,x:84/1200,y:(81+i*45)/1698,w:paper.measureText(t).width/1200,h:30/1698}
   })
   page=[]
   return finish(paper,rows)
  }
  for(const line of text.split(/\r\n?|\n/)){
   let current=''
   for(const part of line.match(/\S{1,48}|\s+/gu)||[]){
    if(current&&ctx.measureText(current+part).width>1032){page.push(current.trimEnd());current=''}
    if(ctx.measureText(part).width<=1032)current+=part
    else for(const ch of part){
      if(ctx.measureText(current+ch).width>1032){page.push(current);current=''}
      current+=ch
     }
   }
   page.push(current.trimEnd())
   while(page.length>=34){
    const rest=page.splice(34)
    yield paint()
    page=rest
   }
  }
  if(page.length)yield paint()
 }
 function drawing(text){
  const raw=JSON.parse(text)
  const items=raw.elements?.filter(el=>!el.isDeleted)
  const unsupported=()=>{throw Error('Bu çizimi PDF veya PNG olarak dışa aktar. Yalnızca temel şekiller, metin ve kalem destekleniyor.')}
  if(raw.type!=='excalidraw'||!items?.length||items.length>5000)unsupported()
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity,pointCount=0
  for(const e of items){
   if(!['freedraw','line','arrow','ellipse','diamond','rectangle','text'].includes(e.type)
    ||![e.x,e.y,e.width,e.height].every(v=>Number.isFinite(v)&&Math.abs(v)<1e6))unsupported()
   left=Math.min(left,e.x);top=Math.min(top,e.y);right=Math.max(right,e.x+e.width);bottom=Math.max(bottom,e.y+e.height)
  }
  const scale=Math.min((width-140)/Math.max(1,right-left),2260/Math.max(1,bottom-top),3)
  const objects=items.map(e=>{
   const x=(e.x-left)*scale+70,y=(e.y-top)*scale+70
   const style={type:e.type,x,y,width:e.width*scale,height:e.height*scale,angle:num(e.angle),roughness:0,
    strokeColor:color(e.strokeColor,'#202020'),backgroundColor:color(e.backgroundColor,'transparent'),strokeWidth:Math.min(64,Math.max(.5,num(e.strokeWidth,1)*scale)),
    opacity:Math.max(0,Math.min(100,num(e.opacity,100)))}
   if(['freedraw','arrow','line'].includes(e.type)){
    if(!Array.isArray(e.points)||!e.points.length||e.points.length>24000||(pointCount+=e.points.length)>150000)unsupported()
    const points=e.points.map(([a,b])=>{
     if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a*scale)>4000||Math.abs(b*scale)>4000)unsupported()
     return [a*scale,b*scale]
    })
    if(e.type==='freedraw')return ink(points.map(([a,b])=>[a+x,b+y]),style,
      Array.isArray(e.pressures)&&e.pressures.length===points.length&&e.pressures.every(Number.isFinite)?e.pressures:[])
    style.points=points
   }
   if(e.type==='text'){
    if(typeof e.text!=='string'||e.text.length>32000)unsupported()
    style.text=e.text;style.fontSize=Math.min(600,Math.max(1,num(e.fontSize,20)*scale))
   }
   return shapes([style])[0]
  })
  return finish(canvas(1200,1698),[],objects)
 }
 async function* pages(entry,bytes,editable,report,stop){
  const ext=entry.ext
  if(ext==='pdf')yield*portable(bytes,editable,report,stop)
  else if(/^(png|jpe?g|webp)$/.test(ext)){
   const image=await createImageBitmap(new Blob([bytes]))
   try{
    const scale=Math.min(1,1450/image.width,2450/image.height)
    const ctx=canvas(image.width*scale,image.height*scale)
    ctx.drawImage(image,0,0,ctx.canvas.width,ctx.canvas.height)
    yield finish(ctx)
   }finally{image.close()}
  }else{
   if(bytes.length>(ext==='excalidraw'?8000000:500000))throw Error('Metin veya çizim çok büyük. Dosyayı böl.')
   const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
   if(ext==='excalidraw')yield drawing(text)
   else yield*textPages(text,ext)
  }
 }
 return async function* batches(entry,bytes,editable,report,stop){
  let batch=[],first=1
  async function complete(){
   const scene=await pack(batch)
   const sheets=scene.elements.slice()
   let vectors=0
   batch.forEach(({objects},i)=>{
    for(const obj of objects){scene.elements.push({...obj,y:obj.y+sheets[i].y,index:null});vectors++}
   })
   const result={scene,first,last:first+batch.length-1,vectors}
   first+=batch.length;batch=[]
   return result
  }
  for await(const page of pages(entry,bytes,editable,report,stop)){
   if(stop())return
   batch.push(page)
   if(batch.length===limit)yield await complete()
  }
  if(batch.length&&!stop())yield await complete()
 }
}
