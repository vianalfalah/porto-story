import {colleagues,guests,ambientCast,hasDialogue,lightOffice} from './officeCast'
import type {officeWalk} from './officeWalk'
import duoLines from './duoLines.json'
import * as T from 'three'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

// Use the standing pose at the ends of a stride so stopping never freezes a lifted foot.
function movement(mixer:T.AnimationMixer,clips:T.AnimationClip[],rest:number){
 const actions=clips.map(clip=>{
   const still=new T.AnimationClip('stand',clip.duration,clip.tracks)
   return [mixer.clipAction(clip).play(),mixer.clipAction(still).play()]
 })
 return (time:number,strength=1)=>{
   for(const [action,standing] of actions){
     action.time=time
     standing.time=rest
     action.setEffectiveWeight(strength)
     standing.setEffectiveWeight(1-strength)
   }
   mixer.update(0)
 }
}

export async function loadWise(duo=false,free=false){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const load=(id:string)=>loader.loadAsync(import.meta.env.BASE_URL+'office/'+(lightOffice?'mobile':'standard')+'/'+id+'.glb')
 const {scene,animations}=await load('wise-office')
 const mixer=new T.AnimationMixer(scene)
 for(const clip of animations){
   const action=mixer.clipAction(clip)
   action.clampWhenFinished=true
   action.setLoop(T.LoopOnce,1).play()
 }
 const partner=duo?await load('bronya-office'):null
 const bronya=partner?.scene
 const partnerMixer=bronya?new T.AnimationMixer(bronya):null
 if(partner&&partnerMixer){
   for(const clip of partner.animations)partnerMixer.clipAction(clip).play()
 }
 const bronyaMotion=free&&partner&&partnerMixer?movement(partnerMixer,partner.animations,26/24):null
 const face=scene.getObjectByName('Wise_Face') as T.Mesh
 const world=new T.Quaternion()
 const axis=new T.Vector3()
 // Mixer caches unchanged tracks. Always add the gesture to the seated pose.
 function gesture(name:string){
   const joint=scene.getObjectByName('Bip001_'+name)!
   const seated=new T.Quaternion()
   let active=false
   return (time:number,degrees:number)=>{
     if(time<6.4){active=false;return}
     if(!active){seated.copy(joint.quaternion);active=true}
     axis.set(0,0,1).applyQuaternion(joint.parent!.getWorldQuaternion(world).invert())
     joint.quaternion.copy(seated).premultiply(world.setFromAxisAngle(axis,T.MathUtils.degToRad(degrees)))
   }
 }
 const nod=gesture('Head'),lift=gesture('R_Forearm'),relax=gesture('R_Hand')
 function reply(time:number){
   const row=duoLines.find(([a,b,name])=>name==='Vian'&&time>=Number(a)&&time<Number(b))
   const u=row?time-Number(row[0]):0
   const mouth=row?T.MathUtils.smoothstep(u,0,.1)*T.MathUtils.smoothstep(Number(row[1])-time,0,.14)*(.42+.28*Math.sin(23*u)+.13*Math.sin(13*u)):0
   const weights=face.morphTargetInfluences!,names=face.morphTargetDictionary!
   weights[names.Fac_Mth_AaTalk]=mouth
   weights[names.Fac_Mth_Up]=.52*T.MathUtils.smoothstep(time,12.9,14.2)
   const pulse=(t:number,width:number)=>Math.exp(-(((time-t)/width)**2))
   nod(time,-6*pulse(13.48,.21)-5*pulse(19.75,.2)-3*mouth+4*pulse(22,.78))
   lift(time,37*pulse(15.22,.62)+47*pulse(21.82,.76))
   relax(time,-13*pulse(15.34,.54)-20*pulse(21.98,.7))
 }
 const root=new T.Group()
 root.add(scene)
 if(bronya)root.add(bronya)
 const cast=free?await Promise.all(([...guests,...ambientCast] as const).map(async id=>{
   try{
     const data=await load(id)
     const model=data.scene,conf=hasDialogue(id)?colleagues[id]:{scale:1,x:ambientCast.indexOf(id),z:0}
     model.scale.setScalar(conf.scale)
     const motion=new T.AnimationMixer(model)
     const animate=movement(motion,data.animations,.05)
     root.add(model)
     const faces:T.Mesh[]=[]
     model.traverse(o=>{if(o instanceof T.Mesh&&o.morphTargetDictionary?.Talk!==undefined)faces.push(o)})
     return {id,model,motion,animate,conf,faces}
   }catch(error){console.warn('Unavailable office model',id,error);return null}
 })):[]
 const meshes:T.Mesh[]=[]
 root.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   meshes.push(o)
   o.castShadow=true
   o.frustumCulled=false
   const m=o.material as T.MeshStandardMaterial
   if(m.name.startsWith('Hair'))m.color.set('#252632')
   if(m.name.startsWith('Chinos'))m.color.set('#bbc5de')
 })
 const hips=scene.getObjectByName('Bip001')!
 const expressions:T.Mesh[]=[]
 bronya?.traverse(o=>{if(o instanceof T.Mesh&&o.morphTargetDictionary?.Talk!==undefined)expressions.push(o)})
 const frustum=new T.Frustum(),view=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),1.22)
 let chatStart=0
 function roam(camera:T.PerspectiveCamera,player:ReturnType<typeof officeWalk>['player'],idle:number,speaker?:'vian'|'senior',speaking=false){
   if(!bronya||!partnerMixer)return
   const guest=player.guest&&colleagues[player.guest]
   const lips=speaking ? .43+.29*Math.sin(23*idle)+.12*Math.sin(13*idle):0
   if(!guest)chatStart=idle
   if(lightOffice&&!speaker){
     camera.updateMatrixWorld()
     frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   }
   for(const actor of cast){
     if(!actor)continue
     const {id,model,animate,conf,faces}=actor
     const active=id===player.guest
     const npc=player.npcs[id],at=active?conf:npc
     bounds.center.set(at.x,.94,at.z)
     model.visible=speaker?active:!lightOffice||frustum.intersectsSphere(bounds)
     if(!model.visible)continue
     model.position.set(at.x,0,at.z)
     model.rotation.y=active?-.98:npc.yaw
     const chat=(idle-chatStart)*1.45
     animate(.05+(active?4+chat%4:npc.clip),active?1:npc.strength)
     const blink=Math.max(0,1-Math.abs((idle+conf.x+5)%3.7-1.8)/.11)
     for(const m of faces){
       const weights=m.morphTargetInfluences!,keys=m.morphTargetDictionary!
       weights[keys.Blink]=blink
       weights[keys.Talk]=active&&speaker==='senior'?lips:0
       weights[keys.Smile]=active?.52+.24*Math.sin(chat*2):.04
       weights[keys.Brow]=active?.28+.23*Math.sin(chat*4):0
     }
   }
   const moving=player.walking&&!speaker
   mixer.setTime(moving ? .05+(player.distance%.96)/.96:2.1)
   // WASD already moves the actor. Keep only the vertical and lateral parts of the stride.
   hips.position.z=0
   scene.rotation.y=speaker?-1.05:player.yaw+Math.PI
   if(guest)scene.position.set(guest.x-1.18,0,guest.z)
   else scene.position.set(speaker ? .71:player.x,0,speaker?2.02:player.z)
   face.morphTargetInfluences![face.morphTargetDictionary!.Fac_Mth_AaTalk]=speaker==='vian'?lips:0
   const talking=speaker&&!guest
   const B=player.npcs.bronya
   const clock=B.clip>=11.55?55/24+B.clip-11.55:B.clip>=9.05?(B.clip-9.05)*55/60:0
   const walking=B.clip>=8&&B.clip<9.05
   bronya.visible=!guest
   bronyaMotion?.(talking?25/24+11.32+1.03*(1-Math.cos(idle*1.65)):
     walking?1/24+B.clip-8:25/24+clock,talking?1:B.strength)
   for(const m of expressions)m.morphTargetInfluences![m.morphTargetDictionary!.Talk]=talking&&speaker==='senior'?lips:0
   bronya.position.set(talking?1.96:B.x,.014,talking?2.05:B.z)
   bronya.rotation.y=talking?Math.PI+1.77:B.yaw
 }
 return {scene:root,alexandrina:cast.find(a=>a?.id==='alexandrina')?.model,present:cast.flatMap(a=>a?[a.id]:[]),roam,pose(time:number){
   const walking=time<4
   // Blender frames 1–40 contain two strides. Frame 41 starts a separate sit.
   mixer.setTime(walking?time%1:Math.min(4.34,2+time-4))
   if(bronya&&partnerMixer){
     const desk=time-4
     // Walk repeats over frames 1–25. Sit, typing and conversation play through from 26.
     partnerMixer.setTime(walking?time%1:25/24+desk)
     bronya.rotation.y=Math.PI+1.24*T.MathUtils.smootherstep(time,10.29,11.23)
     if(walking){
       scene.position.set(-.39,0,5.24-.96*Math.floor(time))
       scene.rotation.y=0
       bronya.position.set(.41,0,5.05-time*.82)
     }else{
       scene.rotation.y=-Math.PI/2
       scene.position.set(2.27,.014,2.15)
       bronya.position.set(3.765,.014,1.72+.35*T.MathUtils.smoothstep(desk,.18,1.35)-.49*T.MathUtils.smootherstep(desk,1.52,2.4)+.49*T.MathUtils.smootherstep(time,10,10.94))
     }
     reply(time)
   }else if(walking){
     scene.rotation.y=0
     scene.position.set(.22,0,5.24-.96*Math.floor(time))
   }else{
     scene.rotation.y=Math.PI/2
     scene.position.set(1.65,.014,2.15)
   }
 },dispose(){
   root.removeFromParent()
   for(const actor of cast)actor?.motion.stopAllAction()
   partnerMixer?.stopAllAction()
   mixer.stopAllAction()
   for(const o of meshes){
     o.geometry.dispose()
     const m=o.material as T.MeshStandardMaterial
     m.map?.dispose();m.dispose()
     if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
   }
 }}
}
