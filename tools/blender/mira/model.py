import bpy as b, mathutils as mu, numpy as np, os
from math import *
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
S=1.70/873
def mat(name,c,r=.75):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 col=tuple(((i/255+.055)/1.055)**2.4 for i in bytes.fromhex(c))+(1,)
 p.inputs[0].default_value=m.diffuse_color=col;p.inputs['Roughness'].default_value=r
 return m
skin=mat('Peach','ffcfb3');lip=mat('Smile','984d40');ear=mat('Ear','ec9e85')
rose=mat('Dusty rose','b8807c');top=mat('Mauve','ae7778');seam=mat('Piping','986665')
wool=mat('Oatmeal','edd5b4');edge=mat('Binding','dfc4a1');sock=mat('Ivory','fffaf6')
button=mat('Wood','ab7953',.38);dark=mat('Thread','674432')
hair=[mat('Chestnut '+str(i),c,.55) for i,c in enumerate(['54291d','64311f','743e27','582919','78432e','4e2218'])]
def obj(n,m,v,f,uv=None):
 d=b.data.meshes.new(n);d.from_pydata([(x*S,-z*S,(947-y)*S) for x,y,z in v],[],f);d.update()
 o=b.data.objects.new(n,d);sc.collection.objects.link(o);d.materials.append(m)
 d.polygons.foreach_set('use_smooth',[True]*len(f))
 if uv:
  layer=d.uv_layers.new();layer.data.foreach_set('uv',np.asarray(uv,dtype='f').ravel())
 return o
def smooth(P,k=4):
 p=np.array(P,float);q=np.vstack([p[0],p,p[-1]])
 for i in range(len(p)-1):
  a,c,d,e=q[i:i+4]
  for j in range(k):
   t=j/k
   yield c+.5*t*(d-a+t*(2*a-5*c+4*d-e+t*(3*(c-d)+e-a)))
 yield p[-1]
def grid(n,m,rows,loop=True,cap=True,repeat=0):
 N=len(rows[0]);f=[];v=sum(rows,[]);uv=[]
 for i in range(len(rows)-1):
  for j in range(N if loop else N-1):
   a=i*N+j;c=i*N+(j+1)%N
   f.append((a,a+N,c+N,c))
   if repeat:
    u=j*repeat/N;w=(j+1)*repeat/N;t=i*repeat/len(rows);h=(i+1)*repeat/len(rows)
    uv.extend([(u,t),(u,h),(w,h),(w,t)])
 if cap:
  f.extend([tuple(range(N)),tuple(range(len(v)-1,len(v)-N-1,-1))])
  if repeat:uv.extend([(0,0)]*(2*N))
 return obj(n,m,v,f,uv)
def body(n,m,P,N=48,fn=None,k=4,repeat=0):
 rows=[]
 for y,x,z,r,d in smooth(P,k):
  row=[]
  for j in range(N):
   a=tau*j/N
   dx,dy,dz=fn(a,y) if fn else (0,0,0)
   row.append((x+r*sin(a)+dx,y+dy,z+d*cos(a)+dz))
  rows.append(row)
 return grid(n,m,rows,repeat=repeat)
def ball(n,m,x,y,z,r,h,d,N=28):
 body(n,m,[(y-h*cos(a),x,z,r*sin(a),d*sin(a)) for a in np.linspace(.015,pi-.015,17)],N,k=1)
def sweep(n,m,P,N=16,axis=(0,0,1),rib=0,k=4,repeat=0):
 p=list(smooth(P,k));rows=[]
 for i,line in enumerate(p):
  c=mu.Vector(line[:3]);t=mu.Vector(p[min(i+1,len(p)-1)][:3]-p[max(i-1,0)][:3]).normalized()
  u=t.cross(mu.Vector(axis)).normalized();v=u.cross(t)
  row=[]
  for j in range(N):
   a=tau*j/N;f=1+(.052*cos(rib*a) if rib else 0)
   row.append(tuple(c+f*(u*line[3]*sin(a)+v*line[-1]*cos(a))))
  rows.append(row)
 return grid(n,m,rows,repeat=repeat)
def ribs(count,amt):
 return lambda a,y:(amt*sin(a)*cos(a*count),0,amt*cos(a)*cos(a*count))
# knit stitch relief
Y,X=np.mgrid[0:512,0:512]/64
A=2*pi*(Y-.75*abs(X%1-.5))
V=.5-.28*np.cos(2*pi*X)+.18*np.sin(A)+.04*np.cos(4*pi*X)
dy,dx=np.gradient(V);rgb=np.dstack([-dx*6,-dy*4,np.ones_like(X)])
rgb=.5+.5*rgb/np.linalg.norm(rgb,axis=2)[:,:,None]
im=b.data.images.new('Stockinette',512,512);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.dstack([rgb,np.ones_like(X)]).astype('f').ravel());im.pack()
nt=wool.node_tree;tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im;norm=nt.nodes.new('ShaderNodeNormalMap');norm.inputs[0].default_value=.46
nt.links.new(tex.outputs[0],norm.inputs[1]);nt.links.new(norm.outputs[0],nt.nodes.get('Principled BSDF').inputs['Normal'])
# head and neck
body('Neck',skin,[(183,0,0,20,22),(223,0,0,19,22),(237,0,0,26,29),(250,0,0,53,43),(282,0,0,52,42)])
def face(a,y):
 return 0,0,exp(-(min(a,tau-a)/.115)**2)*(6*exp(-((y-174)/5)**2)+3*exp(-((y-169)/9)**2))
head=body('Face',skin,[(92,0,0,7,8),(110,0,0,38,40),(142,0,0,48,51),(164,0,2,45,52),(179,0,4,40,49),(194,0,9,32,41),(204,0,18,19,30),(211,0,33,7,12),(212,0,35,1,2)],112,face,6)
col=head.data.color_attributes.new(name='Blush',type='FLOAT_COLOR',domain='POINT')
for v,c in zip(head.data.vertices,col.data):
 x,z,y=v.co/S;w=.62*exp(-((abs(x)-25)/14)**2-((947-y-173)/8)**2) if z<0 else 0
 c.color=(1,.63-.38*w,.45-.26*w,1)
bl=skin.copy();head.data.materials[0]=bl;nt=bl.node_tree;node=nt.nodes.new('ShaderNodeVertexColor');node.layer_name='Blush';nt.links.new(node.outputs[0],nt.nodes.get('Principled BSDF').inputs[0])
sweep('Smile',lip,[(x,191-2*(x/12)**2,52-1.85*(x/12)**2,.2+.55*(1-(x/12)**2)) for x in range(-12,13,3)],10)
for s in [-1,1]:
 ball('Ear',skin,45*s,167,2,8,14,10);ball('Concha',ear,50*s,167,4,3.5,9,6)
# clothes
def fold(a,y):
 f=sin(9*a+y*.018)+.6*sin(14*a-y*.029)
 return sin(a)*f,0,cos(a)*f
body('Blouse',top,[(246,0,0,52,38),(268,0,3,75,46),(313,0,10,83,58),(333,0,10,82,58),(364,0,6,74,51),(392,0,5,69,48),(402,0,5,74,50),(409,0,5,68,45),(422,0,5,65,45)],96,lambda a,y:(0,max(0,1-(y-246)/35)*19*max(cos(a),0)**3+2*sin(a*6)*exp(-((y-401)/15)**2),fold(a,y)[2]))
body('Waist',rose,[(408,0,5,70,49),(410,0,5,71,50),(421,0,5,72,51),(424,0,5,71,50)])
body('Seat',rose,[(421,0,4,71,51),(459,0,1,84,57),(505,0,-2,90,60),(530,0,-2,87,53),(544,0,-2,53,27),(548,0,0,12,10)],96,fold)
for s in [-1,1]:
 def drape(a,y):
  f=2.3*sin(6*a+.011*y)+1.4*sin(9*a-.014*y)+exp(-((y-882)/12)**2)*3*cos(4*a)
  return sin(a)*f,0,cos(a)*f
 body('Trouser',rose,[(473,s*41,0,40,43),(511,s*44,1,45,51),(548,s*46,0,43,52),(625,s*46,1,39,47),(704,s*45,-4,36,41),(767,s*45,-9,35,39),(858,s*48,-13,40,41),(899,s*48,-14,41,42),(902,s*48,-14,40,41)],80,drape,6)
 body('Hem',seam,[(y,s*48,-14,41.3,42.4) for y in [891,892.4]],80,drape,1)
 body('Sock',sock,[(873,s*42,-15,16,22),(908,s*42,-14,17,22),(922,s*44,1,19,36),(933,s*48,19,22,55),(942,s*49,19,21,54),(947,s*49,19,16,47)])
 # sleeves
 sweep('Sleeve',wool,[(s*56,278,0,34,39),(s*77,287,0,43,46),(s*115,337,0,37,38),(s*155,388,1,36,36),(s*174,410,3,34,35),(s*184,418,4,36,36),(s*196,431,5,34,34),(s*204,439,6,23,24)],96,rib=24,repeat=7)
 sweep('Cuff',edge,[(s*200,435,6,21),(s*206,443,6,23),(s*217,457,7,22),(s*222,464,7,20)],96,rib=24)
 sweep('Palm',skin,[(s*215,454,7,15,16),(s*224,468,7,13,17),(s*236,482,8,10,19),(s*243,493,8,7,18)],28)
 for i,L in enumerate([28,33,30,23]):
  z=22-i*9
  sweep('Finger',skin,[(s*239,487,z,5),(s*246,494,z,4.6),(s*(244+L*.36),492+L*.55,z+(1.5-i),4),(s*(243+L*.57),492+L*.92,z+(1.5-i)*2,3.3),(s*(243+L*.57),494+L*.92,z+(1.5-i)*2,1.5)])
 sweep('Thumb',skin,[(s*225,475,18,7),(s*229,486,25,6),(s*234,500,30,4),(s*235,502,30,2)])
# cardigan from left placket around back to right
P=[(238,0,0,39,35),(246,0,0,75,48),(264,0,0,94,55),(308,0,5,94,69),(335,0,4,92,70),(376,0,2,94,65),(426,0,0,100,66),(484,0,0,106,70),(505,0,0,104,69),(515,0,0,99,67),(518,0,0,98,66),(542,0,0,98,66),(545,0,0,96,65)]
def coat(y,r,d,z,t,add=0):
 gap=40+5*exp(-((y-308)/45)**2)-9*exp(-((y-239)/14)**2)
 a=asin(gap/r);a+=t*(tau-2*a)
 f=(.75*cos(102*pi*t)+1.1*sin(32*pi*t+y*.023)) if y<515 else 1*cos(172*pi*t)
 return (r+add+f)*sin(a),y,z+(d+add+f)*cos(a)+10*max(0,cos(a))**8+8*max(0,cos(a))**2*min(1,max(0,(y-435)/70))+11*min(0,cos(a))**3
rows=[];trim=[]
for y,x,z,r,d in smooth(P,5):
 rows.append([coat(y,r,d,z,i/344) for i in range(345)])
 X,y,Z=rows[-1][0];trim.append((X,y,Z))
for i,j,m in [(0,46,wool),(45,61,edge)]:
 o=grid('Cardigan',m,rows[i:j],False,False,13);mod=o.modifiers.new('Lining','SOLIDIFY');mod.thickness=.005
for s in [-1,1]:
 row=[]
 for i in range(240):
  y=239+i*306/239
  x,z=[np.interp(y,np.array(trim)[:,1],np.array(trim)[:,j]) for j in (0,2)]
  row.append([(s*(x+8*sin(a)),y,z+2+(4+.6*cos(y*1.1))*cos(a)-2*sin(a)) for a in np.linspace(0,tau,24,endpoint=False)])
 grid('Button band',edge,[r[::s] for r in row])
 for y in (368,423,478,529):
  x,z=[np.interp(y,np.array(trim)[:,1],np.array(trim)[:,j]) for j in (0,2)]
  if s==1:
   ball('Button',button,x,y,z+7,5.7,5.7,3)
   for dx in (-1.6,1.6):ball('Stitch',dark,x+dx,y,z+9.8,.85,1,.5,12)
  else:ball('Buttonhole',dark,-x,y,z+6,.9,4.5,.8,12)
# coiffure
ball('Crown',hair[0],0,135,-2,57,57,59,64)
body('Underlayer',hair[0],[(109,0,-14,42,39),(152,0,-25,58,32),(189,0,-34,65,31),(220,0,-36,66,29),(243,0,-41,56,23),(258,0,-47,39,12),(263,0,-48,16,5)])
for s in [-1,1]:
 for i in range(6):
  a=(i+.46)*.276;u=sin(a)*s;v=-cos(a);q=sin(i*1.4+s)*1.6;h=271-i*3+4*q
  path=[(s*3,80,0,3,3),(u*30,86,v*33,9,6),(u*51,110,v*54,12,7),(u*59,143,v*60,13,8),(u*65,173,v*66,14,9),(u*72+q*8,201,v*72,14,9),(u*73-q*5,221,v*76,12,8),(u*64-q*7,h-20,v*69,10,7),(u*67+q*3,h-5,v*70,6,4),(u*71+q*13,h,v*78,.35,.3)]
  sweep('Waves',hair[1+(i+(s>0))%5],path,40,(u,0,v),9,6)
 for i in range(3):
  t=i*6
  sweep('Side curl',hair[1+i],[(s*9,81,4,4,3),(s*39,97,16,13,7),(s*(53+t*.55),132,18-t,12,7),(s*(55+t),172,8-t,9,6),(s*(57+t),199,19-t,10,6),(s*(49+t),219,40-t,10,6),(s*(35+t),238,53-t,9,6),(s*(43+t),258-t,60-t,6,4),(s*(59+t),254-t,62-t,.4,.3)],36,(s,0,1),8,6)
 sweep('Wisp',hair[2],[(s*52,121,-8,2),(s*64,149,-7,2),(s*82,189,-5,2),(s*73,217,0,2),(s*79,237,3,1.5),(s*70,245,8,.2)],12)
 for i in range(5):
  end=[9,21,33,43,53][i]*s+5;ang=asin(end/61);v=cos(ang);u=sin(ang);H=[164,167,164,161,178][i]+2*sin(i+s)
  sweep('Fringe',hair[[2,1,3,2,1][i]],[(0,82,9,3,3),(u*24-4,86,29*v,8,6),(u*43-6,103,48*v+4,11,7),(u*55-5,130,57*v+5,12,8),(u*57-2,149,56*v+4,10,6),(end,H-4,53*v+3,5,3),(end+3,H,52*v+2,.3,.2)],40,(u,0,v),9,6)
sweep('Centre wave',hair[2],[(0,79,0,3,3),(-4,85,-32,9,6),(-8,110,-55,11,7),(-5,145,-62,13,8),(4,176,-70,14,8),(7,199,-76,14,8),(-6,219,-78,13,7),(-11,239,-75,11,7),(-4,260,-76,8,4),(11,273,-80,.4,.3)],40,(0,0,-1),9,6)
for o in sc.objects:
 if o.type=='MESH':
  center=sum((mu.Vector(p) for p in o.bound_box),mu.Vector())/8
  o.data.transform(mu.Matrix.Translation(-center));o.location=center
for screen in b.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active;sp.region_3d.view_location=(0,0,.85);sp.region_3d.view_distance=2.55;sp.region_3d.view_rotation=mu.Euler((pi/2,0,0)).to_quaternion();sp.region_3d.view_perspective='ORTHO';sp.shading.color_type='MATERIAL';sp.overlay.show_overlays=False
sc.render.engine='CYCLES'
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Mira.blend'))
b.ops.export_scene.gltf(filepath=os.path.abspath('Mira.glb'),export_apply=True)
