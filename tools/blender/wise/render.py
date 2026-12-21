import bpy as b,os,numpy as np
from pathlib import Path
from mathutils import Vector
b.ops.wm.open_mainfile(filepath=str(Path('Wise-Office.blend').resolve()))
s=b.context.scene;c=s.camera
assert len(b.data.objects['Wise_Face'].data.shape_keys.key_blocks)==42
assert all(im.packed_file for im in b.data.images if im.name.startswith('Wise_'))
s.cycles.samples=int(os.getenv('SPP','18'));s.render.resolution_percentage=int(os.getenv('RES','100'))
images=[]
for name,loc in [('front',(0,5,.86)),('side',(-5,0,.86)),('back',(0,-5,.86))]:
 c.location=loc;c.rotation_euler=(Vector((0,0,.86))-c.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(Path(name+'.png').resolve())
 b.ops.render.render(write_still=True)
 im=b.data.images.load(s.render.filepath);w,h=im.size
 buf=np.empty(w*h*4,np.float32);im.pixels.foreach_get(buf);images.append(buf.reshape(h,w,4))
out=b.data.images.new('Turnaround',width=3*w,height=h,float_buffer=False)
out.pixels.foreach_set(np.concatenate(images,axis=1).ravel());out.filepath_raw=str(Path('Wise-Office.png').resolve());out.file_format='PNG';out.save()
