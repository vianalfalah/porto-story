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
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Kafka.blend'))
b.ops.export_scene.gltf(filepath=os.path.abspath('Kafka.glb'),export_apply=True)
