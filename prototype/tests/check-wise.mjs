import {base} from './server.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]})
try{
 const mobile=!!process.env.MOBILE
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:960,height:600}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const duo=!!process.env.DUO
 const partner=duo?page.waitForResponse(r=>r.url().endsWith('bronya-office.glb')):null
 const model=page.waitForResponse(r=>r.url().endsWith('wise-office.glb'))
 await page.clock.install({time:new Date('2026-01-01T00:00:00Z')})
 await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
 await page.goto(base+'/?office='+(duo?'duo':'wise')+'#hybrid')
 for(let i=0;i<10;i++)await page.clock.fastForward(16)
 assert.ok((await model).ok())
 if(partner){
   const response=await partner
   assert.ok(response.ok())
   const bytes=await response.body()
   const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
   const tracks=gltf.animations.flatMap(a=>a.channels.map(c=>gltf.nodes[c.target.node].name))
   for(const name of ['LThigh','RShin','Spine','LElbow','RHand','LDigit0','RDigit3','Ponytail','Ends','Part15','Part22'])assert.ok(tracks.includes(name),name)
   assert.equal(gltf.skins[0].joints.length,26)
 }
 await page.locator('.sim[data-render="3d"]').waitFor({timeout:10000})
 await page.waitForTimeout(650)
 for(let i=0;i<4;i++)await page.clock.fastForward(16)
 for(let i=0;i<(duo?480:160);i++){
   await page.clock.fastForward(50)
   if(duo&&[240,290,350,420].includes(i))assert.equal(await page.locator('.duo-talk strong').textContent(),i===240||i===350?'Bronya':'Vian')
   if(process.env.RECORD||i%10===0)await page.screenshot({path:(mobile?'/tmp/mobileduo':duo?'/tmp/talk':'/tmp/wiseoffice')+i+'.jpg',quality:94})
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
