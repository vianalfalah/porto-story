import {pack} from 'gltfpack'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'

// Keep the editable models outside public. Only ship these nine characters.
const names=['wise-office','bronya-office','wise','yanagi','welt','mei','kafka','alexandrina','moonlit']
const align=n=>Math.ceil(n/4)*4
const metadata=b=>JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
async function webp(glb,size,quality,credit){
 const doc=metadata(glb)
 if(credit)doc.asset.copyright=credit
 const source=glb.subarray(28+glb.readUInt32LE(12))
 const images=new Map(doc.images.map(im=>[im.bufferView,im]))
 // Repack both ordinary and meshopt-compressed ranges, leaving the virtual decode buffer intact.
 const ranges=doc.bufferViews.flatMap((view,i)=>view.buffer===0?[[view,images.get(i)]]:[[view.extensions.EXT_meshopt_compression]])
 const chunks=[]
 let offset=0
 for(const [range,image] of ranges){
   assert.equal(range.buffer,0)
   const start=range.byteOffset||0
   let bytes=source.subarray(start,start+range.byteLength)
   if(image){
     bytes=await sharp(bytes).resize(size,size,{fit:'inside',withoutEnlargement:true}).webp({quality}).toBuffer()
     image.mimeType='image/webp'
   }
   range.byteOffset=offset
   range.byteLength=bytes.length
   chunks.push(bytes,Buffer.alloc(align(bytes.length)-bytes.length))
   offset+=align(bytes.length)
 }
 doc.buffers[0].byteLength=offset
 for(const tex of doc.textures){
   tex.extensions={...tex.extensions,EXT_texture_webp:{source:tex.source}}
   delete tex.source
 }
 for(const list of [doc.extensionsUsed,doc.extensionsRequired])list.push('EXT_texture_webp')
 const json=Buffer.from(JSON.stringify(doc))
 const header=Buffer.alloc(28+align(json.length),32)
 glb.copy(header,0,0,20)
 header.writeUInt32LE(header.length+offset,8)
 header.writeUInt32LE(align(json.length),12)
 json.copy(header,20)
 header.writeUInt32LE(offset,header.length-8)
 header.writeUInt32LE(0x004e4942,header.length-4)
 return Buffer.concat([header,...chunks])
}
for(const preset of ['mobile','standard'])mkdirSync('public/office/'+preset,{recursive:true})
for(const name of names){
 const input='../local/office/'+name+'.glb'
 const original=readFileSync(input)
 const source=metadata(original)
 const sizes=[original.length]
 for(const preset of ['mobile','standard']){
   const small=preset==='mobile'
   let packed
   await pack(['-i',input,'-o','result.glb','-cc','-ce','ext','-kn','-km','-ke','-vpf','-af','0',...(small?['-si','0.72','-se','0.002']:[])],{
     read:()=>original,write:(_,bytes)=>{packed=Buffer.from(bytes)}
   })
   const result=await webp(packed,small?768:1536,small?78:88,source.asset.copyright)
   const doc=metadata(result)
   assert.ok(doc.animations.length&&doc.skins.length&&result.length<original.length)
   assert.equal(doc.images.length,source.images.length)
   writeFileSync('public/office/'+preset+'/'+name+'.glb',result)
   sizes.push(result.length)
 }
 console.log(name,...sizes)
}
