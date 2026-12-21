import bpy as b, mathutils as mu, numpy as np, os
from math import *
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
S=1.72/870
def mat(name,c,r=.75):
 m=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 col=tuple(((i/255+.055)/1.055)**2.4 for i in bytes.fromhex(c))+(1,)
 p.inputs[0].default_value=m.diffuse_color=col;p.inputs['Roughness'].default_value=r
 return m
def obj(n,m,v,f,uv=None):
 d=b.data.meshes.new(n);d.from_pydata([(x*S,-z*S,(910-y)*S) for x,y,z in v],[],f);d.update()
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
skin=mat('Porcelain','ffded0');white=mat('Silk','faf6ff',.48);pearl=mat('Embroidery','b3a4bc')
ink=mat('Ink','190e20');black=mat('Onyx','201825',.39);coal=mat('Tailcoat','382d36',.53);grey=mat('Smoky quartz','574952')
hose=mat('Wine','84445f');berry=mat('Orchid','a31b5d',.47);ruby=mat('Garnet','63103c');boot=mat('Midnight','1e182d',.33);leather=mat('Aubergine','49364c',.46)
gold=mat('Antique gold','eaba7c',.29);silver=mat('Platinum','ddd3d6',.27)
for m in [gold,silver]:m.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.78
hair=[mat('Mulberry '+str(i),c,.54) for i,c in enumerate(['45112e','692044','802954','74214b','531433'])]
lens=mat('Smoked glass','381128',.16);pink=mat('Iris','d34d82');mouth=mat('Rose','be5960')
def line(m,P,r=1,n='Filigree',k=1):
 return sweep(n,m,[(*p,r) for p in P],8,k=k)
def plate(m,P,t=2,n='Inlay'):
 o=obj(n,m,P,[tuple(range(len(P)))]);mod=o.modifiers.new('Depth','SOLIDIFY');mod.thickness=t*S;mod.offset=0
 mod=o.modifiers.new('Edge','BEVEL');mod.width=.45*S;mod.segments=2
 return o
def gem(x,y,z,r=6,m=gold,h=1.35):
 v=[(x,y-r*h,z),(x+r,y,z),(x,y+r*h,z),(x-r,y,z),(x,y,z+copysign(.68*r,z)),(x,y,z-copysign(.68*r,z))]
 o=obj('Lozenge',m,v,[(i,(i+1)%4,4) for i in range(4)]+[((i+1)%4,i,5) for i in range(4)])
 for f in o.data.polygons:f.use_smooth=False
def band(m,y,x,z,w,d,h,n='Binding'):
 body(n,m,[(y-h/2,x,z,w,d),(y+h/2,x,z,w,d)],40,k=1)
def braid(P,m,i=0):sweep('Lock',m,P,20,axis=(i,0,1),k=5)
# face
body('Neck',skin,[(135,0,1,17,19),(167,0,0,16,19),(192,0,0,29,28)])
def nose(a,y):return 0,0,6*exp(-(min(a,tau-a)/.112)**2-((y-125)/4)**2)
body('Face',skin,[(49,0,0,5,6),(69,0,0,36,38),(97,0,0,40,45),(114,0,2,37,43),(130,0,6,31,38),(143,0,12,23,30),(155,0,26,9,14),(157,0,32,2,5)],96,nose,6)
line(mouth,[(-6,141,41.6),(0,142,42.7),(6,140.5,41.6)],.68,k=4)
ball('Chignon',hair[0],0,94,-12,49,54,50,56)
ball('Crown',hair[1],0,78,1,45,36,45,48)
for s in [-1,1]:
 ball('Ear',skin,36*s,117,1,6,11,7)
 def eye(x,y,z):return (s*x,y,z)
 for x in range(9,27):
  t=(x-9)/18;z=2+43*sqrt(1-(x/37)**2)
  H=sin(pi*t)**.75
  ball('Sclera',white,s*x,114-t,z+.3,1.15,max(.1,4.6*H),1.1,10)
 ball('Iris',pink,s*18,113.6,40.9,4.3,4.3,1.75)
 ball('Pupil',ruby,s*18,112.6,42.4,2,3,.8)
 ball('Catchlight',white,s*18-1,111.6,43.2,.8,.8,.45,12)
 sweep('Eyeliner',ink,[(s*x,y,z,r) for x,y,z,r in [(8,114,45,.25),(13,111,44,1),(19,110,41.8,1.6),(25,110,36,1.5),(30,107,31,.1)]],10)
 line(hair[0],[(s*9,103,45),(s*20,100,40),(s*28,102,33)],.95,k=3)
 for j in range(4):
  a=j*9
  braid([(s*4,46,-10,4,3),(s*32,57+a*.4,-9,12,7),(s*44,81+a,0,12,7),(s*40,97+a,-32,10,6),(s*21,97+a,-52,9,6),(s*2,95,-61,5,4)],hair[1+j%3],s*2)
 braid([(s*6,47,8,4,4),(s*33,64,20,12,6),(s*40,96,18,9,6),(s*34,135,23,5,4),(s*28,171,34,4,3),(s*20,202,45,3,2),(s*22,219,56,.15,.2)],hair[2],s)
 braid([(s*38,92,6,3,2),(s*44,123,9,4,2),(s*48,151,0,3,2),(s*38,166,4,2,2),(s*29,157,19,.1,.1)],hair[3],s)
 braid([(s*36,76,15,3,3),(s*51,103,11,3,2),(s*60,123,0,2,2),(s*49,131,-8,2,1),(s*37,117,-9,.2,.2)],hair[2],s)
 for j,(x,y) in enumerate([(2,118),(12,114),(29,125),(38,132)]):
  if s==-1 and j==0:continue
  z=[49,47,33,21][j]
  braid([(0,45,10,3,3),(s*(x*.5+3),53,31-j*3,10,5),(s*(x*.84+4),77,z,12,6),(s*(x+3),98,z+1,8,5),(s*x,y,z-3,.18,.2)],hair[[3,2,1,3][j]],s*.4)
 ball('Frame',ink,s*13,71,55,12,10,2)
 ball('Lens',lens,s*13,71,56,10.8,8.9,2.3)
 line(ink,[(s*24,70,55),(s*37,76,35),(s*44,92,12)],1.2)
line(ink,[(-4,71,56),(0,69,56),(4,71,56)],1.3,k=3)
ball('Hair tie',ruby,0,96,-62,13,12,11)
for i in range(-2,3):
 braid([(i*3,93,-61,5,5),(i*6,110,-75,8,7),(i*8,147,-78+i*3,9,8),(i*7+5,179,-82,7,6),(i*6,202,-73,4,4),(i*6-6,212-abs(i)*10,-67,.2,.2)],hair[i+2])
# silks
body('Shirt',white,[(170,0,0,22,24),(188,0,0,53,37),(208,0,2,66,44),(230,0,9,64,57),(248,0,10,61,60),(270,0,5,53,47),(300,0,2,46,41),(318,0,0,43,39)],72,lambda a,y:(0,0,10*exp(-((y-239)/25)**2)*sin(3*a)**2*max(cos(a),0)))
band(white,173,0,0,23,25,20);band(coal,167,0,0,24,26,6)
gem(0,174,27,4)
line(pearl,[(0,179,26),(0,210,48),(0,241,71),(0,273,52),(0,295,44)],1,k=5)
line(coal,[(-47,205,35),(-27,208,45),(0,208,48),(27,208,45),(47,205,35)],3,k=4)
body('Shorts',coal,[(345,0,0,55,45),(375,0,0,73,51),(410,0,-2,83,57),(432,0,-3,67,49),(440,0,-4,15,23)])
body('Corset',black,[(291,0,1,48,44),(312,0,0,46,44),(343,0,0,55,47),(363,0,0,66,50),(376,0,0,69,50)])
band(coal,297,0,0,49,46,8)
for s in [-1,1]:
 plate(white,[(s*4,174,27),(s*22,161,16),(s*26,201,45)],3)
 for y,z in [(299,44),(332,46)]:
  gem(s*16,y,z,8);line(grey,[(s*2,y,z+2),(s*23,y+4,z-4),(s*38,y-4,z-15),(s*46,y+2,z-25)],2,k=3)
 for y in [384,402]:ball('Stud',silver,s*8,y,54 if y==402 else 51,2.7,3.2,4)
 line(grey,[(s*4,372,51),(s*14,350,47),(s*36,355,40),(s*42,347,32),(s*34,342,38),(s*28,350,42)],1.8,k=4)
 # hosiery
 body('Stocking',hose,[(407,s*42,0,41,49),(448,s*44,0,43,51),(487,s*46,0,40,47),(551,s*49,1,31,36),(606,s*52,3,24,26),(636,s*55,-3,24,28),(686,s*58,-10,25,31),(762,s*59,-10,17,21),(828,s*59,-7,14,18)])
 body('Short leg',coal,[(375,s*36,0,34,41),(401,s*41,0,42,51),(433,s*44,0,44,53),(447,s*44,0,44,53)])
 band(black,441,s*44,0,45,54,11)
 for j in [-1,1]:
  rows=[]
  for t in np.linspace(0,1,24):
   y=430+70*t if j==1 else 429+48*t
   a=j*(-.55+1.94*t) if j==1 else .44-1.92*t
   rows.append([(s*(45+(45-4*t)*sin(a)),y+h,(56-5*t)*cos(a)) for h in [-4,4]])
  o=grid('Ribbon',berry,rows,False,False);o.modifiers.new('Leather','SOLIDIFY').thickness=.004
  gem(s*(45-23 if j==1 else 59),429,49 if j==1 else 52,6)
 # heeled boots
 x=s*59
 body('Ankle boot',boot,[(796,x,-7,19,23),(816,x,-7,17,21),(846,x,-6,16,21),(863,x,0,17,28),(879,x,10,19,41),(891,x,22,20,52),(901,x,36,19,43),(906,x,45,18,33)],48,lambda a,y:(0,-10*max(-cos(a),0)*max(0,(y-873)/33),0))
 body('Heel',black,[(876,x,-16,15,15),(893,x,-16,11,12),(910,x,-16,8,10)])
 body('Sole',black,[(901,x,50,19,31),(909,x,50,18,31)])
 band(black,814,x,-7,19,24,12);gem(x+s*15,814,8,5)
 for j in [-1,1]:line(grey,[(x+j*10,821,11),(x+j*10,854,16),(x+j*15,882,40)],.9,k=4)
band(black,506,-47,0,41,47,21)
for y in (501,511):ball('Rivet',silver,-71,y,38,2.5,2.5,2)
line(black,[(-41,511,47),(-41,538,40),(-42,571,34)],5)
gem(-41,541,44,9)
body('Tall boot',leather,[(554,-50,0,41,43),(600,-52,2,29,33),(629,-55,-3,26,31),(684,-58,-10,27,33),(763,-59,-10,20,24),(815,-59,-7,17,21)],64,lambda a,y:(0,47*max(0,1-(y-554)/55)*max(0,1-min(a,tau-a)/.36),0))
line(silver,[(-52,599,36),(-54,624,30),(-57,657,25),(-58,712,21)],1)
line(silver,[(-52,601,37),(-52,638,37)],2.6)
for s in [-1,1]:
 for y in [721,733,750]:
  line(grey,[(-59+s*20,y,-1),(-59+s*12,y+11,11),(-59,y+25,15)],1.35)
 # blouse sleeves
 sweep('Silk sleeve',white,[(s*59,209,0,22,23),(s*74,236,1,20,21),(s*83,273,3,19,20),(s*96,311,4,16,17),(s*108,345,8,19,20),(s*119,380,12,17,18),(s*122,393,13,21,21),(s*122,398,13,15,16)],32)
 for y,x in [(253,79),(280,86)]:
  sweep('Arm strap',coal,[(s*(x-1),y-5,3,20.5,22),(s*(x+1),y+5,3,20.5,22)])
  gem(s*(x+5),y,25,6)
 sweep('Ruffle',white,[(s*122,395,14,15,17),(s*124,408,16,16,19),(s*127,429,18,24,25)],60,rib=12)
 sweep('Glove',berry,[(s*127,419,18,12,12),(s*132,440,21,16,12),(s*138,462,21,16,10)])
 for j in range(4):
  x=126+8*j;h=[498,505,503,494][j]
  sweep('Finger',berry,[(s*x,457,21,4.6),(s*(x+4),477,21,4),(s*(x+3),h-4,26,3.7),(s*(x+2),h,28,1.4)],12)
 sweep('Thumb',berry,[(s*125,441,25,6),(s*116,463,28,5),(s*114,475,30,2)])
 if s==1:
  for y in [443,460]:line(silver,[(120,y,26),(135,y,34),(151,y,26)],1,k=3)
  for x in [124,134,144]:line(silver,[(132,426,32),(x,444,32),(x+5,460,31)],.8)
 # draped coat
 sweep('Hanging sleeve',coal,[(s*52,205,-12,26,28),(s*65,219,-19,29,30),(s*73,275,-33,22,24),(s*84,347,-47,22,24),(s*99,423,-66,26,27),(s*108,498,-82,30,31),(s*111,545,-92,33,34)],36)
 for j in range(3):
  y=441+22*j
  sweep('Flounce',berry if j!=1 else ruby,[(s*110,y,-107-j*4,7,10),(s*114,y+33,-120-j*5,22,18)],36,rib=7)
 for y in (478,509):gem(s*(124+(y-478)*.12),y,-54-(y-478)*.2,6)
 plate(coal,[(s*45,179,18),(s*76,195,19),(s*83,235,20),(s*61,225,35)],5)
 plate(black,[(s*28,177,23),(s*46,179,19),(s*70,202,31),(s*50,224,48),(s*35,211,42)],5)
 plate(coal,[(s*54,216,45),(s*84,227,34),(s*52,308,25),(s*55,270,35)],4)
 gem(s*35,206,42,6)
 line(gold,[(s*34,197,40),(s*42,205,46),(s*48,216,43)],1.2,k=3)
 for j in range(2):
  line(silver,[(s*(53+j*11),188+j*4,24),(s*(63+j*10),205+j*5,31),(s*78,221+j*6,24)],.8)
  line(silver,[(s*(76-j*10),195,24),(s*(65-j*8),207,31),(s*58,218,34)],.8)
 # long open panels
 rows=[]
 for y,w,d,z,gap in smooth([(188,66,38,-7,35),(212,78,51,-4,47),(249,77,59,-3,55),(301,65,54,-4,48),(352,76,56,-5,57),(410,93,65,-5,79),(465,100,65,-7,88),(512,106,71,-9,94)],6):
  a0=asin(gap/w)
  rows.append([(s*w*sin(a),y,z+d*cos(a)) for a in np.linspace(a0,pi,42)])
 o=grid('Coat',coal,rows,False,False);o.modifiers.new('Lining','SOLIDIFY').thickness=.005
 line(berry,[row[0] for row in rows],1.9)
 line(grey,[row[3] for row in rows],1.35)
 ball('Stud',silver,s*98,499,15,3,3,3)
 # back details
 plate(white,[(s*2,305,-63),(s*37,301,-55),(s*49,495,-76),(s*16,530,-85),(s*5,485,-80)],4)
 for y in [314,359]:
  line(coal,[(0,y+17,-72),(s*23,y+12,-69),(s*49,y,-57)],6,k=4)
 line(coal,[(s*22,323,-65),(s*26,406,-76),(s*27,463,-81)],4)
 gem(s*27,460,-83,6)
 for j in range(2):
  line(grey,[(s*(44+j*5),213,-52),(s*(29+j*5),239,-62),(0,259+j*8,-66),(s*(24+j*5),284+j*7,-62),(s*(32+j*5),311,-59)],2)
 line(silver,[(0,204,-56),(s*12,225,-64),(0,248,-66),(s*13,266,-67),(0,285,-65),(s*7,298,-65),(0,307,-65)],1.4)
 gem(s*39,213,-51,9)
 for j in range(2):
  line(grey,[(s*(77+j*7),308,-64),(s*(102+j*6),366,-73),(s*(84+j*6),411,-92),(s*(108+j*5),450,-101)],2)
line(berry,[(-39,214,-51),(-44,295,-49),(-49,365,-61),(-58,458,-66)],6,k=3)
for j in range(4):
 sweep('Jabot',berry if j%2==0 else ruby,[(31,294+j*21,36+j,4,4),(33,330+j*18,53,19-j*3,14-j*2)],32,rib=5)
gem(30,296,41,6)
# folded collar and shoulder lace
body('Velvet collar',black,[(165,0,-13,25,19),(175,0,-17,39,27),(194,0,-13,56,35),(205,0,-11,59,36)])
for s in [-1,1]:
 plate(black,[(s*21,167,17),(s*54,186,20),(s*63,217,35),(s*35,204,45)],4)
 plate(coal,[(s*49,186,18),(s*77,193,17),(s*79,222,27),(s*57,218,39)],5)
 for j in range(3):
  line(silver,[(s*(50+j*9),188+j*3,22),(s*(57+j*8),200+j*3,31-j*2),(s*(65+j*7),219,37-j*4)],.82)
  line(silver,[(s*(76-j*7),195,22),(s*(68-j*6),209,32),(s*(59-j*5),220,39)],.82)
  line(silver,[(s*(48+j*10),188+j*4,-37),(s*(59+j*8),203+j*5,-43),(s*(70+j*7),226,-47+j*5)],.85)
  line(silver,[(s*(80-j*8),207,-39),(s*(71-j*7),216,-46),(s*(62-j*6),230,-49)],.8)
 for j in [-1,1]:
  line(grey,[(s*59+j*14,817,9),(s*59,843,16),(s*59-j*14,869,23)],.72)
 line(pearl,[(s*8,181,29),(s*21,207,47),(s*8,231,69),(s*6,263,60),(s*3,286,46)],.75,k=4)
 line(gold,[(s*19,200,46),(s*24,207,47),(s*34,211,46)],.85)
 for j in range(2):
  line(grey,[(-59+s*22,701+j*10,5),(-59+s*14,716+j*10,14),(-59,729+j*10,19),(-59+s*12,745+j*10,14),(-59,764+j*10,15)],1)
 for j in [-1,1]:
  line(silver,[(s*61,225,39),(s*(61+6*j),233,40),(s*(61+4*j),240,39)],.8)
 braid([(s*4,46,-12,4,4),(s*15,52,-30,15,6),(s*16,66,-48,17,6),(s*11,82,-57,13,5),(0,96,-63,4,4)],hair[1],s*.25)
 braid([(s*6,47,13,3,3),(s*20,64,40,5,3),(s*19,89,45,4,3),(s*14,109,44,.15,.2)],hair[3],s*.3)
 for j in range(2):
  braid([(s*5,45,-8,4,3),(s*(24+j*5),55+j*5,-28,11,5),(s*(30+j*6),72+j*5,-42+j*5,11,6),(s*23,88+j*4,-53,10,5),(0,96,-63,3,3)],hair[1+j*2],s*.6)
 for j in [0,1]:
  line(grey,[(s*49,197+j*6,-40),(s*54,227+j*6,-53),(s*27,251+j*6,-63),(s*46,272+j*6,-53)],1.4)
 line(black,[(s*50,285,32),(s*47,308,30),(s*56,345,28),(s*65,365,26)],3,k=3)
gem(61,229,40,3,silver)
exec(open('finish.py').read())
