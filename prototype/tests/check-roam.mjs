import {base} from './server.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]})
try{
 for(const width of process.env.RECORD?[960]:[960,390]){
  const phone=width===390
  const page=await browser.newPage({hasTouch:true,viewport:{width,height:phone?844:600},reducedMotion:phone?'reduce':'no-preference'})
  page.setDefaultTimeout(6500)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message); console.log(e.message)})
  page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
  const shot=name=>page.screenshot({path:'/tmp/roam'+width+name+'.jpg',quality:93})
  const press=key=>page.keyboard.press(key)
  const wait=selector=>page.locator(selector).waitFor()
  if(process.env.RECORD){
   await page.clock.install({time:new Date('2026-01-01T00:00:00Z')})
   await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  }
  await page.goto(base+'/?office=roam#hybrid')
  if(process.env.RECORD){
   for(let i=0;i<30;i++){await page.clock.fastForward(20);await page.waitForTimeout(50)}
   await wait('.office-roam')
   for(let i=0;i<240;i++){
    if(i===12||i===194)await page.keyboard.down('w')
    if(i===43||i===233)await page.keyboard.up('w')
    if(i===59)await press('f')
    if(i===108)await press('2')
    if(i===137||i===185)await press('Enter')
    await page.clock.fastForward(50)
    await shot('frame'+i)
   }
   assert.deepEqual(errors,[])
   break
  }
  await wait('.office-roam')
  await press('f')
  await page.waitForTimeout(350)
  await shot('start')
  assert.equal(await page.locator('.office-talk').count(),0)
  await page.keyboard.down('w')
  await wait('[data-near=bronya]')
  await page.waitForTimeout(320)
  await page.keyboard.up('w')
  await page.waitForTimeout(150)
  await shot('near')
  for(let i=0;i<3;i++){
   if(phone)await page.locator('.office-action button').tap()
   else await press('f')
   await wait('.office-replies')
   assert.equal(await page.locator('.office-replies button').count(),3)
   await page.waitForTimeout(150)
   if(!i)await shot('talk')
   if(phone)await page.locator('.office-replies button').nth(i).tap()
   else await press(String(i+1))
   await wait('.office-next')
   if(!phone)await press('Enter')
   await press('Enter')
   await page.locator('.office-caption p').filter({hasText:['Simpan','mesin kopi','mikrofon'][i]}).waitFor()
   if(!i)await shot('reply')
   if(i===2){
    if(!phone)await press('Enter')
    await press('Enter')
   }else await press('Escape')
   await wait('.office-roam')
  }
  await page.keyboard.down('s')
  await wait('[data-near=aisle]')
  await page.keyboard.up('s')
  await page.keyboard.down('w')
  await wait('[data-near=meeting]')
  // Continue to the back wall before turning, clear of MEI's new desk.
  await page.waitForTimeout(2700)
  await page.keyboard.up('w')
  await page.keyboard.down('d')
  await wait('[data-near=coffee]')
  await page.keyboard.up('d')
  await shot('coffee')
  assert.deepEqual(errors,[])
  await page.close()
  console.log(width,'ok')
 }
}finally{await browser.close()}
