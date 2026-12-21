import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// The room uses unit cubes with different instance scales. Bevel in room units
// so a book spine and a long shelf both keep their original silhouettes.
export function roomSurfaces(batches:T.InstancedMesh[],wood:T.Texture,weave:T.Texture){
 const detail={value:0}
 const material=new T.MeshStandardMaterial({roughness:.7})
 const rounded=new RoundedBoxGeometry(1,1,1,1,.026)
 const timber=new Set([0xbe7050,0x743d39,0x614357,0xca805a,0xdf9663,0xd58a61,0xe49b6d,0xd78e5f])
 const color=new T.Color(),matrix=new T.Matrix4()
 for(const batch of batches){
   const type=new Float32Array(batch.count)
   for(let i=0;i<batch.count;i++){
     batch.getColorAt(i,color);batch.getMatrixAt(i,matrix)
     const rgb=color.getHex(),y=matrix.elements[13]
     if(y>0&&y<.06)type[i]=2
     else if(timber.has(rgb))type[i]=1
     else if(rgb===0x486585||rgb===0x537893)type[i]=3
     else if(rgb===0x797592||rgb===0xffb456||rgb===0x30213b)type[i]=4
   }
   batch.geometry=rounded.clone()
   batch.geometry.setAttribute('finishType',new T.InstancedBufferAttribute(type,1))
   batch.material=material
 }
 const common=`
   uniform float refinement;
   varying float finish;
   varying vec3 localPoint;
   varying vec3 faceNormal;
 `
 material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{refinement:detail,timber:{value:wood},fabric:{value:weave}})
   shader.vertexShader=common+'attribute float finishType;\n'+shader.vertexShader
     .replace('#include <beginnormal_vertex>',`
       vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
       vec3 objectNormal=normal*size;
     `)
     .replace('#include <begin_vertex>',`
       finish=finishType;
       float radius=min(.022,.28*min(size.x,min(size.y,size.z)))*refinement;
       vec3 transformed=sign(position)*.5+(normal-sign(position))*radius/size;
       localPoint=(instanceMatrix*vec4(transformed,1.)).xyz;
       faceNormal=abs(normal);
     `)
   shader.fragmentShader=common+'uniform sampler2D timber, fabric;\n'+shader.fragmentShader
     .replace('#include <metalnessmap_fragment>',`
       #include <metalnessmap_fragment>
       vec2 st=faceNormal.y>.7 ? localPoint.xz : faceNormal.x>.7 ? localPoint.zy : localPoint.xy;
       vec3 tint=vec3(1.);
       if(finish==1.){
         float grain=texture2D(timber,st*vec2(.48,1.2)).r;
         tint=vec3(.94,.84,.76)*(.35+grain*1.36);
         roughnessFactor-=.30*refinement;
       }else if(finish==2.){
         float thread=texture2D(fabric,st*.66).r;
         tint=vec3(.59,.62,.79)*(.44+.85*thread);
         roughnessFactor+=.29*refinement;
       }else if(finish==3.){
         tint=vec3(.75,.85,1.04)*(.68+.34*smoothstep(.0,2.8,localPoint.y));
       }else if(finish==4.){
         metalnessFactor+=.68*refinement;
         roughnessFactor-=.38*refinement;
       }
       float edge=min(3.22-abs(localPoint.x),localPoint.z+2.91);
       float contact=1.-.42*exp(-9.*max(0.,edge))*exp(-5.*max(0.,localPoint.y));
       diffuseColor.rgb*=mix(vec3(1.),tint*contact,refinement);
     `)
 }
 return {
   update(g:number){detail.value=T.MathUtils.smoothstep(g,.08,.96)},
   dispose(){
     for(const batch of batches)batch.geometry.dispose()
     material.dispose();rounded.dispose()
   }
 }
}
