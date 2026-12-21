"""Blender 5.3 • rebuild from the supplied VRM. Run from this directory."""
import bpy as b, bmesh,os,shutil,tempfile
from math import *
from mathutils import Vector,Matrix
from pathlib import Path
source=Path(os.getenv('WISE_VRM',Path.home()/'Downloads/7889537586312711199.vrm'))
b.ops.wm.read_factory_settings(use_empty=True)
with tempfile.TemporaryDirectory() as td:
 glb=Path(td)/'Wise.glb'
 shutil.copyfile(source,glb)
 b.ops.import_scene.gltf(filepath=str(glb))
sc=b.context.scene
rig=b.data.objects['Bip001']
body,hair,face=[b.data.objects['Wise_'+n] for n in ('Body_1','Body_2','Face')]
for o in list(sc.objects):
 if o.type=='MESH' and not o.data.materials:b.data.objects.remove(o,do_unlink=True)
def parts(o):
 data=o.data
 parent=list(range(len(data.vertices)))
 def root(i):
  while parent[i]!=i:i=parent[i]
  return i
 first={}
 for v in data.vertices:
  k=tuple(round(f,5) for f in v.co)
  parent[v.index]=first.setdefault(k,v.index)
 for e in data.edges:
  a,c=map(root,e.vertices)
  parent[a]=c
 groups={}
 for v in data.vertices:groups.setdefault(root(v.index),[]).append(v)
 return sorted(groups.values(),key=len,reverse=True)
def trim(o,groups):
 bm=bmesh.new();bm.from_mesh(o.data)
 keep={v.index for g in groups for v in g}
 bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.index not in keep],context='VERTS')
 bm.to_mesh(o.data);bm.free();o.data.update()
bp=parts(body)
assert [len(x) for x in bp[:8]]==[1922,974,915,771,771,410,335,335]
trim(body,bp[2:8]+[p for p in bp[12:] if max(v.co.z for v in p)<.17])
trim(hair,[g for g in parts(hair) if min(v.co.z for v in g)>1.45])
def linear(hexcode):
 return tuple(((int(hexcode[k:k+2],16)/255+.055)/1.055)**2.4 for k in (0,2,4))+(1,)
def material(name,col,rough=.62,metal=0,tex=None,lit=.16):
 m=b.data.materials.new(name);m.use_nodes=True;m.diffuse_color=linear(col)
 nodes=m.node_tree.nodes;connect=m.node_tree.links.new
 bs=nodes.get('Principled BSDF')
 bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
 bs.inputs['Specular IOR Level'].default_value=.19
 bs.inputs['Emission Strength'].default_value=lit
 for socket in ('Base Color','Emission Color'):bs.inputs[socket].default_value=linear(col)
 if tex:
  im=nodes.new('ShaderNodeTexImage');im.image=b.data.images[tex];im.location=(-620,150)
  mul=nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1;mul.inputs[2].default_value=linear(col);mul.location=(-320,200)
  connect(im.outputs[0],mul.inputs[1])
  for socket in ('Base Color','Emission Color'):connect(mul.outputs[0],bs.inputs[socket])
 return m
face.data.materials[0]=material('Face | original UV','FFF8F1',tex='Wise_Face_D',lit=.48)
hair.data.materials[0]=material('Hair | blue black','252632',.49,tex='Wise_Body_Map2_D',lit=.12)
body.data.materials[0]=material('Skin | original UV','FFF5EA',tex='Wise_Body_Map1_D',lit=.34)
body.data.materials.append(material('Chinos | graphite','BBC5DE',tex='Wise_Body_Map1_D'))
shoe=material('Sneakers | pearl grey','F5F7FF',tex='Wise_Body_Map1_D')
sat=shoe.node_tree.nodes.new('ShaderNodeHueSaturation')
sat.inputs['Saturation'].default_value=.04
sat.location=(-460,90)
shoe.node_tree.links.new(shoe.node_tree.nodes.get('Image Texture').outputs[0],sat.inputs['Color'])
shoe.node_tree.links.new(sat.outputs[0],next(n for n in shoe.node_tree.nodes if n.type=='MIX_RGB').inputs[1])
body.data.materials.append(shoe)
pants={v.index for v in parts(body)[0]}
for p in body.data.polygons:
 if p.center.z<.98:p.material_index=1 if p.vertices[0] in pants else 2
navy=material('Bomber | midnight twill','20364F',.56)
rib=material('Knit | storm blue','13263C',.82)
stitch=material('Seams | indigo','395470')
cotton=material('Crew neck | pearl','F1ECE1',.89)
nickel=material('Hardware | satin nickel','B8C5CB',.31,.65)
tape=material('Webbing | ink','152037')
teal=material('ID | lagoon','239792')
amber=material('Leather | saddle','BB7243')
def finish(o,name,mat,weight=None):
 o.name=name;o.data.materials.append(mat)
 if weight:
  o.parent=rig
  mod=o.modifiers.new('Wise skeleton','ARMATURE');mod.object=rig
  for v in o.data.vertices:
   for bone,w in weight(v.co).items():
    if w<=0:continue
    key='Bip001 '+bone
    assert key in rig.data.bones,key
    vg=o.vertex_groups.get(key) or o.vertex_groups.new(name=key)
    vg.add([v.index],w,'REPLACE')
 return o
def smooth(x):
 x=min(1,max(0,x));return x*x*(3-2*x)
# Shorten the fringe over the eyes and sweep it away from the bridge of the nose.
for v in hair.data.vertices:
 p=v.co
 lift=smooth((p.y-.072)/.014)*smooth((1.66-p.z)/.13)*smooth((.06-abs(p.x))/.029)
 p.z+=.041*lift
 p.x+=.014*lift
 p.y+=.006*lift
 if p.y<-.03 and p.z<1.54:p.z+=.013*smooth((1.54-p.z)/.07)
hair.data.update()
def trunk(p):
 a=smooth((p.z-.91)/.135);c=smooth((p.z-1.045)/.147)
 return {'Pelvis':1-a,'Spine1':a-c,'Spine2':c}
def shell(name,rows,mat,weight=trunk,closed=True,reverse=False,sub=1,thick=0):
 n=len(rows[0]);fs=[]
 for i in range(len(rows)-1):
  for j in range(n if closed else n-1):
   a=i*n+j;h=i*n+(j+1)%n
   f=[a,h,h+n,a+n];fs.append(f[::-1] if reverse else f)
 me=b.data.meshes.new(name);me.from_pydata(sum(rows,[]),[],fs);me.update()
 o=b.data.objects.new(name,me);sc.collection.objects.link(o)
 for p in me.polygons:p.use_smooth=True
 if sub:
  md=o.modifiers.new('Tailoring','SUBSURF');md.levels=sub;md.render_levels=sub
 if thick:
  md=o.modifiers.new('Fabric thickness','SOLIDIFY');md.thickness=thick
 return finish(o,name,mat,weight)
def panel(name,profile,mat,openfront=False,wrinkle=0):
 rows=[]
 for z,x,y,cy,gap in profile:
  row=[]
  for i in range(49 if openfront else 48):
   a=gap+(2*pi-2*gap)*i/48
   k=1+wrinkle*(sin(7*a+z*8)+.45*cos(13*a-z*12))*sin(a)**2
   row.append((x*sin(a)*k,cy+y*cos(a)*k,z))
  rows.append(row)
 return shell(name,rows,mat,closed=not openfront,reverse=True,thick=.003)
def pipe(name,pts,r,mat,weight=trunk):
 cu=b.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=2;cu.resolution_u=4;cu.use_fill_caps=True
 spl=cu.splines.new('BEZIER');spl.bezier_points.add(len(pts)-1)
 for p,co in zip(spl.bezier_points,pts):p.co=co;p.handle_left_type=p.handle_right_type='AUTO'
 ob=b.data.objects.new(name,cu);sc.collection.objects.link(ob)
 me=b.data.meshes.new_from_object(ob.evaluated_get(b.context.evaluated_depsgraph_get()))
 b.data.objects.remove(ob,do_unlink=True);o=b.data.objects.new(name,me);sc.collection.objects.link(o)
 return finish(o,name,mat,weight)
def box(name,pos,size,mat,bevel=.002,weight=trunk):
 b.ops.mesh.primitive_cube_add(size=1,location=pos);o=b.context.object;o.dimensions=size
 b.ops.object.transform_apply(location=True,rotation=True,scale=True)
 md=o.modifiers.new('Rounded edges','BEVEL');md.width=bevel;md.segments=3
 o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return finish(o,name,mat,weight)
panel('Cotton T-shirt',[(.878,.149,.11,.008,0),(.92,.152,.112,.007,0),(1.03,.126,.093,.002,0),(1.15,.117,.091,.001,0),(1.27,.147,.101,-.006,0),(1.356,.156,.096,-.018,0),(1.395,.144,.082,-.019,0),(1.414,.117,.067,-.018,0),(1.421,.046,.047,-.018,0),(1.424,.031,.03,-.018,0)],cotton)
panel('Crew collar',[(1.408,.083,.066,-.017,0),(1.419,.064,.058,-.017,0),(1.425,.048,.049,-.017,0)],cotton)
profile=[(.915,.162,.13,.006,.21),(.934,.17,.134,.005,.196),(.954,.174,.136,.005,.19),(.967,.166,.129,.004,.19),(.982,.174,.132,.004,.19),(1.036,.15,.118,.001,.2),(1.147,.146,.115,-.003,.23),(1.255,.166,.124,-.009,.244),(1.333,.18,.123,-.019,.268),(1.38,.187,.115,-.024,.31),(1.423,.169,.097,-.024,.4),(1.422,.11,.078,-.022,.53),(1.426,.079,.068,-.018,.66)]
jacket=panel('Flight jacket | shell',profile,navy,True,.028)
panel('Waistband',[(.87,.157,.126,.007,.222),(.874,.16,.128,.007,.22),(.915,.164,.132,.006,.21),(.922,.165,.132,.006,.21)],rib,True)
panel('Collar | rib knit',[(1.41,.135,.089,-.023,.48),(1.426,.089,.078,-.018,.61),(1.442,.071,.066,-.019,.77),(1.449,.065,.063,-.018,.85)],rib,True)
for s,lr in [(-1,'L'),(1,'R')]:
 def arm(p):
  a=smooth((abs(p.x)-.335)/.11)
  shoulder=smooth((abs(p.x)-.085)/.066)
  return {lr+' Clavicle':1-shoulder,lr+' UpperArm':shoulder-a,lr+' Forearm':a}
 def sleeve(name,profile,mat):
  rows=[]
  for x,r in profile:
   row=[]
   for i in range(28):
    a=i*pi/14;k=r*(1+.032*sin(5*a+x*17))
    row.append((x*s,-.03+k*cos(a),1.383+k*sin(a)))
   rows.append(row)
  shell(name+' '+lr,rows,mat,arm,reverse=s<0,thick=.002)
 sleeve('Sleeve',[(.085,.001),(.104,.035),(.125,.052),(.146,.063),(.17,.069),(.215,.066),(.29,.062),(.35,.056),(.365,.059),(.382,.055),(.394,.061),(.413,.056),(.439,.058),(.504,.047),(.53,.043),(.54,.05),(.551,.05),(.564,.04)],navy)
 sleeve('Cuff',[(.555,.043),(.563,.042),(.602,.035),(.609,.033)],rib)
 if s==-1:
  # Sleeve utility pocket on the outside of the left upper arm.
  box('Sleeve pocket',(-.254,-.03,1.444),(.094,.07,.012),navy,.006,arm)
  box('Pocket zip',(-.254,-.006,1.451),(.084,.005,.003),rib,.001,arm)
  box('Zip tab',(-.227,-.01,1.453),(.013,.009,.003),nickel,.001,arm)
  box('Woven label',(-.287,-.049,1.451),(.014,.023,.002),amber,.001,arm)
 edge=[(s*x*sin(g),cy+y*cos(g),z) for z,x,y,cy,g in profile]
 edge.insert(0,(s*.035,.132,.871))
 pipe('Zipper tape '+lr,edge,.005,rib)
 pipe('Zip teeth '+lr,[(x-s*.002,y+.003,z) for x,y,z in edge],.0017,nickel)
 pipe('Welt pocket '+lr,[(s*.074,.124,.965),(s*.091,.104,1.004),(s*.121,.07,1.085)],.007,rib)
 pipe('Pocket piping '+lr,[(s*.074,.13,.965),(s*.091,.111,1.004),(s*.121,.077,1.085)],.0014,stitch)
 path=[(.06,-.045,1.428),(.08,.012,1.435),(.084,.071,1.415),(.08,.09,1.36),(.074,.108,1.305),(.048,.121,1.22),(.022,.122,1.155),(.002,.125,1.121)]
 shell('Lanyard '+lr,[[(s*(x+d),y,z) for d in (-.007,.007)] for x,y,z in path],tape,closed=False,thick=.002)
 if s==1:
  box('Zip slider',(.034,.134,.901),(.011,.009,.018),nickel)
  pipe('Zip pull',[(.034,.134,.902),(.033,.142,.897),(.032,.144,.879)],.002,nickel)
 pipe('Back yoke '+lr,[(0,-.142,1.34),(s*.061,-.136,1.34),(s*.12,-.116,1.327),(s*.151,-.086,1.31)],.0017,stitch)
 pipe('Raglan '+lr,[(s*.072,.052,1.421),(s*.104,.07,1.373),(s*.135,.062,1.31),(s*.148,.043,1.279)],.0018,stitch)
for obj in list(sc.objects):
 if obj.name.startswith(('Back yoke','Raglan','Welt pocket','Pocket piping')):
  wrap=obj.modifiers.new('Follow fabric','SHRINKWRAP')
  wrap.target=jacket;wrap.wrap_method='NEAREST_SURFACEPOINT';wrap.wrap_mode='ABOVE_SURFACE'
  wrap.offset=.0015 if obj.name.startswith('Pocket piping') else .0008
box('Lanyard clasp',(0,.128,1.129),(.022,.012,.014),tape)
box('Badge clip',(0,.126,1.12),(.022,.011,.04),nickel)
box('Card case',(0,.129,1.055),(.075,.009,.106),tape,.004)
box('ID card',(0,.135,1.055),(.068,.003,.098),cotton)
box('Teal header',(0,.137,1.09),(.068,.002,.016),teal)
box('Photo',(.015,.138,1.057),(.024,.002,.03),navy)
for i in range(3):box('ID line',(-.014,.138,1.066-i*.008),(.023-i*.002,.002,.003),stitch)
box('Access stripe',(0,.138,1.02),(.054,.002,.005),teal)
# Relax the arms from the original T-pose without applying the skeleton.
for s,lr in [(-1,'L'),(1,'R')]:
 for part,angle in [('UpperArm',74),('Forearm',10)]:
  p=rig.pose.bones['Bip001 '+lr+' '+part]
  m=p.matrix.copy();pivot=m.translation.copy()
  rot=Matrix.Rotation(radians(s*angle),4,'Y')
  if part=='Forearm':rot=Matrix.Rotation(radians(9),4,'X')@rot
  p.matrix=Matrix.Translation(pivot)@rot@Matrix.Translation(-pivot)@m
  b.context.view_layer.update()
 for joint,axis,degrees in [('Thigh','Y',-3.5),('Foot','Z',-5),('Hand','Z',-14)]:
  p=rig.pose.bones['Bip001 '+lr+' '+joint]
  m=p.matrix.copy();pivot=m.translation.copy()
  p.matrix=Matrix.Translation(pivot)@Matrix.Rotation(radians(s*degrees),4,axis)@Matrix.Translation(-pivot)@m
  b.context.view_layer.update()
 for digit in range(1,5):
  for joint,angle in [('',4+digit*2),('1',13+digit*3),('2',9)]:
   p=rig.pose.bones['Bip001 '+lr+' Finger'+str(digit)+joint]
   m=p.matrix.copy();pivot=m.translation.copy()
   p.matrix=Matrix.Translation(pivot)@Matrix.Rotation(radians(s*angle),4,'Y')@Matrix.Translation(-pivot)@m
   b.context.view_layer.update()
assert len(face.data.shape_keys.key_blocks)==42
def aim(o,pt=(0,0,.86)):
 o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,5,.86))
cam=sc.camera=b.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=1.94;aim(cam)
sc.world=b.data.worlds.new('Studio');sc.world.use_nodes=True
wn=sc.world.node_tree.nodes;wl=sc.world.node_tree.links.new
bg=wn.get('Background')
lp=wn.new('ShaderNodeLightPath');mix=wn.new('ShaderNodeMixRGB')
mix.inputs[1].default_value=(.33,.36,.42,1);mix.inputs[2].default_value=(1.36,1.45,1.59,1)
wl(lp.outputs['Is Camera Ray'],mix.inputs[0]);wl(mix.outputs[0],bg.inputs['Color'])
for pos,en,size in [((2,3,4),190,3.5),((-2,1,2.6),76,3),((1,-2,3),145,2.5)]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=en;o.data.shape='DISK';o.data.size=size;aim(o)
sc.render.engine='CYCLES';sc.cycles.samples=int(os.getenv('SPP','12'));sc.cycles.use_denoising=True;sc.cycles.max_bounces=3
sc.render.resolution_x=960;sc.render.resolution_y=1800;sc.render.resolution_percentage=int(os.getenv('RES','100'))
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.image_settings.file_format='PNG'
sc.render.filepath='//front.png'
sc['Source']=source.name+' | Wise VRM 0.0 | Noncommercial preview, attribution required by source metadata'
sc['Pose']='Office fitting. Clear pose rotations to inspect the source T pose.'
sc['Design']='Navy bomber, rib knit collar and cuffs, pearl tee, graphite trousers, ID lanyard.'
b.ops.object.select_all(action='DESELECT')
rig.hide_set(True)
for o in sc.objects:
 if o.type=='MESH' and o.parent==rig:assert any(m.type=='ARMATURE' for m in o.modifiers)
for m in b.data.materials:
 if m.users==0:b.data.materials.remove(m)
for a in b.context.screen.areas:
 if a.type=='VIEW_3D':
  a.spaces.active.region_3d.view_perspective='CAMERA'
  a.spaces.active.overlay.show_overlays=False
  a.spaces.active.shading.type='MATERIAL'
b.context.preferences.filepaths.save_version=0
b.ops.file.pack_all()
b.ops.wm.save_as_mainfile(filepath=str(Path('Wise-Office.blend').resolve()))
