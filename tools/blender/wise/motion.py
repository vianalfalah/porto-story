"""Run with Blender -b Wise-Office.blend -P motion.py inside tools/blender/wise."""
import bpy as b, os
from math import *
from mathutils import Vector,Quaternion
from pathlib import Path
s=b.context.scene
r=b.data.objects['Bip001']
c=s.camera
def mat(name,rgb,metal=0):
 m=b.data.materials.new(name);m.diffuse_color=(*rgb,1);m.metallic=metal;m.roughness=.42
 m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=m.diffuse_color
 bs.inputs['Metallic'].default_value=metal
 return m
ink=mat('Gunmetal',(.009,.013,.023),.35)
brass=mat('Hinges',(.56,.32,.13),.7)
fabric=mat('Sage',(.079,.21,.22))
floor=mat('Stone',(.53,.59,.65))
def tube(name,points,radius,m,loop=False):
 d=b.data.curves.new(name,'CURVE');d.dimensions='3D';d.bevel_depth=radius;d.bevel_resolution=3;d.use_fill_caps=True
 a=d.splines.new('POLY');a.points.add(len(points)-1);a.use_cyclic_u=loop
 for v,p in zip(a.points,points):v.co=(*p,1)
 o=b.data.objects.new(name,d);s.collection.objects.link(o);d.materials.append(m)
 return o
def attach(o):
 o.parent=r;o.parent_type='BONE';o.parent_bone='Bip001 Head'
 b.context.view_layer.update()
 o.matrix_parent_inverse=o.matrix_world.inverted()
def frame(points,w,m=ink,loop=False):
 attach(tube('Optical',points,w,m,loop))
lens=mat('Obsidian',(.005,.008,.015),.46)
bs=lens.node_tree.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.19
tex=lens.node_tree.nodes.new('ShaderNodeTexCoord')
sep=lens.node_tree.nodes.new('ShaderNodeSeparateXYZ')
grad=lens.node_tree.nodes.new('ShaderNodeValToRGB')
grad.color_ramp.elements[0].color=(.023,.032,.05,1)
grad.color_ramp.elements[1].color=(.001,.002,.004,1)
link=lens.node_tree.links.new
link(tex.outputs['Generated'],sep.inputs[0]);link(sep.outputs['Z'],grad.inputs[0]);link(grad.outputs[0],bs.inputs['Base Color'])
def curve(x):return copysign(abs(x)**.72,x)
for j in [-1,1]:
 pts=[]
 for i in range(80):
  a=i*pi/40;u=curve(cos(a));v=curve(sin(a))
  pts.append((j*(.035+.027*u*(1+.05*v)),.087-.005*u,1.549+.018*v+.001*u))
 frame(pts,.00215,loop=True)
 d=b.data.meshes.new('Lens')
 d.from_pydata(pts,[],[list(range(80))[::-j]]);d.update()
 o=b.data.objects.new('Smoke',d);s.collection.objects.link(o);d.materials.append(lens)
 attach(o)
 frame([(j*.061,.082,1.557),(j*.068,.079,1.557),(j*.073,.013,1.552),(j*.072,-.009,1.537)],.0017)
 frame([(j*.063,.083,1.557),(j*.066,.082,1.557)],.00185,brass)
frame([(.009*cos(i*pi/20),.093,1.551+.004*sin(i*pi/20)) for i in range(21)],.0014)
def block(name,loc,dims,m,bevel):
 b.ops.mesh.primitive_cube_add(size=1,location=loc);o=b.context.object;o.name=name;o.dimensions=dims
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 md=o.modifiers.new('Radius','BEVEL');md.width=bevel;md.segments=5
 o.modifiers.new('Normals','WEIGHTED_NORMAL');o.data.materials.append(m)
 return o
chair=[block('Seat',(0,-.315,.383),(.52,.45,.071),fabric,.034),
 block('Backrest',(0,-.555,.663),(.48,.069,.388),fabric,.034),
 block('Seat pan',(0,-.315,.34),(.44,.38,.047),ink,.022)]
chair[1].rotation_euler.x=.12
def strut(p,q,w):chair.append(tube('Task chair',[p,q],w,ink))
strut((0,-.315,.344),(0,-.315,.085),.034)
strut((0,-.48,.34),(0,-.55,.64),.022)
for i in range(5):
 a=i*2*pi/5;x=.263*cos(a);y=-.315+.263*sin(a)
 strut((0,-.315,.107),(x,y,.062),.019)
 strut((x-.02,y,.031),(x+.02,y,.031),.031)
block("Base",(0,0,-.053),(160,160,.1),floor,0.0001)
for i in range(-6,9):
 block('Tile',(0,i*.68,-.025),(12,.678,.05),floor,.001)
def bone(n):return r.pose.bones['Bip001 '+n]
base={p.name:p.matrix_basis.to_quaternion() for p in r.pose.bones}
parents={p.name:p.parent.matrix.to_quaternion()@p.parent.bone.matrix_local.to_quaternion().inverted() for p in r.pose.bones if p.parent}
def q(a,axis='X'):return Quaternion(Vector({'X':(1,0,0),'Y':(0,1,0),'Z':(0,0,1)}[axis]),radians(a))
def turn(name,rot):
 p=bone(name);ref=parents[p.name]@p.bone.matrix_local.to_quaternion()
 p.rotation_mode='QUATERNION';p.rotation_quaternion=ref.inverted()@rot@ref@base[p.name]
 p.keyframe_insert('rotation_quaternion',frame=f)
def ease(t):
 t=min(1,max(0,t));return t*t*(3-2*t)
# Raise the hem as the knees bend.
hems=[]
for o in list(s.objects):
 if o.name.startswith(('Waistband','Flight jacket','Cotton T-shirt','Zip teeth','Zipper tape','Zip slider','Zip pull')):
  o.shape_key_add(name='Basis');k=o.shape_key_add(name='Seated')
  for v in k.data:
   v.co.z+=.088*ease((1.025-v.co.z)/.16)*ease((v.co.y+.075)/.145)
  hems.append(k)
def aim(loc,target,scale):
 c.location=loc;c.rotation_euler=(Vector(target)-c.location).to_track_quat('-Z','Y').to_euler();c.data.ortho_scale=scale
s.frame_start=1;s.frame_end=88;s.render.fps=20
s.timeline_markers.new('Walk',frame=1);s.timeline_markers.new('Sit',frame=41)
blink=b.data.objects['Wise_Face'].data.shape_keys.key_blocks['Fac_Eye_Close']
for f in range(1,89):
 walk=f<=40;t=(f-1)/20;a=t*2*pi
 h=ease((f-48)/26);lean=26*ease((f-42)/20)-22*ease((f-62)/18)
 y=t*.96 if walk else -.31*h
 z=.858-.017*cos(2*a) if walk else .878-.375*h
 r.location=(.021*sin(a) if walk else 0,y,z);r.keyframe_insert('location',frame=f)
 twist=5*cos(a) if walk else 0
 turn('Spine',q(-3 if walk else -lean)@q(twist,'Z'))
 turn('Neck',q(2 if walk else lean*.57)@q(-twist*.65 if walk else 9*ease((f-72)/14),'Z'))
 for j,side in [(-1,'L '),(1,'R ')]:
  u=(t+(0 if j==1 else .5))%1
  if walk:
   swing=max(0,(u-.5)*2)
   dy=.24-.96*u+.96*ease(swing)
   dz=.121+.099*sin(pi*swing)**1.5
   foot=-9*max(0,1-u*10)+20*sin(pi*swing*1.5)*sin(pi*swing)-9*ease((swing-.8)/.2)
   arc=-j*cos(a-.19)
   arm=15*arc-9;elbow=11-5*j*cos(a-.58)
   wrist=3-6*j*cos(a-.93);roll=12+4*arc
   curl=1+.19*j*sin(a-.7)
   inward=4+2*arc
   dz+=max(0,-foot)*.0018
  else:
   dy=.004+.31*h;dz=.121;foot=0
   reach=ease((f-46+j)/25)
   settle=ease((f-64-j)/14)
   arm=lean*.7+12*sin(pi*reach)+9.2*reach
   elbow=9+30*reach+6*sin(pi*reach)-6*settle
   wrist=3+10*settle-7*sin(pi*reach)
   roll=12+60*ease((f-53+j)/23)
   curl=1-.97*ease((f-48+j)/21)
   inward=4+16*reach
  down=z-dz;d=hypot(dy,down)
  assert .03<d<.774,(f,d)
  def angle(l,m):return degrees(acos(min(1,(l*l+d*d-m*m)/(2*l*d))))
  thigh=degrees(atan2(dy,down))+angle(.3795,.3924)
  shin=thigh-angle(.3795,.3924)-angle(.3924,.3795)
  turn(side+'Thigh',q(thigh));turn(side+'Calf',q(shin-thigh));turn(side+'Foot',q(foot-shin))
  turn(side+'UpperArm',q(arm));turn(side+'Forearm',q(j*inward,'Z')@q(elbow))
  turn(side+'Hand',q(wrist)@q(j*roll,'Z'))
  for digit in range(1,5):
   for joint,bend in [('',8+digit*2),('1',11+digit*2),('2',5)]:
    turn(side+'Finger'+str(digit)+joint,q(j*bend*curl,'Y'))
  turn(side+'Finger0',q(j*13*curl,'Y'))
 for k in hems:k.value=h;k.keyframe_insert('value',frame=f)
 blink.value=max(0,1-min(abs(f-i) for i in [14,54,82])/2);blink.keyframe_insert('value',frame=f)
 if walk:aim((-4,y+3.4,1.59),(0,y,.89),2.04)
 else:aim((-4,2.55,1.58),(0,-.08,.89-.16*h),2.05-.37*h)
 for key in ['location','rotation_euler']:c.keyframe_insert(key,frame=f)
 c.data.keyframe_insert('ortho_scale',frame=f)
for o in chair:
 for f in [1,41]:
  o.hide_render=o.hide_viewport=f==1
  for key in ['hide_render','hide_viewport']:o.keyframe_insert(key,frame=f)
s.render.resolution_x=540;s.render.resolution_y=720;s.render.resolution_percentage=100
s.cycles.samples=5;s.cycles.max_bounces=2;s.render.filepath='//motion/'
assert len([o for o in s.objects if o.name.startswith('Smoke') and o.parent_bone=='Bip001 Head'])==2
s.frame_set(1);s['Pose']='Walk 1–40 | Sit 41–88'
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(Path('Wise-Smooth.blend').resolve()))
