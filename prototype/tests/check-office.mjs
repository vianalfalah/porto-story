import {base} from './server.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal']})
try{
for(const width of [1200,390]){
 const page=await browser.newPage({hasTouch:true,viewport:{width,height:width===390?844:750},reducedMotion:width===390?'reduce':'no-preference'})
 page.on('pageerror',e=>console.error(e))
 await page.addInitScript(lang=>localStorage.setItem('life-in-levels-language',lang),width===390?'en':'id')
 await page.goto(base+'/?office=3d#hybrid')
 const wait=selector=>page.locator(selector).waitFor({timeout:55000})
 const shot=name=>page.screenshot({path:'/tmp/'+name+width+'.jpg'})
 await wait('.office-roam')
 await page.waitForTimeout(400)
 await shot('walk')
 if(width===390)await page.locator('.office-action button').tap()
 else await page.keyboard.press('f')
 await wait('.office-replies')
 await page.waitForTimeout(450)
 await shot('talk')
 assert.equal(await page.locator('.office-replies button').count(),2)
 await page.locator('.office-replies button').nth(1).click()
 await wait('.office-next')
 await page.keyboard.press('ArrowLeft')
 await wait('.office-replies')
 await page.keyboard.press('1')
 while(await page.locator('.office-next').count()){await page.keyboard.press('Enter');await page.waitForTimeout(150)}
 await wait('.office-roam')
 await page.keyboard.down('w')
 await page.waitForTimeout(280)
 await page.keyboard.up('w')
 const pad=await page.locator('.office-pad button').last().boundingBox()
 await page.mouse.move(pad.x+20,pad.y+20)
 await page.mouse.down()
 await wait('[data-near=desk]')
 await page.mouse.up()
 await page.locator('.office-action button').click()
 await wait('[data-shot="17"]')
 await page.waitForTimeout(800)
 await shot('desk')
 if(width===390){
   await wait('[data-shot="56"]')
   assert.match(await page.locator('.departure').innerText(),/PHK/)
 }
 console.log(width,'ok')
 await page.close()
}
}finally{await browser.close()}
