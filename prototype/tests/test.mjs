import {base} from './server.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
// Use the Mac GPU for the 3D shots so software rendering doesn't stall the story clock.
const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:[]})
try {
 await Promise.all([[1280,800],[390,844],[320,568],[768,1024],[1024,768],[844,390]].map(async ([width,height])=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'})
  page.setDefaultTimeout(12000)
  const errors=[]
  const prints=new Set()
  page.on('response',response=>{
    if(response.ok()&&response.url().includes('/time-skip/'))prints.add(response.url())
  })
  page.on('console',msg=>{
    if(msg.type()==='error'&&/shader|webgl/i.test(msg.text()))errors.push(msg.text())
  })
  page.on('pageerror',error=>{console.error(error);errors.push(error.message)})
  page.on('request',request=>{
    if(request.url()===base+'/departure/gameplay.mp4')return
    if(/\.(mp4|webm)(\?|$)/i.test(request.url()))errors.push('Unexpected video asset: '+request.url())
  })
  await page.addInitScript(()=>{
    const draw=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      if(['BENGKEL','WORKSHOP'].includes(text))window.workshopSign=text
      if(['FAMILY SHOP','TOKO KELONTONG'].includes(text))window.shopSign=text
      return draw.call(this,text,...args)
    }
  })
  await page.goto(base)
  const preview=async hash=>{
    await page.goto(base+'/#'+hash)
    await page.reload()
  }
  const collected=async (...ids)=>page.waitForFunction(levels=>{
    const {items}=JSON.parse(localStorage.getItem('life-in-levels-v1')||'{}')
    return items===levels.reduce((mask,id)=>mask|(1<<id),0)
  },ids)
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  await page.getByRole('heading',{name:'LIFE IN LEVELS'}).waitFor()
  assert.equal(await page.locator('[aria-label="Daftar lantai"],[aria-label^="Koleksi,"],[aria-label="Peta lantai"]').count(),0)
  if(width===390)assert.deepEqual(await page.evaluate(()=>performance.getEntriesByType('resource')
    .filter(r=>/\/(scenery|Simulation|OfficeNovel|Bootcamp)\.tsx?/.test(r.name)).map(r=>r.name)),[])
  const at=async target=>{
    await page.waitForFunction(i=>Math.abs(scrollY*11/(document.body.scrollHeight-innerHeight)-i)<.01,target)
    await page.waitForTimeout([0,1,2,2.5,3].includes(target)?1000:390)
  }
  const scrollToBeat=beat=>page.evaluate(x=>scrollTo(0,(document.body.scrollHeight-innerHeight)*x/11),beat)
  // Read the gold player marker relative to the pavement at each age.
  const markerHeight=(min=0,max=96)=>page.waitForFunction(([min,max])=>{
    const canvas=document.querySelector('main > canvas[lang]')
    const y=Math.round(canvas.height*.81)
    const pixels=canvas.getContext('2d').getImageData(0,y-96,canvas.width,96).data
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i]===255&&pixels[i+1]===206&&pixels[i+2]===97){
        const height=96-Math.floor(i/4/canvas.width)
        return height>=min&&height<=max&&height
      }
    }
  },[min,max],{timeout:2500}).then(value=>value.jsonValue())
  await page.waitForTimeout(480)
  await page.screenshot({path:'/tmp/judul'+width+'.png'})
  if(width===1280){
    const activity=await page.evaluate(async()=>{
      const {laptopMotion}=await import('/src/three/laptopMotion.ts')
      return Array.from({length:451},(_,i)=>laptopMotion(i/10))
    })
    const typing=activity.filter(m=>m.press>.8)
    assert.ok(typing.some(m=>m.finger<4)&&typing.some(m=>m.finger>=4))
    const game=activity.filter(m=>m.step===2)
    assert.ok(game.every(m=>m.mouse===1&&m.finger<4))
    assert.ok(game.some(m=>m.click>.5)&&game.some(m=>m.press>.8))
    for(const [i,m] of activity.entries()){
      if(m.click>.5)assert.equal(m.mouse,1)
      if(m.finger>=4&&m.press>.1)assert.equal(m.mouse,0)
      if(i&&m.mouse<1&&activity[i-1].mouse<1){
        assert.equal(m.x,activity[i-1].x)
        assert.equal(m.y,activity[i-1].y)
      }
      if(i>=370)assert.equal(m.retire,1)
    }
    const steps=await page.evaluate(async()=>{
      const {gait}=await import('/src/three/figure.ts')
      return Array.from({length:181},(_,i)=>{
        const walk=gait(i/180,9,.55)
        return [-1,1].map(side=>{
          const foot=walk.foot(side)
          return {height:foot.y,z:walk.travel*8*.55+foot.z}
        })
      })
    })
    for(const side of [0,1]){
      assert.equal(steps[0][side].z,0)
      assert.equal(steps.at(-1)[side].z,4.4)
      assert.ok(steps.some(pair=>pair[side].height>.07))
      for(let i=1;i<steps.length;i++){
        const a=steps[i-1][side],b=steps[i][side]
        if(a.height<1e-8&&b.height<1e-8)assert.ok(Math.abs(a.z-b.z)<1e-6,'Planted foot slid')
      }
    }
    const loads=await page.evaluate(async()=>{
      const {models}=await import('/src/three/officeModels.ts')
      const {keepsakes}=await import('/src/departure/keepsakes.ts')
      const m=models(),{pack}=keepsakes(m,m.person(0).root)
      const positions=[0,4,8].map(start=>[0,2,3.5].map(offset=>pack(start+offset).item.position.toArray()))
      m.dispose()
      return positions
    })
    for(const [desk,above,inside] of loads){
      assert.ok(Math.abs(desk[0])>.23&&desk[1]<0,'Item starts on desk')
      assert.ok(above[1]>0,'Item clears carton rim')
      assert.ok(Math.abs(inside[0])<.23&&inside[1]<0&&Math.abs(inside[2])<.155,'Item rests in carton')
    }
    const aisle=await page.evaluate(async()=>{
      const {liftWalk}=await import('/src/departure/departure.ts')
      return Array.from({length:1561},(_,i)=>liftWalk(20+i/60))
    })
    assert.equal(aisle[0].routeZ,1.59)
    assert.ok(aisle[7*60].routeZ<4.5,'Still approaching the reader at 27s')
    assert.ok(Math.abs(aisle.at(-1).routeZ-7.355)<1e-6)
    assert.equal(aisle.at(-1).bob,0)
    for(let i=1;i<aisle.length;i++){
      const a=aisle[i-1],b=aisle[i],time=20+i/60
      assert.ok(Math.hypot(b.routeZ-a.routeZ,b.routeX-a.routeX)<.04,'Abrupt change in walking position')
      assert.ok(Math.abs(b.y-a.y)<.003&&Math.abs(b.roll-a.roll)<.002,'Abrupt carton motion')
      if(time>=26&&time<=42.65){
        const reach=b.distance+.078*b.wide-b.z+.16
        assert.ok(b.routeZ+reach*Math.abs(Math.cos(b.turn))+.23*Math.abs(Math.sin(b.turn))<5.446,'Carton must clear reader even on narrow screens')
      }
      if(time>=30&&time<=41){
        assert.ok(Math.hypot(b.routeX-1.45,b.routeZ-4.73)<1e-6,'Must stop at reader before going through glass doors')
        assert.equal(b.slide,0)
      }
      if(b.routeZ>=4.88&&b.routeZ<=6.44)assert.ok(b.slide>.9&&Math.abs(b.routeX)<.05,'Carton must clear the open doors')
    }
    const lid=await page.evaluate(async()=>{
      const {models}=await import('/src/three/officeModels.ts')
      const {createLaptop}=await import('/src/departure/nextChapter.ts')
      const m=models(),laptop=createLaptop(m,m.person(0).root)
      const heights=[0,.5,1].map(p=>{
        laptop.open(p)
        return laptop.edge.getWorldPosition(laptop.edge.position.clone()).y
      })
      m.dispose()
      return heights
    })
    assert.ok(lid[0]<lid[1]&&lid[1]<lid[2]&&lid[2]-lid[0]>.26,'Laptop opens from flat to upright')
    // Check the pose change at fixed story positions, independent of playback speed.
    const poses=await page.evaluate(async()=>{
      const {bedroom}=await import('/src/journey/vian.ts')
      const holder=document.createElement('div'),stage=document.createElement('canvas')
      holder.append(stage)
      const room=bedroom(stage),canvas=stage.nextElementSibling
      // Leave a transparent margin so artwork can't be cut off at the texture edge.
      if(!await room.painted)throw Error('Missing anime portrait')
      const {gallery}=room
      const wall=gallery.getContext('2d').getImageData(0,0,gallery.width,gallery.height).data
      if(!wall.some((v,i)=>i%4===3&&v))throw Error('Missing wall artwork')
      for(let i=3;i<wall.length;i+=4){
        const x=(i>>2)%gallery.width
        if(wall[i]&&(x===0||x===gallery.width-1||i<4*gallery.width||i>=wall.length-4*gallery.width))
          throw Error('Clipped wall artwork')
      }
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      const screen=room.lit
      const image=screen.getContext('2d')
      image.fillStyle='#00ff00'
      // Mark the projected panel only. The canvas also contains the books and cup.
      image.fillRect(16*8,3*8,16*8,14*8)
      let previous=Infinity
      for(const focus of [4.2,4.235,4.27,4.305,4.34]){
        room.draw(focus,1000,false,-1,1,{x:.33,y:.54,scale:.1})
        const row=ctx.getImageData(0,canvas.height*.58,canvas.width,1).data
        const width=row.filter((v,i)=>i%4===1&&v===255).length
        if(!width||width>=previous)throw Error('Desk must recede continuously')
        previous=width
      }
      const samples=[4.4,4.535,4.625].map(focus=>{
        room.draw(focus,1000,false,-1,1,{x:.5,y:.5,scale:.12})
        const faceAt=x=>ctx.getImageData(canvas.width*x,canvas.height*.49,20,20).data
          .some((red,i,pixels)=>i%4===0&&red>210&&pixels[i+1]>165&&pixels[i+1]<205&&pixels[i+2]<165)
        // The cached laptop stays below eye level and clear of the sleeve.
        const greenAt=(x,y)=>ctx.getImageData(canvas.width*x,canvas.height*y,1,1).data[1]===255
        const screenOn=greenAt(.265,.58)
        if(screenOn){
          // On the bare left end the blue wall meets the front edge at row 96.
          const pixel=canvas.width/256
          const [r,,b]=ctx.getImageData(20*pixel,canvas.height/2+22*pixel,1,1).data
          if(r>=b)throw Error('Tabletop visible in the side view')
        }
        if(screenOn&&[greenAt(.25,.5),greenAt(.225,.56),greenAt(.32,.56)].some(Boolean))throw Error('Laptop too large')
        return [faceAt(.40),faceAt(.862),screenOn]
      })
      room.destroy()
      return samples
    })
    assert.deepEqual(poses,[[true,false,true],[false,false,false],[false,true,false]])
    const waitForFeet=grounded=>page.waitForFunction(onGround=>{
      const canvas=document.querySelector('canvas:not(.scenery,.university,.desk,.reflection)')
      const x=Math.round(canvas.width*.26),y=Math.round(canvas.height*.81)
      const alpha=canvas.getContext('2d').getImageData(x,y-2,1,1).data[3]
      return onGround?alpha===255:alpha<220
    },grounded,{timeout:2000})
    await page.locator('.scenery').waitFor()
    await waitForFeet(true)
    const adult=await markerHeight()
    await page.keyboard.press('Space')
    await waitForFeet(false)
    await waitForFeet(true)
    await scrollToBeat(.6)
    await at(.6)
    assert.ok(Math.abs(await markerHeight()-adult)<=4)
    assert.ok(await page.getByRole('heading',{name:'LIFE IN LEVELS'}).isVisible())
    await scrollToBeat(1)
    await at(1)
    await page.getByRole('heading',{name:'HOME SWEET HOME'}).waitFor()
    await scrollToBeat(.4)
    await at(.4)
    assert.ok(await markerHeight()<=55)
    assert.ok(await page.getByRole('heading',{name:'HOME SWEET HOME'}).isVisible())
    await scrollToBeat(0)
    await at(0)
    assert.ok(Math.abs(await markerHeight()-adult)<=4)
  }
  if(width===390){
    const session=await page.context().newCDPSession(page)
    for(let y=730;y>=100;y-=30){
      await session.send('Input.dispatchTouchEvent',{type:y===730?'touchStart':'touchMove',touchPoints:[{x:200,y}]})
    }
    await page.waitForTimeout(250)
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await page.waitForFunction(()=>scrollY>200)
    await page.mouse.wheel(0,Math.round(height*1.2)-await page.evaluate(()=>scrollY))
  }else{
    await click('English')
    if(width===1280)await page.reload()
    await page.getByRole('button',{name:'Start Adventure'}).waitFor()
    await page.getByRole('heading',{name:'LIFE IN LEVELS'}).waitFor()
    if(width===1280){
      await click('Start Adventure')
      await at(1)
      await page.getByText(/My parents ran a grocery store/).waitFor()
      await page.getByText('Floor 01 · Childhood',{exact:true}).waitFor()
      assert.equal(await page.locator('.chapter span').textContent(),'FLOOR 01')
      assert.ok(await page.getByLabel('Previous floor').isEnabled())
      await page.waitForFunction(()=>window.shopSign==='FAMILY SHOP'&&window.workshopSign==='WORKSHOP')
      await click('Head to school')
      await at(2)
      await page.getByText(/primary school close to home/).waitFor()
      await page.getByRole('heading',{name:'FIRST LESSON'}).waitFor()
      await page.getByText('Floor 02 · SD · 2006–2012',{exact:true}).waitFor()
      await click('SMP')
      await at(2.5)
      await page.getByText(/moved into a dorm/).waitFor()
      await page.getByRole('heading',{name:'DORM SCHOOL'}).waitFor()
      await click('SMK')
      await at(3)
      await page.getByText(/study computer engineering.*motorcycle mechanics/).waitFor()
      await page.getByRole('heading',{name:'VOCATIONAL SCHOOL'}).waitFor()
      // A direct return should animate through intermediate heights.
      await click('SD')
      await markerHeight(65,73)
      await at(2)
      await page.getByRole('heading',{name:'FIRST LESSON'}).waitFor()
      await click('Vian Alfalah, Home')
      await at(0)
    }
    await click('Bahasa Indonesia')
    await click('Mulai Berpetualang')
  }
  await page.getByRole('heading',{name:'HOME SWEET HOME'}).waitFor()
  await page.waitForFunction(()=>window.shopSign==='TOKO KELONTONG'&&window.workshopSign==='BENGKEL')
  await page.getByText(/lantai bawah, orang tuaku membuka toko kelontong/).waitFor()
  await page.getByText('Lantai 01 · Masa kecil',{exact:true}).waitFor()
  await at(1)
  assert.equal(await page.getByText(/Kunci warung|\bBuka warung/i).count(),0)
  if(width===1280){
    const shutterHeight=()=>page.locator('main > canvas:not(.scenery)').first().evaluate(canvas=>{
      const {width:w,height:h}=canvas
      const data=canvas.getContext('2d').getImageData(0,Math.round(h*.81)-65,w,64).data
      let pixels=0
      for(let i=0;i<data.length;i+=4)if(data[i]===107&&data[i+1]===92&&data[i+2]===122)pixels++
      return pixels
    })
    const closed=await shutterHeight()
    await scrollToBeat(1.17);await at(1.17)
    const opening=await shutterHeight()
    assert.ok(closed>opening&&opening>0)
    await scrollToBeat(1.29);await at(1.29)
    assert.equal(await shutterHeight(),0)
    await scrollToBeat(1);await at(1)
  }
  await page.waitForTimeout(620)
  const heights=[]
  const checkHeight=async()=>{
    if(width!==1280)return
    const height=await markerHeight()
    assert.ok(height>(heights.at(-1)??0))
    heights.push(height)
  }
  await checkHeight()
  await page.screenshot({path:'/tmp/warung'+width+'.png'})
  await click('Ke sekolah')
  await at(2)
  await page.getByRole('heading',{name:'PELAJARAN PERTAMA'}).waitFor()
  await page.getByText(/SD dekat rumah/).waitFor()
  await page.getByText(/SD · 2006–2012/).waitFor()
  assert.equal(await page.locator('.chapter span').textContent(),'LANTAI 02')
  if(width===1280)assert.equal(await page.locator('canvas.scenery').count(),1)
  await checkHeight()
  await click('Tendang bola')
  await click('Motif layang')
  for(const n of [19,22,35,38,44,45])await click('Piksel '+n)
  await click('Pasang motif')
  await collected(2,3)
  await page.screenshot({path:'/tmp/sd'+width+'.png'})
  if(width===1280){
    await scrollToBeat(2.3)
    await at(2.3)
    assert.ok(await page.getByRole('heading',{name:'PELAJARAN PERTAMA'}).isVisible())
    assert.ok(Math.abs(await markerHeight()-heights.at(-1))<=4)
    await scrollToBeat(2)
    await at(2)
  }
  await page.keyboard.press('ArrowRight')
  await at(2.5)
  await page.getByRole('heading',{name:'ASRAMA SEKOLAH'}).waitFor()
  await page.getByText(/aku pindah ke asrama/).waitFor()
  await page.getByText(/SMP · 2012–2015/).waitFor()
  assert.equal(await page.getByText(/pesantren/i).count(),0)
  await checkHeight()
  await click('Bunyikan bel')
  await page.screenshot({path:'/tmp/smp'+width+'.png'})
  if(width===1280){
    // Return from the dorm and stop just inside the right pennant pole.
    await scrollToBeat(2.45)
    await at(2.45)
    assert.ok(await page.getByRole('heading',{name:'ASRAMA SEKOLAH'}).isVisible())
    await scrollToBeat(2.41)
    await at(2.41)
    await page.getByRole('heading',{name:'PELAJARAN PERTAMA'}).waitFor()
    await page.getByText(/SD dekat rumah/).waitFor()
    await page.waitForTimeout(350)
    assert.ok(Math.abs(await markerHeight()-heights[1])<=4)
    await click('SMP')
    await at(2.5)
  }
  const before=await page.locator('canvas:not(.scenery,.university,.desk,.reflection)').screenshot()
  await click('SMK')
  await at(3)
  assert.ok(!before.equals(await page.locator('canvas:not(.scenery,.university,.desk,.reflection)').screenshot()))
  await page.getByText(/jurusan Teknik Komputer.*Teknik Sepeda Motor/).waitFor()
  await page.getByText(/SMK · 2015–2018/).waitFor()
  await page.getByRole('heading',{name:'SEKOLAH KEJURUAN'}).waitFor()
  assert.equal(await page.locator('button,.reward').filter({hasText:/Tes lampu|Lampu motor/i}).count(),0)
  await collected(2,3,4)
  await checkHeight()
  await page.screenshot({path:'/tmp/smk'+width+'.png'})
  const hasKite=()=>page.locator('main > canvas[lang]').evaluate(canvas=>{
    const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height/2).data
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i]===255&&pixels[i+1]===223&&pixels[i+2]===132)return true
    }
    return false
  })
  if(width===1280){
    const headlight=()=>page.locator('main > canvas:not(.scenery)').first().evaluate(canvas=>{
      const y=Math.round(canvas.height*.81)-33
      // The foreground canvas also carries translucent firefly glows.
      const row=canvas.getContext('2d').getImageData(0,y,canvas.width,1).data
      for(let i=0;i<row.length;i+=4){
        if(row[i]===255&&row[i+1]>=220&&row[i+2]<160&&row[i+3]===255)return true
      }
      return false
    })
    assert.equal(await headlight(),false)
    assert.ok(await hasKite())
    // Pausing at the workshop must keep the kite attached.
    await scrollToBeat(3.11);await at(3.11)
    await page.waitForTimeout(1800)
    assert.ok(await hasKite())
    await scrollToBeat(3.25);await at(3.25)
    assert.ok(await headlight())
    await scrollToBeat(3.36);await at(3.36)
    await page.waitForTimeout(500)
    assert.ok(await hasKite())
  }
  await click('Ke pasar kaget')
  await at(3.5)
  await page.getByRole('heading',{name:'SIDE EVENT'}).waitFor()
  await page.getByText(/membantu ibuku berjualan di pasar kaget/).waitFor()
  if(width===1280){
    await page.waitForTimeout(2000)
    assert.equal(await hasKite(),false)
    await scrollToBeat(3.73);await at(3.73)
    const rim=await page.locator('main > canvas:not(.scenery)').first().evaluate(canvas=>{
      const x=canvas.width-29,y=Math.round(canvas.height*.81)-80
      return Array.from(canvas.getContext('2d').getImageData(x,y,1,1).data)
    })
    assert.deepEqual(rim,[98,249,255,255])
    await scrollToBeat(3.5);await at(3.5)
  }
  if(width===844)await scrollToBeat(11)
  else await click('Ke kampus')
  if(width===1280){
    await page.locator('main[data-wipe]').waitFor()
    await page.waitForTimeout(180)
    await page.screenshot({path:'/tmp/wipe.png'})
  }
  await at(4)
  await page.getByText(/Saat libur sekolah/).waitFor()
  await page.waitForTimeout(950)
  await page.screenshot({path:'/tmp/room'+width+'.png'})
  if(width===390)await click('Lewati »')
  if(width===320)await page.keyboard.press('ArrowRight')
  await collected(2,3,4,6)
  await page.getByRole('heading',{name:'HARI PERTAMA'}).waitFor()
  await page.getByText('Lantai 03 · Masa kuliah · 2018',{exact:true}).waitFor()
  await page.waitForFunction(()=>document.querySelector('.university')?.dataset.arrived==='true')
  await page.getByText(/jurusan Teknik Informatika/).waitFor()
  assert.ok(await page.locator('.university').evaluate(c=>c.getContext('2d') && c.height<innerHeight))
  await page.screenshot({path:'/tmp/campus'+width+'.png'})
  if(width===1280){
    // Releasing the wheel mid-transition must restore the story in either direction.
    for(const [delta,stop,heading] of [[.42,5,'SEMESTER SATU'],[-.32,4,'HARI PERTAMA']]){
      await page.mouse.wheel(0,Math.round(delta*height*1.2))
      await at(stop)
      await page.getByRole('heading',{name:heading}).waitFor()
      assert.ok(await page.locator('section .action').isVisible())
    }
    await page.keyboard.press('ArrowRight')
  }
  if([1280,390,320,844].includes(width)){
    for(const [button,heading,name,step] of [['Masuk kelas','SEMESTER SATU','first','1'],['Gabung dengan teman','TEMAN KELAS','friends','2'],['Ke tahun kedua','KELAS DARING','online','3'],['Selesai kelas','PASAR TUTUP','market','4'],
      ['Lanjutkan cerita','MASA SULIT','night','5'],['Buka pesan','PESAN BARU','chat','6'],
      ['Kampus','HARI PERTAMA','replay','0']]){
      if(width===320&&step==='0'){
        for(const title of ['MASA SULIT','PASAR TUTUP','KELAS DARING']){
          await page.keyboard.press('ArrowLeft')
          await page.getByRole('heading',{name:title}).waitFor()
          assert.equal(await page.locator('.invitation').count(),title==='MASA SULIT'?1:0)
        }
        await page.keyboard.press('ArrowLeft')
        await at(6)
        await page.getByRole('heading',{name:'TEMAN KELAS'}).waitFor()
        await page.keyboard.press('ArrowLeft')
        await at(5)
        await page.getByRole('heading',{name:'SEMESTER SATU'}).waitFor()
        await page.mouse.wheel(0,-Math.round(height*.4))
      }else if(step==='0'){
        await preview('kampus')
      }else if(width===1280&&step==='6')await click('Baca ajakan teman')
      else if(width===1280&&step==='1')await at(5)
      else if(width===390&&step==='5'){
        const session=await page.context().newCDPSession(page)
        for(let y=680;y>=340;y-=34){
          await session.send('Input.dispatchTouchEvent',{type:y===680?'touchStart':'touchMove',touchPoints:[{x:190,y}]})
        }
        await page.waitForTimeout(350)
        const held=await page.evaluate(()=>scrollY*11/(document.body.scrollHeight-innerHeight))
        assert.ok(held>8.1&&held<8.6)
        await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        await session.detach()
      }
      else if(width===390&&Number(step)>=2)await page.mouse.wheel(0,Math.round(height*1.2))
      else await click(button)
      if(step==='5'&&width!==320){
        await page.waitForFunction(()=>document.querySelector('.traveling .reflection:not([hidden])')?.style.opacity==='1')
        await page.locator('.reflection[data-seated]').waitFor()
        await page.waitForTimeout(3600)
        assert.ok(await page.locator('.reflection[data-seated]').isVisible())
        assert.equal(await page.locator('header').isVisible(),false)
        assert.equal(await page.getByRole('button',{name:'Buka pesan'}).count(),0)
        assert.equal(await page.locator('.invitation').count(),0)
      }
      await page.getByRole('heading',{name:heading}).waitFor()
      await page.waitForFunction(n=>document.querySelector('.university')?.dataset.step===n,step)
      assert.equal(await page.locator('canvas.university').isVisible(),Number(step)<3)
      assert.equal(await page.locator('canvas.desk').isVisible(),Number(step)>=3)
      assert.equal(await page.locator('canvas.reflection').isVisible(),Number(step)>=5)
      if(step==='5'){
        await page.getByText(/Berbulan-bulan aku mengalami depresi/).waitFor()
        if(width===1280){
          await page.getByRole('button',{name:'Lanjutkan cerita'}).waitFor()
          await click('Suara')
        }
        await page.getByRole('button',{name:'Buka pesan'}).waitFor()
      }
      assert.equal(await page.getByText(/ada bootcamp coding/).count(),step==='5'||step==='6'?1:0)
      if(step==='6')assert.ok(await page.getByText(/Seorang teman mengajakku ikut bootcamp/).isVisible())
      await page.waitForTimeout(680)
      if(step==='5'||step==='6'){
        const bubble=await page.locator('.invitation').boundingBox()
        const phone=await page.locator('main').evaluate(el=>['--phone-x','--phone-y'].map(k=>parseFloat(el.style.getPropertyValue(k))))
        assert.ok(bubble.x>=0&&bubble.y>=0&&bubble.x+bubble.width<=width)
        assert.ok(bubble.y+bubble.height<phone[1]&&Math.abs(bubble.x+.86*bubble.width-phone[0])<2)
      }
      await page.screenshot({path:'/tmp/'+name+width+'.png'})
      if(width===320&&step==='6'){
        await click('Coba daftar')
        await click('Mulai')
        for(let attempt=1;attempt<=3;attempt++){
          const failed=page.locator('.battle[data-attempt="'+attempt+'"]')
          await failed.locator('[aria-valuenow="0"][aria-label="VIAN"]').waitFor()
          assert.equal(await failed.getByRole('progressbar').getAttribute('aria-valuenow'),String(attempt))
        }
        for(const attempt of [4,5]){
          const battle=page.locator('.battle[data-attempt="'+attempt+'"]')
          await battle.locator('[role=progressbar]').waitFor()
          assert.equal(await battle.locator('.timing,.moves,[aria-label="SANG PENJAGA"]').count(),0)
          // The last strikes are shorter than Playwright's locator polling interval.
          for(let n=1;n<=5;n++)await page.waitForFunction(([attempt,n])=>{
            const bar=document.querySelector('.battle[data-attempt="'+attempt+'"] [role=progressbar]')
            return bar?.getAttribute('aria-valuenow')===String(n)&&bar.getClientRects().length>0
          },[attempt,n])
          await battle.getByRole('heading',{name:'LULUS TES',exact:true}).waitFor()
          await battle.getByRole('heading',{name:'Wawancara'}).waitFor()
          assert.ok(await battle.getByRole('meter',{name:'SANG PENJAGA'}).isVisible())
          await battle.getByRole('heading',{name:'Live coding'}).waitFor()
          if(attempt===4){
            await battle.getByRole('heading',{name:'Coba lagi?'}).waitFor()
            for(const option of ['yes','no','yes','confirm'])await battle.locator('[data-cursor="'+option+'"]').waitFor()
            await page.locator('.revive').waitFor()
          }else{
            for(const shot of ['finish','impact','shatter']){
              const meter=page.locator('.battle[data-shot="'+shot+'"]').getByRole('meter',{name:'SANG PENJAGA'})
              await meter.waitFor()
              assert.equal(await meter.getAttribute('aria-valuenow'),shot==='finish'?'50':'0')
            }
          }
        }
        await page.getByRole('heading',{name:'KAU LULUS'}).waitFor()
        assert.equal(await page.getByRole('button',{name:/Ke awal|Main lagi|Mulai bootcamp/}).count(),0)
        assert.ok(await page.getByRole('heading',{name:'Lolos seleksi bootcamp'}).isVisible())
        const levelUp=page.getByRole('status',{name:'Lantai 05 · Bootcamp'})
        await levelUp.waitFor()
        assert.equal(await levelUp.evaluate(el=>getComputedStyle(el).display),'grid')
        const sim=page.locator('.sim')
        await page.locator('.sim[data-render="3d"]').waitFor()
        const hint=sim.locator('.hint-lines p[aria-hidden="false"]')
        assert.equal(await hint.innerText(),'Aku ikut bootcamp dari rumah.')
        assert.equal(await sim.locator('.playback, .quiz, .sim-actions button').count(),0)
        await page.locator('.sim[data-place-now="desk"]').waitFor()
        await page.mouse.wheel(0,120)
        await page.mouse.wheel(0,45)
        await hint.filter({hasText:'mulai dari dasar'}).waitFor()
        await page.locator('.sim[data-place-now="shelf"]').waitFor()
        await page.mouse.wheel(0,-120)
        await page.locator('.sim[data-beat="0"][data-place-now="desk"]').waitFor()
        await click('Putar kamera ke kanan')
        await click('Pilih objek untuk Istirahat')
        await page.locator('.sim[data-place-now="bed"]').waitFor()
        assert.ok(await sim.locator('.hotspot').evaluateAll(buttons=>buttons.every(button=>{
          const {left,top,width,height}=button.getBoundingClientRect()
          return document.elementFromPoint(left+width/2,top+height/2)===button
        })))
        for(const [place,text] of [['shelf','materi lanjutan'],['desk','sakit kepala'],['desk','denda'],['phone','membimbingku'],['desk','mengikuti kelas'],['center','lulus bootcamp'],['desk','lowongan'],['desk','tes coding'],['desk','wawancara kerja'],['phone','menyemangati']]){
          await page.keyboard.press('ArrowRight')
          await hint.filter({hasText:text}).waitFor()
          await page.locator('.sim[data-place-now="'+place+'"]').waitFor()
        }
        await page.keyboard.press('ArrowRight')
        await page.getByText('Hasil seleksi kerja').waitFor()
        assert.equal(await sim.locator('.quiz, [role=meter]').count(),0)
        await click('Buka email penerimaan kerja')
        await page.getByText(/Kamu diterima sebagai Frontend Developer/).waitFor()
        assert.equal(prints.size,0)
        await page.getByRole('heading',{name:'Kerja pertama'}).waitFor()
        assert.match(await hint.innerText(),/dari rumah\.$/)
        assert.equal(await sim.getByRole('button').count(),0)
        const studio=await sim.locator('canvas').first().elementHandle()
        await sim.getByRole('heading',{name:'Hari pertama'}).waitFor()
        assert.ok(await studio.evaluate(canvas=>canvas.isConnected))
        assert.match(await sim.locator('.work-copy p').innerText(),/membantu perekonomian keluargaku/)
        await page.mouse.wheel(0,100)
        await sim.locator('[data-stage="call"]').waitFor()
        assert.match(await sim.locator('.work-copy p').innerText(),/saudaraku sendiri/)
        await page.mouse.wheel(0,-100)
        await sim.locator('[data-stage="morning"]').waitFor()
        for(const stage of ['call','class','pay','2021','2022']){
          await sim.locator('[data-stage="'+stage+'"]').waitFor()
          assert.equal(await sim.getByRole('button').count(),0)
          if(stage==='pay')assert.match(await sim.innerText(),/biaya kuliah/)
          if(stage==='2021')assert.match(await sim.innerText(),/pengawasan seniorku/)
        }
        assert.match(await sim.locator('.work-copy p').innerText(),/tahun kedua.*hybrid/)
        assert.equal(prints.size,0,'The work montage keeps the original room artwork')
        const day=await page.evaluate(async()=>{
          const {roomTime,yearMs,introMs}=await import('/src/home/timeLapse.ts')
          return {
            cycle:[0,6,12,18,24].map(h=>roomTime('2022',h,false)),
            intro:Object.entries(introMs).map(([stage,ms])=>roomTime(stage,ms/1000,false).hour),
            fast:roomTime('2021',yearMs/2000,false),
            still:roomTime('2021',10,true),
            sunset:roomTime('2022',9.5,false)
          }
        })
        assert.deepEqual(day.intro,[8,11,20,22])
        assert.deepEqual(day.cycle.map(t=>t.hour),[8,14,20,2,8])
        assert.deepEqual(day.cycle.map(t=>t.activity),['work','play','game','sleep','work'])
        const [morning,afternoon,evening,night]=day.cycle
        assert.ok(morning.dawn>afternoon.dawn&&day.sunset.dusk>evening.dusk)
        assert.ok(afternoon.lamps<day.sunset.lamps&&day.sunset.lamps<night.lamps)
        assert.ok(day.fast.age<morning.age&&night.night>morning.night)
        assert.equal(day.fast.hour,20)
        assert.equal(day.still.hour,10)
        await sim.locator('[data-stage="hybrid"]').waitFor()
        assert.match(await sim.locator('.work-copy').innerText(),/2022[\s\S]*kantor[\s\S]*rumah/i)
        await sim.getByRole('heading',{name:'Di kantor'}).waitFor({timeout:16000})
        assert.ok(await studio.evaluate(canvas=>canvas.isConnected))
        assert.equal(await sim.getByRole('button').count(),0)
        await sim.locator('[data-shot="17"]').waitFor()
        const hand=page.waitForResponse('**/departure/vian-hand.glb')
        const cat=page.waitForResponse('**/departure/cat.glb')
        await preview('phk')
        await sim.locator('[data-stage="departure"][data-shot="56"]').waitFor()
        assert.match(await sim.locator('.departure p').innerText(),/suasana di kantor terasa lebih tegang/)
        const fur=await (await cat).body()
        const pet=JSON.parse(fur.toString('utf8',20,20+fur.readUInt32LE(12)))
        const bones=pet.skins[0].joints.map(i=>pet.nodes[i].name)
        for(const name of ['Head','Neck','Tail','Tail1','L_Shoulder','R_Shoulder','L_Thigh','R_Thigh','L_Arm','R_Arm','L_Leg','R_Leg'])assert.ok(bones.includes(name),name)
        const glb=await (await hand).body()
        const rig=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
        const joints=rig.skins[0].joints.map(i=>rig.nodes[i].name)
        for(const digit of ['Thumb','Index','Middle','Ring','Pinky']){
          for(const n of [1,2,3])assert.ok(joints.includes(digit+n),digit+n)
        }
        for(const [shot,copy] of [[64,/menekan biaya/],[76,/PHK terhadap puluhan karyawan/],[86,/Namaku pun/],[97,/genap lima tahun/],[107,/hari terakhirku/],[116,/^$/]]){
          const scene=sim.locator(`[data-stage="departure"][data-shot="${shot}"]`)
          await scene.waitFor({timeout:16000})
          assert.match(await scene.innerText(),copy)
          if(shot<116)assert.ok(await scene.locator('div').evaluate(el=>parseFloat(el.style.animationDuration)>=8))
        }
        const lowerBody=page.waitForResponse('**/departure/vian-lap.glb')
        await preview('pagi')
        const body=await (await lowerBody).body()
        const lapBones=JSON.parse(body.toString('utf8',20,20+body.readUInt32LE(12))).nodes.map(n=>n.name)
        for(const side of ['Left','Right'])for(const joint of ['UpLeg','Leg','Foot']){
          assert.ok(lapBones.includes('mixamorig'+side+joint))
        }
        // Reduced motion advances through stills without waiting for input.
        await sim.locator('[data-stage="morning"][data-shot="105"]').waitFor()
        assert.equal(await sim.locator('.morning-action').count(),0)
        assert.match(await sim.locator('.departure p').innerText(),/07\.12/)
        await sim.locator('[data-stage="morning"][data-shot="110"]').waitFor({timeout:16000})
        assert.match(await sim.locator('.departure p').innerText(),/Kemarin hari terakhirku di kantor/)
        await preview('ending')
        await sim.locator('[data-shot="155"]').waitFor()
        await sim.locator('[data-shot="162"]').waitFor()
        assert.match(await sim.locator('.echo').innerText(),/bootcamp coding/)
        await sim.locator('[data-shot="170"]').waitFor()
        assert.match(await sim.locator('.departure p').innerText(),/Masih ada yang kuperjuangkan/)
        assert.equal(await sim.locator('.memories').count(),0)
        assert.equal(await sim.locator('.echo').count(),0)
        await sim.locator('[data-shot="177"]').waitFor()
        await sim.locator('[data-shot="183"]').waitFor()
        assert.match(await sim.locator('.departure p').innerText(),/pesan berikutnya datang darimu/)
        assert.equal(await sim.locator('.finale').count(),0)
        await sim.getByRole('heading',{name:'Help Me Level Up'}).waitFor()
        const finale=sim.locator('.finale')
        assert.equal(await finale.getByRole('link',{name:'Hubungi saya'}).getAttribute('href'),'mailto:vianalfalah248@gmail.com')
        assert.equal(await finale.getByRole('link',{name:'Lihat portofolio'}).getAttribute('href'),'https://vian-alfalah-portfolio.pages.dev/')
        assert.equal(await finale.getByRole('link',{name:'Ulangi cerita'}).getAttribute('href'),'./')
        await click('Kredit')
        const credits=sim.getByRole('dialog',{name:'Kredit'})
        assert.equal(await credits.getByRole('link',{name:'ranit.in'}).getAttribute('href'),'https://ranit.in/')
        assert.equal(await credits.getByRole('link',{name:/Video referensi/}).getAttribute('href'),'https://youtu.be/7mQ0HvrY4Fo?si=oOSCrnooRk59Ou6l')
        await page.keyboard.press('Escape')
        await credits.waitFor({state:'hidden'})
        await click('Kembali ke pagi')
        await sim.locator('[data-shot="100"]').waitFor()
        await click('Kembali ke Last Day')
        await sim.locator('[data-stage="departure"][data-shot="56"]').waitFor()
        await click('Kembali ke kerja hybrid')
        await sim.locator('[data-stage="hybrid"]').waitFor()
        await click('Kembali ke kerja pertama')
        await click('Kembali ke diorama')
        await page.getByRole('heading',{name:'Kerja pertama'}).waitFor()
        await click('Kembali ke hasil seleksi')
        await click('← Kembali')
        await page.getByRole('heading',{name:'PESAN BARU'}).waitFor()
      }
    }
  }
  assert.ok(await page.getByLabel('Lantai berikutnya').isEnabled())
  await click('Lantai sebelumnya')
  await at(3.5)
  await page.waitForFunction(()=>document.querySelector('.university')?.style.opacity==='0')
  await page.getByRole('button',{name:'Ke kampus'}).waitFor()
  await click('Lantai sebelumnya')
  await at(3)
  await click('SD')
  await at(2)
  await click('Vian Alfalah, layar awal')
  await at(0)
  await preview('')
  await collected(2,3,4,6)
  if(width===1280){
    await preview('pagi')
    await click('Matikan alarm')
    await page.locator('[data-stage="morning"][data-shot="105"]').waitFor()
    assert.match(await page.locator('.departure p').innerText(),/07\.12/)
  }
  if(width===320){
    await preview('vian')
    await page.getByRole('heading',{name:'PASAR TUTUP'}).waitFor()
    await at(8)
    await click('Vian Alfalah, layar awal')
    await click('English')
    await scrollToBeat(4)
    await click('Skip »')
    for(const [i,title] of ['FIRST DAY','FIRST SEMESTER','NEW FRIENDS','ONLINE CLASS','MARKET CLOSED','HARD TIMES','NEW MESSAGE'].entries()){
      await page.getByRole('heading',{name:title}).waitFor()
      assert.equal(await page.locator('article strong').textContent(),'Floor 03 · College · '+(i<2?2018:i===2?2019:2020))
      if(i<6)await page.locator('section .action').click()
    }
    await page.getByRole('button',{name:'Apply from message'}).waitFor()
    await page.mouse.wheel(0,Math.round(height*.3))
    await page.getByRole('heading',{name:'TECHNICAL TEST'}).waitFor()
    assert.equal(await page.locator('main').getAttribute('lang'),'en')
    await click('Start')
    await page.getByRole('progressbar',{name:'Problems solved'}).waitFor()
    await click('Skip battle »')
    await page.getByRole('heading',{name:'YOU PASSED'}).waitFor()
    await click('Back to message')
    await page.getByRole('heading',{name:'NEW MESSAGE'}).waitFor()
    await preview('simulasi')
    await page.getByRole('heading',{name:'Learn coding'}).waitFor()
    await page.locator('.sim[data-place-now="desk"]').waitFor()
    await click('Continue')
    await page.getByText(/advanced topics/).waitFor()
    await page.keyboard.press('ArrowLeft')
    await page.getByText('I joined the bootcamp from home.').waitFor()
  }
  assert.deepEqual(errors,[])
  await page.close()
 }))
}finally{await browser.close()}
