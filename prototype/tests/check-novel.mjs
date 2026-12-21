import {base} from './server.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]})
try{
 for(const [width,height] of [[1200,750],[390,844],[320,568],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===1200?'no-preference':'reduce'})
  const errors=[]
  page.on('pageerror',error=>errors.push(error))
  await page.addInitScript(lang=>localStorage.setItem('life-in-levels-language',lang),width===390?'en':'id')
  await page.goto(base+'/?office=2d#hybrid')
  const novel=page.locator('.novel')
  await novel.waitFor()
  const next=()=>page.keyboard.press('Enter')
  if(width===1200)await next()
  await next()
  await page.locator('.novel-replies').waitFor()
  await page.screenshot({path:'/tmp/novel'+width+'.jpg'})
  await page.locator('.novel-replies button').last().tap()
  assert.equal(await novel.locator('h1').innerText(),'Vian')
  await page.keyboard.press('ArrowLeft')
  await page.locator('.novel-replies').waitFor()
  await page.keyboard.press('1')
  assert.equal(await novel.getAttribute('data-shot'),'2')
  for(let i=0;i<24&&await novel.count();i++)await next()
  await page.locator('[data-stage=departure]').waitFor()
  assert.deepEqual(errors,[])
  console.log(width,'ok')
  await page.close()
 }
}finally{await browser.close()}
