import bpy as b
from mathutils.bvhtree import BVHTree
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=b.path.abspath('Kafka.glb'))
O=list(b.context.scene.objects)
T=[BVHTree.FromPolygons([o.matrix_world@v.co for v in o.data.vertices],[p.vertices[:] for p in o.data.polygons],all_triangles=True) for o in O]
S=1.72/870
A=[set([i]) for i in range(len(O))]
for i,t in enumerate(T):
 for j in range(i):
  if t.overlap(T[j]):
   for k in A[i]|A[j]:A[k]=A[i]|A[j]
for i,a in enumerate(A):
 if i==min(a) and len(a)<100:
  x,z,y=O[i].location/S;print('FREE',O[i].name,len(a),round(x),round(910-y),round(-z))
