import {base} from './server.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]})
try{
 const page=await browser.newPage({viewport:process.env.MOBILE?{width:390,height:844}:{width:960,height:600}})
 const errors=[],assets=[],sizes=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,200))})
 page.on('response',r=>{if(r.url().endsWith('.glb'))sizes.push(r.body().then(b=>b.length))})
 page.on('request',r=>{if(r.url().includes('.glb'))assets.push(r.url())})
 page.setDefaultTimeout(9000)
 await page.clock.install({time:new Date('2026-01-01T00:00:00Z')})
 await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
 const tick=async n=>{for(let i=0;i<n;i++)await page.clock.fastForward(50)}
 await page.goto(base+'/#hybrid')
 await tick(12)
 await page.locator('.work-day').waitFor()
 await page.waitForTimeout(350)
 const shot=id=>page.screenshot({path:(process.env.MOBILE?'/tmp/mobilecast-':'/tmp/cast-')+id+'.jpg',quality:95})
 await shot('story')
 assert.equal(assets.length,0)
 await page.locator('.office-modes a').last().click()
 await tick(18)
 await page.locator('.office-roam').waitFor()
 await tick(5)
 await shot('start')
 const variant=process.env.MOBILE?'mobile':'standard'
 for(const name of ['wise-office','bronya-office','wise','welt','yanagi','mei','kafka','moonlit','alexandrina']){
   assert.ok(assets.some(url=>url.endsWith('/office/'+variant+'/'+name+'.glb')),name)
 }
 const pad=page.locator('.office-pad')
 const action=page.locator('.office-action')
 const [left,right]=await Promise.all([pad.boundingBox(),action.boundingBox()])
 assert.ok(left.x+left.width<=right.x&&right.x+right.width<=page.viewportSize().width)
 await page.mouse.move(128,240)
 await page.mouse.down()
 await page.mouse.move(258,240,{steps:5})
 await tick(2)
 await shot('orbit')
 await page.mouse.move(128,240,{steps:5})
 await page.mouse.up()
 assert.match(await page.locator('.team-count').textContent(),/0\/5/)
 if(!process.env.RELEASE){
   const cycles=await page.evaluate(async()=>{
     const {officeWalk,desks}=await import('/src/office/officeWalk.ts')
     const game=officeWalk(true)
     const ids=Object.keys(desks)
     for(const id of ids)game.actors.add(id)
     for(const name of ['kafka','moonlit','alexandrina'])game.actors.add(name)
     let meeting=false,lean=false,coffee=false
     const phases=Object.fromEntries(ids.map(id=>[id,new Set()]))
     game.step(.05,true)
     for(let i=0;i<1200;i++){
       game.step(.05)
       meeting||=game.player.npcs.bronya.z< -2
       coffee||=game.player.npcs.alexandrina.z>3.2
       lean||=game.player.npcs.kafka.clip>16
       for(const id of ids){
         const {x,z,clip,chair,time}=game.player.npcs[id]
         if(i===0&&time!==.05)throw Error('Reduced motion moved '+id)
         if(clip>=11.55&&(Math.abs(x-desks[id].x)>.01||Math.abs(z-desks[id].z-(id==="mei"?-chair:chair))>.01))throw Error('Seat mismatch '+id)
         phases[id].add(clip>=11.55?'type':clip>=9?'sit':clip>=8?'walk':'idle')
       }
     }
     if(!meeting||!lean||!coffee)throw Error('Meeting or screen review missing')
     for(const id of game.actors)if(game.player.npcs[id].time<52)throw Error('Blocked route '+id+' '+JSON.stringify(game.player.npcs))
     return ids.map(id=>phases[id].size)
   })
   assert.deepEqual(cycles,[4,4,4,4,4])
 }
 const modelBytes=(await Promise.all(sizes)).reduce((sum,size)=>sum+size,0)
 assert.equal(sizes.length,9)
 console.log(variant,modelBytes)
 assert.ok(modelBytes>0&&modelBytes<(process.env.MOBILE?5000000:8500000))
 let count=0
 async function walkTo(key,id){
  await page.keyboard.down(key)
  for(let i=0;i<90&&await page.locator('.office-roam').getAttribute('data-near')!==id;i++)await tick(1)
  assert.equal(await page.locator('.office-roam').getAttribute('data-near'),id)
  if(id==='meeting')await tick(7) // Clear the corner of Dr. MEI's desk.
  await page.keyboard.up(key)
 }
 async function visit(key,id){
  await walkTo(key,id)
  if(id==='bronya')await shot('near-bronya')
  await page.keyboard.press('f')
  await tick(65)
  await page.locator('.office-replies').waitFor()
  console.log(id,await page.locator('.office-caption strong').textContent())
  await shot(id)
  await page.keyboard.press('1')
  await page.locator('.office-next').waitFor()
  await page.keyboard.press('Escape')
  await page.locator('.office-roam').waitFor()
  assert.match(await page.locator('.team-count').textContent(),new RegExp(++count+'/5'))
 }
 await visit('a','yanagi')
 await visit('a','welt')
 await visit('d','wise')
 await page.keyboard.down('a');await tick(23);await page.keyboard.up('a')
 await visit('w','bronya')
 await walkTo('w','meeting')
 await visit('d','mei')
 await shot('finish')
 await page.keyboard.press("f")
 await tick(65)
 await page.keyboard.press("2")
 await page.locator(".office-next").waitFor()
 await page.keyboard.press("Escape")
 await page.locator(".office-roam").waitFor()
 assert.match(await page.locator(".team-count").textContent(),/5\/5/)
 await page.locator('.office-modes a').first().click()
 await tick(12)
 await page.locator('.work-day').waitFor()
 assert.deepEqual(errors,[])
}finally{await browser.close()}
