import * as T from 'three'
import {gait} from '../three/figure'

const {smootherstep:ease,lerp}=T.MathUtils
const half=Math.PI/2

// Rotate in the exported model's axes, independent of each bone's local roll.
export function morningBody(model:T.Group){
 model.traverse(o=>{
   if(o instanceof T.SkinnedMesh){
     const mat=o.material
     if(mat.name==='Vian body')mat.color.set('#789982')
     if(mat.name==='Vian finish')mat.color.set('#506f61')
     if(mat.name==='Vian Character surface')mat.color.setRGB(.49,.25,.16)
     o.frustumCulled=false
     o.castShadow=o.receiveShadow=true
   }
 })
 function joint(name:string,order:T.EulerOrder='XYZ'){
   const bone=model.getObjectByName('mixamorig'+name)!
   const rest=bone.quaternion.clone()
   const parent=bone.parent!.getWorldQuaternion(new T.Quaternion())
   const inverse=parent.clone().invert(),angles=new T.Euler()
   return (x:number,y=0)=>bone.quaternion.setFromEuler(angles.set(x,y,0,order))
     .premultiply(inverse).multiply(parent).multiply(rest)
 }
 const spine=joint('Spine'),back=joint('Spine1')
 const legs=['Right','Left'].map(side=>({
   hip:joint(side+'UpLeg','YXZ'),knee:joint(side+'Leg'),ankle:joint(side+'Foot')
 }))
 model.position.set(0,-.936,-.021)
 return (t:number,sit:number,turn:number,stand:number,step:ReturnType<typeof gait>,settle:number,height:number)=>{
   const tilt=lerp(.42*sit+.35*turn,half,stand)-.56*settle
   const lean=(sit-tilt)*(1-stand)-.18*Math.sin(stand*Math.PI)-.13*Math.sin(settle*Math.PI)
   spine(lean*.63)
   back(lean*.74)
   legs.forEach(({hip,knee,ankle},i)=>{
     const side=i?-1:1
     // The right thigh leads the pivot. The left follows while the right shin is still falling.
     const phase=t-i*.27
     const sweep=ease(phase,11.38,12.46)
     const hang=ease(phase,11.98,12.48)
     const drop=ease(phase,12.16,12.71)
     const bend=.23-.09*i+.12*sit+.13*Math.sin(Math.PI*sweep)
     // Solve hip and knee from each ankle's planted position, in metres.
     const foot=step.foot(side)
     const forward=.385*(1-stand)+foot.z+.36*settle
     const down=height-.102-foot.y
     const thigh=.433,shin=.401
     const flex=Math.acos(T.MathUtils.clamp((down*down+forward*forward-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1))
     const angle=Math.atan2(forward,down)+Math.atan2(shin*Math.sin(flex),thigh+shin*Math.cos(flex))
     hip(lerp(-tilt-bend,half-tilt-angle,drop),-side*.035+1.15*(turn-sweep))
     knee(lerp(bend*1.95+.79*hang,flex,drop))
     ankle(lerp(.22-.55*hang,angle-flex+foot.pitch,drop),side*(.18-.12*drop))
   })
   return tilt
 }
}

// Local 0–10 is the phone shot. The last five track seconds play at 1/3 speed.
export function wakeInBed(){
 const landing=new T.PerspectiveCamera()
 return (t:number,camera:T.PerspectiveCamera,phone:T.Group,lap:T.Group,pose:ReturnType<typeof morningBody>|undefined)=>{
   const narrow=ease(1.6-camera.aspect,0,1.05)
   const lift=ease(t,1.05,3.76),lower=ease(t,8.35,10.2),read=lift-lower
   const sit=ease(t,10.1,11.79),turn=ease(t,11.66,12.71),stand=ease(t,13.08,13.54)
   const step=gait((t-13.38)/1.03,4,.54),walk=step.travel,settle=ease(t,14.39,15)
   const arc=sit*half,lean=Math.sin(stand*Math.PI),lowering=Math.sin(settle*Math.PI)
   const tap=1-ease(Math.abs(t-4.9),0,.23)
   if(settle)landing.copy(camera,false)
   lap.visible=t<15
   const height=.793+.135*stand-.278*settle-.025*lowering+.013*step.sway**2
   lap.position.set(1.225-.437*turn-.385*stand-1.342*walk+.091*settle,height,
     -4.53+.154*turn+.996*walk**2+.019*step.sway)
   const tilt=pose?.(t,sit,turn,stand,step,settle,height)??0
   lap.rotation.set(-half+tilt,-half*turn+.56*step.weight,0,'YXZ')
   camera.position.copy(lap.position)
   camera.position.x-=.049*Math.sin(arc*2)+.083*turn+.1*(turn-stand)+.12*lean+.12*lowering
   camera.position.y+=.309+.348*Math.sin(arc)-.105*turn-.069*lean+.164*stand+.004*Math.sin(2*t)
   camera.position.z-=.58*Math.cos(arc)
   const pitch=.28-.43*ease(t,.32,2.8)-.11*lower-.416*sit-.42*ease(t,12,12.84)+.82*ease(t,13,13.94)-.064*walk-.085*lean-.09*lowering
   // Follow the cat as the phone lowers, before looking toward the desk.
   const glance=(ease(t,8.9,10.45)-ease(t,11.08,11.61))*(.09+(.26+.23*sit)*narrow**2)
   const yaw=Math.PI+glance-half*ease(t,11.52,12.81)+.38*(ease(t,13,13.65)-ease(t,13.65,14.55))+.08*(1-lift)
   camera.rotation.set(pitch,yaw,-.062*(1-lift)+.023*Math.sin(2*arc)-.042*Math.sin(turn*Math.PI)+.007*step.sway,'YXZ')
   camera.fov=65+19*narrow-10*read
   if(settle){
     camera.position.lerp(landing.position,settle)
     camera.quaternion.slerp(landing.quaternion,settle)
     camera.fov=lerp(camera.fov,landing.fov,settle)
   }
   phone.visible=t<10.2
   const sway=.003*Math.sin(2.18*t)
   const closer=camera.aspect<=1?.04*read:0
   // Clear the chest vertically before crossing from the right side of the bed.
   const away=1-read
   phone.position.set(.007+sway+.46*away,-.006-.003*tap+sway-.32*away**3,
     -.305-.039*narrow+closer+.005*Math.sin(t*1.9)+.105*away)
   phone.position.applyQuaternion(camera.quaternion).add(camera.position)
   phone.rotation.set(.06-.38*away-.04*tap,-.19-.41*away+3*sway,-.04-.29*away+2*sway,'YXZ')
   phone.quaternion.premultiply(camera.quaternion)
 }
}
