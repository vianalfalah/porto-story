# Run after motion.py in the same Blender process. Only export the avatar.
import bpy as b
from pathlib import Path
s=b.context.scene
r=b.data.objects['Bip001']
r.hide_set(False)
s.frame_set(1)
b.ops.object.select_all(action='DESELECT')
for o in list(r.children_recursive):
 if o.type=='CURVE':
  o.select_set(True);b.context.view_layer.objects.active=o
  b.ops.object.convert(target='MESH');b.ops.object.select_all(action='DESELECT')
for o in [r,*r.children_recursive]:
 o.select_set(True)
 if o.type=='MESH':
  for md in list(o.modifiers):
   if md.type!='ARMATURE' and not o.data.shape_keys:
    b.context.view_layer.objects.active=o
    b.ops.object.modifier_apply(modifier=md.name)
for m in b.data.materials:
 if not m.users or not m.use_nodes:continue
 nodes=m.node_tree.nodes;bs=nodes.get('Principled BSDF')
 if not bs:continue
 im=next((n for n in nodes if n.type=='TEX_IMAGE'),None)
 if im:
  m.node_tree.links.new(im.outputs[0],bs.inputs['Base Color'])
 for key in ['Emission Color']+(['Base Color'] if m.name=='Obsidian' else []):
  for l in list(bs.inputs[key].links):m.node_tree.links.remove(l)
 bs.inputs['Emission Strength'].default_value=0
path=Path(__file__).resolve().parents[3]/'local/office/wise-office.glb'
path.parent.mkdir(parents=True,exist_ok=True)
b.ops.export_scene.gltf(filepath=str(path),use_selection=True,export_animation_mode='SCENE',export_frame_range=True,export_morph_normal=False,export_force_sampling=True,export_optimize_animation_size=True)
assert path.stat().st_size>100000
