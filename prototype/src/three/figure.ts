import * as T from 'three'

const {smoothstep,lerp,clamp}=T.MathUtils
const pi=Math.PI

// One landing per beat. The first and last strides ramp into and out of rest.
export function gait(progress:number,steps:number,length:number){
 const beat=clamp(progress,0,1)*steps
 const distance=beat<1?beat*beat/2:beat>steps-1?steps-1-(steps-beat)**2/2:beat-.5
 const weight=smoothstep(beat,0,.88)*smoothstep(steps-beat,0,.88)
 function foot(side:number){
   const offset=side>0?0:1
   const start=2*Math.floor((beat-offset)/2)+offset
   const f=clamp((beat-start-.012)/.976,0,1)
   const back=Math.max(0,start-1),front=clamp(start+1,0,steps-1)
   const position=lerp(back,front,smoothstep(f,0,1))
   const lift=Math.sin(pi*f)**2
   return {z:(position-distance)*length,y:lift*(.085+.028*Math.cos(pi*f)),pitch:lift*(.14+.44*Math.cos(pi*f))}
 }
 return {travel:distance/(steps-1),foot,weight,swing:-Math.cos(pi*beat)*weight,sway:Math.sin(pi*beat)*weight}
}

// Ring vertices share normals across the seam and through each bend.
function rings(rows:number,n:number){
 const g=new T.BufferGeometry()
 const p=new T.BufferAttribute(new Float32Array(rows*n*3),3)
 const uv=new T.BufferAttribute(new Float32Array(rows*n*2),2)
 const triangles:number[]=[]
 for(let r=0;r<rows;r++)for(let j=0;j<n;j++){
   const a=r*n+j,b=r*n+(j+1)%n
   uv.setXY(a,j/n,r/(rows-1))
   if(r)triangles.push(a-n,b-n,a,b-n,b,a)
 }
 g.setAttribute('position',p);g.setAttribute('uv',uv);g.setIndex(triangles)
 return {g,p}
}

// A profile describes horizontal sections from bottom to top.
type Section=[number,number,number,number?]
export function loft(profile:Section[],shape?:(point:T.Vector3,angle:number)=>void,n=32){
 const count=profile.length*3
 const {g,p}=rings(count+1,n)
 const path=new T.CatmullRomCurve3(profile.map(([y,x,z])=>new T.Vector3(x,y,z)))
 const point=new T.Vector3()
 for(let i=0;i<=count;i++){
   const u=i/count
   const {x,y,z}=path.getPoint(u)
   const k=u*(profile.length-1),a=Math.floor(k)
   const shift=lerp(profile[a][3]??0,profile[Math.ceil(k)][3]??0,k-a)
   for(let j=0;j<n;j++){
     const angle=2*pi*j/n
     point.set(x*Math.sin(angle),y,z*Math.cos(angle)+shift)
     shape?.(point,angle);p.setXYZ(i*n+j,point.x,point.y,point.z)
   }
 }
 g.computeVertexNormals()
 return g
}

const V=T.Vector3
// Two fixed lengths and a bend direction define a knee or elbow.
export function hinge(a:T.Vector3,b:T.Vector3,pole:T.Vector3,upper:number,lower:number){
 const dir=b.clone().sub(a)
 const d=clamp(dir.length(),Math.abs(upper-lower)+.001,upper+lower-.0001)
 dir.normalize()
 const along=(upper*upper-lower*lower+d*d)/(2*d)
 const offset=pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 return offset.multiplyScalar(Math.sqrt(Math.max(0,upper*upper-along*along))).addScaledVector(dir,along).add(a)
}

// A continuous sleeve or trouser leg. Parallel transport keeps the folds from
// spinning when an elbow passes the torso or a hand turns over.
export function limb(leg:boolean,firstPerson=false){
 const profile=leg?
   [[-.14,.004],[0,.085],[.17,.102],[.38,.097],[.64,.083],[.82,.073],[.91,.073],[1,.072],[1.1,.068],[1.24,.075],[1.43,.071],[1.69,.057],[1.9,.055],[1.94,.059],[1.98,.054],[2,.052],[2.01,.008]]:
   [[-.24,.004],[-.21,.046],[-.13,.071],[0,.083],[.19,.082],[.46,.075],[.7,.068],[.82,.069],[.91,.061],[1,.063],[1.1,.059],[1.23,.066],[1.48,.06],[1.76,.049],[1.8,.054],[1.86,.046],[1.94,.043],[1.99,.04],[2,.006]]
 // In first person the sleeve continues out of frame without a shoulder cap.
 if(firstPerson)profile.splice(0,3,[-.26,.066],[0,.067])
 const n=firstPerson?16:9,{g,p}=rings(profile.length,n)
 p.setUsage(T.DynamicDrawUsage)
 g.boundingSphere=new T.Sphere(new V(),1.4)
 const up=new V(),down=new V(),normal=new V(),axis=new V(),cross=new V(),point=new V(),tangent=new V()
 const q=new T.Quaternion()
 function update(a:T.Vector3,joint:T.Vector3,b:T.Vector3){
   up.subVectors(joint,a).normalize();down.subVectors(b,joint).normalize()
   axis.set(1,0,0).addScaledVector(up,-up.x).normalize()
   const bend=.24+.23*smoothstep(-up.dot(down),-.1,.8)
   for(let r=0;r<profile.length;r++){
     const [f,radius]=profile[r]
     const k=smoothstep(f,1-bend,1+bend)
     tangent.lerpVectors(up,down,k).normalize()
     q.setFromUnitVectors(up,tangent)
     normal.copy(axis).applyQuaternion(q)
     cross.crossVectors(normal,tangent)
     if(f<1)point.lerpVectors(a,joint,f)
     else point.lerpVectors(joint,b,f-1)
     if(Math.abs(f-1)<bend){
       const u=.5+.5*(f-1)/bend
       point.copy(joint).addScaledVector(up,-bend*(1-u)**2*a.distanceTo(joint)).addScaledVector(down,bend*u*u*b.distanceTo(joint))
     }
     for(let j=0;j<n;j++){
       const x=radius*Math.sin(j*2*pi/n),z=radius*Math.cos(j*2*pi/n)*(leg?1.09:1)
       p.setXYZ(r*n+j,point.x+x*normal.x+z*cross.x,point.y+x*normal.y+z*cross.y,point.z+x*normal.z+z*cross.z)
     }
   }
   p.needsUpdate=true;g.computeVertexNormals()
 }
 return {geometry:g,update}
}
