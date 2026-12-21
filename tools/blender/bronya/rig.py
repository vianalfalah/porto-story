import bpy as b
from mathutils import Vector, Matrix, Quaternion
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(Path.home()/'Downloads/bronya_2_honkai_impact.glb'))
s=b.context.scene
objs=[o for o in s.objects if o.type=='MESH']
for i,o in enumerate(objs):
 m=o.matrix_world.copy();o.parent=None
 o.matrix_world=Matrix.Identity(4)
 o.data.transform(m);o.data.transform(Matrix.Scale(.5,4))
 o.name='Part%02d'%i
from math import *
assert len(objs)==26
for o in list(s.objects):
 if o not in objs:b.data.objects.remove(o,do_unlink=True)
b.ops.object.select_all(action='DESELECT')
arm=b.data.armatures.new('Bronya')
rig=b.data.objects.new('Bronya',arm);s.collection.objects.link(rig)
b.context.view_layer.objects.active=rig;rig.select_set(True)
b.ops.object.mode_set(mode='EDIT')
joints={}
def bone(name,pos,parent=None):
 p=arm.edit_bones.new(name);p.head=pos;p.tail=Vector(pos)+Vector((0,0,.05))
 if parent:p.parent=arm.edit_bones[parent]
 joints[name]=Vector(pos)
bone('Hips',(0,.015,.95))
bone('Spine',(0,.012,1.047),'Hips')
bone('Head',(0,.025,1.417),'Spine')
bone('Skirt',(0,.015,.95),'Hips')
bone('Ponytail',(0,.116,1.568),'Head')
bone('Ends',(0,.194,1.33),'Ponytail')
sides=[(-1,'R'),(1,'L')]
for j,n in sides:
 bone(n+'Thigh',(j*.078,.015,.95),'Hips')
 bone(n+'Shin',(j*.073,.017,.57),n+'Thigh')
 bone(n+'Foot',(j*.068,.052,.135),n+'Shin')
 bone(n+'Arm',(j*.128,.025,1.33),'Spine')
 bone(n+'Elbow',(j*.285,.021,1.188),n+'Arm')
 bone(n+'Hand',(j*.424,.013,1.096),n+'Elbow')
 for k in range(4):bone(n+'Digit'+str(k),(j*.48,-.004+k*.014,1.061),n+'Hand')
b.ops.object.mode_set(mode='OBJECT')
def ease(x):
 x=max(0,min(1,x));return x*x*(3-2*x)
def weights(i,p):
 x,y,z=p;n='L' if x>0 else 'R';x=abs(x)
 if i==4:
  tail=ease((y-.04)/.079)*ease((1.59-z)/.155)
  end=tail*ease((1.37-z)/.158)
  return {'Head':1-tail,'Ponytail':tail-end,'Ends':end}
 if i in [1,2,7,9,10,11,12,15,19,21]:return {'Head':1}
 if i==25 or (i==23 and z<.2):return {n+'Foot':1}
 if i==0:
  a=ease((z-.112)/.08);h=ease((z-.51)/.118);u=ease((z-.93)/.085)
  return {n+'Foot':1-a,n+'Shin':a-h,n+'Thigh':h-u,'Hips':u}
 if i in [3,5,8,18] and x>.095 and (z>1.11 or x>.2):
  d=x+.65*(1.33-z)
  a=ease((x-.095)/.067);e=ease((d-.322)/.104);w=ease((d-.54)/.066)
  k=max(0,min(3,round((y+.004)/.014)))
  digit=ease((x-.477)/.022) if y>-.013 else 0
  return {'Spine':1-a,n+'Arm':a-e,n+'Elbow':e-w,n+'Hand':w-digit,n+'Digit'+str(k):digit}
 if i in [16,17,22,23,24] and z<1.05:
  t=ease((1.035-z)/.142)
  split=ease((x-.003)/.063)*.82 if i in [22,16,17] else 0
  return {'Hips':1-t,'Skirt':t*(1-split),n+'Thigh':t*split}
 t=ease((z-1.015)/.107);h=ease((z-1.395)/.048)
 return {'Hips':1-t,'Spine':t-h,'Head':h}
for i,o in enumerate(objs):
 o.parent=rig;md=o.modifiers.new('Skin','ARMATURE');md.object=rig
 for v in o.data.vertices:
  if i in (16,17,22):v.co.y*=1+.24*ease((1.01-v.co.z)/.164)
  w=weights(i,v.co);assert min(w.values())>=-1e-5 and abs(sum(w.values())-1)<1e-4,(i,w)
  for name,val in w.items():
   if val>0:
    vg=o.vertex_groups.get(name) or o.vertex_groups.new(name=name)
    vg.add([v.index],val,'REPLACE')
# Absolute rotations relative to the bind pose, converted into parent space.
def rot(angle,axis=0):return Quaternion(Vector(tuple(int(i==axis) for i in range(3))),radians(angle))
def setbone(name,q):
 p=rig.pose.bones[name];ref=p.bone.matrix_local.to_quaternion()
 parent=pose[p.parent.name] if p.parent else Quaternion()
 p.rotation_quaternion=ref.inverted()@parent.inverted()@q@ref
 p.keyframe_insert('rotation_quaternion',frame=f);pose[name]=q
def align(v,w):return Vector(v).rotation_difference(Vector(w))
def solve(a,b,target,pole):
 v=target.normalized();d=min(target.length,a+b-.00001)
 x=(d*d+a*a-b*b)/(2*d)
 return v*x+(pole-v*pole.dot(v)).normalized()*sqrt(max(0,a*a-x*x))
# The supplied model uses separate meshes for lashes, irises and mouth lining.
shapes={}
def shape(i,name,move):
 o=objs[i]
 if not o.data.shape_keys:o.shape_key_add(name='Basis')
 k=o.shape_key_add(name=name,from_mix=False)
 for v in k.data:move(v.co,i)
 shapes.setdefault(name,[]).append(k)
def smile(p,i):
 x=abs(p.x)
 if p.y<-.035:
  side=ease(x/.013)*ease((.031-x)/.017)*ease((.02-abs(p.z-1.461))/.016)
  p.z+=.004*side;p.x*=1+.22*side
def talk(p,i):
 x=abs(p.x)
 if p.y<-.018 and x<.026:
  v=ease((.026-x)/.019)*ease((.032-abs(p.z-1.461))/.018)
  lower=ease((1.46116-p.z)/.00052)
  p.z+=v*(.0014-.009*lower)
  p.y+=v*.001*lower
def blink(p,i):
 x=abs(p.x)
 if i==15:
  k=ease((x-.003)/.013)*ease((.078-x)/.016)*ease((.036-abs(p.z-1.512))/.022)*ease((-p.y-.018)/.016)
 else:k=1 if p.z<1.534 else 0
 p.z+=k*(1.504+.004*((x-.04)/.027)**2-p.z)*.975
 if i in [10,11]:p.y+=.005*k
def brow(p,i):
 if p.z>1.534:p.z+=.005*(1.4-abs(p.x)*16)
def hem(p,i):
 drop=ease((.987-p.z)/.146)
 p.x+=drop*.009;p.y+=drop*.005*sin(20*p.x)
for i in [2,7,15,19]:
 shape(i,'Talk',talk);shape(i,'Smile',smile)
for i in [9,10,11,15]:shape(i,'Blink',blink)
shape(9,'Brow',brow)
for i in [16,17,22,23]:
 shape(i,'Drape',lambda p,i:hem(p,i) if p.z>.74 else None)
 shapes['Drape'][-1].slider_min=-1
def key(name,value):
 for k in shapes[name]:k.value=value;k.keyframe_insert('value',frame=f)
import json
lines=json.loads(Path(__file__).resolve().parents[3].joinpath('prototype/src/office/duoLines.json').read_text())
def pulse(t,a,d):return sin(pi*min(1,max(0,(t-a)/d)))**2
def damp(t,freq):
 t=max(t,0);return sin(freq*t)*exp(-3*t)
s.render.fps=24;s.frame_start=1;s.frame_end=510
for name,start in [('Walk',1),('Sit',26),('Type',81),('Talk',177)]:s.timeline_markers.new(name,frame=start)
for f in range(1,511):
 pose={};walk=f<=25;t=(f-1)/24 if walk else (f-26)/24
 clock=0 if walk else t+4
 turn=ease((clock-10.29)/.94)
 phase=t*2*pi;h=ease((t-.18)/1.17) if not walk else 0
 reach=ease((t-1.17)/1.12)*(1-turn) if not walk else 0
 beat=(t-55/24)*2*pi
 lean=3 if walk else 20*ease(t/.83)-15*ease((t-.88)/.68)+8*reach+reach*.7*sin(beat*.5)
 z=.928-.012*cos(2*phase) if walk else .946-.358*h
 shift=Vector((.018*sin(phase) if walk else 0,0,z-.95))
 rig.location=shift;rig.keyframe_insert('location',frame=f)
 setbone('Hips',Quaternion())
 spine=rot(lean)@rot(4*cos(phase) if walk else 1.1*reach*sin(beat),2)
 setbone('Spine',spine)
 nod=6*pulse(clock,13.52,.67)+5*pulse(clock,15.74,.62)+5*pulse(clock,21.4,.7)+4*pulse(clock,22.8,.56)
 laugh=pulse(clock,16.68,1.16)+pulse(clock,22.54,1.27)
 head=rot(2*sin(phase) if walk else 4*sin(beat*.5)*reach+20*turn+2*turn*sin(clock*3),2)@rot(3 if walk else lean*.46+reach*1.5*cos(.5*beat)+nod-5*laugh)@rot(-5*laugh+3*turn*sin(clock*2.1),1)
 setbone('Head',head)
 # Offset the hair tip from the base and let the chair turn settle.
 for idx,name in enumerate(['Ponytail','Ends']):
  lag=.14*idx
  side=5*sin(phase-1-idx) if walk else 2*sin(beat*.5-idx)*reach+18*damp(clock-10.65-lag,7)+3*laugh
  lift=2.7*sin(phase*2-.9-idx) if walk else 10*damp(t-.6-lag,9)+6*damp(t-1.36-lag,9)+turn*sin(clock*3-idx)
  setbone(name,head@rot(side*(1+.55*idx),1)@rot(lift))
 setbone('Skirt',rot(-89*h)@rot(3*sin(phase-.62) if walk else 0,2))
 key('Drape',.85*sin(phase-.81) if walk else .8*damp(t-.38,8)+.9*damp(t-1.31,11)+1.2*damp(clock-10.72,8))
 key('Blink',max(pulse(clock,start,.19) for start in [4.68,7.96,10.52,13.59,16.95,19.73,21.67,23.1]))
 key('Smile',min(1,.33*turn+.73*laugh+.49*ease((clock-15.6)/1.25)))
 key('Brow',.91*pulse(clock,11.2,2.4)+.5*laugh)
 opening=0
 for start,end,who,*_ in lines:
  if who=='Bronya' and start<=clock<=end:
   u=clock-start
   opening=ease(u/.09)*ease((end-clock)/.14)*(.43+.31*sin(25*u)+.19*sin(12*u))
 key('Talk',max(0,opening))
 for j,n in sides:
  if walk:
   u=(t+(0 if j==1 else .5))%1;v=max(0,2*u-1)
   y=.036-.205+.82*u-.82*ease(v)
   height=.135+.085*sin(pi*v)**2
   tilt=12*sin(pi*v)**2
  else:y=.036-.35*h;height=.135;tilt=0
  target=Vector((-.01*j-shift.x,y,height-z))
  knee=solve(.38,.4364,target,Vector((0,-1,0)))
  setbone(n+'Thigh',align(joints[n+'Shin']-joints[n+'Thigh'],knee))
  setbone(n+'Shin',align(joints[n+'Foot']-joints[n+'Shin'],target-knee))
  setbone(n+'Foot',rot(tilt))
  shoulder=joints['Spine']+spine@(joints[n+'Arm']-joints['Spine'])
  wave=j*cos(phase-.21)
  if walk:
   wrist=shoulder+Vector((j*.073,.119*wave-.031,-.357+.018*wave**2))
   pitch=81-16*wave;roll=0
  else:
   swing=sin(pi*h)
   wrist=shoulder+Vector((j*(.085-.025*h),-.037-.16*h-.092*swing,-.35+.092*h+.064*swing))
   wrist.z+=.042*sin(pi*reach)
   wrist=wrist.lerp(Vector((j*(.094+.012*sin(beat*1.5+j)),-.374+.012*sin(beat+j),.872-z+.95+.008*sin(beat*3+j))),reach)
   gesture=pulse(clock,11.23,1.88) if j==1 else pulse(clock,16.94,1.98)
   wrist+=Vector((j*.024,-.042,.202))*gesture
   wrist.z+=.098*sin(pi*turn)
   pitch=79-41*h-25*reach-45*gesture;roll=74*h+16*reach-61*gesture
  a=joints[n+'Elbow']-joints[n+'Arm'];d=joints[n+'Hand']-joints[n+'Elbow']
  target=wrist-shoulder
  elbow=solve(a.length,d.length,target,Vector((j*(.32 if walk else .68),1,-.65)))
  setbone(n+'Arm',align(a,elbow))
  setbone(n+'Elbow',align(d,target-elbow))
  hand=rot(-j*roll,2)@rot(j*(pitch-32),1)
  setbone(n+'Hand',hand)
  for k in range(4):
   strike=max(0,cos(beat*(3+k%2)+j*1.8+k*1.51))**3
   setbone(n+'Digit'+str(k),hand@rot(j*((1-h)*(12+2*k)+(0 if walk else gesture*(7+3*k))+reach*(9+18*strike)),1))
s.frame_set(1)
s['Source']='Bronya 2 honkai impact by ilyakardailskiy, https://sketchfab.com/3d-models/bronya-2-honkai-impact-b73105772ecd468d9b260c39e13ebad0 CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Rig and motion adapted for Lantai 07.'
b.context.preferences.filepaths.save_version=0
b.ops.file.pack_all()
b.ops.wm.save_as_mainfile(filepath=str(Path('Bronya-Office.blend').resolve()))
out=Path(__file__).resolve().parents[3]/'local/office'
out.mkdir(parents=True,exist_ok=True)
b.ops.export_scene.gltf(filepath=str(out/'bronya-office.glb'),export_animation_mode='SCENE',export_frame_range=True,export_force_sampling=True,export_morph_normal=False,export_copyright=s['Source'])
