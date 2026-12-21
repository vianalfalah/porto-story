import * as T from 'three'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import type {laptopMotion} from '../three/laptopMotion'
import {loft} from '../three/figure'
import {group,type models} from '../three/officeModels'

const up=new T.Vector3(0,1,0),half=Math.PI/2
const {lerp,smootherstep}=T.MathUtils

// The GLB uses the wrist as origin. Fingers extend along -X, palm faces -Y.
function fit(model:T.Object3D){
 model.traverse(node=>{
   if(node instanceof T.SkinnedMesh){
     node.frustumCulled=false
     node.castShadow=node.receiveShadow=true
   }
 })
 const fingers=['Index','Middle','Ring','Pinky','Thumb'].map(name=>
   [1,2,3].map(i=>model.getObjectByName(name+i)!))
 const thumb=fingers.pop()!
 const edges=[.245,.318,.27,.145]
 return (grip:number,open:number)=>{
   fingers.forEach(([root,mid,tip],i)=>{
     root.rotation.z=lerp(edges[i],.28+.06*i,grip)+open*.19
     mid.rotation.z=lerp(.06,1.27,grip)+open*.16
     tip.rotation.z=lerp(.05,1.06,grip)+open*.08
   })
   thumb[0].rotation.set(1.62-.21*grip,.535-.3*grip,-.365-.45*open)
   thumb[1].rotation.z=lerp(.54,.7,grip)-.26*open
   thumb[2].rotation.z=lerp(1,.59,grip)-.6*open
 }
}

// Local joint angles fitted to the 78 mm phone. The little finger supports the base.
function holdPhone(model:T.Object3D){
 const pose=[
   ['Thumb',2.29,.051,-1.281,.576,.555],
   ['Index',-.159,-.047,.334,.411,1.023],
   ['Middle',-.095,.01,.471,.788,1.32],
   ['Ring',-.068,-.018,.339,.863,1.32],
   ['Pinky',-.068,-.81,.179,.914,.822]
 ] as const
 for(const [name,x,y,z,mid,tip] of pose){
   model.getObjectByName(name+1)!.rotation.set(x,y,z)
   model.getObjectByName(name+2)!.rotation.z=mid
   model.getObjectByName(name+3)!.rotation.z=tip
 }
}

export function carryHands(m:ReturnType<typeof models>,rig:T.Group,carton:T.Group,phone:T.Group,model:T.Group){
 const sleeve=loft([
   [-.004,.034,.034],[0,.037,.037],[.009,.039,.039],[.044,.038,.037],
   [.052,.05,.047],[.076,.054,.05],[.094,.051,.048],[.124,.059,.055],
   [.19,.065,.061],[.29,.069,.067],[.34,.071,.07]
 ],(p,a)=>{
   const fold=.0022*Math.sin(a*7+p.y*23)*T.MathUtils.smoothstep(p.y,.04,.13)
   p.x+=fold*Math.sin(a);p.z+=fold*Math.cos(a)
 })
 function cuff(parent:T.Group){
   const arm=group(parent)
   m.mesh(arm,sleeve,m.shirt,0,0,0)
   m.cyl(arm,'#153748',0,.024,0,.040,.043)
   m.cyl(arm,'#326075',0,.012,0,.0405,.002)
   return arm
 }
 const arms=[-1,1].map(side=>{
   const hand=group(rig)
   const skin=side===1?model:clone(model)
   hand.add(skin)
   hand.scale.x=side
   skin.quaternion.set(-.5,-.5,-.5,.5)
   const fingers=['Index','Middle','Ring','Pinky'].map(name=>
     [1,2,3].map(i=>skin.getObjectByName(name+i)!))
   return {side,hand,skin,fingers,forearm:cuff(rig),bend:fit(skin)}
 })
 const mobile=clone(model),wrist=group(phone,.074,-.064,-.040)
 wrist.rotation.z=-.32
 mobile.rotation.set(-half,0,0)
 wrist.add(mobile)
 holdPhone(mobile)
 const sleevePhone=cuff(wrist)
 sleevePhone.position.set(.027,-.002,0)
 sleevePhone.rotation.z=-2.04

 const joint=new T.Vector3(),target=new T.Vector3(),roll=new T.Quaternion()
 const palmDown=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),half)
 const thumb=mobile.getObjectByName('Thumb3')!
 function work(t:number,mouse:T.Group,motion:ReturnType<typeof laptopMotion>){
   const {retire,press,finger,click}=motion
   rig.visible=retire<1
   thumb.rotation.z=.555-.22*(1-smootherstep(Math.abs(t-40.94),0,.29))
   if(!rig.visible)return
   for(const {side,hand,skin,fingers,forearm} of arms){
     const reach=side===1?motion.mouse:0
     const lift=Math.sin(reach*Math.PI)
     const active=finger>=0&&(finger>=4?1:-1)===side?press:0
     const drift=(.007*Math.sin(t*3.1+side)+.004*Math.sin(t*6.7))*(1-motion.mouse*.83)
     skin.rotation.set(0,-half,0)
     hand.rotation.set(0,side*(.09*(1-reach)+.04*lift),0)
     hand.position.set(
       lerp(side*(.099+drift),mouse.position.x+.005,reach),
       lerp(.889-active*.002,.884,reach)+.082*lift+.03*Math.sin(retire*Math.PI),
       lerp(.617+drift*.65,mouse.position.z+.122,reach)+.038*lift+.48*retire)
     fingers.forEach(([base,mid,tip],i)=>{
       const down=finger%4===i?active:0
       base.rotation.y=lerp([.01,0,.005,-.02][i],[-.116,-.065,-.022,-.026][i],reach)
       base.rotation.z=lerp([.18,.215,.166,.109][i]+.16*down,[.14+.062*click,.18,.277,.42][i],reach)
       mid.rotation.z=lerp(.48+.078*down,.28,reach)
       tip.rotation.z=lerp(.22+.043*down,.17,reach)
     })
     forearm.position.copy(hand.position)
     forearm.position.z+=.017
     forearm.scale.y=2.83
     forearm.quaternion.setFromUnitVectors(up,joint.set(side*(.28-.25*reach),-.056-lift*.18,1).normalize())
   }
 }
 function carry(reach:number,handle:T.Object3D,release:number,t:number){
   if(release===1){
     thumb.rotation.z=.555-.21*(1-smootherstep(t,49.5,51.8))
     return
   }
   if(reach){
     handle.getWorldQuaternion(roll)
     handle.getWorldPosition(target)
     target.add(joint.set(0,.038,.095).applyQuaternion(roll))
     rig.worldToLocal(target)
     roll.multiply(palmDown)
   }
   for(const {side,forearm,hand,bend} of arms){
     const pull=side===1?reach:0
     const lift=Math.sin(Math.PI*pull),grip=smootherstep(pull,.83,1)
     hand.position.set(side*.264,-.025,.104).applyQuaternion(carton.quaternion).add(carton.position)
     if(pull)hand.position.lerp(target,pull)
     hand.position.x+=side*(lift*.099+.075*smootherstep(release,0,.47))
     hand.position.z+=release*release*.39
     hand.position.y+=lift*.125+.039*Math.sin(release*Math.PI)-release**3*.19
     hand.quaternion.copy(carton.quaternion)
     if(pull)hand.quaternion.slerp(roll,pull)
     bend(grip,lift+release)
     forearm.position.copy(hand.position).add(joint.set(side*.003,0,.029).applyQuaternion(hand.quaternion))
     joint.set(forearm.position.x+side*.065*(1-pull),-.557,-.04).sub(forearm.position)
     forearm.scale.y=joint.length()/.34
     forearm.quaternion.setFromUnitVectors(up,joint.normalize())
   }
 }
 return {carry,work}
}
