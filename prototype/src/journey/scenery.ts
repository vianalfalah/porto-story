import {Container, Sprite, Texture, WebGLRenderer} from 'pixi.js'

// The foreground stays on Canvas 2D so it can also draw the scenery without WebGL.
export async function scenery(front:HTMLCanvasElement){
 const canvas=document.createElement('canvas')
 const renderer=new WebGLRenderer()
 await renderer.init({canvas,width:front.width,height:front.height,antialias:false})
 const stage=new Container()
 const sprites=new Map<HTMLCanvasElement,Sprite>()
 canvas.setAttribute('aria-hidden','true')
 canvas.className='scenery'
 front.before(canvas)
 function reset(){
   for(const sprite of sprites.values())sprite.destroy({texture:true,textureSource:true})
   sprites.clear()
   renderer.resize(front.width,front.height)
 }
 return {
   reset,
   begin(){stage.removeChildren()},
   draw(sheet:HTMLCanvasElement,x:number,alpha:number){
     let sprite=sprites.get(sheet)
     if(!sprite){
       const texture=Texture.from(sheet,true)
       texture.source.scaleMode='nearest'
       sprite=new Sprite(texture)
       sprites.set(sheet,sprite)
     }
     sprite.x=x; sprite.alpha=alpha
     stage.addChild(sprite)
   },
   render(){renderer.render(stage)},
   destroy(){reset();stage.destroy();renderer.destroy();canvas.remove()}
 }
}
