import * as T from 'three'
import {acrylicShelf,bedroom,deskFrame,wallSize} from './vian'
import {buildAccessories,buildDesk,buildLaptop,type Box} from './desk'
import {callScreen,market} from './daring'
import {campusFill} from '../career'
import {boardView,campusMap} from './rpg'

export function university(front:HTMLCanvasElement,onMessage:(ready:boolean)=>void){
 const canvas=document.createElement('canvas')
 canvas.className='university'
 canvas.setAttribute('aria-hidden','true')
 front.after(canvas)
 const en=front.lang==='en'
 const map=campusMap(canvas,en)
 const room=document.createElement('canvas')
 room.className='desk'
 room.setAttribute('aria-hidden','true')
 room.hidden=true
 canvas.after(room)
 const night=bedroom(room)
 let desk:ReturnType<typeof home>|undefined
 let focus=0,lastTime=0,previous=0
 let restingSince=-1,ringAt=-1
 return {
   canvas,
   get pullingBack(){return focus>4&&focus<4.34},
   draw(progress:number,lift:number,beat:number,time:number,reduced:boolean){
     const delta=Math.min(.28,(time-lastTime)/1000)
     lastTime=time
     const t=reduced?0:time/1000
     const target=progress===1?(reduced?Math.round(beat):beat):0
     const backward=focus>target||progress<1&&progress<previous
     previous=progress
     if(reduced||progress===0||(target===0&&focus>3))focus=target
     else{
       // Leave a moment after the yawn before dimming the room.
       const wideStart=4.34,wideEnd=4.465
       const wide=!backward&&focus>=wideStart&&focus<wideEnd
       const seconds=backward?1.6:focus<1?3.4:focus>=4&&focus<5?3.2:2.3
       const speed=wide?(wideEnd-wideStart)/4:Math.max(1,Math.abs(target-focus)**2)/seconds
       const until=focus<wideStart?Math.min(target,wideStart):target
       focus+=Math.sign(until-focus)*Math.min(Math.abs(until-focus),delta*speed)
     }
     // Ring once after the pause, or as soon as the player advances.
     if(focus<4.9){
       if(ringAt>=0)onMessage(false)
       restingSince=ringAt=-1
     }else{
       if(restingSince<0)restingSince=time
       if(ringAt<0&&(reduced||time-restingSince>=2250||focus>5.03)){
         ringAt=time
         onMessage(true)
       }
     }
     const stop=Math.round(focus)
     const pull=T.MathUtils.smoothstep(focus,4,4.18)
     const nightOpacity=T.MathUtils.smoothstep(focus,4.16,4.2)
     // Keep the story readable when a wheel or swipe ends near a stop.
     const arrived=progress===1&&(stop>=3?Math.abs(focus-stop)<=.1&&(stop!==4||pull<.08):focus<.095||(focus>=.96&&focus<=1.12)||(focus>=1.96&&focus<=2.1))
     if(canvas.dataset.arrived!==String(arrived))canvas.dataset.arrived=String(arrived)
     if(arrived&&canvas.dataset.step!==String(stop))canvas.dataset.step=String(stop)
     const opacity=progress>=campusFill?'1':'0'
     if(canvas.style.opacity!==opacity)canvas.style.opacity=opacity
     const online=focus>=2.4
     if(online&&!desk&&!room.getAttribute('data-failed')){
       try{desk=home(room,map.board,night,en)}
       catch{room.dataset.failed='true'}
     }
     room.toggleAttribute('data-pulling',focus>4.025&&focus<4.535)
     if(room.hidden!==(!online||!desk))room.hidden=!online||!desk
     const blend=T.MathUtils.smoothstep(focus,2.4,2.56)
     if(canvas.hidden!==(blend===1))canvas.hidden=blend===1
     if(progress>0&&!canvas.hidden)map.draw(progress,focus,lift,t,backward)
     let laptop
     if(online&&focus<4.535){
       room.style.opacity=String(blend)
       laptop=desk?.draw(focus,t,pull)
     }
     night.draw(focus,time,reduced,ringAt<0?-1:(time-ringAt)/1000,nightOpacity,laptop)
     return arrived?stop:-1
   },
   destroy(){
     night.destroy()
     desk?.destroy()
     room.remove()
     canvas.remove()
   }
 }
}

function home(canvas:HTMLCanvasElement,board:HTMLCanvasElement,night:ReturnType<typeof bedroom>,en:boolean){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const screenZ=-55
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(52,1,.08,105)
 const sun=new T.DirectionalLight(0xffdfa9,2.36)
 sun.position.set(4.7,6,screenZ-1.1)
 sun.target.position.z=screenZ+.7
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:70})
 sun.shadow.mapSize.set(1024,1024)
 sun.shadow.normalBias=.008
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const skyLight=new T.HemisphereLight(0xfff7ed,0xa8a5ee,1.9)
 scene.add(sun,sun.target,skyLight)
 const cube=new T.BoxGeometry()
 const paint=new T.MeshStandardMaterial({flatShading:true})
 const stamp=new T.Object3D()
 function place(x:number,y:number,z:number,w:number,h:number,d:number,color:number,batch:T.InstancedMesh){
   stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.updateMatrix()
   batch.setMatrixAt(batch.count,stamp.matrix)
   batch.setColorAt(batch.count++,new T.Color(color))
 }
 const signs:T.CanvasTexture[]=[]
 function panel(parent:T.Object3D,map:T.CanvasTexture,x:number,y:number,z:number,w:number,h:number,transparent=false){
   signs.push(map)
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent}))
   mesh.position.set(x,y,z)
   parent.add(mesh)
   return mesh
 }
 function part(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number){
   const piece=new T.Mesh(cube,new T.MeshStandardMaterial({color}))
   piece.position.set(x,y,z);piece.scale.set(w,h,d);parent.add(piece)
   return piece
 }
 const furniture=new T.InstancedMesh(cube,paint,1200)
 furniture.count=0
 furniture.castShadow=furniture.receiveShadow=true
 scene.add(furniture)
 furniture.position.z=screenZ
 const box:Box=(x,y,z,w,h,d,color)=>place(x,y,z,w,h,d,color,furniture)
 buildLaptop(box)
 buildAccessories(box)
 const webcam=part(scene,0,2.307,screenZ,.055,.04,.02,0x68ffba)
 panel(scene,callScreen(en),0,1.25,screenZ,3.52,1.98)
 const texture=new T.CanvasTexture(board)
 texture.colorSpace=T.SRGBColorSpace
 texture.magFilter=T.NearestFilter
 const slide=panel(scene,texture,-.38,1.27,screenZ+.01,5.84,2.22)
 slide.scale.setScalar(.44)
 const meter=[0,1,2,3,4].map(i=>part(slide,-2.78+i*.065,-1.4,0,.04,.1,.02,0x66ffb0))
 const glow=new T.PointLight(0x88c4ff,4.5,4)
 glow.position.set(0,1.7,screenZ+1.3)
 scene.add(glow)
 const stalls=panel(scene,market(en),0,1.25,screenZ+.028,3.52,1.98,true)
 const center=stalls.position
 const yaw=.74
 // Cache both lighting states from the camera angle at the end of the arc.
 const {left,top,width,height,density}=deskFrame
 const side=new T.OrthographicCamera(-left/density,(width-left)/density,top/density,(top-height)/density,.1,20)
 side.position.setFromSphericalCoords(8,Math.PI/2,-yaw).add(center)
 side.lookAt(center)
 renderer.setSize(night.chassis.width,night.chassis.height,false)
 webcam.visible=false
 for(const target of [night.chassis,night.lit]){
   stalls.material.color.setScalar(target===night.lit?1:0)
   renderer.render(scene,side)
   target.getContext('2d')!.drawImage(canvas,0,0)
 }
 buildDesk(box)
 const gallery=new T.CanvasTexture(night.gallery)
 night.painted.then(()=>{gallery.needsUpdate=true})
 gallery.colorSpace=T.SRGBColorSpace
 gallery.magFilter=T.NearestFilter
 const pixel=4.86/acrylicShelf.width
 const shelfCenter=acrylicShelf.y+acrylicShelf.height/2
 panel(scene,gallery,.25,3.92+(shelfCenter-wallSize.height/2)*pixel,screenZ-2.22,
   wallSize.width*pixel,wallSize.height*pixel,true)
 furniture.boundingSphere=null
 furniture.instanceMatrix.needsUpdate=true
 furniture.instanceColor!.needsUpdate=true
 renderer.shadowMap.needsUpdate=true
 console.assert(furniture.count<=furniture.instanceMatrix.count,'Voxel desk exceeds its instance buffer')
 const steam=new T.InstancedMesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false}),7)
 scene.add(steam)
 const view=new T.Vector3()
 const smooth=T.MathUtils.smoothstep
 return {
   draw(focus:number,t:number,retreat:number){
     if(canvas.width!==innerWidth||canvas.height!==innerHeight||camera.aspect!==innerWidth/innerHeight){
       renderer.setSize(innerWidth,innerHeight,false)
       camera.aspect=innerWidth/innerHeight
       camera.fov=boardView(camera.aspect).fov
     }
     const closed=smooth(focus,3.19,3.85)
     webcam.visible=closed<.5
     // Fade the call to black before revealing the market on the same display.
     stalls.material.opacity=Math.min(1,closed*2)
     stalls.material.color.setScalar(Math.max(0,closed*2-1))
     steam.count=0
     for(let i=0;i<7;i++){
       const u=(i/7+t*.34)%1,size=.07*(1-u*.8)
       place(2.53+Math.round(Math.sin(u*8+t*1.6)*2)*.045,1.04+u*.72,screenZ+.38,size,.09,size,0xffe2b9,steam)
     }
     steam.instanceMatrix.needsUpdate=true
     sun.intensity=(1.66-closed*.9)*(1-retreat)
     skyLight.intensity=1.68-closed*.15
     glow.intensity=5-2*retreat
     const portrait=camera.aspect<=1
     const zoom=boardView(camera.aspect).distance
     const pull=smooth(focus,2.52,2.96)
     camera.position.copy(slide.position)
     camera.position.z+=zoom*slide.scale.z
     const back=portrait?Math.max(5.5,4.9/camera.aspect):Math.max(7.4,9.6/camera.aspect)
     camera.position.lerp(view.set(0,2.65-closed*.84,screenZ+back+closed*.36),pull)
     view.set(0,portrait?1.95:1.18,screenZ).lerp(slide.position,1-pull)
     camera.zoom=1+2.1*retreat
     camera.updateProjectionMatrix()
     // Frame the text with a lens shift, keeping the desk parallel to the laptop.
     camera.projectionMatrix.elements[8]=portrait?0:-.16*pull*(1-retreat)
     if(retreat>0){
       // Keep retreating while the view changes from perspective to pixel art.
       const out=smooth(focus,4,4.34)
       const radius=(camera.position.z-center.z)*camera.zoom*(1+out*.58)
       const angle=yaw*retreat
       // Finish at table height so the top disappears into the front edge.
       camera.position.set(-Math.sin(angle)*radius,camera.position.y*(1-retreat),center.z+Math.cos(angle)*radius)
       view.y*=1-retreat
       camera.projectionMatrix.elements[8]+=(portrait?.06:.2)*retreat+.23*out
       camera.projectionMatrix.elements[9]=.14*out+center.y*retreat*camera.projectionMatrix.elements[5]/radius
     }
     camera.lookAt(view)
     meter.forEach((bar,i)=>bar.scale.y=.1+.16*Math.abs(Math.sin(t*6+i)))
     if(focus<4.2)renderer.render(scene,camera)
     else camera.updateMatrixWorld()
     // Match the laptop screen in both projections through the hand-off.
     if(retreat>0){
       view.copy(center).project(camera)
       const x=(1+view.x)/2,y=(1-view.y)/2
       const scale=camera.projectionMatrix.elements[5]/(2*camera.position.distanceTo(center))
       return {x,y,scale}
     }
   },
   destroy(){
     scene.traverse(obj=>{if(obj instanceof T.Mesh){obj.geometry.dispose();obj.material.dispose()}})
     for(const batch of [furniture,steam])batch.dispose()
     sun.shadow.dispose();signs.forEach(label=>label.dispose());renderer.dispose()
   }
 }
}
