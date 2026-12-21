import {base} from './server.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]})
try{
 await Promise.all([1280,390].map(async width=>{
  const page=await browser.newPage({viewport:{width,height:width===390?844:800},reducedMotion:width===390?'reduce':'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(lang=>localStorage.setItem('life-in-levels-language',lang),width===390?'en':'id')
  await page.goto(base+'/#hybrid')
  await page.locator('.sim[data-render="3d"]').waitFor()
  for(const [shot,delay] of [[5,2300],[10.5,3900],[17,1300],[23,2200],[29,2600],[35,2200],[41,3100],[49,3700],[56,1200]]){
   await page.locator('[data-shot="'+shot+'"]').waitFor({timeout:24000})
   await page.waitForTimeout(width===390?450:delay)
   assert.equal(await page.locator('.office-roam,.office-talk,.novel').count(),0)
   await page.screenshot({path:'/tmp/cine'+width+'-'+shot+'.jpg'})
   console.log(width,shot)
  }
  assert.deepEqual(errors,[])
  await page.close()
 }))
}finally{await browser.close()}
