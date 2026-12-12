"""Bake the Quest walkthrough from the desktop model, materials and lighting charts.

Requires Node.js, Python with NumPy and Pillow, and gltfpack 1.3 on PATH.
Run: python tools/build-quest.py [--gltfpack path/to/cli.js]
"""
import argparse
import base64
from collections import defaultdict
from io import BytesIO
import json
from pathlib import Path
import struct
import subprocess
import tempfile

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "media"


def js_data(name):
    return json.loads((MEDIA / (name + ".js")).read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))


def image_data(uri):
    return Image.open(BytesIO(base64.b64decode(uri.split(",", 1)[1])))


def unit(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


def linear(x):
    return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= .00313, 12.92*x, 1.055*x**(1/2.4)-.055)


def compact(p, n, faces, colors, target):
    """Cluster in local dimensions, keeping thin profiles as well as tall objects."""
    if len(faces) <= target:
        return p, n, faces, colors
    normalized = (p - p.min(0)) / np.maximum(np.ptp(p, axis=0), 1e-7)
    for grid in [18, 12, 9, 7, 5, 4, 3, 2]:
        cells, inverse = np.unique(np.rint(normalized*grid).astype(int), axis=0, return_inverse=True)
        idx = inverse[faces]
        idx = idx[(idx[:, 0] != idx[:, 1]) & (idx[:, 1] != idx[:, 2]) & (idx[:, 0] != idx[:, 2])]
        _, first = np.unique(np.sort(idx, axis=1), axis=0, return_index=True)
        idx = idx[np.sort(first)]
        if len(idx) <= target or grid == 2:
            if not len(idx):
                return p[:0], n[:0], idx, colors[:0]
            count = np.bincount(inverse)[:, None]
            def average(a):
                result = np.zeros((len(cells), a.shape[1]))
                np.add.at(result, inverse, a)
                return result / count
            return average(p), unit(average(n)), idx, average(colors)


class Model:
    def __init__(self):
        self.blob = bytearray()
        self.chunks = defaultdict(list)
        self.cutouts = {}
        self.doc = {"asset":{"version":"2.0","generator":"Fern Terrace Quest baker"},
                    "extensionsUsed":["KHR_materials_unlit"], "buffers":[{}], "bufferViews":[],
                    "accessors":[], "materials":[], "textures":[], "images":[],
                    "meshes":[], "nodes":[], "scenes":[{"nodes":[]}], "scene":0}

    def view(self, raw):
        self.blob.extend(b'\0' * (-len(self.blob) % 4))
        views = self.doc["bufferViews"]
        views.append({"buffer":0,"byteOffset":len(self.blob),"byteLength":len(raw)})
        self.blob.extend(raw)
        return len(views)-1

    def material(self, name, image=None, alpha=None):
        pbr = {"metallicFactor":0, "roughnessFactor":1}
        mat = {"name":name,"pbrMetallicRoughness":pbr,"extensions":{"KHR_materials_unlit":{}}}
        if image is not None:
            buf = BytesIO()
            fmt = "PNG" if image.mode == "RGBA" else "JPEG"
            image.save(buf, fmt, **({"quality":89} if fmt=="JPEG" else {}))
            i = len(self.doc["images"])
            self.doc["images"].append({"mimeType":"image/"+fmt.lower(),"bufferView":self.view(buf.getvalue())})
            self.doc["textures"].append({"source":i})
            pbr["baseColorTexture"] = {"index":i}
        if alpha:
            mat.update(alphaMode=alpha, doubleSided=True)
            if alpha == "BLEND":
                pbr["baseColorFactor"] = [1,1,1,.10]
            else:
                mat["alphaCutoff"] = .42
        if alpha=="MASK" and name!="Distant treeline":
            self.cutouts[len(self.doc["materials"])] = image
        self.doc["materials"].append(mat)
        return len(self.doc["materials"])-1

    def put(self, p, faces, color, material, uv=None):
        if not len(faces):
            return
        cell = tuple(np.floor(p.mean(0)[[0,2]]/12).astype(int))
        if self.doc["materials"][material]["name"]=="Distant treeline":
            cell = (0,0)
        self.chunks[cell,material].append((p, faces, np.broadcast_to(color,p.shape), uv))

    def attribute(self, a, kind, gltype, bounds=False, normalized=False):
        a = np.ascontiguousarray(a)
        acc = {"bufferView":self.view(a.tobytes()),"componentType":gltype,"count":len(a),"type":kind}
        if bounds:
            acc.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        if normalized:
            acc["normalized"] = True
        self.doc["accessors"].append(acc)
        return len(self.doc["accessors"])-1

    def pack_cutouts(self):
        # Each visible garden cell uses one alpha-tested draw and one sampler.
        tiles=list(self.cutouts.items())
        columns=int(np.ceil(np.sqrt(len(tiles))))
        tile=576+8
        side=columns*tile
        atlas=Image.new("RGBA",(side,side))
        offsets={}
        for i,(mat,im) in enumerate(tiles):
            x,y=(i%columns)*tile+4,(i//columns)*tile+4
            atlas.paste(im,(x,y))
            offsets[mat]=(np.array([x+.5,y+.5]),np.array(im.size)-1)
        shared=self.material("Garden cutouts",atlas,"MASK")
        for (cell,mat),parts in list(self.chunks.items()):
            if mat in offsets:
                origin,size=offsets[mat]
                for pos,faces,color,uv in parts:
                    self.chunks[cell,shared].append((pos,faces,color,(origin+uv*size)/side))
                del self.chunks[cell,mat]

    def save(self, output):
        self.pack_cutouts()
        for (cell, material), parts in self.chunks.items():
            p = np.concatenate([x[0] for x in parts]).astype('<f4')
            c = np.rint(np.clip(np.concatenate([x[2] for x in parts]),0,1)*255).astype('u1')
            offsets = np.cumsum([0]+[len(x[0]) for x in parts[:-1]])
            ix = np.concatenate([(x[1]+o).ravel() for x,o in zip(parts,offsets)])
            small = len(p)<65536
            c = np.column_stack([c,np.full(len(c),255,dtype="u1")])
            attrs = {"POSITION":self.attribute(p,"VEC3",5126,True),
                     "COLOR_0":self.attribute(c,"VEC4",5121,normalized=True)}
            if parts[0][3] is not None:
                uv = np.concatenate([x[3] for x in parts]).astype('<f4')
                attrs["TEXCOORD_0"] = self.attribute(uv,"VEC2",5126)
            prim = {"material":material,"attributes":attrs,"indices":self.attribute(ix.astype('<u2' if small else '<u4'),"SCALAR",5123 if small else 5125)}
            i = len(self.doc["meshes"])
            self.doc["meshes"].append({"primitives":[prim]})
            self.doc["nodes"].append({"name":f"cell_{cell[0]}_{cell[1]}_{material}", "mesh":i})
            self.doc["scenes"][0]["nodes"].append(i)
        self.blob.extend(b'\0'*(-len(self.blob)%4))
        self.doc["buffers"][0]["byteLength"] = len(self.blob)
        header = json.dumps(self.doc,separators=(',',':')).encode()
        header += b' '*(-len(header)%4)
        output.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(header)+len(self.blob))+
                           struct.pack('<I4s',len(header),b'JSON')+header+
                           struct.pack('<I4s',len(self.blob),b'BIN\0')+self.blob)


# Linear diffuse values used by the desktop surface shaders.
SWATCH = {"grass":[.16,.265,.072],"drive":[.21,.228,.22],"white":[.82,.81,.74],
          "plaster":[.43,.42,.38],"timber":[.251,.131,.064],"woodedge":[.141,.067,.037],
          "stone":[.35,.37,.35],"brick":[.125,.06,.033],"slab":[.43,.425,.39],
          "sofa":[.052,.052,.051],"linen":[.74,.69,.59],"graphite":[.13,.145,.132],
          "bathPale":[.62,.612,.567],"bathSmoke":[.315,.327,.315],"tile":[.37,.39,.36],
          "gravel":[.24,.24,.2],"rug":[.35,.291,.225],"earth":[.055,.035,.018],
          "concrete":[.29,.29,.255],"velvet":[.21,.26,.17],"bedBlue":[.18,.23,.26]}


def make_bake(source):
    data = js_data("surface-light")
    rects = np.frombuffer(base64.b64decode(data["rects"]),'<u2').astype(int).reshape(-1,6,4)
    im = np.asarray(image_data(data["image"]).convert("RGB"))
    edge = data["edge"]
    atlas = np.zeros_like(im)
    scans = js_data("surfaces")
    finishes = {"timber":("oak_wood_planks",1.4), "woodedge":("natural_walnut_veneer",1),
                "stone":("rustic_stone_wall",1.25), "drive":("slate_floor_02",1.5),
                "grass":("grass_ground",2.6), "brick":("brick_wall_001",1.3),
                "tile":("brown_floor_tiles",1.3),"rug":("fern_wool_rug",.5),
                "slab":("concrete_floor_02",2.4),"sofa":("fern_charcoal_weave",.4),
                "linen":("rough_linen",.42),"bathPale":("concrete_floor_02",1.7)}
    grain = {}
    for material,(scan,repeat) in finishes.items():
        img = np.asarray(image_data(scans[scan]["diff"]).convert("L").resize((256,256)),dtype=float)
        grain[material] = np.clip(1+(img-img.mean())/max(img.std(),5)*.17,.55,1.43),repeat
    for key, chart in data["keys"].items():
        name = key.split(':')[0]
        color = SWATCH.get(name,source['materials'][name])
        dims = np.abs(np.array(key.split(":")[1].split(",")[-3:],dtype=float))/1000
        for side,(x,y,w,h) in enumerate(rects[chart]):
            if min(w,h)==0:
                continue
            sl = np.s_[edge-y-h:edge-y,x:x+w]
            radiance = (im[sl].astype('f4')/255)**2 * data["peak"] * color
            if name in grain:
                image,repeat = grain[name]
                width,height = dims[[[2,1],[0,2],[0,1]][side//2]]
                cols = ((np.arange(w)+.5)*width/max(w,1)/repeat*256).astype(int)%256
                rows = ((np.arange(h)+.5)*height/max(h,1)/repeat*256).astype(int)%256
                radiance *= image[rows[:,None],cols][...,None]
            # A soft shoulder preserves the bright garden and room shadow detail.
            atlas[sl] = np.rint(srgb(radiance/(.72+radiance))*255)
    return rects,edge,Image.fromarray(atlas).resize((2048,2048),Image.Resampling.LANCZOS)


def shaded(c,n):
    diffuse = .68 + .20*n[:,1] + .19*np.maximum(0,n@unit(np.array([-.55,.85,.34])))
    return np.clip(c*diffuse[:,None],0,1)


def build_structure(source, model, base, glass, bake, rects, edge, sprays):
    for batch in source["batches"]:
        shape,mat = batch["shape"],batch["material"]
        if (shape=='cyl' and mat=='leafTip') or shape.startswith(('vineLeaves','vineFlowers')) or shape in {'piping','caneWeb','blade'} or mat=='shade':
            continue
        g = source['geometries'][shape]
        p,n = [np.asarray(g[k]).reshape(-1,3) for k in ('position','normal')]
        faces = (np.arange(len(p)) if g['index'] is None else np.asarray(g['index'])).reshape(-1,3)
        uv = np.asarray(g['uv']).reshape(-1,2) if g['uv'] is not None else None
        use_sprite = mat in sprays and uv is not None
        if shape == 'sprig' and not use_sprite:
            continue
        color = np.array(SWATCH.get(mat,source['materials'][mat]))
        target = 48 if shape in ('cyl','crownPad','ball','bananaLeaf','hangingLeaf') else 110
        if shape=='jar':
            target=42
        if shape in ('quilt','runner','throw','bedPillow'):
            target = 600
        if shape.startswith('island') or shape in ('westBed','canopyBed','porchBorder','autoBody','autoGlass','autoRoof'):
            target = 600
        if use_sprite and shape=='spray':
            p = np.array([[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]])
            n = np.tile([0,0,1.],(4,1))
            faces = np.array([[0,1,2],[0,2,3]])
            uv = np.array([[0,0],[1,0],[1,1],[0,1]])
        elif len(faces)>target and not use_sprite:
            p,n,faces,_ = compact(p,n,faces,np.ones_like(p),target)
            uv = None
        if not len(faces):
            continue
        colors = np.array(batch['colors']).reshape(-1,3) if batch.get('colors') else None
        for i,m in enumerate(np.array(batch['matrices']).reshape(-1,4,4)):
            axes = np.linalg.norm(m[:3,:3],axis=1)
            if shape=='cyl' and max(axes[0],axes[2])<(.045 if mat=='bark' else .014):
                continue
            if shape=='soft' and axes.min()<.07:
                box = source['geometries']['box']
                local_p=np.array(box['position']).reshape(-1,3)
                local_n=np.array(box['normal']).reshape(-1,3)
                local_faces=np.array(box['index']).reshape(-1,3)
            else:
                local_p,local_n,local_faces=p,n,faces
            pos = local_p@m[:3,:3]+m[3,:3]
            # Sub-centimetre piping, lamp threads and fasteners shimmer in stereo.
            if np.sort(np.ptp(pos,axis=0))[1]<.016:
                continue
            tint = color if colors is None else color*colors[i]
            normal = unit(local_n@np.linalg.inv(m[:3,:3]).T)
            chart = batch['charts'][i] if batch.get('charts') else 0
            if chart and uv is not None:
                side = np.argmax(np.abs(n),axis=1)
                slot = 2*side + (n[np.arange(len(n)),side]<0)
                xywh = rects[chart][slot]
                coords = (xywh[:,:2]+.5+uv*np.maximum(0,xywh[:,2:]-1))/edge
                coords[:,1]=1-coords[:,1]
                valid=(xywh[faces[:,0],2:]>0).all(axis=1)
                model.put(pos,faces[valid],np.ones(3) if colors is None else colors[i],bake,coords)
                model.put(pos,faces[~valid],shaded(tint,normal),base)
            elif use_sprite:
                model.put(pos,faces,np.ones(3),sprays[mat],uv*[1,-1]+[0,1])
            else:
                model.put(pos,local_faces,shaded(tint,normal),glass if mat=='glass' else base)


def scan_parts(name):
    raw = base64.b64decode((MEDIA / "models" / (name+".js")).read_bytes().split(b"'")[3])
    length = struct.unpack_from("<I",raw,12)[0]
    g = json.loads(raw[20:20+length])
    buf = memoryview(raw)[28+length:]
    def value(i):
        a = g["accessors"][i]
        view = g["bufferViews"][a["bufferView"]]
        dtype = np.dtype({5120:"i1",5121:"u1",5122:"<i2",5123:"<u2",5125:"<u4",5126:"<f4"}[a["componentType"]])
        dim = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}[a["type"]]
        arr = np.ndarray((a["count"],dim),dtype,buf,view.get("byteOffset",0)+a.get("byteOffset",0),
                         (view.get("byteStride",dtype.itemsize*dim),dtype.itemsize))
        if a.get("normalized"):
            return np.maximum(-1,arr.astype(float)/np.iinfo(dtype).max)
        return arr
    parts = []
    def visit(i,parent):
        node = g["nodes"][i]
        if "matrix" in node:
            matrix = np.array(node["matrix"]).reshape(4,4).T
        else:
            x,y,z,w = node.get("rotation",[0,0,0,1])
            matrix = np.eye(4)
            matrix[:3,:3] = np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],
                [2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],
                [2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]) * node.get("scale",[1,1,1])
            matrix[:3,3] = node.get("translation",[0,0,0])
        matrix = parent@matrix
        if "mesh" in node:
            for prim in g["meshes"][node["mesh"]]["primitives"]:
                attr = prim["attributes"]
                p = value(attr["POSITION"])@matrix[:3,:3].T + matrix[:3,3]
                n = unit(value(attr["NORMAL"])@np.linalg.inv(matrix[:3,:3]))
                faces = value(prim["indices"]).reshape(-1,3)
                mat = g["materials"][prim["material"]]
                pbr = mat.get("pbrMetallicRoughness",{})
                c = np.tile(pbr.get("baseColorFactor",[1,1,1,1])[:3],(len(p),1)).astype(float)
                tex = pbr.get("baseColorTexture")
                if tex:
                    tr = tex.get("extensions",{}).get("KHR_texture_transform",{})
                    uv = value(attr["TEXCOORD_"+str(tr.get("texCoord",tex.get("texCoord",0)))])
                    uv = (uv*tr.get("scale",[1,1])+tr.get("offset",[0,0]))%1
                    texture = g["textures"][tex["index"]]
                    image_index = texture.get("source",texture.get("extensions",{}).get("EXT_texture_webp",{}).get("source"))
                    spec = g["images"][image_index]
                    v = g["bufferViews"][spec["bufferView"]]
                    start = v.get("byteOffset",0)
                    im = np.array(Image.open(BytesIO(buf[start:start+v["byteLength"]])).convert("RGB").resize((96,96)))
                    c *= linear(im[(uv[:,1]*96).astype(int),(uv[:,0]*96).astype(int)]/255)
                part_name = mat.get('name','')
                parts.append((p,n,faces,c,mat.get("alphaMode")=="MASK",part_name))
        for child in node.get("children",[]):
            visit(child,matrix)
    for node in g["scenes"][g.get("scene",0)]["nodes"]:
        visit(node,np.eye(4))
    return parts


def tree_slices(p,n,faces,c,model,name):
    """Bake foliage into fixed depth slices along all three axes for parallax."""
    from PIL import ImageDraw
    tile = 192
    image = Image.new("RGBA",(tile*3,tile*3))
    low,high = p.min(0),p.max(0)
    rel = (p-low)/np.maximum(high-low,1e-7)
    rgb = np.clip(srgb(shaded(c,n)[faces].mean(1))*255,0,255).astype('u1')
    center = rel[faces].mean(1)
    quads = []
    for row,(u,v,d) in enumerate([(0,1,2),(2,1,0),(0,2,1)]):
        pixel = np.rint(rel[:,[u,v]]*[tile-3,-tile+3]+[1,tile-2]).astype(int)
        for col in range(3):
            mask = np.flatnonzero(np.minimum((center[:,d]*3).astype(int),2)==col)
            if not len(mask):
                continue
            layer = Image.new("RGBA",(tile,tile))
            draw = ImageDraw.Draw(layer)
            for j in mask[np.argsort(center[mask,d])]:
                draw.polygon(pixel[faces[j]].ravel().tolist(),fill=tuple(rgb[j])+(255,))
            image.paste(layer,(col*tile,row*tile))
            q = np.zeros((4,3))
            q[:,u] = [0,1,1,0]
            q[:,v] = [0,0,1,1]
            q[:,d] = (col+.5)/3
            uv = (np.array([[0,1],[1,1],[1,0],[0,0]])*(tile-2)+[col*tile+1,row*tile+1])/(tile*3)
            quads.append((low+q*(high-low),uv))
    return quads,model.material(name,image,"MASK")


def add_assets(source,model,base,fern):
    groups = defaultdict(list)
    for a in source['assets']:
        groups[a['name']].append(a)
    quad = np.array([[0,1,2],[0,2,3]])
    for name, placements in groups.items():
        plant = name in {'fern','bracken','flower','grass','herb'}
        parts = [] if plant else scan_parts(name)
        geom = []
        if plant:
            low,high = np.array([-.5,0,-.5]),np.array([.5,1,.5])
            for angle in [0,np.pi/2]:
                x = np.array([-.6,.6,.6,-.6])
                p = np.column_stack([x*np.cos(angle),[0,0,1,1],x*np.sin(angle)])
                geom.append((p,None,quad,np.ones(3),fern,np.array([[0,1],[1,1],[1,0],[0,0]])))
        else:
            points = np.concatenate([part[0] for part in parts])
            low,high = points.min(0),points.max(0)
            for p,n,faces,c,leaves,part_name in parts:
                if leaves and name in {'sapling','canopy'}:
                    # Leaf cutouts contain black transparent texels. A lower
                    # bound restores the green visible in the original alpha-tested shader.
                    c = np.maximum(c,[.043,.075,.023])
                    slices,mat = tree_slices(p,n,faces,c,model,name)
                    for q,uv in slices:
                        geom.append((q,None,quad,np.ones(3),mat,uv))
                else:
                    if name in {'sapling','canopy'} and 'branch' in part_name:
                        continue
                    budget = 250 if name in {'sapling','canopy','readingChair'} else 100
                    if name in {'canopy','sapling'}:
                        budget = 950
                    p,n,faces,c = compact(p,n,faces,c,budget)
                    geom.append((p,n,faces,c,base,None))
        origin = (low+high)/2
        origin[1] = low[1]
        for a in placements:
            cs,sn = np.cos(a['angle']),np.sin(a['angle'])
            rot = np.array([[cs,0,-sn],[0,1,0],[sn,0,cs]])
            scale = np.array([a['width'],1,a['depth']])*a['height']/(high[1]-low[1])
            for p,n,f,c,mat,uv in geom:
                pos = ((p-origin)*scale)@rot + [a['x'],a['y'],-a['d']]
                model.put(pos,f,c if n is None else shaded(c,unit((n/scale)@rot)),mat,uv)


def botanical_print(variant):
    from PIL import ImageDraw
    im = Image.new("RGB",(192,192),["#e6dfce","#e9e2d2","#ded8c7"][variant])
    pen = ImageDraw.Draw(im)
    for stem in range(4):
        angle = (stem-1.5)*.28+variant*.11
        def pt(x,y):
            return (92+x*np.cos(angle)-y*np.sin(angle),176+x*np.sin(angle)+y*np.cos(angle))
        length = 95+(stem%2)*28
        pen.line([pt(0,0),pt(4,-length)],fill="#565942",width=1)
        for j in range(2,25):
            f=j/26
            reach=11*np.sin(f*np.pi)**.72
            for side in [-1,1]:
                y=-f*length
                pen.polygon([pt(3,y),pt(3+side*reach,y-9),pt(3+side*reach*.45,y-6)],
                            fill=["#646c4e","#788269","#545e46"][(stem+j)%3])
    return im


def build():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gltfpack",default="gltfpack",help="gltfpack 1.3 executable or npm cli.js")
    packer = parser.parse_args().gltfpack
    with tempfile.TemporaryDirectory() as tmp:
        exchange = Path(tmp)/"geometry.json"
        subprocess.run(["node",str(Path(__file__).with_name("quest-source.cjs")),str(exchange)],check=True)
        source = json.loads(exchange.read_text())
    model = Model()
    base = model.material("Baked vertex colours")
    glass = model.material("Glazing",alpha="BLEND")
    rects,edge,atlas = make_bake(source)
    bake = model.material("Diffuse daylight",atlas)
    sprays = {}
    texts = js_data("garden-textures")
    for name,uri in (js_data("botanical-sprays") | {k:texts[k] for k in ['lushFern']}).items():
        im = image_data(uri).convert("RGBA")
        im.thumbnail((256,256),Image.Resampling.LANCZOS)
        sprays[name] = model.material(name,im,"MASK")
    for variant in range(3):
        sprays["print"+str(variant)] = model.material("Botanical print "+str(variant), botanical_print(variant))
    build_structure(source,model,base,glass,bake,rects,edge,sprays)
    add_assets(source,model,base,sprays['lushFern'])
    horizon = image_data(js_data("treeline")).convert("RGBA")
    horizon.thumbnail((1024,512),Image.Resampling.LANCZOS)
    skyline = model.material("Distant treeline",horizon,"MASK")
    for j in range(48):
        theta = np.array([j,j+1,j+1,j])*2*np.pi/48
        p = np.column_stack([8+36*np.sin(theta),[-7.9,-7.9,21.1,21.1],-21+36*np.cos(theta)])
        u0,u1 = j/16,(j+1)/16
        if j//16%2: u0,u1 = 1-(u0%1),1-(u1-j//16)
        model.put(p,np.array([[0,1,2],[0,2,3]]),np.ones(3),skyline,np.array([[u0,1],[u1,1],[u1,0],[u0,0]]))
    output = MEDIA/"quest-house.glb"
    with tempfile.TemporaryDirectory() as directory:
        unpacked = Path(directory)/"scene.glb"
        packed = Path(directory)/"packed.glb"
        model.save(unpacked)
        command = ["node",packer] if packer.endswith(".js") else [packer]
        subprocess.run(command+["-i",str(unpacked),"-o",str(packed),"-kn","-vp","16"],check=True)
        output.write_bytes(packed.read_bytes())
    print(f"{output.name}: {output.stat().st_size:,} bytes, {len(model.chunks)} spatial batches")

if __name__ == "__main__":
    build()
