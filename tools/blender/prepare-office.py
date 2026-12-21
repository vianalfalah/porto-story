"""Run with Blender. Read the supplied PMX 2.0 archives in memory."""
from pathlib import Path
from zipfile import ZipFile
from struct import Struct
from functools import lru_cache
from io import BytesIO
downloads=Path.home()/'Downloads'
@lru_cache(None)
def fmt(spec):return Struct('<'+spec)
def parse(name):
 archive=ZipFile(next(downloads.glob(name+'_by*.zip')))
 folder=name+'/' if name+'/' +name+'.pmx' in archive.namelist() else ''
 data=BytesIO(archive.read(folder+name+'.pmx'))
 def get(spec):return fmt(spec).unpack(data.read(fmt(spec).size))
 def one(spec='i'):return get(spec)[0]
 def text():return data.read(one()).decode('utf-16le')
 assert get('4sfB')==(b'PMX ',2.,8)
 enc,uv,vi,ti,mi,bi,mo,ri=get('8B')
 assert not enc and vi==2 and bi==2 and ti==1
 for _ in range(4):text()
 pts=[];maps=[];weights=[]
 for _ in range(one()):
  pts.append(get('3f'));data.read(12);maps.append(get('2f'));data.read(uv*16)
  kind=one('B')
  if kind==0:w=[(one('h'),1)]
  elif kind in (1,3):
   a,c,t=get('hhf');w=[(a,t),(c,1-t)]
   if kind==3:data.read(36)
  else:
   assert kind==2
   w=list(zip(get('4h'),get('4f')))
  weights.append(w);data.read(4)
 faces=[get('3H') for _ in range(one()//3)]
 textures=[text().replace('\\','/') for _ in range(one())]
 materials=[]
 for _ in range(one()):
  label=text();text();color=get('4f');data.read(28)
  flags=one('B');data.read(20);tex=one('b');data.read(4);text();count=one()//3
  materials.append((label,folder+textures[tex] if tex>=0 else '',color,count))
 bones=[]
 for _ in range(one()):
  label=text();text();pos=get('3f');parent,level,flags=get('hiH')
  bones.append((label,pos,parent))
  data.read(2 if flags&1 else 12)
  if flags&768:data.read(6)
  if flags&1024:data.read(12)
  if flags&2048:data.read(24)
  if flags&8192:data.read(4)
  if flags&32:
   data.read(10)
   for _ in range(one()):
    data.read(2)
    if one('B'):data.read(24)
 assert sum(m[3] for m in materials)==len(faces)
 shapes={};morphs=[];blink=[]
 for _ in range(one()):
  label=text();text();panel,kind=get('2B')
  assert kind in (0,1) and mo==1
  offsets=[get('H3f' if kind else 'bf') for _ in range(one())]
  morphs.append(offsets)
  if not kind and label=='まばたき':blink=offsets;continue
  key={'まばたき':'Blink','あ':'Talk','口角上げ':'Smile','上':'Brow'}.get(label)
  if key:shapes[key]=offsets
  if label in ('口角上げ左','口角上げ右'):shapes.setdefault('Smile',[]).extend(offsets)
 if 'Blink' not in shapes:
  shapes['Blink']=[(v,x*t,y*t,z*t) for i,t in blink for v,x,y,z in morphs[i]]
 assert len(shapes)==4 and all(shapes.values()),shapes.keys()
 return archive,pts,maps,weights,faces,materials,bones,shapes

import bpy as b
from mathutils import Quaternion,Vector
from math import radians,sin,cos,sqrt,pi,exp
from tempfile import TemporaryDirectory
out=Path(__file__).resolve().parents[2]/'local/office'
out.mkdir(parents=True,exist_ok=True)
def ease(t):
 t=max(0,min(1,t))
 return t*t*(3-2*t)
def solve(a,b,target,pole):
 v=target.normalized();d=min(target.length,a+b-.00001)
 x=(d*d+a*a-b*b)/(2*d)
 return v*x+(pole-v*pole.dot(v)).normalized()*sqrt(max(0,a*a-x*x))
def rot(angle,axis=0):
 return Quaternion(((1,0,0),(0,1,0),(0,0,1))[axis],radians(angle))
def save(name,credit):
 rig=next(o for o in b.context.scene.objects if o.type=='ARMATURE')
 scene=b.context.scene;scene.frame_end=182 if name in ('alexandrina','moonlit') else 373;scene.render.fps=20
 kafka=name in ('kafka','moonlit')
 serving=name=='alexandrina'
 mei=name=='mei'
 scale=1.24 if mei else 1
 bones=rig.pose.bones
 def find(jp,en):
  if kafka:return bones['Bip001 '+en.replace('_',' ').replace('Head1','Head')]
  if not mei:return bones[jp]
  return next(p for p in bones if p.name.startswith('ValveBiped.Bip01_'+en+'_') and 'Helper' not in p.name)
 spine=find('上半身','Spine');head=find('頭','Head1')
 def pos(p):return p.bone.head_local*scale
 def side(j):
  def joint(jp,en):return find(('左' if j>0 else '右')+jp,('L_' if j>0 else 'R_')+en)
  return (joint('足D','Thigh'),joint('ひざD','Calf'),joint('足首D','Foot'),
   joint('腕','UpperArm'),joint('ひじ','Forearm'),joint('手首','Hand'),
   [joint(n+'１','Finger'+str(i+1)) for i,n in enumerate(['人指','中指','薬指','小指'])])
 limbs={j:side(j) for j in [-1,1]}
 # Key absolute rotations in model space, accounting for unkeyed twist bones.
 cloth=[p for p in bones if p.name.startswith(('Q_7_','WT_7_','yb_6_','PF_12_','F_HipCovering_01','Ctr_B_Hair_01','Ctr_B_Coat_01','Ctr_L_CoatA_01','Ctr_R_CoatA_01'))]
 def absolute(p):
  while p and p not in delta:p=p.parent
  return delta.get(p,Quaternion())
 for f in range(1,scene.frame_end+1):
  t=(f-1)/20
  walk=8<=t<=9
  seat=max(0,t-9.05) if t<15.6 else 0
  look=sin(pi*(t-15.6)/3)**2 if t>=15.6 else 0
  sit=ease((seat-.18)/1.23);reach=ease((seat-1.35)/1.15)
  beat=sin(2*pi*t) if walk else 0
  breath=sin(pi*t/2)
  talk=t-4 if 4<=t<8 else 0
  phrase=sin(pi*talk/4)**2
  bow=sin(pi*ease(seat/1.52))
  dz=(.59-pos(limbs[1][0]).z)*sit if not walk else -.036-.012*cos(4*pi*t)
  settle=sin(12*max(0,seat-1.34))*exp(-6*max(0,seat-1.34))
  dz-=.016*settle
  rig.location.z=dz/scale;rig.keyframe_insert('location',frame=f)
  lean=rot(.9*breath+3*phrase+22*bow+9*reach+26*look+2*settle+3*walk)@rot(4*beat,2)
  if serving:lean=rot(.6*breath+walk)@rot(1.4*beat,2)
  delta={spine:lean,head:rot(.8*breath+phrase*(3+5*sin(talk*pi*2))+11*bow+11*reach+19*look)@rot(phrase*(4 if mei else -4),1)}
  for j,(hip,knee,foot,arm,elbow,hand,fingers) in limbs.items():
   a=pos(knee)-pos(hip);b0=pos(foot)-pos(knee)
   u=(t+(.5 if j<0 else 0))%1;swing=max(0,2*u-1)
   travel=.82*(u-.25-ease(swing)) if walk else -.38*sit
   target=a+b0+Vector((0,travel,.09*sin(pi*swing)**2*walk-dz))
   bend=solve(a.length,b0.length,target,Vector((0,-1,0)))
   delta[hip]=a.rotation_difference(bend);delta[knee]=b0.rotation_difference(target-bend);delta[foot]=rot(0)
   if mei:
    for p in bones:
     if p.name.startswith('skirt_'+('L' if j>0 else 'R')+'_') and '_0_' in p.name and p.parent==spine:
      delta[p]=rot(-73*sit*ease((.01-pos(p).y)/.09)-max(0,-travel)*30*walk)
   gesture=phrase*(1 if j==(1 if name=='yanagi' else -1) else .24)
   swingarm=j*19*cos(2*pi*t)*walk
   upper=rot(swingarm-15*gesture-31*bow-8*look)@rot(j*((28 if kafka else 40)-12*gesture),1)
   lower=rot(-14-67*gesture-8*gesture*sin(2*pi*t))@upper
   palm=lower@rot(gesture*13*sin(3*pi*t),0)
   a=pos(elbow)-pos(arm);b0=pos(hand)-pos(elbow)
   shoulder=pos(spine)+lean@(pos(arm)-pos(spine))
   tap=sin(5*pi*t+j*1.6)
   wrist=Vector((j*(.102+.018*breath),-.36+.012*tap,.869+.009*tap-dz))
   if serving:
    # Hold both wrists under the tray while the hips move through the stride.
    reach=1
    wrist=Vector((j*.167,-.267,1.087-dz))
   target=(upper@a+lower@b0).lerp(wrist-shoulder,reach)
   target.z+=.093*sin(pi*reach)
   bend=solve(a.length,b0.length,target,Vector((j*.48,1,-.74)))
   delta[arm]=a.rotation_difference(bend) if reach else upper
   delta[elbow]=b0.rotation_difference(target-bend) if reach else lower
   delta[hand]=palm.slerp(rot(-j*90,2)@rot(j*(-25+2*tap),1),reach)
   if serving:delta[hand]=rot(-j*90,2)@rot(-j*46,1)
   for i,p in enumerate(fingers):
    delta[p]=delta[hand]@rot(j*(4 if serving else 16-10*gesture+reach*(7*sin(t*7*pi+i*2+j)-10)),1)
  for i,p in enumerate(cloth):
   lag=i*.33
   flutter=sin(2*pi*t-lag)*walk
   follow=sin(pi*sit)*sin(seat*5-lag)+settle
   delta[p]=absolute(p.parent)@rot(3*flutter+4*follow-8*look)@rot(2*flutter+1.4*breath,1)
  for p,q in delta.items():
   ref=p.bone.matrix_local.to_quaternion()
   p.rotation_quaternion=ref.inverted()@absolute(p.parent).inverted()@q@ref
   p.keyframe_insert('rotation_quaternion',frame=f)
 scene.frame_set(1)
 b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_animation_mode='SCENE',export_force_sampling=True,export_morph_animation=False,export_morph_normal=False,export_copyright=credit)
def pmx(name,slug,height):
 b.ops.wm.read_factory_settings(use_empty=True)
 z,pts,uvs,w,faces,materials,bones,shapes=parse(name)
 bottom=min(v[1] for v in pts);scale=height/(max(v[1] for v in pts)-bottom)
 def co(v):return (v[0]*scale,v[2]*scale,(v[1]-bottom)*scale)
 s=b.context.scene
 arm=b.data.armatures.new(slug)
 rig=b.data.objects.new(slug,arm);s.collection.objects.link(rig)
 b.context.view_layer.objects.active=rig
 b.ops.object.mode_set(mode='EDIT')
 names=[]
 for i,(label,pos,parent) in enumerate(bones):
  p=arm.edit_bones.new(label);names.append(p.name)
  p.head=co(pos);p.tail=p.head+Vector((0,0,.036))
 for i,(_,_,parent) in enumerate(bones):
  if parent>=0:arm.edit_bones[names[i]].parent=arm.edit_bones[names[parent]]
 b.ops.object.mode_set(mode='OBJECT')
 indices=[];triangles=[];offset=0;mats={}
 with TemporaryDirectory() as tmp:
  for label,tex,color,count in materials:
   chunk=faces[offset:offset+count];offset+=count
   if label=='裙' and slug=='yanagi':
    for i in {v for tri in chunk for v in tri}:
     x,y,h=co(pts[i])
     amount=ease((1.05-h)/.1)*ease((.12-y)/.095)
     if amount:
      side=ease(.5+x/.12)
      w[i]=[(k,t*(1-amount)) for k,t in w[i]]+[(names.index('左足D'),side*amount),(names.index('右足D'),(1-side)*amount)]
      pts[i]=(pts[i][0]*(1+.095*amount),pts[i][1]-amount*1.63,pts[i][2]-amount*.46)
   if label in ['髮+','目影','镜片','表情']:continue
   if tex not in mats:
    path=Path(tmp)/(str(len(mats))+'.png');path.write_bytes(z.read(next(n for n in z.namelist() if n.casefold()==tex.casefold())))
    im=b.data.images.load(str(path));im.pack()
    mat=b.data.materials.new(tex);mat.use_nodes=True;nodes=mat.node_tree.nodes
    image=nodes.new('ShaderNodeTexImage');image.image=im
    bs=nodes.get('Principled BSDF')
    mat.node_tree.links.new(image.outputs[0],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.86
    mats[tex]=mat
   indices.extend([list(mats).index(tex)]*count);triangles.extend(tuple(reversed(t)) for t in chunk)
 me=b.data.meshes.new(slug);me.from_pydata(list(map(co,pts)),[],triangles);me.update()
 obj=b.data.objects.new(slug+'Body',me);s.collection.objects.link(obj);obj.parent=rig
 for mat in mats.values():me.materials.append(mat)
 uv=me.uv_layers.new()
 for l in me.loops:
  u,v=uvs[l.vertex_index];uv.data[l.index].uv=(u,1-v)
 for poly,k in zip(me.polygons,indices):
  poly.material_index=k;poly.use_smooth=True
 groups=[obj.vertex_groups.new(name=n) for n in names]
 for i,weights in enumerate(w):
  for idx,val in weights:
   if idx>=0 and val>0:groups[idx].add([i],val,'ADD')
 obj.modifiers.new('Skin','ARMATURE').object=rig
 obj.shape_key_add(name='Basis')
 for key,offsets in shapes.items():
  shape=obj.shape_key_add(name=key,from_mix=False)
  shape.value=0
  for i,x,y,z in offsets:shape.data[i].co+=Vector((x,z,y))*scale
 save(slug,('神帝宇 / pl式by筱米' if slug=='welt' else '观海子')+' / miHoYo | local noncommercial use only, do not redistribute')
def mei():
 b.ops.wm.read_factory_settings(use_empty=True)
 b.ops.import_scene.gltf(filepath=str(downloads/'d.r_mei.glb'))
 face=next(o for o in b.context.scene.objects if o.type=='MESH' and o.data.materials[0].name=='skin_face')
 face.shape_key_add(name='Basis')
 for key in ['Blink','Talk','Smile','Brow']:
  shape=face.shape_key_add(name=key,from_mix=False)
  shape.value=0
  for v in shape.data:
   x,y,z=v.co
   if y>-.035:continue
   mouth=ease(1-abs(z-1.189)/.018)*ease(1-abs(x)/.024)
   eye=ease((abs(x)-.003)/.009)*ease((.045-abs(x))/.012)
   if key=='Talk':v.co.z-=.007*mouth*ease((1.191-z)/.002)
   if key=='Smile':v.co.z+=.009*mouth*abs(x)/.012
   if key=='Blink':v.co.z+=(1.219-z)*eye*ease((.023-abs(z-1.224))/.011)
   if key=='Brow':v.co.z+=.004*eye*ease(1-abs(z-1.243)/.012)
 save('mei','D.r mei by That one larry | https://sketchfab.com/3d-models/dr-mei-515a690139f84159aef1db6cce1b068b | CC BY 4.0 | pose adapted')
def fbx(slug,source):
 import subprocess
 b.ops.wm.read_factory_settings(use_empty=True)
 src=next(downloads.glob('Avatar_Female_'+source+'_UI_by_hiragara_*.7z'))
 with TemporaryDirectory() as root:
  subprocess.run(['bsdtar','-xf',str(src),'-C',root,'*fbx','*png'],check=True)
  file=next(Path(root).glob('*/*.fbx'))
  b.ops.import_scene.fbx(filepath=str(file))
  rig=next(o for o in b.context.scene.objects if o.type=='ARMATURE')
  for o in list(b.context.scene.objects):
   if o.type!='MESH':continue
   if any(k in o.name for k in ('Weapon','Rope','Shadow','FX')):
    b.data.objects.remove(o,do_unlink=True);continue
   for slot in o.material_slots:
    mat=b.data.materials.new(slot.name+'Office')
    slot.material=mat
    if slug=='moonlit':
     tex='CampusLead_Face' if any(n in slot.name for n in ('Face','Eyebrow','Eye_')) else 'CampusLead_Body_Map1' if 'Hair' in slot.name else 'CampusLead_Moonlit_Body_Map'+slot.name.split('Body_')[1][0]
     path=file.parent/(tex+'_D.png')
    else:
     tex='Face' if o.name=='Kafka_Face' else 'Body_Map'+(o.name[-1] if 'Body' in o.name else '3')
     path=file.parent/'Textures'/('Kafka_'+tex+'_D.png')
    image=b.data.images.load(str(path),check_existing=True)
    if max(image.size)>1024:image.scale(1024,1024)
    image.alpha_mode='NONE'
    image.pack()
    mat.use_nodes=True;nodes=mat.node_tree.nodes
    color=nodes.new('ShaderNodeTexImage');color.image=image
    mat.node_tree.links.new(color.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
  b.ops.object.select_all(action='DESELECT')
  rig.select_set(True);b.context.view_layer.objects.active=rig
  b.ops.object.transform_apply(location=False,rotation=True,scale=True)
  save(slug,'hiragara / miHoYo')
pmx('亚历山德丽娜','alexandrina',1.78)
fbx('moonlit','Size01_CampusLeadMoonlit')
fbx('kafka','Size03_Kafka')
pmx('瓦尔特.杨','welt',1.87)
pmx('哲','wise',1.79)
pmx('月城柳','yanagi',1.73)
mei()
