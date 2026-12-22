import * as T from 'three'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import type {laptopMotion} from '../three/laptopMotion'
import {hinge,limb} from '../three/figure'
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
 const edges=[.279,.318,.27,.153]
 const indexY=fingers[0][0].rotation.y
 return (grip:number,open:number,loosen:number,rim:number)=>{
   fingers[0][0].rotation.y=lerp(indexY,-.1,rim)
   fingers.forEach(([root,mid,tip],i)=>{
     const flex=loosen*(1-i/3)**2
     root.rotation.z=lerp(edges[i],.28+.06*i,grip)+open*.19-.038*flex
     mid.rotation.z=lerp(.06,1.27,grip)+open*.16-.024*flex
     tip.rotation.z=lerp(.05,1.06,grip)+open*.08
   })
   // Hook the thumb over the 6 mm rim, clearing the top before reaching for the door.
   thumb[0].rotation.set(1.62-.21*grip,.535-.3*grip+.043*rim+.04*loosen,-.365-.45*open-.175*rim-.03*loosen)
   thumb[1].rotation.z=lerp(.54,.7,grip)-.26*open+.32*rim
   thumb[2].rotation.z=lerp(1,.59,grip)-.6*open-.15*loosen
 }
}

export function carryHands(m:ReturnType<typeof models>,rig:T.Group,carton:T.Group,phone:T.Group,model:T.Group){
 model.traverse(node=>{
   if(!(node instanceof T.SkinnedMesh))return
   const mat=node.material
   if(mat.name==='Sawo matang')mat.color.setRGB(.62,.44,.334)
   if(mat.name==='Nails')mat.color.setRGB(.69,.37,.28)
   mat.emissive.copy(mat.color).multiplyScalar(.035)
 })
 const origin=new T.Vector3()
 const shirt=m.shirt.clone(),rib=new T.MeshStandardMaterial({roughness:.88}),trim=rib.clone()
 function outfit(home:boolean){
   shirt.color.set(home?'#85ab91':'#23466a')
   rib.color.set(home?'#506f61':'#162f4a')
   trim.color.set(home?'#a5c1af':'#496885')
 }
 function cuff(parent:T.Group){
   const root=group(parent),sleeve=limb(false,true)
   m.mesh(root,sleeve.geometry,shirt,0,0,0,.86,.86,.86)
   const band=group(root)
   m.cyl(band,rib,0,.021,0,.043,.043)
   m.cyl(band,trim,0,.009,0,.044,.002)
   function pose(shoulder:T.Vector3,pole:T.Vector3){
     // When the wrist reaches forward, the shoulder follows instead of stretching the sleeve.
     shoulder.sub(root.position).clampLength(.14,.652)
     const elbow=hinge(origin,shoulder,pole,.296,.37)
     sleeve.update(shoulder.divideScalar(.86),elbow.divideScalar(.86),origin)
     band.quaternion.setFromUnitVectors(up,elbow.normalize())
   }
   return {position:root.position,root,pose}
 }
 const arms=[-1,1].map(side=>{
   const hand=group(rig)
   const skin=side===1?model:clone(model)
   hand.add(skin)
   hand.scale.x=side
   skin.quaternion.set(-.5,-.5,-.5,.5)
   const fingers=['Index','Middle','Ring','Pinky'].map(name=>
     [1,2,3].map(i=>skin.getObjectByName(name+i)!))
   const thumb=['Thumb1','Thumb2','Thumb3'].map(name=>skin.getObjectByName(name)!)
   return {side,hand,skin,fingers,thumb,forearm:cuff(rig),bend:fit(skin)}
 })
 const mobile=clone(model),wrist=group(phone)
 mobile.rotation.set(-half,0,0)
 wrist.add(mobile)
 const sleevePhone=cuff(wrist)
 const pole=new T.Vector3(),joint=new T.Vector3(),target=new T.Vector3(),roll=new T.Quaternion()
 const palmDown=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),half)
 const thumb=mobile.getObjectByName('Thumb3')!
 const baseThumb=mobile.getObjectByName('Thumb1')!,midThumb=mobile.getObjectByName('Thumb2')!
 let phoneReady=false
 function work(t:number,mouse:T.Group,motion:ReturnType<typeof laptopMotion>){
   const {retire,presses,click}=motion
   rig.visible=retire<1
   if(!rig.visible)return
   for(const {side,hand,skin,fingers,forearm,thumb} of arms){
     const reach=side===1?motion.mouse:0
     const lift=Math.sin(reach*Math.PI)
     const offset=side===1?4:0
     const inner=presses[offset]+presses[offset+1],outer=presses[offset+2]+presses[offset+3]
     const active=inner+outer
     // Rest the thumbs over the space bar. The right thumb wraps around the mouse.
     thumb[0].rotation.set(1.75-.15*reach,.455+.085*reach,-.77+.25*reach)
     thumb[1].rotation.z=.24+.16*reach
     thumb[2].rotation.z=.31+.03*reach
     const drift=(.007*Math.sin(t*3.1+side)+.004*Math.sin(t*6.7))*(1-motion.mouse*.83)
     skin.rotation.set(0,-half,0)
     hand.rotation.set(lerp(.22,.145,reach),side*(.24*(1-reach)+.04*lift),side*.027*(inner-outer))
     hand.position.set(
       lerp(side*(.103+drift+.003*(outer-inner)),mouse.position.x+.008,reach),
       lerp(.879-active*.002,.879,reach)+.082*lift+.03*Math.sin(retire*Math.PI),
       lerp(.608+drift*.45-.008*active-.019*presses[offset+3],mouse.position.z+.132,reach)+.038*lift+.48*retire)
     fingers.forEach(([base,mid,tip],i)=>{
       const down=presses[offset+i]
       const follow=.13*((i?presses[offset+i-1]:0)+(i<3?presses[offset+i+1]:0))
       base.rotation.y=lerp([.17,.01,-.18,-.414][i],[-.03,-.046,-.255,-.24][i],reach)
       base.rotation.z=lerp([.39,.44,.37,.332][i]+[.177,.166,.154,.167][i]*down+.08*follow,[.283+.032*click,.349,.535,.683][i],reach)
       mid.rotation.z=lerp(.64+.02*i+.11*down+follow,.4,reach)
       tip.rotation.z=lerp(.31+.05*down+.4*follow,.19,reach)
     })
     forearm.position.copy(hand.position)
     forearm.position.add(joint.set(0,0,.026).applyQuaternion(hand.quaternion))
     hand.visible=forearm.root.visible=true
     forearm.pose(joint.set(side*.28,.69,1.35),pole.set(side*.54,-1,.32))
   }
 }
 // Two gentle passes from behind the ears toward the back, in desk coordinates.
 function stroke(t:number){
   rig.visible=true
   arms[0].hand.visible=arms[0].forearm.root.visible=false
   const {hand,skin,forearm,thumb,fingers}=arms[1]
   hand.visible=forearm.root.visible=true
   const reach=smootherstep(t,17.25,18.5)-smootherstep(t,21.9,23.45)
   const away=1-reach
   const reset=smootherstep(t,19.85,20.6)
   const pass=smootherstep(t,18.48,19.92)-reset+.78*smootherstep(t,20.57,21.97)
   const lift=Math.sin(Math.PI*reset)
   skin.rotation.set(0,-half,0)
   hand.rotation.set(.101+.014*pass,.51+.13*pass-.24*away,-.17+.22*pass,'YXZ')
   hand.position.set(.605+.058*pass+.4*away*reach,1.003-.032*pass+.022*pass*pass+.024*lift-.002*reset,.66-.11*pass)
   hand.position.y+=.105*Math.sin(Math.PI*away)-.36*away*away
   hand.position.z+=.59*away*away
   thumb[0].rotation.set(1.48,-.14+.055*pass,-.54)
   thumb[1].rotation.z=.23
   thumb[2].rotation.z=.26
   fingers.forEach(([base,mid,tip],i)=>{
     base.rotation.y=.125-.094*i
     base.rotation.z=[.312+.08*pass,.403,.26+.018*pass,.185+.102*pass][i]+.075*away
     mid.rotation.z=.18+.018*i+.19*away-.06*lift
     tip.rotation.z=.1+.02*i
   })
   forearm.position.copy(hand.position).add(joint.set(0,0,.022).applyQuaternion(hand.quaternion))
   forearm.pose(joint.set(.63+.075*pass,.92,1.26),pole.set(1,-.24,-.32))
 }
 function openLaptop(edge:T.Group,reach:number,lid:number,time:number){
   const {hand,forearm,bend,fingers}=arms[1]
   arms[0].hand.visible=arms[0].forearm.root.visible=false
   hand.visible=forearm.root.visible=true
   edge.getWorldPosition(target)
   rig.worldToLocal(target)
   hand.position.set(.285,.74,1.09)
   target.add(joint.set(.069,.061-.029*lid,.114))
   hand.position.lerp(target,reach)
   hand.position.y+=.117*Math.sin(Math.PI*reach)
   hand.rotation.set(-.36+.37*lid,.21,.98-.38*lid,'YXZ')
   // Pinch the bezel before the hinge moves, then uncurl before pulling away.
   const pinch=smootherstep(time,80.23,80.55)-smootherstep(time,82.08,82.34)
   bend(.52*pinch,.16*(1-reach),0,.27*pinch)
   fingers.forEach(([base,mid,tip],i)=>{
     const curl=smootherstep(time,80.17+i*.045,80.48+i*.035)-smootherstep(time,82.08+i*.032,82.32+i*.03)
     base.rotation.z+=curl*(.1-.05*i)
     mid.rotation.z+=curl*(.29-.135*i)
     tip.rotation.z+=curl*(.15-.065*i)
   })
   forearm.position.copy(hand.position).add(joint.set(0,0,.014).applyQuaternion(hand.quaternion))
   forearm.pose(joint.set(.218,1.035,1.24-.136*reach),pole.set(.72,-1,.2))
 }
 function pack(item:T.Group,activeSide:number,time:number){
   const reach=smootherstep(time,.03,.77)-smootherstep(time,3.13,3.98)
   const close=smootherstep(time,.6,.85)-smootherstep(time,3.03,3.42)
   const stack=activeSide===0,mug=activeSide===1
   const clear=smootherstep(time,2.56,3.37)
   for(const {side,forearm,hand,bend} of arms){
     const active=stack||side===activeSide
     hand.visible=forearm.root.visible=active&&reach>0
     if(!hand.visible)continue
     const away=1-reach
     const arc=Math.sin(Math.PI*away)
     hand.position.copy(carton.position).add(item.position)
     hand.position.x+=side*((stack?.218:mug?.105:.093)+.042*(1-close))
     hand.position.y+=stack?.17+.151*clear:.088+.078*clear
     hand.position.z+=stack?.116:mug?.131:.079
     hand.position.lerp(target.set(.37*side,-.48,.34),away)
     hand.position.y+=.154*arc
     hand.rotation.set(-.28-.29*arc-.38*clear,side*(stack?.02:mug?.085:.25),side*.06,'YXZ')
     bend(close*(stack?.1:mug?.85:.51),.23*(1-close),0,stack?close:0)
     forearm.position.copy(hand.position).add(joint.set(side*.006,-.004,.012).applyQuaternion(hand.quaternion))
     const lean=smootherstep(-hand.position.z,.36,.59)
     forearm.pose(joint.set(side*(.24+.18*lean),-.32,.13-.14*lean),pole.set(side*(1.02+.65*lean),-1,.16))
   }
 }
 function carry(reach:number,handle:T.Object3D,release:number,t:number){
   if(release===1)return
   if(reach){
     handle.getWorldQuaternion(roll)
     handle.getWorldPosition(target)
     target.add(joint.set(0,.038,.095).applyQuaternion(roll))
     rig.worldToLocal(target)
     roll.multiply(palmDown)
   }
   for(const {side,forearm,hand,bend,fingers} of arms){
     hand.visible=forearm.root.visible=true
     const pull=side===1?reach:0
     const lift=Math.sin(Math.PI*pull),grip=side===1?smootherstep(t,14.56,14.98)-smootherstep(t,15.48,15.81):0
     // Shift one grip at a time along the rim, leaving the other hand loaded.
     const start=side<0?2.77:3.78
     const loosen=smootherstep(t,start,start+.31)-smootherstep(t,start+.47,start+.85)
     const slide=smootherstep(t,start+.12,start+.68)-smootherstep(t,10.5,11)
     const rim=1-smootherstep(pull+release,0,.35)
     hand.position.set(side*.264,-.025+.01*rim+.003*loosen,.104-.014*slide)
       .applyQuaternion(carton.quaternion).add(carton.position)
     if(pull)hand.position.lerp(target,pull)
     hand.position.x+=side*(lift*.099+.075*smootherstep(release,0,.47))
     hand.position.z+=release*release*.39
     hand.position.y+=lift*.125+.039*Math.sin(release*Math.PI)-release**3*.19
     hand.quaternion.copy(carton.quaternion)
     if(pull)hand.quaternion.slerp(roll,pull)
     bend(grip,lift+release,loosen,rim)
     if(pull)fingers.forEach(([base,mid,tip],i)=>{
       const curl=smootherstep(t,14.52+i*.042,14.91+i*.035)-smootherstep(t,15.43+i*.045,15.74+i*.035)
       base.rotation.z+=.06*curl
       mid.rotation.z+=1.21*(curl-grip)
       tip.rotation.z+=1.01*(curl-grip)
     })
     forearm.position.copy(hand.position).add(joint.set(side*.003,0,.029).applyQuaternion(hand.quaternion))
     forearm.pose(joint.set(side*.228,-.275,.065),pole.set(side*.68,-1,.36))
   }
 }
 // Reuse the phone grip for the ID, with the fingers behind the card.
 function card(badge:T.Group,release:number){
   if(release===1){
     if(wrist.parent!==phone)phone.add(wrist)
     return
   }
   if(wrist.parent!==badge){
     badge.add(wrist)
     phoneReady=false
     mobile.scale.x=1
     sleevePhone.position.set(.027,-.002,0)
     wrist.rotation.set(0,0,0)
     baseThumb.rotation.set(2.29,.051,-1.281)
     midThumb.rotation.z=.576
     thumb.rotation.z=.555
     for(const [digit,x] of [['Index',-.159],['Middle',-.095],['Ring',-.068],['Pinky',-.068]] as const){
       mobile.getObjectByName(digit+1)!.rotation.set(x,digit==='Pinky'?.12:-.06,.085)
       mobile.getObjectByName(digit+2)!.rotation.z=.16
       mobile.getObjectByName(digit+3)!.rotation.z=.13
     }
   }
   wrist.rotation.z=-.24-.36*release
   wrist.position.set(.096+.28*release,-.051+.13*Math.sin(Math.PI*release),-.03+.51*release**2)
   rig.localToWorld(target.set(.208,-.22,-.06))
   rig.localToWorld(pole.set(.82,-1.22,.14))
   wrist.worldToLocal(target)
   wrist.worldToLocal(pole).sub(target)
   sleevePhone.pose(target,pole)
 }
 function tapPhone(delta:number,resting=false){
   wrist.visible=!resting
   if(resting)return
   if(!phoneReady){
     phoneReady=true
     mobile.scale.x=.945
     // Seat the palm behind the case and curl the fingertips around its far edge.
     wrist.position.set(.071,-.079,-.033)
     wrist.rotation.set(0,-.04,-.609)
     sleevePhone.position.set(.018,0,0)
     sleevePhone.pose(target.set(.61,-.12,.09),pole.set(.1,-1,.1))
     for(const [digit,x,y,z,mid,tip] of [
       ['Index',.03,-.08,.189,.088,.12],
       ['Middle',.097,-.026,.247,.313,1.149],
       ['Ring',.103,-.029,.047,.663,1.218],
       ['Pinky',-.024,-.249,-.138,.495,1.149]
     ] as const){
       mobile.getObjectByName(digit+1)!.rotation.set(x,y,z)
       mobile.getObjectByName(digit+2)!.rotation.z=mid
       mobile.getObjectByName(digit+3)!.rotation.z=tip
     }
   }
   const reach=smootherstep(delta,-.3,0)-smootherstep(delta,.12,.65)
   const tap=1-smootherstep(Math.abs(delta),0,.14)
   const arc=Math.sin(Math.PI*reach)
   baseThumb.rotation.set(2.704-.156*reach+.06*arc,-.462+.632*reach,-.817+.009*reach-.16*arc)
   midThumb.rotation.z=.402+.128*reach
   thumb.rotation.z=.264+.115*reach+.047*tap
 }
 return {pack,carry,work,stroke,card,openLaptop,tapPhone,outfit}
}
