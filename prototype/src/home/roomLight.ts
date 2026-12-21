import * as T from 'three'
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js'

// Only the 3D room passes through this lens. Captions and navigation stay sharp.
export function roomLight(){
 const target=new T.WebGLRenderTarget(1,1,{
   colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1),samples:4
 })
 const size=new T.Vector2(),clip=new T.Vector2()
 const uniforms={
   imageMap:{value:target.texture},depthMap:{value:target.depthTexture},
   size:{value:size},clip:{value:clip},detail:{value:0},entry:{value:0}
 }
 const lens=new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:`
     varying vec2 screen;
     void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}
   `,
   fragmentShader:`
     varying vec2 screen;
     uniform sampler2D imageMap,depthMap;
     uniform vec2 size,clip;
     uniform float detail,entry;
     float distanceAt(vec2 point){
       float d=texture2D(depthMap,point).x;
       return clip.x*clip.y/mix(clip.y,clip.x,d);
     }
     void main(){
       float pixels=entry*(1.-smoothstep(.08,.56,detail));
       float cell=max(1.,max(size.x,size.y)/570.);
       vec2 grid=(floor(screen*size/cell)+.5)*cell/size;
       vec3 color=mix(texture2D(imageMap,screen).rgb,texture2D(imageMap,grid).rgb,pixels);
       if(detail>.38){
         float z=distanceAt(screen);
         vec2 slope=clamp(vec2(dFdx(z),dFdy(z)),vec2(-.04),vec2(.04));
         float shade=0.;
         vec3 light=vec3(0.);
         float spin=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
         vec2 dir=vec2(cos(spin),sin(spin));
         // Compare nearby depths to the local surface, ignoring distant silhouettes.
         for(int i=0;i<12;i++){
           vec2 delta=dir*(.0015+float(i)*.001)*size.y;
           vec2 uv=screen+delta/size;
           float dz=z+dot(slope,delta)-distanceAt(uv);
           shade+=smoothstep(.012,.09,dz)*(1.-smoothstep(.22,.86,dz));
           light+=max(texture2D(imageMap,uv).rgb-.66,0.);
           dir=mat2(-.737,.676,-.676,-.737)*dir;
         }
         float soft=smoothstep(.38,.97,detail);
         vec3 lit=color*exp(-shade*.093)+light*.056;
         lit*=1.02-1.12*dot(screen-.5,screen-.5);
         lit=pow(lit,vec3(1.12,1.11,1.05))+vec3(.002,.003,.008);
         color=mix(color,lit,soft);
       }
       gl_FragColor=vec4(color,1.);
       #include <colorspace_fragment>
     }
   `
 })
 const quad=new FullScreenQuad(lens)
 return {
   render(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,detail:number,entry:number){
     renderer.getDrawingBufferSize(size)
     size.multiplyScalar(Math.min(1,Math.sqrt(2400000/(size.x*size.y)))).floor()
     target.setSize(size.x,size.y)
     clip.set(camera.near,camera.far)
     uniforms.detail.value=detail
     uniforms.entry.value=entry
     renderer.setRenderTarget(target)
     renderer.render(scene,camera)
     renderer.setRenderTarget(null)
     quad.render(renderer)
   },
   dispose(){quad.dispose();target.dispose();lens.dispose()}
 }
}
