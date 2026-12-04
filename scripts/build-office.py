"""Build the original AFTERHOURS office as a compact Y-up glTF binary using Python 3."""
from array import array
from collections import defaultdict
import json
import math
from pathlib import Path
import random
import struct

random.seed(42)
TARGET = Path(__file__).resolve().parents[1] / "public/assets/office.glb"
doc = {"asset":{"version":"2.0","generator":"AFTERHOURS architectural studio"},
       "scene":0,"scenes":[{"nodes":[]}],"nodes":[],"meshes":[],"materials":[],
       "buffers":[],"bufferViews":[],"accessors":[]}
binary = bytearray()
materials = {}
def material(name, color, roughness=.7, metal=0, alpha=1, emission=None):
    rgb = [((int(color[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]
    item = {"name":name,"pbrMetallicRoughness":{"baseColorFactor":[*rgb,alpha],
           "metallicFactor":metal,"roughnessFactor":roughness}}
    if alpha < 1:
        item.update(alphaMode="BLEND",doubleSided=True)
    if emission:
        item["emissiveFactor"]=emission
    materials[name]=len(doc["materials"])
    doc["materials"].append(item)
for spec in [
    ("Travertine","ddd0b8"),("Concrete","b6ac9b"),("Oak","b68961"),("Oak grain","9a6d49"),
    ("Bronze mullion","534d41",.36,.65),("Charcoal","373c3c"),("Felt","70877c"),
    ("Terra","bc6944"),("Off white","e6dfcf"),("Foliage","566f47"),("Leaf tips","7e935d"),
    ("Skin","b28567"),("Glass","a7c9c8",.09,.14,.12),("Interior glass","b1c5b4",.18,.1,.22),
    ("Screen","35474a",.25,.1,1,[.015,.032,.038]),("Fixture","fff0d0",.3,.1,1,[.85,.69,.44]),
    ("Signal","ff6636",.4,.1,1,[.72,.095,.025]),("Page","d7cea4"),("Slate","72818b")]:
    material(*spec)
def group(name,parent=None,offset=None):
    i=len(doc["nodes"]); n={"name":name}
    if offset:n["translation"]=offset
    doc["nodes"].append(n)
    if parent is None:doc["scenes"][0]["nodes"].append(i)
    else:doc["nodes"][parent].setdefault("children",[]).append(i)
    return i

batches=defaultdict(lambda: [[],[],[]])
def face(node,mat,verts):
    pts,normals,idx=batches[(node,mat)]
    a,b,c=verts[:3]
    u=[b[i]-a[i] for i in range(3)];v=[c[i]-a[i] for i in range(3)]
    n=(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
    length=math.sqrt(sum(t*t for t in n))
    if length<1e-7:return
    start=len(pts)//3
    for p in verts:pts.extend(p);normals.extend(t/length for t in n)
    for i in range(1,len(verts)-1):idx.extend([start,start+i,start+i+1])
def box(node,mat,x,y,z,w,h,d):
    points=[(x+a*w/2,y+b*h/2,z+c*d/2) for a,b,c in
            [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    for corners in [(3,2,1,0),(4,5,6,7),(0,4,7,3),(1,2,6,5),(3,7,6,2),(0,1,5,4)]:
        face(node,mat,[points[i] for i in corners])
def frustum(node,mat,x,y,z,low,high,h,count=10):
    rings=[[(x+math.cos(i*math.tau/count)*r,yy,z+math.sin(i*math.tau/count)*r)
            for i in range(count)] for yy,r in [(y,low),(y+h,high)]]
    for i in range(count):face(node,mat,[rings[0][i],rings[1][i],rings[1][(i+1)%count],rings[0][(i+1)%count]])
    face(node,mat,rings[0]);face(node,mat,rings[1][::-1])
def crown(node,mat,x,y,z,r,h):
    for layer,(lo,hi) in enumerate([(.14,.86),(.86,1),(1,.67),(.67,.1)]):
        frustum(node,mat,x,y+h*layer/4,z,r*lo,r*hi,h/4,7)
def plant(n,x,z,size=.65,y=.13):
    frustum(n,"Travertine",x,y,z,size*.22,size*.3,size*.42)
    frustum(n,"Oak grain",x,y+size*.4,z,size*.035,size*.025,size*.55,6)
    for i in range(4):
        ang=i*2.3
        crown(n,["Foliage","Leaf tips"][i%2],x+math.cos(ang)*size*.15,y+size*(.56+i*.08),z+math.sin(ang)*size*.15,size*.23,size*.46)
def chair(n,x,z,sign):
    frustum(n,"Bronze mullion",x,.16,z,.19,.04,.14,5)
    frustum(n,"Bronze mullion",x,.29,z,.035,.035,.17)
    box(n,"Felt",x,.48,z,.47,.1,.43)
    box(n,"Felt",x,.65,z+.2*sign,.47,.34,.065)
def desk(n,x,z):
    box(n,"Oak",x,.86,z,1.7,.09,.81)
    for dx in (-.7,.7):
        box(n,"Charcoal",x+dx,.47,z,.045,.72,.6)
    box(n,"Bronze mullion",x,1.03,z-.16,.05,.25,.06)
    box(n,"Charcoal",x,1.24,z-.16,.62,.39,.055)
    box(n,"Screen",x,1.24,z-.125,.56,.335,.019)
    box(n,"Slate",x,.918,z+.15,.47,.024,.145)
    box(n,"Page",x+.61,.92,z+.16,.22,.02,.28)
    chair(n,x,z+.66,1)
def person(n,x,z,shirt):
    for dx in (-.1,.1):
        box(n,"Charcoal",x+dx,.39,z,.12,.49,.14)
    frustum(n,shirt,x,.62,z,.2,.215,.45,8)
    frustum(n,"Skin",x,1.065,z,.105,.13,.19,9)
    frustum(n,"Charcoal",x,1.24,z,.142,.105,.085,8)
    for dx in (-.225,.225):frustum(n,shirt,x+dx,.68,z,.057,.075,.31,6)

base=group("Base")
box(base,"Travertine",0,-.06,0,10.6,.3,7.65)
for side in (-1,1):
    x=side*4.43
    box(base,"Oak grain",x,.12,0,.93,.08,6.65)
    for k in range(22):
        plant(base,x+random.uniform(-.25,.25),-3.12+k*.3,random.uniform(.22,.47),.14)
    for z,height in [(-2.5,2.4),(1.9,3.1)]:
        frustum(base,"Oak grain",x,.13,z,.09,.05,height,9)
        for k in range(29):
            angle=k*2.4
            radius=.64*math.sqrt(k/29)
            crown(base,"Foliage" if k%4 else "Leaf tips",x+radius*math.cos(angle),
                  height-.85+random.uniform(-.3,.28),z+radius*math.sin(angle),
                  random.uniform(.22,.42),random.uniform(.72,1.15))
for k in range(12):
    box(base,"Concrete",-3.6+k*.65,.105,3.24,.63,.035,.68)
for level in range(5):
    n=group("Floor_"+str(level+1),offset=[0,.09+2.26*level,0])
    box(n,"Travertine",0,.065,0,7.7,.13,5.45)
    for j in range(14):
        box(n,"Oak" if j%4 else "Oak grain",0,.14,-2.475+j*.38,7.38,.024,.373)
    for x in [-3.71,0,3.71]:
        for z in (-2.58,2.58):
            box(n,"Travertine",x,1.16,z,.18,2,.18)
    for x in (-3.7,3.7):
        for z in [-1.32,0,1.32]:box(n,"Bronze mullion",x,1.18,z,.055,2.06,.06)
    for z in (-2.59,2.59):
        for x in (-2.5,-1.25,1.25,2.5):box(n,"Bronze mullion",x,1.16,z,.06,2.07,.065)
        for y in (.19,1.94,2.18):box(n,"Bronze mullion",0,y,z,7.55,.055,.09)
        box(n,"Glass",0,1.18,z,7.34,1.93,.019)
    for x in (-3.71,3.71):
        box(n,"Glass",x,1.17,0,.019,1.94,5.11)
        for y in (.19,1.94,2.18):box(n,"Bronze mullion",x,y,0,.075,.055,5.15)
    box(n,"Travertine",0,2.19,0,7.73,.14,5.47)
    box(n,"Terra",-2.06,1.16,-2.38,2.94,1.98,.12)
    # Storage with shelves, cabinet doors and individually varied books.
    for y in (.26,.82,1.38,1.9):box(n,"Oak",-2.04,y,-2.18,2.62,.055,.35)
    for j in range(13):
        height=random.uniform(.18,.42)
        box(n,["Slate","Page","Terra","Off white"][j%4],-3.22+(j%7)*.12, (.84 if j<7 else 1.405)+height/2,-2.14,.094,height,.19)
    box(n,"Interior glass",.74,1.16,-1.36,.045,1.96,2.37)
    for z in (-2.49,-1.23,-.22):box(n,"Bronze mullion",.74,1.16,z,.055,1.96,.045)
    if level in (1,3):
        frustum(n,"Bronze mullion",2.16,.16,-1.12,.27,.18,.64)
        frustum(n,"Oak",2.16,.80,-1.12,.82,.82,.095,22)
        for z in (-1.97,-.28):chair(n,2.16,z,1 if z>-.8 else -1)
    else:desk(n,2.13,-1.45)
    for x in (-2.25,-.12,2.22):desk(n,x,.85)
    desk(n,-1.65,-1.38)
    plant(n,-3.05,-.68);plant(n,3.14,1.87,.54)
    for x in (-2.18,1.94):
        box(n,"Bronze mullion",x,2.07,.66,1.17,.055,.11)
        box(n,"Fixture",x,2.035,.66,1.12,.028,.084)
    team=group("Employees_"+str(level+1),n)
    person(team,-.89,-.43,"Slate")
    person(team,2.92,-.11,"Terra" if level%2 else "Off white")
    path=group("Path_"+str(level+1),n)
    box(path,"Signal",0,.145,2.71,7.55,.032,.032)
    box(path,"Signal",-3.76,1.27,2.73,.036,2.26,.036)
roof=group("Roof",offset=[0,11.39,0])
box(roof,"Concrete",0,.045,0,7.8,.09,5.52)
for z in (-2.70,2.70):box(roof,"Travertine",0,.14,z,7.79,.22,.095)
for x in (-3.85,3.85):box(roof,"Travertine",x,.14,0,.1,.22,5.43)
box(roof,"Travertine",.46,.44,-.41,3.0,.79,1.75)
box(roof,"Concrete",.46,.87,-.41,3.1,.1,1.85)
for j in range(13):box(roof,"Bronze mullion",-.72+j*.17,.49,.472,.08,.37,.028)

def accessor(values, code, kind, vector_len, target, bounds=False):
    while len(binary)%4:binary.append(0)
    offset=len(binary);data=array(code,values).tobytes();binary.extend(data)
    view=len(doc["bufferViews"]);doc["bufferViews"].append({"buffer":0,"byteOffset":offset,"byteLength":len(data),"target":target})
    item={"bufferView":view,"componentType":{"f":5126,"H":5123}[code],"type":kind,"count":len(values)//vector_len}
    if bounds:
        item.update(min=[min(values[i::vector_len]) for i in range(vector_len)],max=[max(values[i::vector_len]) for i in range(vector_len)])
    doc["accessors"].append(item);return len(doc["accessors"])-1
for (node,mat),(p,n,indices) in batches.items():
    name=doc["nodes"][node]["name"]+"_"+mat.replace(" ","_")
    sub=group(name,node)
    normal=accessor(n,"f","VEC3",3,34962)
    position=accessor(p,"f","VEC3",3,34962,True)
    index=accessor(indices,"H","SCALAR",1,34963)
    doc["nodes"][sub]["mesh"]=len(doc["meshes"])
    doc["meshes"].append({"name":name,"primitives":[{"attributes":{"POSITION":position,"NORMAL":normal},"indices":index,"material":materials[mat]}]})
while len(binary)%4:binary.append(0)
doc["buffers"].append({"byteLength":len(binary)})
encoded=json.dumps(doc,separators=(",",":")).encode()
encoded+=b" "*(-len(encoded)%4)
TARGET.parent.mkdir(exist_ok=True,parents=True)
TARGET.write_bytes(struct.pack("<4sII",b"glTF",2,28+len(encoded)+len(binary))+struct.pack("<I4s",len(encoded),b"JSON")+encoded+struct.pack("<I4s",len(binary),b"BIN\0")+binary)
print(TARGET.name, TARGET.stat().st_size, "bytes,", len(doc["meshes"]),"material batches")
