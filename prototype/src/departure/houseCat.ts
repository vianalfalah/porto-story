import * as T from 'three'
import {group,type models} from '../three/officeModels'

export function houseCat(m:ReturnType<typeof models>,room:T.Group,model:T.Group){
 const cat=group(room)
 cat.add(model)
 model.scale.setScalar(1.21)
 let sleeping=false
 model.traverse(node=>{
   if(node instanceof T.SkinnedMesh){
     node.castShadow=node.receiveShadow=true
     node.frustumCulled=false
   }
 })
 const floorShadow=m.shadow(cat,0,0,.45,.94,.002)
 floorShadow.material.opacity=.76
 const bedShadow=m.shadow(room,1.79,-3.67,.91,.96,.68)
 bedShadow.visible=false
 // The imported joints have different local axes. Apply motion in the cat's rest frame.
 function joint(name:string){
   const bone=model.getObjectByName(name)!
   const rest=bone.quaternion.clone(),parent=bone.parent!.getWorldQuaternion(new T.Quaternion())
   const inverse=parent.clone().invert(),angles=new T.Euler()
   return (x:number,y=0,z=0)=>bone.quaternion.setFromEuler(angles.set(x,y,z))
     .premultiply(inverse).multiply(parent).multiply(rest)
 }
 const back=joint('Back'),tailEnd=joint('Tail2')
 const head=joint('Head'),neck=joint('Neck'),tail=joint('Tail'),tip=joint('Tail1')
 const legs=['L','R'].flatMap((side,i)=>['Shoulder','Thigh'].map((name,j)=>({
   upper:joint(side+'_'+name),lower:joint(side+(j?'_Leg':'_Arm')),offset:Math.PI*(i+.57*j)
 })))
 const leftPaw=joint('L__FrontPaw'),rightPaw=joint('R_FrontPaw')
 const ease=T.MathUtils.smootherstep
 return (t:number)=>{
   const desk=t>=99
   const asleep=desk||t>=44&&t<59
   floorShadow.visible=!asleep
   bedShadow.visible=asleep
   if(asleep){
     cat.visible=true
     if(!sleeping){
       sleeping=true
       model.traverse(node=>{
         if(node instanceof T.SkinnedMesh)closeEyes(node)
       })
     }
     const breath=Math.sin(2.32*t)
     if(desk){
       cat.position.set(-1.806,.61,-3.985)
       cat.rotation.y=Math.PI/2-.49
       bedShadow.position.set(-1.732,.817,-3.957)
       bedShadow.scale.set(.54,.82,1)
       bedShadow.rotation.z=.46
     }else{
       cat.position.set(1.782,.464,-3.55)
       cat.rotation.y=1.53
     }
     back(.013*breath,desk?.12:1.49)
     if(desk){
       const lift=ease(t,116.55,117.65)-ease(t,121.2,123.5)
       const lean=ease(t,117.42,118.1)-ease(t,118.1,119.34)+.76*(ease(t,119.5,120.2)-ease(t,120.2,121.7))
       neck(.81-.38*lift-.07*lean-.013*breath,.08)
       head(-.81-.12*lift-.14*lean,.18-.06*lean,.12*lean-.025*lift)
     }else{
       neck(1.22-.013*breath,.08)
       head(-1.15,.59,.06)
     }
     leftPaw(1.64);rightPaw(1.64)
     if(desk){
       tail(.15,.88,-.91);tip(-.65,-.57,-.63);tailEnd(-1.15,.39+.08*breath,-.36)
     }else{
       tail(.02,0,.93);tip(-.46,.06,.53);tailEnd(-1.27,-.46,.36)
     }
     for(const [i,{upper,lower}] of legs.entries()){
       if(i%2){upper(-1.14);lower(2.21)}
       else{upper(.21);lower(-2.04)}
     }
     return
   }
   cat.visible=t>=30&&t<44
   if(!cat.visible)return
   const walk=ease(t,31.6,35),phase=walk*4*Math.PI,look=ease(t,33.4,35.4)
   const step=ease(walk,0,.1)-ease(walk,.86,1)
   cat.position.set(.297-.719*walk,.018+.006*step*Math.sin(phase*2),-4.02+.069*walk)
   cat.rotation.y=-1.475+.86*ease(t,34,35.4)
   neck(-.37*look+.022*Math.sin(3*t))
   head(-.71*look,.067*Math.sin(2*t),.13*Math.sin(2.6*t))
   tail(1.89+.12*Math.sin(3*t),.31*Math.sin(2*t))
   tip(.32,.21*Math.cos(2.2*t))
   for(const {upper,lower,offset} of legs){
     const lift=.48*step*Math.max(0,Math.cos(phase+offset))
     upper(.43*step*Math.sin(phase+offset)-lift*.54)
     lower(lift)
   }
 }
}

// The eye spheres and eyelids belong to different meshes in cat.glb.
// Close the lids along their natural slant and recess the eyes beneath them.
function closeEyes(mesh:T.SkinnedMesh){
 if(Array.isArray(mesh.material))return
 const {position,uv}=mesh.geometry.attributes
 const coat=mesh.material.name==='66D0F3B7'
 if(!coat&&mesh.material.name!=='CFB4CB77')return
 for(let i=0;i<position.count;i++){
   const u=uv.getX(i),v=uv.getY(i)
   if(coat&&u<.19&&v>.31&&v<.49){
     position.setZ(i,position.getZ(i)-.023)
   }else if(!coat&&Math.abs(u-.5)>.05&&Math.abs(u-.5)<.155&&v>.6&&v<.67){
     const x=Math.abs(position.getX(i)+.003)-.022
     const lid=.324+.32*x+16*x*x
     position.setY(i,lid+.085*(position.getY(i)-lid))
   }
 }
 position.needsUpdate=true
 mesh.geometry.computeVertexNormals()
}
