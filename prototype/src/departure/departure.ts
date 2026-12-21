import {houseCat} from './houseCat'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {group,type models} from '../three/officeModels'
import {keepsakes} from './keepsakes'
import {carryHands} from './carryHands'
import {returnRoom,wakePhone} from './returnRoom'
import {nextChapter} from './nextChapter'
import {gait} from '../three/figure'

const pi=Math.PI
const {smootherstep:ease,lerp}=T.MathUtils

// The aisle continues through the glass doors into the lift lobby.
export function departure(m:ReturnType<typeof models>,scene:T.Scene){
 const {box,cyl,print,art,shadow,metal,dark,tan}=m
 const exit=group(scene),bedroom=group(scene)
 const teal='#254751',concrete='#a6a29a',brass='#cea163'
 const glass=new T.MeshStandardMaterial({color:'#8fc8df',roughness:.16,metalness:.23,opacity:.17,transparent:true,depthWrite:false})
 const light=new T.MeshBasicMaterial({color:'#fff2d0'})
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
   box(exit,metal,s*.419,1.31,9.78,.831,2.62,.036)
   box(exit,'#526274',s*.035,1.3,9.74,.011,2.6,.012)
   return panel
 })
 box(exit,teal,0,3.22,5.64,1.7,1.12,.16)
 box(exit,dark,0,2.676,5.51,1.81,.099,.134)
 box(exit,concrete,0,1.86,9.88,3.65,3.72,.17)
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
   c.font='bold 69px sans-serif';c.fillText('KELUAR',118,90)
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
         plant.position.set(tall?1.637:-2.524,0,tall?5.04:4.868)
         plant.scale.setScalar(tall?1.33:1.46)
         shadow(exit,plant.position.x,plant.position.z,1.084,1.08)
       }
     }
   },undefined,()=>console.warn('Optional office prop unavailable:',asset))
 }

 const door=returnRoom(m,bedroom)
 const pet=houseCat(m,bedroom)
 const rig=group(scene),carton=group(rig)
 keepsakes(m,carton)
 const arms=group(rig),{phone,messages}=wakePhone(m,bedroom)
 let project:ReturnType<typeof nextChapter>|undefined
 let grip:ReturnType<typeof carryHands>|undefined
 loader.load('/departure/vian-hand.glb',({scene:model})=>{
   if(disposed){free(model);return}
   grip=carryHands(m,arms,carton,phone,model)
   dirty=true
 })
 function pose(t:number,camera:T.PerspectiveCamera,aspect:number,night:number,day:boolean){
   dirty=false
   pet(t)
   if(t>=59){
     if(!project){
       project=nextChapter(m,door.desk,door.mouse,()=>{dirty=true})
       door.desk.add(arms)
       door.setupLaptop()
     }
     bedroom.visible=true;exit.visible=rig.visible=false
     door.seat.position.z=1.85
     door.open(0,0)
     door.lighting(night,true,.32+.68*night,Math.min(40,t-59))
     camera.aspect=aspect
     const motion=project(t-59,camera,phone)
     if(phone.visible)messages(t-59)
     grip?.work(t-59,door.mouse,motion)
     camera.updateProjectionMatrix()
     return
   }
   const home=t>=11,narrow=ease(1.6-aspect,0,1.05)
   bedroom.visible=home;exit.visible=!home
   const slide=ease(t,5.46,7.32)
   doors.forEach((panel,i)=>panel.position.x=(i?1:-1)*(.4+.798*slide))
   // Match the gait used for Vian in the previous scene.
   const aisle=gait((t-1)/9.56,16,8.648/15).travel
   const approach=gait((t-11.16)/2.16,3,.705/2).travel
   const enter=gait((t-15.62)/5.73,6,1.686/5).travel
   const travel=home?.705*approach+(1.686-.497*narrow)*enter:8.648*aisle
   const stride=pi*(home?2*approach+5*enter:15*aisle)
   const sway=Math.sin(stride),bob=.012*sway*sway
   const reach=ease(t,13.83,14.93)-ease(t,15.72,16.66)
   const support=ease(t,13.09,14.42)-ease(t,16.33,17.7)
   const press=ease(t,14.93,15.36)-ease(t,15.88,16.43)
   const reveal=ease(t,17.42,22.92)
   door.open(day?0:1.554*ease(t,15.26,17.94),press)
   rig.position.set(.017*sway+.098*support,1.61+bob-.049*reach,home?1.411-travel:-1.293+travel)
   rig.rotation.y=home?0:pi
   carton.position.set(-.123*support-.007*sway,-.334-.085*support-.158*reveal+.006*Math.sin(t*2.4)-bob*.62,-.481+.047*support+.074*reveal)
   carton.rotation.set(.043+.019*Math.sin(stride*2)-.048*support,.078*support,-.019*sway+.06*support)
   const walk=ease(t,22.5,26.3),turn=ease(t,23.35,26.35)
   const lower=ease(t,25.8,27.5),release=ease(t,27.48,28.46)
   const sit=ease(t,28.3,30.95),look=ease(t,31.38,34.33),window=ease(t,35.6,38.92)
   const foot=Math.sin(5*pi*walk)
   rig.position.x-=1.124*walk+.014*foot
   rig.position.y+=.019*foot*foot-.21*lower
   rig.position.z=lerp(rig.position.z,-3.075,walk)
   rig.rotation.y+=turn*pi/2
   carton.position.y=lerp(carton.position.y,-.382,lower)
   carton.position.z-=.074*lower
   carton.rotation.x*=1-lower
   arms.visible=release<1
   grip?.carry(reach,door.handle,release,t)
   door.lighting(night,day,1-ease(t,41.6,42.45))
   door.seat.rotation.y=-.316*(1-sit)-2.18*look+1.89*ease(t,42,44)
   door.seat.position.z=1.2+.159*ease(t,26,29)
   const glance=ease(t,1.28,3.63)-ease(t,3.63,5.95)
   const lookDown=ease(t,8.87,10.97)-ease(t,11,13.04)
   const lift=1-ease(t,0,2.64)+ease(t,4.45,5.94)-ease(t,6.01,8.57)
   const pitch=.293+.211*glance+.387*lookDown+.185*support-.176*reveal-.049*narrow-.146*lift-.075*(1-narrow)*(1-ease(t,1.3,2.6))
   const yaw=home?-.184*support+.179*ease(t,17.92,20.34)-(.098-.037*narrow)*ease(t,20.35,23):.37*(1-ease(t,0,3.08))
   camera.position.copy(rig.position)
   camera.rotation.set(-pitch,rig.rotation.y+yaw,-.0045*sway,'YXZ')
   camera.aspect=aspect
   camera.fov=lerp(67,99,narrow)-reveal*lerp(1,-7,narrow)
   if(t>22.5){
     camera.position.x+=.29*sit
     camera.position.z-=.812*ease(t,27.96,30.6)
     camera.position.y+=.14*release-.304*sit
     const down=lerp(pitch,.694,ease(t,23.88,27.15))-.61*sit+.976*look-1.29*window
     const pan=yaw*(1-turn)+rig.rotation.y-2.19*look-.064*window
     camera.rotation.set(-down,pan,-.007*foot,'YXZ')
     camera.fov=lerp(camera.fov,62+31*narrow,sit)-window*6
   }
   phone.visible=day&&t<58.9
   if(day){
     const rise=ease(t,45.5,49.65),read=ease(t,48.38,51.47)
     camera.position.set(1.17,.91+.255*rise,-4.947+.32*rise)
     camera.rotation.set(1.055-.46*ease(t,44.3,46.42)-.829*rise-.09*read,.69+1.43*ease(t,46.25,49.9),-.077*(1-rise),'YXZ')
     camera.fov=lerp(68+15*narrow,45+11*narrow,read)
     phone.position.set(.13-(.087+.043*narrow)*read,-.48+(.467-.025*narrow)*read,-.349+.018*read)
     phone.position.y-=.51*ease(t,57.55,59)
     phone.position.applyQuaternion(camera.quaternion).add(camera.position)
     phone.rotation.set(-.72+.819*read,-.15,-.32+.26*read,'YXZ')
     phone.quaternion.premultiply(camera.quaternion)
   }
   camera.updateProjectionMatrix()
 }
 return {pose,get dirty(){return dirty},dispose(){disposed=true;free(arms);free(phone);free(imported);imported.removeFromParent()}}
}
