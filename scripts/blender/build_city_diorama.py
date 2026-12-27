"""See Python | miniature city. Run in Blender 5.x, or import and pass a GLB path explicitly.

Geometry is batched in local coordinates per landmark. Z=0 is park grade.
"""
import json
import math
import random
from math import sin, cos, pi
from pathlib import Path

import bpy
import bmesh
from functools import lru_cache
from mathutils import Vector, Quaternion

ART = Path("/Users/koen/.gemini/antigravity/brain/d5a83eae-1507-448b-bcac-43e62e7ec75e")
# Fixed V4 evaluated sites: x, y, orientation in degrees, uniform architectural scale.
BOULEVARD = -7.25
HALF, EDGE = .44, .63
SITES = {
    1: (-9.55,-4.89,-12,1.03), 2: (-7.32,-5.21,16,1),
    3: (-8.61,-3.10,-22,.94), 4: (-10.41,.78,-5,.792),
    5: (-2.22,-2.16,-16,1.08), 9: (-.16,3.795,-28,.97308),
    6: (2.375,-4.855,7,1.02), 7: (4.38,-5.64,-9,1.06),
    8: (4.205,5.14,-9,.96), 10: (4.61,1.05,-12,.87),
    13: (2.36,1.04,12,.84),
    11: (8.14,-3.02,-12,1), 12: (10.18,-3.76,14,1),
    14: (6.52,-5.13,14,1), 16: (8.265,1.27,18,.95),
    15: (10.26,2.54,-14,.89), 17: (8.13,4.43,10,.98),
    18: (10.26,.53,-10,.91), 19: (10.185,5.17,-19,1.01),
    "Fountain": (-6.17,1.43,0,.716), "Compass": (3.68,3.03,0,.51),
}
roads, asphalt, banks, fixtures, routes = [], [], [], [], []

TAU = 2*pi
rng = random.Random()
materials = {}
# sRGB swatches
CREAM, STONE, TRIM, WALK = "f7dea6", "d8b887", "fff3d6", "dfd2b8"
BRICK, WOOD = "ab5039", "804329"
WHITE, OAK, CEDAR, METAL = "f2f6fc", "dbab70", "ae693e", "d5e0ee"
SAGE, FROST, INK, HONEY = "53988c", "cce5e3", "2a3b52", "ffe2a2"
IRON, SLATE, COPPER, GOLD = "263848", "3f586e", "308878", "efa936"
GLASS, SKY, LIT, LED = "142b44", "529ebc", "ff9e44", "2be8d8"
GRASS, LEAF, DARK, LIME = "84bc82", "53954b", "246449", "bad855"
WATER, ROAD, RED = "0ba8b9", "27364b", "d7382d"


MINT = "4ef5bc"


# Botanical palettes run from the shaded underside to the sun-facing tips.
PINE = ("214b3c","2a5c46","37745a","54886a")
BEECH = ("325b42","467e52","578e54","6b9d5a")
SAGE_LEAF = ("406746","568153","719c60","92ad6b")
GINKGO = ("916431","b78239","d5a14b","e6bf72")
BLOSSOM = ("a37b70","cc9d8d","e1bfaf","eed9c8")
BARK, MULCH = "73513d","574739"
BOTANICAL = set(PINE+BEECH+SAGE_LEAF+GINKGO+BLOSSOM+(BARK,MULCH,GRASS))
flora = random.Random()


def linear(code):
    return tuple((int(code[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)


def material(code):
    if code in materials:
        return materials[code]
    m = materials[code] = bpy.data.materials.new("City."+code)
    graph = m.node_tree
    shader = next(n for n in graph.nodes if n.type == 'BSDF_PRINCIPLED')
    p = shader.inputs
    m.diffuse_color = p["Base Color"].default_value = linear(code)
    glossy = code in (GLASS, SKY, WATER, GOLD, LED)
    p["Roughness"].default_value = .19 if glossy else .66
    if code in (GOLD, IRON, COPPER, GLASS, SKY):
        p["Metallic"].default_value = .42
    if code in (WHITE,METAL,GLASS,SKY):
        p["Coat Weight"].default_value = 1 if code==GLASS else .48
        p["Coat Roughness"].default_value = .12
        p["Roughness"].default_value = .13 if code==GLASS else .27
    if code==METAL:
        p["Metallic"].default_value = .72
    if code in (LIT, LED, HONEY, MINT):
        p["Emission Color"].default_value = linear(code)
        p["Emission Strength"].default_value = 1.45 if code==HONEY else (2.45 if code==LIT else 2.85)
    if code in (WATER, SKY):
        p["Transmission Weight"].default_value = .42 if code == WATER else .19
        p["IOR"].default_value = 1.333 if code == WATER else 1.46
    if code in BOTANICAL:
        p["Roughness"].default_value = .86
        p["Coat Weight"].default_value = 0
        p["Specular IOR Level"].default_value = .25
    if code in (WATER, ROAD, GRASS, STONE, CREAM):
        noise = graph.nodes.new("ShaderNodeTexNoise")
        coord = graph.nodes.new("ShaderNodeTexCoord")
        graph.links.new(coord.outputs["Object"],noise.inputs["Vector"])
        noise.inputs["Scale"].default_value = 6 if code == WATER else 65
        bump = graph.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = .28
        bump.inputs["Distance"].default_value = .023 if code == WATER else .009
        graph.links.new(noise.outputs["Fac"],bump.inputs["Height"])
        graph.links.new(bump.outputs["Normal"],p["Normal"])
    return m


class Batch:
    def __init__(self):
        self.vertices, self.faces, self.styles = [], [], []

    def add(self, points, faces, color, smooth=False):
        start = len(self.vertices)
        self.vertices.extend(points)
        for f in faces:
            self.faces.append(tuple(start+i for i in f))
            self.styles.append((color, smooth and len(f) <= 4))

    def finish(self, name, location=(0,0,0), bevel=.012):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        slots = {}
        for face,(code,smooth) in zip(mesh.polygons,self.styles):
            if code not in slots:
                slots[code] = len(slots)
                mesh.materials.append(material(code))
            face.material_index = slots[code]
            face.use_smooth = smooth
        mesh.update()
        obj = bpy.data.objects.new(name,mesh)
        group.objects.link(obj)
        obj.location = location
        if bevel:
            mod = obj.modifiers.new("Soft model edges",'BEVEL')
            mod.width, mod.segments, mod.angle_limit = bevel, 2, .55
            mod.use_clamp_overlap = False
            mod.harden_normals = True
        self.__init__()
        return obj


geo = Batch()


def loft(rows, c, smooth=False, caps=True):
    n = len(rows[0])
    faces = []
    for k in range(len(rows)-1):
        for i in range(n):
            a,b = k*n+i,k*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    if caps:
        faces.extend([tuple(reversed(range(n))),tuple(range((len(rows)-1)*n,len(rows)*n))])
    geo.add([v for row in rows for v in row],faces,c,smooth)


def box(x,y,z,w,d,h,c,angle=0):
    u,v = cos(angle),sin(angle)
    loft([[(x+a*u-b*v,y+a*v+b*u,t) for a,b in
           ((-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2))]
          for t in (z-h/2,z+h/2)],c)


def profile(points,y,depth,c):
    """Extrude a counterclockwise XZ profile toward the viewer."""
    loft([[(x,t,z) for x,z in points] for t in (y+depth/2,y-depth/2)],c)


def ring(x,y,z,r,n,phase=0):
    return [(x+r*cos(i*TAU/n+phase),y+r*sin(i*TAU/n+phase),z) for i in range(n)]


def cyl(x,y,z,r,h,c,top=None,n=24):
    loft([ring(x,y,z-h/2,r,n,pi/n),ring(x,y,z+h/2,r if top is None else top,n,pi/n)],c,n>10)


def rod(a,b,r,c,n=10):
    axis = (Vector(b)-Vector(a)).normalized()
    u = axis.orthogonal().normalized()*r
    v = axis.cross(u)
    loft([[Vector(p)+cos(i*TAU/n)*u+sin(i*TAU/n)*v for i in range(n)] for p in (a,b)],c,True)


def ball(x,y,z,r,c,h=None,n=12):
    rows = []
    for i in range(9):
        t = (i/8-.5)*3.12
        rows.append(ring(x,y,z+(h or r)*sin(t),r*cos(t),n))
    loft(rows,c,True)


def hoop(x,y,z,r,t,c,tilt=0,vertical=False):
    rot = Quaternion((1,0,0),pi/2 if vertical else tilt)
    rows = []
    for j in range(41):
        a = j*TAU/40
        rows.append([Vector((x,y,z))+rot@Vector(((r+t*cos(b))*cos(a),(r+t*cos(b))*sin(a),-t*sin(b)))
                     for b in [i*TAU/8 for i in range(8)]])
    loft(rows,c,True,False)


def river(y):
    return -3.1 + 1.08*sin(.5*y-.25)


def terrain():
    # Each half has a continuous cut face down to the wetted channel.
    ys = [-9.25+i*.25 for i in range(75)]
    # Project the actual bank crests, extending to include the stone coping.
    for a,b in zip(ys,ys[1:]):
        banks.append(shape([(river(t)+dx,t) for t in (a,b) for dx in (-.92,.92)]))
    for sign in (-1,1):
        rows = []
        for y in ys:
            bank = river(y)
            edge = 13.5-max(0,abs(y)-8.0)*.75
            rows.append([(bank+sign*x,y,z) for x,z in
                         ((.49,-.32),(.81,-.012),(.85,0))]+[(sign*edge,y,0)])
        for a,b in zip(rows,rows[1:]):
            for j,c in enumerate((STONE,"b7a07f",GRASS)):
                geo.add([a[j],a[j+1],b[j+1],b[j]],[(0,1,2,3) if sign>0 else (3,2,1,0)],c)
            x,y,_ = a[2]
            dx = b[2][0]-x
            coping = rng.choice([WALK,STONE,CREAM])
            if abs(y+.125-BOULEVARD) > .74:
                box(x+dx/2,y+.125,.02,.11,math.hypot(.25,dx)-.006,.075,coping,-math.atan2(dx,.25))
            for k in range(4):
                box(x+dx/2-sign*(.087+k*.066),y+.125,-.035-k*.067,
                    .092,math.hypot(.25,dx)-.009,.063,
                    ("ac967b","897c6a","b8a07e")[(k+round(y*4))%3],-math.atan2(dx,.25))
        for row in (rows[0],rows[-1]):
            profile([(row[0][0],-.34),(row[-1][0],-.34)]+[(p[0],p[2]) for p in row[::-1]],row[0][1],.012,STONE)
    for z,w,c in [(-.32,.50,"57c5bd"),(-.10,.726,WATER)]:
        loft([[(river(y)-w,y,z),(river(y)+w,y,z),(river(y)+w,y,z-.025),(river(y)-w,y,z-.025)] for y in ys],c)
    # Small specular wave crests remain visible when procedural normals are unavailable.
    waves = random.Random(24)
    for _ in range(175):
        y = waves.uniform(-9.11,9.11)
        x = river(y)+waves.uniform(-.49,.49)
        a = waves.uniform(.034,.134)
        geo.add([(x-a,y,-.097),(x,y-.009,-.096),(x+a,y+.012,-.097),
                 (x,y+.008,-.093)],[(0,1,2,3)],waves.choice(["69c5c6","4ab8bb","94e1dc"]))
    # Layered floating limestone plinth with faceted lower rock.
    outline = []
    corners = [(12.56,9.25),(-12.56,9.25),(-13.5,8.0),(-13.5,-8.0),
               (-12.56,-9.25),(12.56,-9.25),(13.5,-8.0),(13.5,8.0)]
    for a,b in zip(corners,corners[1:]+corners[:1]):
        n = math.ceil(math.dist(a,b)/.65)
        outline.extend([(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)])
    prev = None
    for z,s,jitter,c in [(-1.63,.91,.028,None),(-1.12,.975,.018,"9a7961"),
                         (-.75,.994,.009,"be946a"),(-.65,1,0,"edd2a0"),(-.33,1,0,STONE)]:
        row = [(x*(s+rng.uniform(-jitter,jitter)),y*(s+rng.uniform(-jitter,jitter)),
                z+rng.uniform(-6*jitter,6*jitter)) for x,y in outline]
        if prev:
            for i in range(len(row)):
                geo.add([prev[i-1],prev[i],row[i],row[i-1]],[(0,1,2),(0,2,3)],rng.choice([c,c,c,"ab8766"]) if jitter else c)
        else:
            geo.add(row,[tuple(reversed(range(len(row))))],STONE)
        prev = row
    geo.add(prev,[tuple(range(len(prev)))],STONE)
    for x in (-13.49,13.49):
        box(x,0,-.17,.02,16.0,.337,"af8859")
        box(x,0,-.045,.025,16.0,.085,GRASS)
    for i in (1,3,5,7):
        a,b = corners[i],corners[(i+1)%8]
        rod_angle = math.atan2(b[1]-a[1],b[0]-a[0])
        box((a[0]+b[0])/2,(a[1]+b[1])/2,-.17,math.dist(a,b),.02,.34,STONE,rod_angle)
    geo.finish("River • cut banks and limestone",bevel=0)


def crossing():
    """Ribbed titanium fairings below the continuous boulevard mesh."""
    x,y = river(BOULEVARD),BOULEVARD
    box(x,y,-.026,2.32,1.237,.041,METAL)
    for side in (-1,1):
        edge = y+side*.582
        box(x+side*.84,y,-.173,.271,1.202,.297,WHITE)
        for i in range(17):
            dx = (i-8)*.119
            rod((x+dx,edge,-.037-.24*dx*dx),(x+dx*.91,edge,.057),.026,METAL)
        for z,h,c in [(.051,.083,WHITE),(.119,.048,SKY),(.168,.057,WHITE),(.202,.025,LED)]:
            shell(x,edge,z,2.309,.082,h,c,.91)
        for j in range(-5,6):
            box(x+j*.212,edge,.124,.029,.089,.134,METAL)
    geo.finish("Induction bridge",bevel=.002)


def plan():
    for records in (roads, asphalt, banks, fixtures, routes):
        records.clear()
    # Each bank returns to the same level boulevard. Branch endpoints are shared
    # interpolation knots, so no spur can miss its parent street.
    south = [(-9.55,BOULEVARD),(-5.47,BOULEVARD),(-2.5,BOULEVARD),
             (.02,BOULEVARD),(5.4,BOULEVARD),(9.55,BOULEVARD)]
    west = [south[0],(-11.62,-6.28),(-12.12,-4.15),(-11.98,-1.62),
            (-12.37,1.66),(-11.07,4.95),(-8.76,6.75),(-6.07,6.51),
            (-5.19,5.49),(-5.75,4.33),(-8.36,3.48),(-8.41,.36),(-6.81,-1.73),
            (-5.54,-4.13),south[1]]
    east = [south[-1],(11.61,-6.26),(12.03,-3.99),(11.84,-1.55),
            (12.16,2),(12.15,5.81),(10.09,7.78),(6.5,7.3),
            (3.17,7.02),(1.88,5.21),(1.43,3.18),(-.12,.56),
            (.1,-1.86),(.42,-4.47),south[3]]
    high = [east[12],(3.12,-1.65),(6.54,-.54),(9.03,-.99),east[3]]
    routes.extend([south,west,east,high,
                   [high[2],(6.56,1.21),(6.09,3.66),east[7]],
                   [west[3],(-9.47,-1.32),west[11]]])


def spline(points, first=None):
    # Catmull-Rom with approximately 10 cm chords.
    nodes = [first or (points[0]*2-points[1]),*points,points[-1]*2-points[-2]]
    samples = []
    for a,b,c,d in zip(nodes,nodes[1:],nodes[2:],nodes[3:]):
        n = math.ceil((c-b).length/.105)
        for i in range(n):
            t = i/n
            samples.append(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*b-3*c+d-a))))
    return samples+[points[-1]]


def strip(a,b,c,d,z,base,color):
    pts = hull([a,b,c,d])
    loft([[(x,y,h) for x,y in pts] for h in (base,z)],color)


def streets(include_static_pods=True):
    paths = []
    for k,route in enumerate(routes):
        nodes = list(map(Vector,route))
        previous = nodes[1].copy() if k in (1,2) else None
        if previous is not None:
            previous.x = 2*nodes[0].x-nodes[1].x
            previous.y = nodes[1].y
        paths.append(spline(nodes,previous))
    junctions = [Vector(p) for p in set(sum(routes,[])) if sum(p in r for r in routes)>1]
    # Cache oriented asphalt quads to trim only curbs entering another lane.
    lane_shapes = []
    for path in paths:
        sections = []
        for i,p in enumerate(path):
            t = (path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
            offset = Vector((-t.y,t.x))*HALF
            sections.append((p-offset,p+offset))
        lane_shapes.append([shape((*a,*b)) for a,b in zip(sections,sections[1:])])
    lamp_sites = []
    for k,path in enumerate(paths):
        normals = []
        for i in range(len(path)):
            t = (path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
            normals.append(Vector((-t.y,t.x)))
        if k in (1,2):
            normals[0] = Vector((0,-1 if k==1 else 1))
        distance,next_dash,next_lamp = 0,.24,1.08
        others = [p for j,r in enumerate(lane_shapes) if j!=k for p in r]
        for i,(a,b) in enumerate(zip(path,path[1:])):
            u,v = normals[i],normals[i+1]
            mid = (a+b)/2
            length = (b-a).length
            tangent = (b-a).normalized()
            normal = (u+v).normalized()
            z = .02-k*.00012
            points = (a-u*HALF,b-v*HALF,b+v*HALF,a+u*HALF)
            strip(*points,z,-.005,ROAD)
            asphalt.append(shape(points))
            if k or abs(mid.x-river(BOULEVARD))>1.65:
                assert all(box_gap(asphalt[-1],r) or separation(asphalt[-1],r)>0 for r in banks), (k,mid)
            assert len(asphalt[-1][4])==4, ("Folded road",k,mid)
            roads.append(shape((a-u*EDGE,b-v*EDGE,b+v*EDGE,a+u*EDGE)))
            near = min((mid-p).length for p in junctions)
            if distance>=next_dash:
                next_dash += .438
                if near>.58:
                    box(*mid,.024,.221,.034,.005,TRIM,math.atan2(tangent.y,tangent.x))
            for side in (-1,1):
                curb = (a+u*(side*HALF),b+v*(side*HALF),b+v*(side*EDGE),a+u*(side*EDGE))
                # At the two tangent joins the curbs share an end face.
                # Only trim at actual T intersections.
                tangent_join = k<=2 and min((mid-paths[0][j]).length for j in (0,-1))<.72
                if near<1.48 and not tangent_join:
                    piece = shape(curb)
                    if any(box_gap(piece,p)==0 and separation(piece,p)==0 for p in others):
                        continue
                strip(*curb,.064+k*.00035,.001,"bdcbd4" if i%5 else "a7b7c6")
                strip(a+u*(side*.391),b+v*(side*.391),b+v*(side*.411),
                      a+u*(side*.411),.022,.016,LED)
                if distance>=next_lamp and near>1.12 and (k or abs(mid.x-river(BOULEVARD))>1.75):
                    if side==(-1 if len(lamp_sites)%2 else 1):
                        site = mid+normal*(side*.58)
                        if abs(site.y-BOULEVARD)<.85 and min(abs(site.x-x) for x in (-8.1,3.52,7.55))<.44:
                            continue
                        lamp_sites.append((*site,math.atan2(tangent.y,tangent.x)))
                        next_lamp = distance+rng.uniform(2.64,3.91)
            distance += length
    for x in (-8.1,3.52,7.55):
        for dx in (-.245,.245):
            box(x+dx,BOULEVARD,.027,.024,.79,.007,MINT)
        for i in range(-3,4):
            box(x,BOULEVARD+i*.112,.029,.43,.065,.006,TRIM)
    geo.finish("Quays • winding roads and paving",bevel=0)
    crossing()
    if include_static_pods:
        pod(river(BOULEVARD),BOULEVARD+.21)
        pod(6.33,BOULEVARD-.21)
        geo.finish("Autonomous pods",bevel=.001)
    return lamp_sites


def contour(x,y,z,w,d,roundness):
    r = min(w,d)*.499*roundness
    return [(x+sx*(w/2-r)+r*cos(a),y+sy*(d/2-r)+r*sin(a),z)
            for k,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1)))
            for a in [(k+j/8)*pi/2 for j in range(9)]]


def shell(x,y,z,w,d,h,c,r=.55,top=1):
    """Rounded rectangular loft with a softened shoulder and optional taper."""
    loft([contour(x,y,z+h*t,w*q,d*q,r) for t,q in
          ((-.5,.976),(-.38,1),(.31,top),(.457,top*.983),(.5,top*.948))],c,True)


def crystal(x,y,z,r,h,c):
    loft([ring(x,y,z+h*t,r*scale,6) for t,scale in
          ((-.5,.05),(-.12,1),(.15,.88),(.5,.035))],c)
    for j in (0,2,4):
        a=j*pi/3
        rod((x+r*cos(a),y+r*sin(a),z-.12*h),(x,y,z+.5*h),r*.048,HONEY)


def lamp(x,y):
    cyl(x,y,.063,.057,.126,METAL,.035)
    def point(t):
        return (x+.207*t**4,y,.103+.984*sin(t*1.49))
    for j in range(12):
        rod(point(j/12),point((j+1)/12),.025,WHITE if j>2 else METAL)
    hoop(x+.214,y,1.101,.099,.019,METAL)
    hoop(x+.214,y,1.111,.086,.015,LED)
    cyl(x+.214,y,1.088,.052,.027,HONEY)


def pod(x,y,forward_neg_y=False):
    """Passenger-capable futuristic autonomous shuttle (~0.96m L x 0.34m W x 0.505m H).

    Tall panoramic cabin comfortably accommodates a 0.52m human-scale passenger (clearly
    larger than the 0.47m x 0.30m bicycles) while staying cleanly inside a 0.44m traffic lane.
    When forward_neg_y=True, front is at -Y (Three.js +Z after Y-up export) and tires touch Z=0.000.
    """
    z0 = -.012 if forward_neg_y else 0.0
    layers = [
        (.064, .78, .262, .064, INK, 1.0),      # dark lower chassis
        (.102, .88, .302, .030, LED, 1.0),      # glowing cyan sill band
        (.168, .96, .322, .118, WHITE, 1.0),    # pearl-white lower body
        (.326, .93, .312, .212, GLASS, .90),    # tall panoramic passenger cabin
        (.456, .82, .278, .062, WHITE, .88),    # aerodynamic ceramic roof
    ]
    for z,length,width,h,c,top in layers:
        w,d = (width,length) if forward_neg_y else (length,width)
        shell(x,y,z+z0,w,d,h,c,.96,top)
    # Roof sensor / panoramic skylight module (top ~0.505m)
    w_roof,d_roof = (.162,.48) if forward_neg_y else (.48,.162)
    shell(x,y,.496+z0,w_roof,d_roof,.022,SKY,.92)
    # Subtle side door pillars framing the tall passenger cabin
    for side in (-1,1):
        if forward_neg_y:
            for dy in (-.18,.18):
                box(x+side*.151,y+dy,.326+z0,.014,.026,.195,WHITE)
            # Headlight (HONEY) at front (-Y), taillight (LIT) at rear (+Y)
            box(x,y+side*.472,.182+z0,.145,.018,.032,HONEY if side<0 else LIT)
            for dy in (-.285,.285):
                rod((x+.124*side,y+dy,.080+z0),(x+.162*side,y+dy,.080+z0),.068,INK,20)
                rod((x+.164*side,y+dy,.080+z0),(x+.167*side,y+dy,.080+z0),.040,METAL,20)
                rot = Quaternion((0,1,0),pi/2)
                rows = []
                for j in range(33):
                    a = j*TAU/32
                    rows.append([
                        Vector((x+.168*side,y+dy,.080+z0))
                        + rot @ Vector(((.030+.006*cos(b))*cos(a),(.030+.006*cos(b))*sin(a),-.006*sin(b)))
                        for b in [i*TAU/8 for i in range(8)]
                    ])
                loft(rows,LED,True,False)
        else:
            for dx in (-.18,.18):
                box(x+dx,y+side*.151,.326+z0,.026,.014,.195,WHITE)
            box(x+side*.472,y,.182+z0,.018,.145,.032,HONEY if side<0 else LIT)
            for dx in (-.285,.285):
                rod((x+dx,y+.124*side,.080+z0),(x+dx,y+.162*side,.080+z0),.068,INK,20)
                rod((x+dx,y+.164*side,.080+z0),(x+dx,y+.167*side,.080+z0),.040,METAL,20)
                hoop(x+dx,y+.168*side,.080+z0,.030,.006,LED,vertical=True)


def bench(x,y):
    # Human-scale floating white-ceramic & titanium smart bench (0.56m L x 0.15m seat H x 0.265m back H)
    shell(x,y+.055,.058,.36,.105,.098,INK,.85)
    shell(x,y+.055,.111,.42,.128,.015,LED,.88)
    shell(x,y+.055,.142,.56,.182,.045,WHITE,.94)
    shell(x,y+.132,.236,.53,.036,.064,WHITE,.92)
    for dx in (-.185,.185):
        rod((x+dx,y+.108,.154),(x+dx,y+.132,.228),.014,METAL)


@lru_cache(maxsize=2)
def leaf_mesh(level):
    """Cache topology only. Small sprays use 20 triangles, larger crowns use 80."""
    mesh = bmesh.new()
    try:
        bmesh.ops.create_icosphere(mesh, subdivisions=level, radius=1)
        mesh.verts.index_update()
        return (tuple(tuple(v.co) for v in mesh.verts),
                tuple(tuple(v.index for v in face.verts) for face in mesh.faces))
    finally:
        mesh.free()


def foliage(x,y,z,r,h,color,level=2):
    points,faces = leaf_mesh(level)
    phase = flora.random()*TAU
    u,v = cos(phase),sin(phase)
    depth = flora.uniform(.72,1.07)
    lean = flora.uniform(-.25,.25)
    vertices = []
    for a,b,c in points:
        # Low-frequency lobes keep each mass readable at overview distance.
        f = 1+.114*sin(4*a+phase)*cos(3*b-2*c)+flora.uniform(-.104,.104)
        vertices.append((x+r*((a*u-b*v)*f+lean*c),
                         y+r*depth*(a*v+b*u)*f,z+h*(c*f+.13*b)))
    geo.add(vertices,faces,color,True)


def flowers(x,y):
    # Human-scale architectural planter box (0.68m L x 0.18m D x 0.13m box H, blossoms ~0.22m < 0.32m car)
    shell(x,y,.058,.68,.182,.108,METAL,.48)
    shell(x,y,.114,.655,.166,.024,WALK,.42)
    shell(x,y,.128,.622,.132,.015,MULCH)
    for j in range(13):
        a = x-.285+j*.0475
        b = y+flora.uniform(-.028,.028)
        foliage(a,b,.152,.064,flora.uniform(.04,.065),flora.choice(PINE[1:]+BEECH[1:3]))
        if j%3==1:
            continue
        for k in range(2):
            cx,cy = a+.022*k,b+.02*(-1)**k
            z = flora.uniform(.195,.234)
            rod((a,b,.16),(cx,cy,z),.0035,PINE[2],4)
            for m in range(4):
                t=m*pi/2+.3*j
                foliage(cx+.011*cos(t),cy+.011*sin(t),z,.011,.008,BLOSSOM[2+j%2],1)
            foliage(cx,cy,z+.006,.008,.006,GINKGO[2],1)


def compass():
    cyl(0,0,.061,1.65,.046,GLASS,n=64)
    for r in (.42,.93,1.44):
        hoop(0,0,.093,r,.024,LED)
    for j in range(32):
        a=j*TAU/32
        box(1.29*cos(a),1.29*sin(a),.099,.194,.036,.016,LIT if j%4==0 else MINT,a)
        if j%4==0:
            r=1.59 if j%8==0 else 1.12
            geo.add([(0,0,.116),(.177*sin(a),-.177*cos(a),.116),
                     (r*cos(a),r*sin(a),.116),(-.177*sin(a),.177*cos(a),.116)],
                    [(0,1,2),(0,2,3)],LIT if j%8==0 else LED)
    cyl(0,0,.138,.177,.066,WHITE)


def fountain():
    for z,r,h,c in [(.091,1.43,.091,WHITE),(.152,1.32,.061,INK),
                    (.189,1.263,.026,WATER),(.252,.412,.112,METAL)]:
        cyl(0,0,z,r,h,c,n=64)
    for r in (.53,.982,1.27):
        hoop(0,0,.209,r,.023,LED)
    crystal(0,0,.963,.258,1.294,SKY)
    hoop(0,0,.994,.811,.046,LED,.23)
    hoop(0,0,.963,.766,.017,WHITE,.23)
    for j in range(12):
        a=j*pi/6
        cyl(.76*cos(a),.76*sin(a),.369,.024,.334,SKY,.012)
        ball(.76*cos(a),.76*sin(a),.558,.028,MINT)


def branch(start,end,r):
    direction = (Vector(end)-Vector(start)).normalized()
    u = direction.orthogonal().normalized()
    v = direction.cross(u)
    loft([[Vector(p)+radius*(cos(j*TAU/7)*u+sin(j*TAU/7)*v) for j in range(7)]
          for p,radius in ((start,r),(end,r*.48))],BARK,True)


def shrub(x,y,size):
    count = flora.randint(3,5)
    for j in range(count):
        a=j*2.4
        r=size*flora.uniform(.117,.191)
        foliage(x+.145*size*cos(a),y+.119*size*sin(a),r*.66,r,r*.84,
                flora.choice(PINE[1:]+BEECH[:2]),1 if j%2 else 2)


def conifer(size):
    branch((0,0,0),(.07*size,0,1.62*size),.046*size)
    phase = flora.uniform(0,TAU)
    for k in range(5):
        z=.356+.263*k
        radius=(.363-.047*k)*flora.uniform(.93,1.07)
        rows=[]
        for dz,ratio in ((-.018,.21),(.014,1),(.209,.62),(.51,.035)):
            row=[]
            for j in range(14):
                a=j*TAU/14+phase+.53*k
                length=radius*ratio*(.83 if j%2 else 1.04)*flora.uniform(.78,1.21)
                row.append((size*(.046*(z+dz)+length*cos(a)),size*length*sin(a),
                            size*(z+dz+length*(.22*sin(3*a)-.12*(j%2==0)))))
            rows.append(row)
        loft(rows,PINE[min(3,1+k//2)],True)
        # Side sprays break up the tier outline.
        for j in range(3):
            a=phase+2.09*j+.92*k
            length=radius*size
            foliage(.044*z*size+.58*length*cos(a),.58*length*sin(a),
                    (z+.096)*size,.46*length,.53*length,PINE[1+(j+k)%2],1)


def tree(size,species):
    if species=="pine":
        conifer(size)
    else:
        ornamental = species in ("blossom","grove")
        colors = {"blossom":BLOSSOM,"grove":SAGE_LEAF,"gold":GINKGO,
                  "green":BEECH,"sage":SAGE_LEAF}[species]
        if ornamental:
            cyl(0,0,.039*size,.287*size,.078*size,WALK,n=16)
            cyl(0,0,.081*size,.253*size,.015*size,MULCH,n=16)
        fork=(.034*size,-.018*size,(.079 if ornamental else .427)*size)
        if not ornamental:
            branch((0,0,0),fork,.068*size)
        phase=flora.uniform(0,TAU)
        for j in range(3):
            a=phase+j*TAU/3+flora.uniform(-.24,.24)
            reach=size*flora.uniform(.183,.297)
            height=size*(.776+j*.143+flora.uniform(-.077,.077))
            dx,dy=reach*cos(a),reach*sin(a)
            elbow=(dx*.52,dy*.52,height*.714)
            branch(fork,elbow,size*(.029 if ornamental else .041))
            branch(elbow,(dx,dy,height),size*.024)
            branch(elbow,(dx*.41-dy*.31,dy*.41+dx*.31,height+.133*size),size*.019)
            for k in range(3):
                t=a+2.17*k
                r=size*flora.uniform(.185,.257)*(.8 if ornamental else 1)
                color=colors[min(3,1+(j+k)//2)] if species!="blossom" else colors[2+k%2]
                foliage(dx+.107*size*cos(t),dy+.107*size*sin(t),
                        height+(k-1)*.094*size,r,r*flora.uniform(.69,1.06),color,1 if k==0 else 2)
        if not ornamental:
            foliage(0,0,1.162*size,.274*size,.242*size,colors[3])
    if species not in ("grove","blossom") and flora.random()<.59:
        shrub(-.068*size,-.071*size,.811*size)


def cross(a,b,c):
    return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])


def hull(points):
    """Conservative XY silhouette, retaining eaves and disconnected accessories."""
    pts = sorted(set((p[0],p[1]) for p in points))
    def chain(seq):
        out = []
        for p in seq:
            while len(out)>1 and cross(out[-2],out[-1],p)<=0:
                out.pop()
            out.append(p)
        return out[:-1]
    return chain(pts)+chain(reversed(pts))


def shape(points):
    poly = hull(points)
    xs,ys = zip(*poly)
    return (min(xs),min(ys),max(xs),max(ys),poly)


def box_gap(a,b):
    return math.hypot(max(a[0]-b[2],b[0]-a[2],0),max(a[1]-b[3],b[1]-a[3],0))


def separation(a,b):
    # Convex polygon SAT including containment; exact Euclidean edge distance
    # for disjoint polygons. No sampling of the building perimeter.
    best = math.inf
    apart = False
    for p,q in ((a[4],b[4]),(b[4],a[4])):
        for i,v in enumerate(p):
            u = p[i-1]
            dx,dy = v[0]-u[0],v[1]-u[1]
            denom = dx*dx+dy*dy
            outside = True
            for x,y in q:
                rx,ry = x-u[0],y-u[1]
                if dx*ry>=dy*rx:
                    outside = False
                t = min(1,max(0,(rx*dx+ry*dy)/denom))
                best = min(best,(rx-t*dx)**2+(ry-t*dy)**2)
            apart |= outside
    return math.sqrt(best) if apart else 0.


def nearest(poly,items):
    best = math.inf
    for lower,i in sorted((box_gap(poly,p),i) for i,p in enumerate(items)):
        if lower>=best:
            break
        best = min(best,separation(poly,items[i]))
    return best


def place(key):
    x,y,degrees,scale = SITES[key]
    name = f"Building_{key:02d}" if isinstance(key,int) else key
    obj = geo.finish(name,(x,y,0),.005)
    obj.scale = (scale,)*3
    obj.rotation_euler.z = math.radians(degrees)
    assert obj.name == name
    fixtures.append((obj,key))


def parks():
    for key in ("Fountain","Compass"):
        cyl(0,0,.022,1.85,.042,METAL,n=48)
        for r in (1.15,1.63,1.77):
            hoop(0,0,.046,r,.018,STONE)
        for i in range(12):
            a=i*pi/6
            box(1.41*cos(a),1.41*sin(a),.047,.5,.02,.009,STONE,a)
        (fountain if key=="Fountain" else compass)()
        place(key)


def landscape(lamp_sites):
    occupied = [shape(obj.matrix_world @ v.co for v in obj.data.vertices)
                for obj,_ in fixtures]
    def scatter(kind,x,y,angle=0,size=1,species="green",z_override=None,custom_name=None):
        if kind==tree:
            tree(size,species)
        elif kind==shrub:
            shrub(0,0,size)
        else:
            kind(0,0)
        z = (.06 if kind==lamp else 0) if z_override is None else z_override
        poly = shape((x+a*cos(angle)-b*sin(angle),y+a*sin(angle)+b*cos(angle))
                     for a,b,_ in geo.vertices)
        limits = asphalt if kind==lamp else roads
        if (max(abs(poly[0]),abs(poly[2]))>13.32 or max(abs(poly[1]),abs(poly[3]))>9.16 or
            any(box_gap(poly,p)<.075 and separation(poly,p)<(.006 if kind==lamp else .07)
                for p in limits+banks+occupied)):
            geo.vertices.clear()
            geo.faces.clear()
            geo.styles.clear()
            return
        occupied.append(poly)
        obj = geo.finish(custom_name or kind.__name__.title(),(x,y,z),0)
        obj.rotation_euler.z = angle
        fixtures.append((obj,kind.__name__))
        return True

    # 10 paired riverfront streetlamps (1,3,5,7,9 West bank; 2,4,6,8,10 East bank) controlled by Building_05!
    river_lamps_placed = 0
    for idx, y0 in enumerate((-5.2, -2.5, 0.2, 2.9, 5.6)):
        for side_i, side in enumerate((-1, 1)):
            lamp_num = idx * 2 + side_i + 1  # 1..10: odd on West bank, even on East bank
            placed = False
            for dy in (0.0, 0.25, -0.25, 0.5, -0.5):
                for dx_extra in (0.0, 0.12, 0.24):
                    yy = y0 + dy
                    slope = 1.08 * 0.5 * cos(0.5 * yy - 0.25)
                    # Normal pointing inward toward the river from this bank
                    nx = -side
                    ny = side * slope
                    inward_angle = math.atan2(ny, nx)
                    xx = river(yy) + side * (1.28 + dx_extra)
                    if scatter(
                        lamp, xx, yy, inward_angle,
                        z_override=0.0,
                        custom_name=f"RiverLamp_{lamp_num:02d}",
                    ):
                        river_lamps_placed += 1
                        placed = True
                        break
                if placed:
                    break
            assert placed, f"Failed to place RiverLamp_{lamp_num:02d} near y={y0}, side={side}"
    print(f"Riverfront lamps placed: {river_lamps_placed}/10 (odd=West, even=East)", flush=True)

    for x,y,angle in lamp_sites:
        if -8<x<-7 and y<-6:
            angle += pi
        scatter(lamp,x,y,angle)
    for x,y,a in [(-6.22,3.56,0),(-6.37,-.16,3.14),(-4.54,1.76,-1.57),
                  (-8.11,-6.29,.03),(4.98,3.18,-1.48),(-1.31,.4,-1.23),
                  (-8.2,5.42,.5),(7.74,-5.91,.15)]:
        scatter(bench,x,y,a)
    for x,y,a in [(-9.69,-6.19,-.22),(-10.31,1.39,-.35),(-6.25,3.95,0),
                  (2.76,4.06,.6),(9.54,3.61,-.27),(3.82,-4.01,.22)]:
        scatter(flowers,x,y,a)
    clusters = [(-12.65,-6),(-12.87,-1),(-12.8,3.44),(-11.54,6.66),
                (-9.69,7.93),(-6.56,7.96),(-4.8,7.36),(-10.17,3.65),(-9.91,2.68),(-8.9,7.96),(-11.25,7.77),(-11.99,5.94),
                (-8.98,5.24),(-9.24,1.79),(-5.48,-.54),(-4.39,4.11),
                (-1.7,6.72),(-1.22,7.77),(-.58,6.12),(-1.62,-5.18),(-1.75,-.51),(.45,7.7),(.23,5.65),(-1.72,1.75),(-2.43,-4.31),
                (3.7,8.16),(7.35,8.33),(10.86,8.14),(12.66,6.36),(12.98,2),
                (12.96,-3.61),(12.45,-6.65),(9.03,-5.67),(10.06,-5.75),(5.74,-2.51),(4.01,-3.54),(2.96,8.13),(5.12,-3.24),
                (8.67,2.96),(2.97,5.95),(-11.54,-7.8),(-6.41,-8.48),
                (.37,-8.53),(5.21,-8.53),(9.15,-8.34)]
    # Isolate planting randomness from the V6 paving and street fixtures.
    blooms=0
    for x,y in [(-5.19,-.18),(2.748,3.985),(-7.17,2.88),(-5.04,3.12),(-5.11,2.84),(-7.38,.43),(2.64,3.84),(-5.19,.12),
                (4.99,3.96),(-7.17,2.88),(-4.89,2.47),(2.46,2.76)]:
        if blooms==3:
            break
        if scatter(tree,x,y,size=.694,species="blossom"):
            print("Flowering ornamental",x,y)
            blooms+=1
    for x,y in clusters:
        for j in range(rng.randint(3,5)):
            a = j*2.4+rng.random()*.46
            r = .69*math.sqrt(j)
            size=rng.uniform(.49,1.21 if y>-6 else .72)
            # Preserve V6's three random canopy draws so the stone setts stay identical.
            rng.randrange(7)
            rng.random()
            rng.random()
            near_edge = abs(x)>11 or abs(x-river(y))<2.4
            species=flora.choices(("pine","green","sage","gold","grove"),
                                  (39 if near_edge else 14,32,19,11,12))[0]
            px,py=x+r*cos(a),y+r*sin(a)
            if not scatter(tree,px,py,size=size,species=species) and j<2:
                scatter(tree,px,py,size=size*.76,species=species)
    for x,y in [(-6.18,1.43),(3.68,3.03),(-9.91,3.65),(-1.72,-4.59),
                (-10.72,6.81),(9.27,-5.49),(-.86,6.69),(-7.5,7.97)]:
        for j in range(12):
            a=j*2.4
            r=flora.uniform(1.53,2.04) if y==1.43 else flora.uniform(.51,1.43)
            scatter(shrub,x+r*cos(a),y+r*sin(a),size=flora.uniform(.55,1.04))
    # Mixed low planting at the approach to the bridge and the park verges.
    for x,y in [(-5.86,-1.05),(-4.86,.58),(-10.81,-5.03),(-10.93,-3.73),
                (-8.63,-8.35),(-6.04,-8.34),(-4.43,-8.39),(.89,-8.33),
                (2.22,-.36),(3.04,-.38),(4.81,-3.87),(10.9,-5.07),
                (-10.14,4.54),(-8.7,4.58),(-.63,1.38),(1.18,6.76),
                (-12.87,1.71),(12.91,-1.73),(-3.96,5.74)]:
        for j in range(4):
            scatter(shrub,x+.39*(j-1.5),y+.15*sin(j*2.3),size=flora.uniform(.63,1.07))
    print("Botanical accents:",blooms,"blossom trees")
    # Small hand-laid stone setts around the market, with a ragged garden edge.
    for cx,cy,rx,ry in [(-8.55,-4.75,2.51,1.69),(-8.96,-3.44,1.44,1.02),
                        (3.69,3.04,1.91,1.78),(-6.14,1.78,1.83,1.72)]:
        for j in range(-12,13):
            for i in range(-12,13):
                dx,dy = (i+.5*(j%2))*.21,j*.146
                x,y = cx+dx,cy+dy
                if (dx/rx)**2+(dy/ry)**2<1 and all(box_gap((x,y,x,y),p)>.15 for p in roads+banks):
                    box(x,y,.007 if cx!=-8.55 else .009,.205,.141,.015,
                        rng.choice([WALK,"cfbc9f","e4d4b9","ddcbb1"]))
    geo.finish("Market setts and plaza paths",bevel=.002)


def audit():
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    measured = []
    for obj,key in fixtures:
        mesh = obj.evaluated_get(graph)
        mat = mesh.matrix_world
        measured.append((obj.name,key,shape(mat @ v.co for v in mesh.data.vertices)))
    assert sum(isinstance(k,int) for _,k,_ in measured)==19
    failures = []
    minima = {}
    def check(label,value,limit,name):
        minima[label] = min(minima.get(label,math.inf),value)
        if value<=0 or value<limit:
            failures.append((label,name,round(value,4)))
    for i,(name,key,poly) in enumerate(measured):
        building = isinstance(key,int)
        if building:
            check("building-sidewalk",nearest(poly,roads),.25,name)
        else:
            check("fixture-asphalt",nearest(poly,asphalt),0,name)
        check("building-bank" if building else "fixture-bank",nearest(poly,banks),0,name)
        for other,k,p in measured[:i]:
            both = building and isinstance(k,int)
            if both or box_gap(poly,p)<minima.get("other pairs",math.inf):
                check("building-building" if both else "other pairs",
                      separation(poly,p),0,name+" / "+other)
    for label,value in minima.items():
        print(f"AUDIT {label}: {value:.4f} m",flush=True)
    if failures:
        raise AssertionError(failures)
    print(f"PASS: {len(measured)} footprints; zero collisions",flush=True)


def tier(w,d,z,h,light=LED,r=.6,x=0,y=0):
    """Sapphire ribbon glazing between ceramic floor plates."""
    shell(x,y,z+.068,w,d,.135,WHITE,r)
    shell(x,y,z+h*.49,w*.927,d*.927,h-.121,GLASS,r)
    shell(x,y,z+h-.151,w*.953,d*.953,.038,light,r)
    shell(x,y,z+h-.066,w,d,.126,WHITE,r)


def wing(w,d,z,c,rise=.24,offset=0):
    """A thin swept shell with upswept tips."""
    rows=[]
    for j in range(25):
        t=j/12-1
        x=t*w*.5
        y=offset+.11*t*t
        b=z+rise*t*t
        a=d*(.5-.12*t*t)
        rows.append([(x,y-a,b),(x,y+a,b+.118),(x,y+a,b+.189),(x,y-a,b+.085)])
        if j:
            rod(last,(x,y-a,b+.027),.017,MINT)
        last=(x,y-a,b+.027)
    loft(rows,c,True)


def shops(i):
    if i==1:
        shell(0,0,.126,1.666,1.317,.231,WHITE)
        shell(0,0,.231,1.682,1.33,.039,LED)
        shell(0,0,.724,1.618,1.257,.963,GLASS,.73)
        shell(0,0,1.231,1.764,1.41,.213,WHITE,.759,.922)
        loft([contour(0,0,1.319+.418*sin(t),1.514*cos(t),1.208*cos(t),.886)
              for t in [j*1.55/14 for j in range(15)]],SKY,True)
        shell(0,0,1.323,1.564,1.24,.036,LED,.824)
        for dx in (-.512,.512):
            box(dx,-.609,.717,.051,.141,.892,WHITE)
        # Human-scale futuristic bakery display counter (top ~0.29m, well below 0.32m car height!)
        shell(0,-.695,.085,.92,.24,.17,WHITE,.55,.97)
        shell(0,-.695,.176,.93,.246,.016,LED,.55)
        shell(0,-.695,.195,.91,.235,.022,OAK,.48)
        for row_idx,(ty,tz) in enumerate(((-.745,.214),(-.662,.254))):
            shell(0,ty,tz,.84,.082,.014,OAK,.45)
            for j in range(7):
                x=(j-3)*.112
                ball(x,ty,tz+.022,.027,"e69729",.021)
                for a in (-.01,.01):
                    rod((x+a,ty-.023,tz+.031),(x+a,ty-.002,tz+.043),.0035,CREAM,6)
                rod((x-.018,ty-.015,tz+.036),(x+.018,ty-.015,tz+.036),.0035,CREAM,6)
        # Sleek low vitrine canopy bar & warm bakery spotlight strip
        shell(0,-.695,.302,.88,.21,.012,SKY,.45)
        box(0,-.655,.292,.82,.018,.012,HONEY)
        for dx in (-.42,.42):
            rod((dx,-.785,.202),(dx,-.785,.298),.008,METAL,8)
        hoop(-.461,-.774,1.427,.168,.023,LIT,vertical=True)
        ball(-.461,-.774,1.422,.096,"ffa138",.072)
        for dx in (-.036,0,.036):
            rod((-.461+dx,-.865,1.396),(-.461+dx,-.845,1.458),.008,HONEY)
    elif i==2:
        # Chamfered plan with a recessed scan gate.
        for z,w,d,h,c in [(.093,1.459,1.126,.186,WHITE),(.634,1.403,1.088,.905,GLASS),
                          (1.11,1.574,1.261,.071,MINT),(1.243,1.593,1.288,.207,WHITE)]:
            loft([[(x*u,y*v,t) for x,y in ((-.72,-1),(.72,-1),(1,-.64),(1,.64),
                  (.72,1),(-.72,1),(-1,.64),(-1,-.64))]
                  for u,v,t in [(w/2,d/2,z-h/2),(w*.477,d*.477,z+h/2)]],c)
        shell(0,0,1.351,1.106,.777,.042,GLASS)
        for j in range(-3,4):
            box(j*.102,0,1.382,.036,.403 if j%2 else .296,.017,MINT)
        for x in (-.43,.43):
            box(x,-.551,.659,.027,.031,.846,MINT)
        # Human-scale low market fruit stalls (counter ~0.205m, fruit peak ~0.26m < 0.32m car!)
        for j,x in enumerate((-.37,0,.37)):
            shell(x,-.705,.094,.325,.235,.186,WHITE,.78,.93)
            shell(x,-.705,.194,.312,.224,.02,MINT,.78)
            box(x,-.824,.112,.132,.018,.038,GLASS)
            for r_idx in range(3):
                for c_idx in range(4):
                    fx = x + (c_idx - 1.5) * .054
                    fy = -.762 + r_idx * .054
                    ball(fx,fy,.219,.021,(RED,GOLD,LIME)[j],n=10)
            for c_idx in range(2):
                fx = x + (c_idx - .5) * .058
                ball(fx,-.708,.244,.021,(RED,GOLD,LIME)[j],n=10)
    elif i==3:
        shell(0,0,.074,1.132,.925,.146,METAL)
        for x in (-.43,.43):
            rod((x*.62,.227,.109),(x,.112,1.25),.046,WHITE)
        wing(1.211,1.049,1.05,WHITE,.155)
        # Human-scale service desk counter (top ~0.30m) + eye-level holographic screen
        shell(0,-.173,.188,.82,.38,.276,WHITE,.729,.84)
        shell(0,-.173,.332,.74,.31,.03,LED)
        shell(0,-.167,.585,.46,.05,.38,SKY)
        for j in range(4):
            box(-.035,-.198,.485+j*.056,.31-j*.043,.02,.018,LED)
        hoop(0,-.177,.395,.118,.012,MINT)
    elif i==4:
        shell(0,0,.655,1.772,1.114,1.281,METAL,.49,.804)
        shell(0,0,1.304,1.639,1.151,.153,WHITE)
        box(-.21,-.546,.566,.962,.112,.967,INK)
        for j in range(7):
            box(-.21,-.608,.186+j*.129,.836,.032,.09,SLATE if j!=5 else LED)
        shell(-.168,-.643,1.087,1.283,.46,.093,WHITE)
        cyl(0,0,1.413,.509,.072,GLASS,n=40)
        hoop(0,0,1.458,.417,.029,LED)
        for x in (-.136,.136):
            box(x,0,1.467,.069,.461,.024,LED)
        box(0,0,1.468,.264,.078,.022,LED)
        # Realistic human-scale delivery parcels (0.16m boxes, stack height ~0.28m * 0.792 = 0.22m)
        for x,z in ((.36,.078),(.55,.078),(.45,.218)):
            shell(x,-.715,z,.165,.148,.142,WHITE,.36)
            box(x,-.792,z,.096,.014,.022,LIT)
    else:
        for z,r,h,c,top in [(.14,.437,.28,METAL,.424),(1.328,.395,2.23,WHITE,.191),
                            (2.481,.323,.19,GLASS,.356),(2.61,.394,.08,LED,.366)]:
            cyl(0,0,z,r,h,c,top,48)
        for j in range(8):
            a=j*pi/4
            rod((.391*cos(a),.391*sin(a),.269),(.199*cos(a),.199*sin(a),2.423),.024,LED)
        rod((0,-.355,1.817),(0,-.316,1.817),.271,GLASS,40)
        hoop(0,-.366,1.817,.263,.022,LED,vertical=True)
        for dx,dz in ((-.148,.071),(.043,.183)):
            rod((0,-.392,1.817),(dx,-.392,1.817+dz),.017,HONEY)
        crystal(0,0,3.089,.215,.785,LIT)
        hoop(0,0,2.949,.314,.021,MINT,.314)


def transit(i):
    if i==6:
        shell(0,0,.413,1.566,1.762,.816,GLASS,.361)
        for x in (-.55,-.19,.19,.55):
            box(x,-.892,.437,.036,.031,.616,HONEY)
        def arch(t,y):
            return (.873*cos(t),y,.72+(.924-.127*y)*sin(t))
        for j in range(24):
            a,b=j*pi/24,(j+1)*pi/24
            loft([[(x,y,z+dz) for x,y,z,dz in
                   [(*arch(t,-1.181),0),(*arch(t,.923),0),(*arch(t,.923),.042),(*arch(t,-1.181),.042)]]
                  for t in (b,a)],SKY)
            for k in range(9):
                y=-1.194+k*.264
                rod(arch(a,y),arch(b,y),.057,LED if k in (0,4,8) else WHITE)
        shell(0,-1.001,.723,1.669,.623,.094,WHITE)
        box(0,-1.307,.691,1.403,.033,.032,LED)
    elif i==7:
        wing(1.344,.846,.92,WHITE,.088)
        shell(0,.189,.495,1.123,.106,.965,SKY)
        # Human-scale bus-stop bench (seat top ~0.155m, cleanly below 0.32m car!)
        shell(-.136,-.018,.138,.64,.195,.046,METAL,.75)
        for x in (-.355,.085):
            cyl(x,-.018,.062,.024,.124,INK)
        box(.47,-.244,.462,.235,.058,.78,GLASS)
        for k in range(5):
            box(.47,-.286,.442+.072*k,.155,.018,.028,LED if k%2 else HONEY)
        rod((-.491,.12,.64),(.278,.12,.765),.014,LED)
        for k in range(5):
            ball(-.491+k*.19,.111,.64+k*.031,.03,MINT)
    else:
        # Human-scale shared smart e-bike station: 3 true-to-scale bicycles (~0.47m L x 0.30m H, wheel Ø 0.20m)
        wing(1.66,1.08,.84,SKY,.145)
        for x in (-.66,.66):
            rod((x*.82,.29,.042),(x,.19,.955),.036,WHITE)
        shell(0,0,.032,1.56,.96,.064,INK,.45)
        box(0,-.465,.064,1.24,.036,.024,MINT)
        for j in range(-5,6):
            t=j/6
            rod((.83*t,.10*t*t-.50*(1-.24*t*t),.915+.145*t*t),
                (.83*t,.10*t*t+.50*(1-.24*t*t),1.015+.145*t*t),.01,METAL)
        for x,y in ((-.50,-.12),(0,.04),(.50,-.12)):
            hoop(x,y,.07,.165,.012,MINT)
            # True-to-scale bicycle resting on 0.064m charging pad:
            # Wheel radius 0.088m (tire 0.011m -> Ø 0.198m), wheelbase 0.27m -> total L 0.468m, handlebar H 0.295m above pad
            wy = .163
            for dx in (-.135,.135):
                hoop(x+dx,y,wy,.088,.011,IRON,vertical=True)
            box(x,y,wy+.038,.095,.034,.032,MINT)
            for a,b in [((-.135,wy),(-.028,wy+.124)),((-.135,wy),(0,wy-.008)),
                        ((0,wy-.008),(.098,wy+.124)),((0,wy-.008),(-.046,wy+.175)),
                        ((-.028,wy+.124),(.098,wy+.124)),((.135,wy),(.074,wy+.202))]:
                rod((x+a[0],y,a[1]),(x+b[0],y,b[1]),.011,METAL,8)
            box(x-.046,y,wy+.181,.082,.048,.022,IRON)
            box(x+.074,y,wy+.206,.028,.105,.02,IRON)


def observatory():
    cyl(0,0,.343,.693,.682,WHITE,.622,40)
    ball(0,0,1.221,.744,GLASS,n=36)
    for j in range(12):
        a=j*pi/6
        def point(k,t):
            return (.758*cos(t)*cos(k),.758*cos(t)*sin(k),1.221+.758*sin(t))
        for k in range(-2,3):
            t=k*.384
            for da,dt in ((pi/6,0),(pi/12,.384),(-pi/12,.384)):
                b=a+(k%2)*pi/12
                rod(point(b,t),point(b+da,t+dt),.012,METAL)
    hoop(0,0,1.221,.754,.039,LED)
    cyl(0,0,1.936,.256,.066,INK,n=32)
    for j in range(6):
        a=j*pi/3
        box(.121*cos(a),.121*sin(a),1.981,.193,.029,.019,MINT,a)


def civic(i):
    if i==8:
        tier(1.446,1.167,.016,1.032,LED,.76)
        shell(0,-.555,.557,.745,.203,.846,SKY)
        for x in (-.315,.315):
            box(x,-.653,.537,.046,.039,.784,LED)
        tier(1.925,1.546,1.041,.803,LED,.834,y=-.12)
        for j in range(-6,7):
            shell(j*.114,-.096,1.914,.084,1.203-.021*j*j,.095+.043*cos(j*.53),METAL)
    elif i==9:
        observatory()
    elif i==10:
        for k in range(3):
            tier(1.68-.177*k,1.37-.139*k,.018+.667*k,.667,MINT,.864,y=.063*k)
        wing(1.362,.581,.713,SKY,.119,-.692)
        hoop(0,.117,2.04,.361,.023,MINT)
    elif i==13:
        tier(1.73,1.337,0,1.861,MINT,.69)
        for k in range(-5,6):
            x=k*.114
            y=-.625+.104*(abs(k)/5)**4
            h=.537+.418*(1+sin(k*2.3))
            box(x,y,.956,.054,.051,1.442,INK)
            box(x,y-.031,.338+h/2,.029,.025,h,LED if k%2 else MINT)
        shell(0,0,1.921,1.421,.891,.133,METAL,.915)
        for k in range(-3,4):
            box(0,k*.084,1.992,.973,.037,.017,GLASS)
    else:
        for z,r,h in ((0,1.01,1.283),(1.28,.891,.94),(2.216,.714,.842)):
            tier(2*r,2*r,z,h,LED if z else MINT,.997)
        for j in range(18):
            a=j*TAU/18
            rod((.949*cos(a),.949*sin(a),.104),(.759*cos(a+.23),.759*sin(a+.23),2.123),.032,WHITE)
        cyl(0,0,3.229,.586,.356,GLASS,.197,48)
        hoop(0,0,2.827,1.103,.044,LED,.52)
        hoop(0,0,2.828,1.083,.041,LIT,-.49)
        hoop(0,0,3.435,.231,.031,MINT)
        crystal(0,0,3.963,.227,.841,LED)


def industrial(i):
    if i==11:
        tier(1.614,1.228,0,1.202,LED,.369)
        shell(0,0,1.302,1.617,1.167,.238,INK,.424,.91)
        for j in range(7):
            box(-.594+j*.127,.056,1.468,.079,.783,.097,METAL,.198)
        rod((-.604,-.486,1.443),(.212,.423,1.443),.037,LED)
        cyl(.507,.086,1.549,.039,.364,WHITE)
        tilt=Quaternion((1,0,0),.749)
        loft([[Vector((.507,.086,1.731))+tilt@Vector(p) for p in ring(0,0,z,r,24)]
              for z,r in ((0,.052),(.058,.178),(.131,.263),(.154,.251),(.036,.037))],WHITE,True)
        rod((.507,.086,1.762),(.507,-.122,1.977),.014,INK)
        ball(.507,-.122,1.977,.039,LIT)
    else:
        shell(0,0,.596,1.312,1.322,1.164,METAL,.396,.913)
        shell(0,-.621,.552,1.044,.337,.932,GLASS)
        for j in range(4):
            x=-.378+j*.252
            cyl(x,-.703,.542,.103,.728,SKY)
            for z in (.234,.811):
                hoop(x,-.703,z,.101,.018,MINT)
        for j in range(3):
            y=-.589+j*.405
            for k in range(5):
                x=-.587+k*.236
                pts=[(y+t,1.21+.49*t+h) for t,h in ((0,0),(.378,0),(.378,.048),(0,.048))]
                loft([[(a,b,z) for b,z in pts] for a in (x,x+.223)],GLASS)
            rod((-.577,y,1.258),(.573,y,1.258),.012,LED)
        cyl(.559,.549,1.614,.024,.976,INK)
        ball(.559,.549,2.111,.048,LIT)


def modern(i):
    if i==15:
        for j in range(5):
            tier(1.553-.103*j,1.43-.084*j,.465*j,.465,LED,.341)
        shell(0,0,2.409,.853,.762,.176,METAL,.369,.741)
    elif i==16:
        for j in range(3):
            tier(1.184-.121*j,1.161-.116*j,.731*j,.731,LED,.76)
        cyl(0,0,2.561,.667,.758,GLASS,n=64)
        for j in range(56):
            a=j*TAU/56
            h=.104+.374*abs(sin(3*a)*cos(7*a))
            box(.668*cos(a),.668*sin(a),2.563,.035,.042,h,MINT if j%3 else LED,a)
        for z in (2.212,2.917):
            hoop(0,0,z,.659,.045,WHITE)
        ball(0,0,2.934,.428,FROST,.413,32)
        hoop(0,0,3.124,.398,.023,LED)
        cyl(0,0,3.479,.044,.431,METAL,.017)
        ball(0,0,3.703,.052,LIT)
    elif i==17:
        for j in range(3):
            tier(1.718-j*.273,1.486-j*.251,j*.753,.753,LED,.508,y=j*.064)
            if j<2:
                for k in range(9):
                    foliage((k-4)*.126,-.616+j*.201,.786+j*.753,.084,.066,BEECH[1+k%3])
        for j in range(4):
            h=.327+.162*j
            x=-.357+j*.238
            cyl(x,.109,2.283+h/2,.118,h,(SKY,LED,MINT,LIT)[j],.102,6)
            crystal(x,.109,2.298+h,.078,.147,HONEY)
    else:
        cyl(0,0,.137,.728,.241,WHITE,.588,40)
        ball(0,0,.798,.653,SKY,.681,36)
        hoop(0,0,.814,.693,.039,MINT,.417)
        hoop(0,0,.766,.679,.023,LED,-.547)
        ball(0,0,.791,.268,MINT)
        shell(0,0,1.478,1.682,1.682,.177,WHITE,.999,.741)
        hoop(0,0,1.406,.749,.027,LED)
        hoop(0,0,1.571,.367,.021,MINT)


def buildings():
    for i in range(1,20):
        if i<=5:
            shops(i)
        elif i in (6,7,14):
            transit(i)
        elif i in (8,9,10,13,19):
            civic(i)
        elif i in (11,12):
            industrial(i)
        else:
            modern(i)
        place(i)


def preview(overview,closeup):
    scene = bpy.data.scenes.new("City preview")
    scene.collection.children.link(group)
    world = bpy.data.worlds.new("Daylight")
    scene.world = world
    bg = next(n for n in world.node_tree.nodes if n.type=='BACKGROUND')
    bg.inputs[0].default_value = (.218,.335,.501,1)
    bg.inputs[1].default_value = .89
    helpers = []

    def helper(data,position,target):
        obj = bpy.data.objects.new(data.name,data)
        group.objects.link(obj)
        helpers.append(obj)
        obj.location = position
        obj.rotation_euler = (Vector(target)-Vector(position)).to_track_quat('-Z','Y').to_euler()
        return obj

    try:
        sun = bpy.data.lights.new("Afternoon",'SUN')
        sun.energy,sun.angle,sun.color = 3.97,.124,(1,.929,.847)
        helper(sun,(-7,-8,13),(0,0,0))
        softbox = bpy.data.lights.new("Cool rim",'AREA')
        softbox.energy,softbox.size,softbox.color = 2900,12,(.64,.871,1)
        helper(softbox,(6,7,13),(0,0,1))
        camera = bpy.data.cameras.new("Survey")
        camera.type = 'ORTHO'
        scene.camera = cam = helper(camera,(0,0,30),(0,0,0))
        scene.render.engine = 'CYCLES'
        scene.cycles.samples = 32
        scene.cycles.use_denoising = True
        scene.cycles.max_bounces = 5
        scene.render.resolution_x,scene.render.resolution_y = 1280,800
        scene.render.resolution_percentage = 100
        scene.render.image_settings.file_format = 'PNG'
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'AgX - Medium High Contrast'
        # Very restrained optical glow, confined to the preview scene.
        comp = bpy.data.node_groups.new("Smart city bloom","CompositorNodeTree")
        scene.compositing_node_group = comp
        comp.interface.new_socket(name="Image",in_out='OUTPUT',socket_type="NodeSocketColor")
        layers = comp.nodes.new("CompositorNodeRLayers")
        layers.scene = scene
        glare = comp.nodes.new("CompositorNodeGlare")
        glare.inputs['Type'].default_value = 'Fog Glow'
        glare.inputs["Threshold"].default_value = 1.8
        glare.inputs["Strength"].default_value = .32
        glare.inputs["Size"].default_value = .30
        output = comp.nodes.new("NodeGroupOutput")
        comp.links.new(layers.outputs["Image"],glare.inputs["Image"])
        comp.links.new(glare.outputs["Image"],output.inputs["Image"])
        for path,target,direction,width in [
                (overview,(0,0,.24),(4,-27,25),31.6),
                (closeup,(-6.14,-4.39,.83),(1,-23,19),13.28)]:
            if not path:
                continue
            cam.location = Vector(target)+Vector(direction)
            cam.rotation_euler = (-Vector(direction)).to_track_quat('-Z','Y').to_euler()
            camera.ortho_scale = width
            scene.render.filepath = str(Path(path).resolve())
            result = bpy.ops.render.render(scene=scene.name,write_still=True)
            if 'FINISHED' not in result:
                raise RuntimeError(f"Render failed for {path}")
    finally:
        for obj in helpers:
            bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.scenes.remove(scene)
        bpy.data.node_groups.remove(comp)
        bpy.data.worlds.remove(world)
        bpy.data.cameras.remove(camera)
        bpy.data.lights.remove(sun)
        bpy.data.lights.remove(softbox)


def _road_splines():
    """Return the exact sampled centerlines used by streets()."""
    paths = []
    for k,route in enumerate(routes):
        nodes = list(map(Vector,route))
        previous = nodes[1].copy() if k in (1,2) else None
        if previous is not None:
            previous.x = 2*nodes[0].x-nodes[1].x
            previous.y = nodes[1].y
        paths.append(spline(nodes,previous))
    return paths


def _slice_path(pts, start_pt, end_pt):
    s = Vector(start_pt)
    e = Vector(end_pt)
    i0 = min(range(len(pts)), key=lambda i: (pts[i]-s).length)
    i1 = min(range(len(pts)), key=lambda i: (pts[i]-e).length)
    if i0 <= i1:
        return [p.copy() for p in pts[i0:i1+1]]
    return [p.copy() for p in reversed(pts[i1:i0+1])]


def _offset_right(pts, offset):
    out = []
    n = len(pts)
    for i,p in enumerate(pts):
        t = (pts[min(i+1,n-1)] - pts[max(0,i-1)]).normalized()
        right = Vector((t.y, -t.x))
        out.append(p + right * offset)
    return out


def _trim_ends(pts, trim_start, trim_end):
    # Trim specified arc length from start and end of polyline
    def trim_front(seq, dist):
        if dist <= 0 or len(seq) < 2:
            return seq
        acc = 0.0
        for i in range(len(seq)-1):
            seg = (seq[i+1]-seq[i]).length
            if acc + seg >= dist:
                f = (dist - acc) / max(seg, 1e-6)
                return [seq[i].lerp(seq[i+1], f)] + seq[i+1:]
            acc += seg
        return [seq[-1]]
    res = trim_front(pts, trim_start)
    res = list(reversed(trim_front(list(reversed(res)), trim_end)))
    return res


def _resample_closed(pts, step=0.28):
    # Uniform arc-length resampling along a closed 2D polyline
    n = len(pts)
    cum = [0.0]
    for i in range(n):
        cum.append(cum[-1] + (pts[(i+1)%n] - pts[i]).length)
    total = cum[-1]
    count = max(32, int(round(total / step)))
    out = []
    j = 0
    for k in range(count):
        target = (k / count) * total
        while j < n - 1 and cum[j+1] < target:
            j += 1
        seg = max(cum[j+1] - cum[j], 1e-6)
        f = (target - cum[j]) / seg
        out.append(pts[j].lerp(pts[(j+1)%n], f))
    return out, total


def export_traffic_paths(json_path):
    """Export mathematically exact right-hand-lane closed road loop(s) in Three.js XZ coords."""
    plan()
    paths = _road_splines()
    south_pts, west_pts, east_pts = paths[0], paths[1], paths[2]
    lane = 0.21  # Right-hand lane center inside 0.44m half-width road

    # Grand Cross-River City Loop:
    # 1. South Westbound across river bridge: south[3] -> south[0]
    # 2. West Loop: west[0] -> west[-1] (south[1])
    # 3. South Eastbound across river bridge: south[1] -> south[5]
    # 4. East Loop: east[0] -> east[-1] (south[3])
    s_west = _offset_right(_slice_path(south_pts, routes[0][3], routes[0][0]), lane)
    w_loop = _offset_right([p.copy() for p in west_pts], lane)
    s_east = _offset_right(_slice_path(south_pts, routes[0][1], routes[0][5]), lane)
    e_loop = _offset_right([p.copy() for p in east_pts], lane)

    # Trim ends around intersections for smooth quadratic Bezier fillets inside the asphalt
    # Tangent joins (south[0], south[5]) need only a tiny 0.18m blend; T-junctions (south[1], south[3]) use 0.42m.
    s_west_t = _trim_ends(s_west, 0.42, 0.18)
    w_loop_t = _trim_ends(w_loop, 0.18, 0.42)
    s_east_t = _trim_ends(s_east, 0.42, 0.18)
    e_loop_t = _trim_ends(e_loop, 0.18, 0.42)

    def join_fillet(seg_a, seg_b, corner, steps=7):
        p0 = seg_a[-1]
        p2 = seg_b[0]
        arc = []
        for i in range(1, steps):
            t = i / steps
            u = 1.0 - t
            arc.append(p0*(u*u) + corner*(2*u*t) + p2*(t*t))
        return arc

    c_sw = Vector((routes[0][0][0], routes[0][0][1] + lane))
    c_w_to_se = Vector((routes[0][1][0] - lane, routes[0][1][1] - lane))
    c_se = Vector((routes[0][5][0], routes[0][5][1] - lane))
    c_e_to_sw = Vector((routes[0][3][0] - lane, routes[0][3][1] + lane))

    raw_loop = (
        s_west_t + join_fillet(s_west_t, w_loop_t, c_sw, 5)
        + w_loop_t + join_fillet(w_loop_t, s_east_t, c_w_to_se, 8)
        + s_east_t + join_fillet(s_east_t, e_loop_t, c_se, 5)
        + e_loop_t + join_fillet(e_loop_t, s_west_t, c_e_to_sw, 8)
    )

    loop_pts, total_len = _resample_closed(raw_loop, step=0.28)

    # Audit every point against actual road centerlines (must stay well within HALF - pod_half_width = 0.278m)
    all_road_pts = south_pts + west_pts + east_pts
    max_dev = 0.0
    for p in loop_pts:
        d = min((p - rp).length for rp in all_road_pts)
        if d > max_dev:
            max_dev = d
    print(f"TRAFFIC AUDIT grandLoop: {len(loop_pts)} pts, length={total_len:.2f}m, maxCenterOffset={max_dev:.4f}m", flush=True)
    assert max_dev <= 0.275, f"Traffic path drifted too close to curb: {max_dev:.4f}m"

    # Convert Blender (x, y) -> Three.js (x, -y)
    payload = {
        "asphaltY": 0.02,
        "grandLoop": {
            "length": round(total_len, 3),
            "points": [[round(p.x, 4), round(-p.y, 4)] for p in loop_pts],
        },
    }
    out = Path(json_path).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Exported traffic paths -> {out}", flush=True)
    return payload


def export_autonomous_pod(glb_path):
    """Build and export a single refined standalone autonomous pod centered at origin facing -Y (+Z in Three.js)."""
    global group
    materials.clear()
    pod_col = bpy.data.collections.get("AutonomousPodExport")
    if pod_col:
        for obj in list(pod_col.objects):
            mesh = obj.data
            bpy.data.objects.remove(obj, do_unlink=True)
            if not mesh.users:
                bpy.data.meshes.remove(mesh)
    else:
        pod_col = bpy.data.collections.new("AutonomousPodExport")
        bpy.context.scene.collection.children.link(pod_col)

    prev_group = globals().get("group")
    group = pod_col
    try:
        geo.__init__()
        pod(0.0, 0.0, forward_neg_y=True)
        obj = geo.finish("AutonomousPod", (0, 0, 0), bevel=.001)
        bpy.context.view_layer.update()
        # Report exact evaluated dimensions
        graph = bpy.context.evaluated_depsgraph_get()
        ev = obj.evaluated_get(graph)
        xs = [v.co.x for v in ev.data.vertices]
        ys = [v.co.y for v in ev.data.vertices]
        zs = [v.co.z for v in ev.data.vertices]
        print(
            f"POD DIMENSIONS (Three.js W x H x L): "
            f"{max(xs)-min(xs):.3f}m x {max(zs)-min(zs):.3f}m x {max(ys)-min(ys):.3f}m "
            f"(zMin={min(zs):.4f}m)",
            flush=True,
        )
        path = Path(glb_path).resolve()
        path.parent.mkdir(parents=True, exist_ok=True)
        result = bpy.ops.export_scene.gltf(
            filepath=str(path),
            export_format='GLB',
            collection=pod_col.name,
            export_yup=True,
            export_apply=True,
            export_animations=False,
        )
        if 'FINISHED' not in result:
            raise RuntimeError("Pod GLB export failed")
        print(f"Exported standalone pod GLB -> {path} ({path.stat().st_size} bytes)", flush=True)
    finally:
        for obj in list(pod_col.objects):
            mesh = obj.data
            bpy.data.objects.remove(obj, do_unlink=True)
            if not mesh.users:
                bpy.data.meshes.remove(mesh)
        bpy.data.collections.remove(pod_col)
        if prev_group is not None:
            group = prev_group


def _write_colliders_from_fixtures(json_path):
    """Extract exact 2D colliders directly from the live evaluated fixtures list."""
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    colliders = []
    circles = []
    counts = {}

    def add_poly(cid, world_pts):
        if len(world_pts) < 3:
            return
        poly_xy = hull([(p.x, p.y) for p in world_pts])
        if len(poly_xy) < 3:
            return
        # Convert Blender (x, y) -> Three.js (x, z = -y) and enforce CCW winding in (x, z)
        pts_xz = [(p[0], -p[1]) for p in poly_xy]
        signed_area = 0.0
        for i in range(len(pts_xz)):
            x1, z1 = pts_xz[i]
            x2, z2 = pts_xz[(i + 1) % len(pts_xz)]
            signed_area += x1 * z2 - x2 * z1
        if signed_area < 0:
            pts_xz.reverse()
        compact = []
        for p in pts_xz:
            if not compact or math.hypot(p[0] - compact[-1][0], p[1] - compact[-1][1]) > 0.035:
                compact.append(p)
        if len(compact) > 2 and math.hypot(compact[0][0] - compact[-1][0], compact[0][1] - compact[-1][1]) <= 0.035:
            compact.pop()
        if len(compact) >= 3:
            colliders.append({
                "id": cid,
                "points": [[round(x, 4), round(z, 4)] for x, z in compact],
            })

    for obj, key in fixtures:
        if key == "Compass":
            # Flush ground plaza compass is walkable
            continue
        ev = obj.evaluated_get(graph)
        mat = ev.matrix_world
        if isinstance(key, int):
            world_pts = [mat @ v.co for v in ev.data.vertices]
            add_poly(f"Building_{key:02d}", world_pts)
            counts["building"] = counts.get("building", 0) + 1
        elif key == "Fountain":
            world_pts = [p for p in (mat @ v.co for v in ev.data.vertices) if p.z > 0.06]
            add_poly("Fountain", world_pts)
            counts["fountain"] = counts.get("fountain", 0) + 1
        elif key in ("bench", "flowers", "shrub"):
            world_pts = [mat @ v.co for v in ev.data.vertices]
            add_poly(obj.name, world_pts)
            counts[key] = counts.get(key, 0) + 1
        elif key == "tree":
            # Exact evaluated 2D hull of all vertices inside the hovering robot's vertical zone (z <= 0.88m)
            all_pts = [mat @ v.co for v in ev.data.vertices]
            low_pts = [p for p in all_pts if p.z <= 0.88]
            add_poly(obj.name, low_pts if len(low_pts) >= 3 else all_pts)
            counts["tree"] = counts.get("tree", 0) + 1
        elif key == "lamp":
            # Tight pole-base circle collider so robot glides around streetlamp posts
            circles.append({
                "id": obj.name,
                "x": round(obj.location.x, 4),
                "z": round(-obj.location.y, 4),
                "r": 0.065,
            })
            counts["lamp"] = counts.get("lamp", 0) + 1

    out = Path(json_path).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(
        json.dumps({"colliders": colliders, "circles": circles}, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Exported {len(colliders)} exact polygons + {len(circles)} pole circles ({counts}) -> {out}", flush=True)
    return colliders, circles


def export_building_colliders(json_path):
    """Export exact evaluated 2D colliders for all buildings, benches, planters, trees, shrubs, and lamps."""
    global group
    rng.seed(2718)
    materials.clear()
    col = bpy.data.collections.get("ColliderExtract")
    if col:
        for obj in list(col.objects):
            mesh = obj.data
            bpy.data.objects.remove(obj, do_unlink=True)
            if not mesh.users:
                bpy.data.meshes.remove(mesh)
    else:
        col = bpy.data.collections.new("ColliderExtract")
        bpy.context.scene.collection.children.link(col)

    prev_group = globals().get("group")
    group = col
    try:
        flora.seed(712)
        plan()
        terrain()
        lamps = streets(include_static_pods=False)
        buildings()
        parks()
        bpy.context.view_layer.update()
        landscape(lamps)
        return _write_colliders_from_fixtures(json_path)
    finally:
        for obj in list(col.objects):
            mesh = obj.data
            bpy.data.objects.remove(obj, do_unlink=True)
            if not mesh.users:
                bpy.data.meshes.remove(mesh)
        bpy.data.collections.remove(col)
        if prev_group is not None:
            group = prev_group


def build_city_and_render(glb_path=None, overview_png=None, closeup_png=None, include_static_pods=True, colliders_json_path=None):
    """Rebuild only this generator's collection. Export is opt-in."""
    global group
    rng.seed(2718)
    materials.clear()
    group = bpy.data.collections.get("CityDiorama")
    if group:
        if not group.get("see_python_generated"):
            raise RuntimeError("CityDiorama is already in use")
        for obj in list(group.objects):
            mesh = obj.data
            bpy.data.objects.remove(obj,do_unlink=True)
            if not mesh.users:
                bpy.data.meshes.remove(mesh)
    else:
        group = bpy.data.collections.new("CityDiorama")
        group["see_python_generated"] = True
        bpy.context.scene.collection.children.link(group)
    flora.seed(712)
    plan()
    terrain()
    lamps = streets(include_static_pods=include_static_pods)
    buildings()
    parks()
    bpy.context.view_layer.update()
    landscape(lamps)
    audit()
    if colliders_json_path:
        _write_colliders_from_fixtures(colliders_json_path)
    plants = [o for o,k in fixtures if k in ("tree","shrub","flowers")]
    print("Botanical meshes:",len(plants),"triangles:",
          sum(len(o.data.loop_triangles) for o in plants),flush=True)
    bpy.context.view_layer.update()
    if overview_png or closeup_png:
        preview(overview_png,closeup_png)
    if glb_path:
        path = Path(glb_path).resolve()
        path.parent.mkdir(parents=True,exist_ok=True)
        result = bpy.ops.export_scene.gltf(
            filepath=str(path),
            export_format='GLB',
            collection=group.name,
            export_yup=True,
            export_apply=True,
            export_animations=False,
            export_draco_mesh_compression_enable=True,
            export_draco_mesh_compression_level=6,
            export_draco_position_quantization=12,
            export_draco_normal_quantization=8,
        )
        if 'FINISHED' not in result:
            raise RuntimeError("City export failed")
    return group


if __name__ == "__main__":
    build_city_and_render(overview_png=ART/"city_diorama_v7_overview.png",
                          closeup_png=ART/"city_diorama_v7_closeup.png")

