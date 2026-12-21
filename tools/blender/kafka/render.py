import bpy as b,mathutils as mu,os
from math import *
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=os.path.abspath('Kafka.glb'))
sc=b.context.scene
print('CHECK',len(sc.objects),sum(len(o.data.polygons) for o in sc.objects if o.type=='MESH'))
for o in list(sc.objects):
 for x,a in [(0.67,pi/4),(1.25,pi/2),(1.87,pi)]:
  p=o.copy();sc.collection.objects.link(p);p.location=mu.Matrix.Rotation(-a,3,'Z')@o.location;p.location.x+=x;p.rotation_mode='XYZ';p.rotation_euler.z=-a
b.ops.object.camera_add(location=(.95,-8,.935));c=sc.camera=b.context.object;c.data.type='ORTHO';c.data.ortho_scale=2.64
def aim(o):o.rotation_euler=(mu.Vector((.95,0,.86))-o.location).to_track_quat('-Z','Y').to_euler()
aim(c)
for loc,en,size in [((-1,-3,4),340,4),((4,-2,2),145,3),((2,2,3),250,3)]:
 b.ops.object.light_add(type='AREA',location=loc);o=b.context.object;o.data.energy=en;o.data.shape='DISK';o.data.size=size;aim(o)
sc.world=b.data.worlds.new('Studio');sc.world.color=(.32,.32,.32);sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=-.55
b.ops.mesh.primitive_plane_add(size=500,location=(0,0,-.001))
sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.36,.36,.36,1);sc.render.engine='CYCLES';sc.cycles.samples=int(os.getenv('SPP','3'));sc.cycles.use_denoising=True;sc.cycles.max_bounces=3
sc.render.resolution_x=2048;sc.render.resolution_y=1440;sc.render.resolution_percentage=int(os.getenv('RES','50'))
sc.render.filepath=os.path.abspath('Kafka.png');b.ops.render.render(write_still=True)
