import {houseCat} from './houseCat'
import * as T from 'three'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {group,type models} from '../three/officeModels'
import {keepsakes} from './keepsakes'
import {carryHands} from './carryHands'
import {returnRoom,wakePhone} from './returnRoom'
import {nextChapter} from './nextChapter'
import {morningBody,wakeInBed} from './wake'
import {gait} from '../three/figure'

const pi=Math.PI
const {smootherstep:ease,lerp}=T.MathUtils

// Sample by story time so a dropped frame or a reduced-motion still keeps
// the same footfall, hand contact and box angle. Ease off for the last steps.
export function liftWalk(elapsed:number){
 const {clamp}=T.MathUtils
 const before=clamp((elapsed-21.5)/8.25,0,1)
 const after=clamp((elapsed-41)/5,0,1)
 const progress=before+after
 const {weight,sway,swing}=gait(progress%1,9,.52)
 const phase=9*pi*progress
 // Curve around the desk chair, stop at the reader, then step back to clear the shelf.
 const across=ease(before,0,.46),align=ease(before,.42,.96)
 const leave=ease(after,0,.43)
 const routeX=1.96-1.47*across+.96*align-1.45*leave
 const routeZ=1.59+3.14*ease(before,.1,1)-.43*ease(after,0,.28)+3.055*ease(after,.24,1)
 const turn=pi*ease(before,0,.57)+.33*Math.sin(pi*align)-.77*Math.sin(pi*leave)
 const slide=ease(after,.16,.47)-ease(elapsed,46,47.8)
 const bob=.006*weight*Math.cos(2*phase)
 // Elbows absorb the vertical movement. The load follows about 90 ms later.
 const lag=phase-.46
 const drift=weight*Math.sin(lag)
 const adjust=ease(before,.37,.55)-ease(before,.56,.78)
 const settle=ease(after,.74,.91)-ease(after,.91,1)
 const breath=.0035*Math.sin(1.72*elapsed)*weight
 return {
   routeX,routeZ,turn,slide,sway,bob,
   wide:1-ease(before,.61,.9)+ease(after,.13,.4),
   distance:.481-.012*(ease(before,.61,.9)-ease(after,.13,.4)),
   x:.009*drift-.014*sway,
   y:breath-bob+.003*weight*Math.cos(2*lag)+.021*adjust-.01*settle,
   z:.004*swing+.012*adjust-.012*settle,
   pitch:.043+.007*weight*Math.sin(2*lag)-.024*adjust+.015*settle,
   yaw:.012*swing,roll:-.011*drift+.01*adjust,
 }
}

// The aisle continues through the glass doors into the lift lobby.
export function departure(m:ReturnType<typeof models>,scene:T.Scene,en:boolean){
 const {box,cyl,print,art,shadow,metal,dark,tan}=m
 const exit=group(scene),bedroom=group(scene)
 const teal='#254751',concrete='#a6a29a',brass='#cea163'
 const glass=new T.MeshStandardMaterial({color:'#8fc8df',roughness:.16,metalness:.23,opacity:.17,transparent:true,depthWrite:false})
 const light=new T.MeshBasicMaterial({color:'#fff2d0'})
 const lift:T.Group[]=[]
 const doors=[-1,1].map(s=>{
   box(exit,teal,3.76*s,1.9,5.64,5.9,3.8,.16)
   box(exit,dark,s*.826,1.355,5.51,.08,2.71,.13)
   for(let j=0;j<10;j++)box(exit,tan,s*(2.36+j*.105),1.9,5.505,.066,3.8,.124)
   box(exit,brass,s*3.73,.075,5.54,5.7,.15,.039)
   const panel=group(exit,s*.4,0,5.66)
   box(panel,glass,0,1.33,0,.78,2.65,.02).castShadow=false
   for(const x of [-.38,.38])box(panel,metal,x,1.33,0,.04,2.66,.044)
   for(const y of [.05,2.61])box(panel,metal,0,y,0,.763,.1,.044)
   for(const y of [1.008,1.08])box(panel,'#91b6c1',0,y,0,.73,.039,.025)
   box(exit,concrete,1.78*s,1.8,7.76,.13,3.6,4.1)
   box(exit,dark,s*.886,1.36,9.71,.083,2.72,.158)
   const leaf=group(exit,s*.419,0,9.78)
   lift.push(leaf)
   box(leaf,metal,0,1.31,0,.836,2.62,.048)
   for(const side of [-1,1])box(leaf,'#526274',-s*.393,1.3,side*.027,.011,2.6,.012)
   box(exit,concrete,s*1.35,1.86,9.7,.99,3.72,.095)
   box(exit,dark,s*1.35,1.34,9.85,.99,2.68,.07)
   box(exit,metal,s*1.1,1.34,11,.1,2.68,2.31)
   box(exit,brass,s*.973,.96,11,.052,.063,2.25)
   return panel
 })
 box(exit,teal,0,3.22,5.64,1.7,1.12,.16)
 box(exit,dark,0,2.676,5.51,1.81,.099,.134)
 box(exit,concrete,0,3.19,9.78,3.65,1.06,.17)
 box(exit,dark,0,-.025,10.98,2.15,.055,2.46)
 box(exit,metal,0,1.34,12.11,2.2,2.68,.11)
 box(exit,teal,0,1.35,12.04,1.91,2.48,.04)
 box(exit,brass,0,.96,11.96,2.03,.063,.052)
 box(exit,dark,0,2.69,11,2.2,.08,2.5)
 box(exit,light,0,2.64,11,1.7,.02,1.81)
 const cabin=new T.PointLight('#ffe7cc',4,3.8)
 cabin.position.set(0,2.51,11);exit.add(cabin)
 box(exit,dark,0,2.683,9.72,1.85,.116,.15)
 box(exit,dark,1.153,1.159,9.64,.132,.346,.042)
 cyl(exit,light,1.153,1.167,9.612,.035,.023).rotation.x=pi/2
 box(exit,'#5c6677',0,-.029,7.644,3.5,.066,4.46)
 for(let i=0;i<8;i++)box(exit,'#8b919b',0,.006,5.83+i*.544,3.5,.003,.54)
 box(exit,'#a1927d',0,3.019,7.733,3.55,.12,4.1).castShadow=false
 box(exit,light,0,2.945,7.676,1.34,.024,1.92)
 const overhead=new T.PointLight('#fff1da',6.4,4.2)
 overhead.position.set(0,2.86,7.61);exit.add(overhead)
 const sign=art(512,128,c=>{
   c.fillStyle='#176852';c.fillRect(0,0,512,128)
   c.strokeStyle=c.fillStyle='#f6ffe8';c.lineWidth=5;c.strokeRect(5,5,502,118)
   c.font='bold 69px sans-serif';c.fillText(en?'EXIT':'KELUAR',118,90)
   c.lineWidth=11;c.beginPath();c.moveTo(66,99);c.lineTo(66,31);c.moveTo(36,60);c.lineTo(66,30);c.lineTo(96,60);c.stroke()
 })
 print(group(exit,0,2.895,5.513,pi),sign,0,0,0,.869,.217)
 const display=art(256,64,c=>{
   c.fillStyle='#121e2b';c.fillRect(0,0,256,64)
   c.font='bold 33px monospace';c.fillStyle='#ffd4a2';c.fillText('▼  L',85,45)
 })
 print(group(exit,0,2.812,9.61,pi),display,0,0,0,.539,.134)
 for(const s of [-1,1]){
   box(exit,brass,1.702*s,.08,7.787,.017,.16,4.045)
   for(let i=0;i<7;i++)box(exit,tan,s*(1.07+i*.097),1.487,9.75,.046,2.978,.058)
   box(exit,light,s*1.696,2.61,7.75,.013,.042,3.85)
 }
 const lamp=new T.PointLight('#ffc290',5,5)
 lamp.position.set(-1.62,2.61,3.84);exit.add(lamp)

 const reader=group(exit,1.45,1.47,5.49,pi)
 box(reader,dark,0,0,0,.287,.316,.071,true)
 box(reader,metal,0,-.064,.039,.141,.105,.009,true)
 box(reader,tan,0,-.655,.287,.834,.057,.54)
 const panels=[false,true].map(done=>{
   const screen=art(600,256,c=>{
     c.fillStyle=done?'#0b6559':'#14283b';c.fillRect(0,0,600,256)
     c.textAlign='center'
     c.fillStyle=done?'#abffcf':'#ffc578';c.font='bold 35px monospace'
     c.fillText(en?'CLOCK OUT':'ABSEN PULANG',300,75)
     c.fillStyle='white';c.font='bold 54px sans-serif'
     c.fillText(done?(en?'Recorded  ✓':'Tercatat  ✓'):(en?'Tap your card':'Tempel kartu'),300,169)
   })
   return print(reader,screen,0,.067,.037,.244,.104)
 })
 let disposed=false,dirty=false
 const imported=new T.Group()
 exit.add(imported)
 function free(model:T.Object3D){
   model.traverse(node=>{
     if(!(node instanceof T.Mesh))return
     if(node instanceof T.SkinnedMesh)node.skeleton.dispose()
     node.geometry.dispose()
     for(const value of Object.values(node.material))if(value instanceof T.Texture)value.dispose()
     node.material.dispose()
   })
 }
 const loader=new GLTFLoader()
 for(const asset of ['plants','locker']){
   loader.load('/departure/'+asset+'.glb',({scene:model})=>{
     if(disposed){free(model);return}
     model.traverse(node=>{if(node instanceof T.Mesh)node.castShadow=node.receiveShadow=true})
     imported.add(model)
     dirty=true
     if(asset==='locker'){
       model.position.set(-1.554,0,5.227);model.rotation.y=pi
       shadow(exit,-1.554,5.223,1.7,1.049)
     }else{
       for(const plant of model.children){
         const tall=plant.name==='HPF'
         plant.position.set(tall?2.85:-2.524,0,tall?4.93:4.868)
         plant.scale.setScalar(tall?1.33:1.46)
         shadow(exit,plant.position.x,plant.position.z,1.084,1.08)
       }
     }
   },undefined,()=>console.warn('Optional office prop unavailable:',asset))
 }

 const door=returnRoom(m,bedroom)
 const figurines=group(door.desk)
 loader.setMeshoptDecoder(MeshoptDecoder).load('/departure/figurines.glb',({scene:model})=>{
   if(disposed){free(model);return}
   model.traverse(node=>{if(node instanceof T.Mesh)node.castShadow=node.receiveShadow=true})
   figurines.add(model)
   dirty=true
 },undefined,()=>console.warn('Optional figurines unavailable'))
 let pet:ReturnType<typeof houseCat>|undefined
 let cat:T.Group|undefined
 const rig=group(scene),carton=group(rig)
 const {badge,pack}=keepsakes(m,carton)
 const arms=group(rig),{phone,messages,wake}=wakePhone(m,bedroom,en)
 const inBed=wakeInBed(),lap=group(bedroom)
 let legs:ReturnType<typeof morningBody>|undefined,loadingLegs=false
 let project:ReturnType<typeof nextChapter>|undefined
 let grip:ReturnType<typeof carryHands>|undefined
 loader.load('/departure/vian-hand.glb',({scene:model})=>{
   if(disposed){free(model);return}
   grip=carryHands(m,arms,carton,phone,model)
   dirty=true
 })
 function pose(elapsed:number,camera:T.PerspectiveCamera,aspect:number,night:number,day:boolean){
   dirty=false
   // The home sequence starts at local time 11.
   const t=elapsed<60?T.MathUtils.clamp(elapsed-21,0,11):elapsed-49-T.MathUtils.clamp(elapsed-79.95,0,3)
   grip?.outfit(elapsed>=78.4)
   if(!cat&&(t<59||t>=99)){
     cat=group(bedroom)
     loader.load('/departure/cat.glb',({scene:model})=>{
       if(disposed){free(model);return}
       pet=houseCat(m,cat!,model)
       dirty=true
     })
   }
   pet?.(t)
   lap.visible=false
   if(!loadingLegs&&t>=39&&t<58){
     loadingLegs=true
     loader.load('/departure/vian-lap.glb',({scene:model})=>{
       if(disposed){free(model);return}
       legs=morningBody(model)
       lap.add(model)
       dirty=true
     })
   }
   door.seat.visible=day||t<30.95
   if(day){
     door.seat.rotation.y=-.29
     door.seat.position.z=1.359+.34*(ease(t,56.9,57.8)-ease(t,58.4,59))
   }
   if(t>=57&&!project){
     project=nextChapter(door.laptop,door.desk,door.mouse,()=>{dirty=true},en)
     door.desk.add(arms)
   }
   if(day&&t<59){
     bedroom.visible=true
     rig.visible=exit.visible=false
     door.open(0,0)
     door.lighting(0,true,.32*ease(t,56,59))
     door.laptop.open(1,ease(t,57,57.95))
     camera.aspect=aspect
     if(project){
       const motion=project.pose(0,camera,phone)
       motion.retire=1-ease(t,58.62,59)
       grip?.work(0,door.mouse,motion)
     }
     inBed(t-44,camera,phone,lap,legs)
     wake(t>=48.9)
     if(phone.visible)grip?.tapPhone(t-48.9)
     camera.updateProjectionMatrix()
     return
   }
   if(project){
     door.laptop.open(1)
     bedroom.visible=true;exit.visible=rig.visible=false
     door.open(0,0)
     const ending=t-99
     door.lighting(night,true,.32+.68*night-.26*ease(ending,0,6),Math.min(40,t-59))
     if(ending>=0)door.drizzle(ending)
     camera.aspect=aspect
     const motion=project.pose(t-59,camera,phone)
     if(phone.visible){
       const reading=ending+31.5
       messages(reading)
       grip?.tapPhone(reading-40.94,ending>=17.25)
     }
     if(pet&&ending>=17.25&&ending<23.5)grip?.stroke(ending)
     else grip?.work(t-59,door.mouse,motion)
     camera.updateProjectionMatrix()
     return
   }
   const home=elapsed>=60,narrow=ease(1.6-aspect,0,1.05)
   bedroom.visible=home;exit.visible=!home
   const desk=elapsed<20
   const pickup=ease(elapsed,20.66,21.56)
   const shelf=ease(elapsed,29.35,30.45)-ease(elapsed,39.78,40.94)
   const atReader=elapsed>=31&&elapsed<41
   const load=pack(Math.min(elapsed-7.7,12))
   badge.visible=elapsed>=31.6
   panels[0].visible=elapsed<34.23||elapsed>43
   panels[1].visible=!panels[0].visible
   const opening=ease(elapsed,47,48.9)-ease(elapsed,56.6,58.95)
   // Frame the carton the same way on both sides of the cut at 60s.
   const match=ease(elapsed,57.7,59.55)
   lift.forEach((leaf,i)=>leaf.position.x=(i?1:-1)*(.419+.84*opening))
   const aisle=home?null:liftWalk(elapsed)
   const slide=aisle?.slide??0
   doors.forEach((panel,i)=>panel.position.x=(i?1:-1)*(.4+.798*slide))
   const approach=gait((t-11.16)/2.16,3,.705/2).travel
   const enter=gait((t-15.62)/5.73,6,1.686/5).travel
   const travel=.705*approach+(1.686-.497*narrow)*enter
   const stride=pi*(2*approach+5*enter)
   const sway=aisle?.sway??Math.sin(stride),bob=aisle?.bob??.012*sway*sway
   const reach=ease(t,13.74,14.78)-ease(t,15.73,16.64)
   const support=ease(t,13.09,14.42)-ease(t,16.33,17.7)
   const press=ease(t,14.93,15.36)-ease(t,15.88,16.43)
   const reveal=ease(t,17.42,22.92)
   door.open(1.554*ease(t,15.26,17.94),press)
   if(aisle){
     const height=1.52+.09*pickup-.04*shelf+bob
     rig.position.set(aisle.routeX+.017*sway,height,aisle.routeZ)
     rig.rotation.y=aisle.turn
     carton.position.set(lerp(.035,aisle.x,pickup),
       lerp(lerp(-.506,-.334+aisle.y,pickup),1.059-height,shelf),
       lerp(-.49,-aisle.distance-.078*narrow*aisle.wide+aisle.z,pickup))
     carton.rotation.set(aisle.pitch*pickup*(1-shelf),aisle.yaw,aisle.roll)
   }else{
     rig.position.set(.017*sway+.098*support,1.61+bob-.049*reach,1.411-travel)
     rig.rotation.y=0
     carton.position.set(-.123*support-.007*sway,-.334-.085*support-.158*reveal+.006*Math.sin(t*2.4)-bob*.62,-.481+.047*support+.074*reveal)
     carton.rotation.set(.043+.019*Math.sin(stride*2)-.048*support,.078*support,-.019*sway+.06*support)
   }
   if(atReader){
     const tap=ease(elapsed,33.16,34.23)-ease(elapsed,34.54,35.86)
     const store=ease(elapsed,36.61,38.39)
     const hold=ease(elapsed,31.62,33.15)
     badge.position.set(.003+(.09*(1-hold)+.027*(1-tap))*(1-store),
       lerp(.263+.127*hold-.044*tap+.004*Math.sin(elapsed*2),.162,store)-.133*ease(elapsed,38.19,38.42),
       lerp(.177-.373*tap-.094*store,-.049,store))
     badge.position.y-=.47*(1-hold)
     badge.rotation.set(lerp(-.49+.47*tap,-.43,store),.025+.16*(1-tap)*(1-store),.062*(1-store))
   }
   if(!home&&elapsed>=46){
     const step=gait((elapsed-48.68)/4.79,7,.614)
     const pivot=ease(elapsed,52.75,55.45)
     rig.position.z+=3.684*step.travel
     rig.position.x+=.016*step.sway-.068*Math.sin(pi*pivot)
     rig.position.y+=.01*step.sway**2
     rig.rotation.y+=pi*pivot
     carton.position.y+=.005*Math.sin(1.8*elapsed)*(1-ease(elapsed,57,59))-.009*step.sway**2
     carton.position.z+=.078*narrow*match
     carton.rotation.z+=.011*step.sway
   }
   const walk=ease(t,22.5,26.3),turn=ease(t,23.35,26.35)
   const lower=ease(t,25.8,27.5),release=ease(t,27.48,28.46)
   const sit=ease(t,28.3,30.95),look=ease(t,31.38,34.33),window=ease(t,35.6,38.92)
   const foot=Math.sin(5*pi*walk)
   rig.position.x-=1.124*walk+.014*foot
   rig.position.y+=.019*foot*foot-.21*lower
   rig.position.z=lerp(rig.position.z,door.desk.position.z+.835,walk)
   rig.rotation.y+=turn*pi/2
   carton.position.y=lerp(carton.position.y,-.382,lower)
   carton.position.z-=.074*lower
   carton.rotation.x*=1-lower
   const take=home?release:1-ease(elapsed,20,20.7)+ease(elapsed,30.35,31)-ease(elapsed,38.9,39.81)
   const lid=ease(elapsed,80.56,82.08)
   const hand=ease(elapsed,79.72,80.4)-ease(elapsed,82.29,83.08)
   door.laptop.open(lid)
   arms.visible=desk||take<1||hand>0
   if(hand>0){
     if(arms.parent!==door.desk)door.desk.add(arms)
     grip?.openLaptop(door.laptop.edge,hand,lid,elapsed)
   }else if(desk)grip?.pack(load.item,load.side,load.time)
   else grip?.carry(reach,door.handle,take,t)
   grip?.card(badge,atReader?ease(elapsed,38.04,38.95):1)
   door.lighting(night,day,1-ease(t,41.6,42.45))
   door.seat.rotation.y=-.316*(1-sit)-2.18*look+1.89*ease(t,42,44)
   door.seat.position.z=1.2+.159*ease(t,26,29)
   const pitch=.293+.185*support-.176*reveal+.19*(1-ease(t,11.3,13.04))-.049*narrow
   const yaw=-.184*support+.179*ease(t,17.92,20.34)-(.098-.037*narrow)*ease(t,20.35,23)
   camera.position.copy(rig.position)
   if(home)camera.position.z-=.096*reach
   camera.aspect=aspect
   camera.fov=lerp(67,home?99:104,narrow)-reveal*lerp(1,-7,narrow)
   if(home){
     camera.rotation.set(-pitch,rig.rotation.y+yaw,-.0045*sway,'YXZ')
   }else if(elapsed<21.56){
     const down=ease(elapsed,5.05,7.85)
     const focus=ease(load.time,0,.88)-ease(load.time,2.25,3.55)
     const x=load.item.position.x*focus
     camera.position.set(1.87+down*(.105+.35*x),1.33+.284*down-.038*narrow*focus+.004*Math.sin(elapsed*2),1.8-.155*down-.1*focus).lerp(rig.position,pickup)
     camera.rotation.set(lerp(-.124-.72*down,-.485,pickup),-.086*(1-down)-down*x*(.42+.3*narrow),0,'YXZ')
     camera.fov=lerp(lerp(53,85,narrow)+down*(8+21*narrow),camera.fov,pickup)
   }else{
     const reader=ease(elapsed,28.9,30.6)-ease(elapsed,40,41.64)
     const down=ease(elapsed,34.61,38.72)-ease(elapsed,39.78,41)
     const glance=1-ease(elapsed,21.56,23.89)+ease(elapsed,29.2,30.47)-ease(elapsed,30.52,31.93)
     const wait=ease(elapsed,44.66,46.8)-ease(elapsed,47.36,49.33)
     camera.rotation.set(lerp(-.135-.35*glance-.085*reader-.625*down+.266*wait+.079*ease(elapsed,52.31,55.28),-pitch,match),
       rig.rotation.y+.153*Math.sin(pi*ease(elapsed,52.31,55.28)),-.0026*sway,'YXZ')
     camera.fov=lerp(camera.fov,lerp(52,81,narrow)+12*down,reader)-5*narrow*match
   }
   if(t>22.5){
     const lean=ease(elapsed,79.62,81.92)-ease(elapsed,82.13,83.91)
     camera.position.x+=.29*sit-.125*sit*(1-look)-.118*lean
     camera.position.y-=.046*lean
     camera.position.z-=.835*ease(t,27.96,30.6)
     camera.position.y+=.14*release-.304*sit
     const down=lerp(pitch,.694,ease(t,23.88,27.15))-.092*sit-.29*lid+.748*look-1.29*window
     const pan=yaw*(1-turn)+rig.rotation.y-2.19*look-.064*window
     camera.rotation.set(-down,pan,-.007*foot,'YXZ')
     camera.fov=lerp(camera.fov,62+31*narrow,sit)-window*6
   }
   phone.visible=false
   camera.updateProjectionMatrix()
 }
 return {pose,get dirty(){return dirty},dispose(){disposed=true;project?.dispose();if(cat){free(cat);cat.removeFromParent()}free(lap);free(figurines);free(arms);free(phone);free(imported);imported.removeFromParent()}}
}
