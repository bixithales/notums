// Read ZIP directories locally. Only decompress a selected member, never extract paths to disk.
window.NotArchive=(()=>{
 const MB=1024*1024, formats=/\.(pdf|png|jpe?g|webp|md|markdown|txt|html?|excalidraw)$/i
 const utf=new TextDecoder('utf-8',{fatal:true})
 const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let j=0;j<8;j++)n=n&1?0xedb88320^(n>>>1):n>>>1
  return n
 })
 function check(ok,msg='ZIP açılamadı. Arşivi yeniden dışa aktar.'){if(!ok)throw Error(msg)}
 const crc=bytes=>{
  let sum=0xffffffff
  for(const b of bytes)sum=crcTable[(sum^b)&255]^(sum>>>8)
  return (sum^0xffffffff)>>>0
 }
 async function unzip(blob,method,size,checksum){
  const output=new Uint8Array(size)
  let offset=0,stream=blob.stream()
  if(method===8){
   try{stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))}
   catch{throw Error('Bu tarayıcı ZIP açamıyor. Arşivi cihazında açıp dosyaları seç.')}
  }
  const reader=stream.getReader()
  try{
   for(;;){
    const {done,value}=await reader.read()
    if(done)break
    check(offset+value.length<=size)
    output.set(value,offset);offset+=value.length
   }
  }finally{await reader.cancel().catch(()=>{})}
  check(offset===size&&crc(output)===checksum,'Arşivdeki dosya bozuk veya eksik.')
  return output
 }
 async function directory(file,add){
  const tail=new DataView(await file.slice(-65557).arrayBuffer())
  let k=tail.byteLength-22
  for(;k>=0;k--)if(tail.getUint32(k,true)===0x06054b50&&k+22+tail.getUint16(k+20,true)===tail.byteLength)break
  check(k>=0&&tail.getUint32(k+4,true)===0)
  const count=tail.getUint16(k+10,true),length=tail.getUint32(k+12,true),start=tail.getUint32(k+16,true)
  check(count<=2000&&length<=4*MB&&start+length<=file.size,'Arşiv çok büyük veya ZIP64 biçiminde. Daha küçük gruplara ayır.')
  const dir=new DataView(await file.slice(start,start+length).arrayBuffer())
  let i=0
  for(let j=0;j<count;j++){
   check(i+46<=length&&dir.getUint32(i,true)===0x02014b50)
   const word=n=>dir.getUint16(i+n,true),int=n=>dir.getUint32(i+n,true)
   const flags=word(8),method=word(10),checksum=int(16),packed=int(20),size=int(24),nameLength=word(28),offset=int(42)
   const next=i+46+nameLength+word(30)+word(32)
   check(next<=length&&nameLength<=1024)
   const bytes=new Uint8Array(dir.buffer,i+46,nameLength)
   let path
   try{path=utf.decode(bytes)}catch{path=new TextDecoder('windows-1254').decode(bytes)}
   i=next
   if(path.endsWith('/'))continue
   const problem=flags&1?'Şifreli ZIP dosyası':[0,8].includes(method)?'':'Sıkıştırma biçimi desteklenmiyor'
   add(path,size,async()=>{
    check(offset+30<=start)
    const header=new DataView(await file.slice(offset,offset+30).arrayBuffer())
    check(header.getUint32(0,true)===0x04034b50&&header.getUint16(8,true)===method)
    const pos=offset+30+header.getUint16(26,true)+header.getUint16(28,true)
    check(pos+packed<=start)
    return unzip(file.slice(pos,pos+packed),method,size,checksum)
   },problem)
  }
 }
 async function list(files){
  check(files.length<=500&&files.reduce((n,f)=>n+f.size,0)<=250*MB,'Tek seferde en fazla 500 dosya ve 250 MB seç.')
  const entries=[]
  let total=0
  function add(raw,size,bytes,problem=''){
   const path=raw.normalize('NFC').replaceAll('\\','/').replace(/^(\.\/)+/,'')
   const parts=path.split('/'),name=parts.pop()
   if(!name||name.startsWith('.')||parts.includes('__MACOSX'))return
   if(parts.some(p=>!p||p==='..'||p==='.')||/^[a-z]:|[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/i.test(path))problem='Geçersiz dosya yolu'
   if(!formats.test(name))problem=/\.(note|goodnotes|ntb|one|sdocx)$/i.test(name)?'Önce PDF olarak dışa aktar':'Desteklenmeyen dosya türü'
   if(!size||size>80*MB)problem='Dosya boş veya 80 MB üzerinde'
   if(!problem)total+=size
   check(entries.length<1000&&total<=500*MB,'Açılmış arşiv 500 MB veya 1.000 dosya sınırını aşıyor. Parçalara ayır.')
   entries.push({path,name,parts,size,problem,bytes,ext:name.split('.').pop().toLowerCase(),title:name.replace(/\.[^.]+$/,'')||name})
  }
  for(const file of files){
   if(/\.zip$/i.test(file.name))await directory(file,add)
   else add(file.webkitRelativePath||file.name,file.size,async()=>new Uint8Array(await file.arrayBuffer()))
  }
  check(entries.length,'Arşivde dosya bulunamadı.')
  return entries.sort((a,b)=>a.path.localeCompare(b.path,'tr',{numeric:true}))
 }
 return {list}
})()
