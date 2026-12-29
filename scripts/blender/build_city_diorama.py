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
GLASS, SKY, LIT, LED = "5aa4ca", "72c2e0", "ff9e44", "2be8d8"
GRASS, LEAF, DARK, LIME = "84bc82", "53954b", "246449", "bad855"
WATER, ROAD, RED = "0ba8b9", "27364b", "d7382d"


MINT = "4ef5bc"
WARM_WHITE, WARM_WIN = "faf5ec", "ffe3a3"
TERRACOTTA, CORAL, TEAL_SIGN = "db6845", "f2845c", "17b8a6"
PAVE_WARM, PAVE_LIGHT, PAVE_CURB, GRASS_SUN = "ece1ce", "dfe6ee", "c6baa4", "95ca88"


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
    p["Roughness"].default_value = .16 if glossy else .62
    if code in (GOLD, IRON, COPPER):
        p["Metallic"].default_value = .45
    if code in (GLASS, SKY):
        p["Metallic"].default_value = .14
        p["Coat Weight"].default_value = 1.0
        p["Coat Roughness"].default_value = .06
        p["Roughness"].default_value = .08
    if code in (WHITE, WARM_WHITE, METAL):
        p["Coat Weight"].default_value = .42
        p["Coat Roughness"].default_value = .14
        p["Roughness"].default_value = .28
    if code==METAL:
        p["Metallic"].default_value = .68
    if code in (LIT, LED, HONEY, MINT, WARM_WIN):
        p["Emission Color"].default_value = linear(code)
        if code == WARM_WIN:
            p["Emission Strength"].default_value = .78
        elif code == HONEY:
            p["Emission Strength"].default_value = 1.45
        elif code == LIT:
            p["Emission Strength"].default_value = 2.35
        else:
            p["Emission Strength"].default_value = 2.65
    if code in (WATER, SKY, GLASS):
        p["Transmission Weight"].default_value = .42 if code == WATER else .24
        p["IOR"].default_value = 1.333 if code == WATER else 1.48
    if code in BOTANICAL or code == GRASS_SUN:
        p["Roughness"].default_value = .86
        p["Coat Weight"].default_value = 0
        p["Specular IOR Level"].default_value = .25
    if code in (WATER, ROAD, GRASS, GRASS_SUN, STONE, CREAM, PAVE_WARM, PAVE_LIGHT):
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
    # Outdoor café umbrella tables on the West Market & Civic plazas
    for x,y,a in [(-8.52,-5.82,.15),(-8.02,-5.68,-.18),(-7.42,-4.05,.25),
                  (-4.65,1.35,.2),(2.35,2.45,-.25)]:
        scatter(cafe_set,x,y,a)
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
    forecourts()


def forecourts():
    """Dedicated paved architectural building plots, connecting walkways, and continuous riverside timber decks."""
    # All 19 buildings get tailored district-coded stone/terrazzo forecourts & front entrance walkways!
    plot_specs = [
        # Stage 1: West Sunlit Market (warm sandstone terrazzo)
        (1, 1.95, 1.65, PAVE_WARM, PAVE_CURB, .78),
        (2, 1.85, 1.55, PAVE_WARM, PAVE_CURB, .72),
        (3, 1.45, 1.25, PAVE_WARM, PAVE_CURB, .55),
        (4, 1.72, 1.38, PAVE_LIGHT, PAVE_CURB, .68),
        # Stage 2: Riverfront Civic & Transit Core (warm coastal travertine)
        (5, 1.35, 1.35, PAVE_WARM, PAVE_CURB, .55),
        (6, 2.05, 2.35, PAVE_LIGHT, PAVE_CURB, .75),
        (7, 1.60, 1.20, PAVE_LIGHT, PAVE_CURB, .60),
        (8, 2.05, 1.70, PAVE_WARM, PAVE_CURB, .70),
        (9, 1.95, 1.95, PAVE_WARM, PAVE_CURB, .65),
        # Stage 3: SE Maker, Municipal & Mobility (clean architectural light terrazzo)
        (10, 1.85, 1.65, PAVE_WARM, PAVE_CURB, .65),
        (11, 1.85, 1.50, PAVE_LIGHT, PAVE_CURB, .65),
        (12, 1.65, 1.65, PAVE_LIGHT, PAVE_CURB, .65),
        (13, 1.80, 1.50, PAVE_WARM, PAVE_CURB, .65),
        (14, 1.95, 1.45, PAVE_LIGHT, PAVE_CURB, .68),
        # Stage 4: NE Solarpunk Vertical-Garden Tech District (crisp silver-white stone plazas)
        (15, 1.75, 1.65, PAVE_LIGHT, PAVE_CURB, .62),
        (16, 1.65, 1.65, PAVE_LIGHT, PAVE_CURB, .62),
        (17, 1.95, 1.75, PAVE_LIGHT, PAVE_CURB, .65),
        (18, 1.75, 1.75, PAVE_LIGHT, PAVE_CURB, .60),
        (19, 2.35, 2.35, PAVE_LIGHT, PAVE_CURB, .75),
    ]
    for key, pw, pd, tile_c, border_c, walk_len in plot_specs:
        cx, cy, deg, sc = SITES[key]
        ang = math.radians(deg)
        ca, sa = cos(ang), sin(ang)
        def to_world(lx, ly):
            return (cx + (lx * ca - ly * sa) * sc, cy + (lx * sa + ly * ca) * sc)

        nx = max(4, int(round(pw / .25)))
        ny = max(4, int(round(pd / .25)))
        tw, td = pw / nx, pd / ny
        alt_c = WALK if tile_c == PAVE_WARM else WHITE
        for j in range(ny):
            for i in range(nx):
                lx = -pw / 2 + (i + .5) * tw
                ly = -pd / 2 + (j + .5) * td - .06
                wx, wy = to_world(lx, ly)
                if all(box_gap((wx, wy, wx, wy), p) > .14 for p in asphalt + banks):
                    is_edge = (i in (0, nx - 1) or j in (0, ny - 1))
                    c = border_c if is_edge else (tile_c if (i + j) % 2 == 0 else alt_c)
                    box(wx, wy, .011, (tw - .011) * sc, (td - .011) * sc, .022, c, ang)

        # Front entrance connecting walkway extending from door toward nearest street sidewalk
        steps_n = max(3, int(round(walk_len / .18)))
        for k in range(steps_n):
            ly = -pd / 2 - .10 - (k + .5) * (walk_len / steps_n)
            for lx in (-.17, .17):
                wx, wy = to_world(lx, ly)
                if all(box_gap((wx, wy, wx, wy), p) > .08 for p in asphalt + banks):
                    box(wx, wy, .012, .30 * sc, .15 * sc, .022, tile_c, ang)

    # Continuous warm oak riverside promenade deck along West bank near Fountain Park
    for k in range(19):
        yy = -0.6 + k * .20
        xx = river(yy) - 1.18
        if all(box_gap((xx, yy, xx, yy), p) > .10 for p in roads + banks):
            slope = math.atan2(1.08 * .5 * cos(.5 * yy - .25), 1.0)
            box(xx, yy, .018, .60, .195, .032, OAK if k % 2 == 0 else CEDAR, -slope)

    # Matching East bank riverside viewing deck beside Building 05 (Lamp Control Tower)
    for k in range(12):
        yy = -3.4 + k * .20
        xx = river(yy) + 1.18
        if all(box_gap((xx, yy, xx, yy), p) > .10 for p in roads + banks):
            slope = math.atan2(1.08 * .5 * cos(.5 * yy - .25), 1.0)
            box(xx, yy, .018, .54, .195, .032, OAK if k % 2 == 0 else CEDAR, -slope)

    geo.finish("Building forecourts and walkways", bevel=.002)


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


def tier(w,d,z,h,light=LED,r=.6,x=0,y=0,wall_c=WHITE,warm_core=True,mullion_c=None):
    """Bright architectural ribbon glazing with optional sunlit warm interior core & vertical mullions."""
    shell(x,y,z+.065,w,d,.13,wall_c,r)
    if warm_core:
        shell(x,y,z+h*.49,w*.86,d*.86,h-.16,WARM_WIN,r)
    shell(x,y,z+h*.49,w*.927,d*.927,h-.121,GLASS,r)
    if mullion_c:
        for sx in (-.34,0,.34):
            box(x+sx*w,y-d*.465,z+h*.49,.028,.024,h-.13,mullion_c)
            box(x+sx*w,y+d*.465,z+h*.49,.028,.024,h-.13,mullion_c)
        for sy in (-.28,.28):
            box(x-w*.465,y+sy*d,z+h*.49,.024,.028,h-.13,mullion_c)
            box(x+w*.465,y+sy*d,z+h*.49,.024,.028,h-.13,mullion_c)
    shell(x,y,z+h-.148,w*.953,d*.953,.036,light,r)
    shell(x,y,z+h-.065,w,d,.125,wall_c,r)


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


def doorway(x,y,z0=0.0,w=.42,h=.64,frame_c=OAK,awning_c=TERRACOTTA,stripe_c=CREAM,with_awning=True):
    """True human-scale (0.52m robot) recessed glass entrance doorway with warm lit interior & awning."""
    # Welcome threshold step
    box(x,y-.07,z0+.016,w+.12,.14,.032,WALK)
    # Recessed warm sunlit interior glow visible through the glass door
    box(x,y+.055,z0+h*.5+.02,w-.05,.04,h-.05,WARM_WIN)
    # Twin clear glass sliding door leaves with slender center gap & brushed handles
    for side in (-1,1):
        box(x+side*(w*.23),y+.012,z0+h*.5+.02,w*.43,.018,h-.06,SKY)
        rod((x+side*.035,y-.004,z0+h*.42),(x+side*.035,y-.004,z0+h*.58),.008,METAL,6)
    # Door jambs & transom header
    for side in (-1,1):
        box(x+side*(w*.5),y,z0+h*.5+.02,.038,.075,h,frame_c)
    box(x,y,z0+h+.02,w+.076,.085,.045,frame_c)
    if with_awning:
        striped_awning(x,y-.09,z0+h+.065,w+.16,.20,awning_c,stripe_c,5)


def striped_awning(x,y,z,w,d,c1,c2,stripes=7):
    """Cheerful sloped architectural café/shop awning with alternating fabric stripes."""
    sw = w / stripes
    for j in range(stripes):
        sx = x - w/2 + (j + .5) * sw
        c = c1 if j % 2 == 0 else c2
        # Sloped roof wedge
        pts = [
            (sx - sw/2, y + d/2, z + .055),
            (sx + sw/2, y + d/2, z + .055),
            (sx + sw/2, y - d/2, z - .025),
            (sx - sw/2, y - d/2, z - .025),
        ]
        bot = [(px, py, pz - .022) for px, py, pz in pts]
        loft([bot, pts], c)
        # Front valance lip
        box(sx, y - d/2, z - .052, sw - .002, .016, .048, c)
    # Subtle warm under-awning light strip
    box(x, y + .02, z - .015, w * .84, .018, .014, HONEY)


def cafe_set(x,y,umbrella_c=TERRACOTTA):
    """True 1:3.2 human-scale outdoor bistro table, 2 chairs, and sun umbrella (below 0.52m robot head!)."""
    # Pedestal & tabletop (z = 0.22m, waist height for 0.52m robot)
    cyl(x,y,.015,.08,.025,METAL,n=14)
    cyl(x,y,.115,.016,.19,METAL,n=10)
    cyl(x,y,.22,.13,.02,WARM_WHITE,n=18)
    # 2 miniature chairs (seat z = 0.135m)
    for side in (-1,1):
        cx = x + side * .175
        cyl(cx,y,.068,.012,.125,METAL,n=8)
        cyl(cx,y,.135,.052,.016,OAK,n=12)
        box(cx + side*.042,y,.195,.014,.082,.095,OAK)
    # Sun umbrella pole & faceted canopy (z = 0.54m, clear above 0.52m robot!)
    cyl(x,y,.39,.011,.34,METAL,n=8)
    loft([ring(x,y,.51,.22,8), ring(x,y,.58,.02,8)], umbrella_c)
    hoop(x,y,.512,.215,.009,CREAM)


def shops(i):
    if i==1:
        # 01 Sunlit Artisan Wood-and-Ceramic Pineapple-Bun Bakery
        shell(0,0,.095,1.62,1.24,.19,WARM_WHITE,.42)
        shell(0,0,.64,1.56,1.18,.92,WARM_WHITE,.38)
        # Warm glowing interior bakery hall visible behind bright glazed front/side windows
        box(0,-.545,.63,1.26,.09,.78,WARM_WIN)
        box(0,-.59,.63,1.28,.025,.80,GLASS)
        # Side display windows with oak frames
        for sx in (-1,1):
            box(sx*.782,0,.63,.03,.76,.62,WARM_WIN)
            box(sx*.792,0,.63,.018,.78,.64,GLASS)
            for dy in (-.26,0,.26):
                box(sx*.796,dy,.63,.026,.028,.66,OAK)
        # Warm oak vertical timber corner louvers & storefront mullions
        for dx in (-.73,-.65,.65,.73):
            box(dx,-.605,.64,.032,.045,.88,OAK)
        for dx in (-.08,.18,.44):
            box(dx,-.604,.64,.024,.03,.82,OAK)
        # Roof cornice with terracotta trim + glass skylight dome + wooden pergola slats
        shell(0,0,1.16,1.72,1.34,.15,WARM_WHITE,.45,.95)
        shell(0,0,1.08,1.68,1.30,.042,TERRACOTTA,.45)
        loft([contour(0,0,1.23+.36*sin(t),1.36*cos(t),1.06*cos(t),.82)
              for t in [j*1.55/14 for j in range(15)]],SKY,True)
        for dx in (-.48,-.24,0,.24,.48):
            rod((dx,-.56,1.24),(dx,.56,1.24),.014,OAK,6)
        # Left recessed glass entrance door (human-scale for 0.52m robot!)
        doorway(-.38,-.605,z0=0.0,w=.40,h=.64,frame_c=OAK,awning_c=TERRACOTTA,stripe_c=CREAM,with_awning=True)
        # Right bakery window striped awning & low oak pineapple-bun showcase (top 0.29m < car height!)
        striped_awning(.26,-.695,.70,.72,.20,TERRACOTTA,CREAM,7)
        shell(.26,-.685,.085,.66,.21,.17,WARM_WHITE,.48,.97)
        shell(.26,-.685,.176,.67,.216,.015,HONEY,.48)
        shell(.26,-.685,.194,.65,.206,.02,OAK,.44)
        for ty,tz in ((-.728,.212),(-.655,.25)):
            shell(.26,ty,tz,.58,.072,.013,OAK,.42)
            for j in range(5):
                x=.26+(j-2)*.106
                ball(x,ty,tz+.021,.026,"e69729",.02)
                for a in (-.009,.009):
                    rod((x+a,ty-.022,tz+.03),(x+a,ty-.002,tz+.041),.0035,CREAM,6)
                rod((x-.016,ty-.014,tz+.035),(x+.016,ty-.014,tz+.035),.0035,CREAM,6)
        shell(.26,-.685,.296,.62,.18,.011,SKY,.42)
        box(.26,-.65,.286,.56,.016,.012,HONEY)
        for dx in (-.29,.29):
            rod((.26+dx,-.765,.20),( .26+dx,-.765,.292),.008,METAL,8)
        # Charming rooftop golden pineapple-bun beacon emblem
        hoop(-.46,-.74,1.38,.16,.022,LIT,vertical=True)
        ball(-.46,-.74,1.375,.092,"ffa138",.07)
        for dx in (-.034,0,.034):
            rod((-.46+dx,-.825,1.35),(-.46+dx,-.805,1.41),.008,HONEY)
        # Mini rooftop herb planter box
        box(.46,.42,1.26,.36,.16,.07,OAK)
        for j in range(4):
            foliage(.34+j*.08,.42,1.32,.055,.045,BEECH[1+j%3],1)
    elif i==2:
        # 02 Bright Modern 24h Smart Convenience Store (mint + coral fascia, automatic glass door, warm interior)
        for z,w,d,h,c in [(.09,1.46,1.12,.18,WHITE),(.58,1.42,1.08,.82,WHITE),
                          (1.03,1.56,1.24,.085,TEAL_SIGN),(1.115,1.58,1.26,.065,CORAL),
                          (1.22,1.60,1.28,.16,WHITE)]:
            loft([[(x*u,y*v,t) for x,y in ((-.72,-1),(.72,-1),(1,-.64),(1,.64),
                  (.72,1),(-.72,1),(-1,.64),(-1,-.64))]
                  for u,v,t in [(w/2,d/2,z-h/2),(w*.485,d*.485,z+h/2)]],c)
        # Bright warm-lit panoramic storefront glass showing cozy convenience store aisles inside
        box(0,-.525,.56,1.16,.06,.72,WARM_WIN)
        box(0,-.555,.56,1.18,.02,.74,GLASS)
        for sx in (-1,1):
            box(sx*.702,0,.56,.025,.66,.58,WARM_WIN)
            box(sx*.712,0,.56,.016,.68,.60,GLASS)
            for dy in (-.22,.22):
                box(sx*.716,dy,.56,.022,.024,.62,OAK)
        # Warm oak corner vertical accent slats
        for dx in (-.64,.64):
            box(dx,-.552,.56,.055,.055,.78,OAK)
        # Real automatic sliding glass entrance door on left-center with mint sensor beam
        doorway(-.26,-.56,z0=0.0,w=.44,h=.64,frame_c=METAL,awning_c=TEAL_SIGN,stripe_c=WHITE,with_awning=True)
        box(-.26,-.565,.67,.40,.028,.025,MINT)
        # Rooftop solar PV array + glowing convenience roof sign
        shell(0,0,1.31,1.10,.76,.035,METAL,.4)
        for k in range(-2,3):
            box(k*.19,0,1.355,.15,.52,.02,GLASS)
        box(0,-.54,1.34,.66,.04,.09,CORAL)
        box(0,-.565,1.34,.52,.018,.045,HONEY)
        # Two sleek low market fruit stands neatly positioned to the right of the open entrance door!
        for j,x in enumerate((.16,.50)):
            shell(x,-.695,.094,.30,.22,.186,WHITE,.78,.93)
            shell(x,-.695,.194,.288,.21,.02,MINT if j==0 else CORAL,.78)
            box(x,-.808,.112,.12,.018,.036,GLASS)
            for r_idx in range(3):
                for c_idx in range(4):
                    fx = x + (c_idx - 1.5) * .05
                    fy = -.748 + r_idx * .05
                    ball(fx,fy,.219,.020,(RED,GOLD,LIME)[(j+c_idx)%3],n=10)
            for c_idx in range(2):
                fx = x + (c_idx - .5) * .054
                ball(fx,-.698,.243,.020,(RED,GOLD)[j],n=10)
    elif i==3:
        # 03 Open-Air Sunlit Wooden & White Market Info Pavilion
        shell(0,0,.045,1.16,.94,.09,PAVE_WARM,.42)
        box(0,-.48,.022,.62,.10,.044,WALK)
        for x in (-.44,.44):
            rod((x*.64,.22,.08),(x,.10,1.06),.042,OAK,10)
            rod((x*.64,-.26,.08),(x,-.24,1.00),.032,OAK,10)
        wing(1.24,1.06,1.02,WARM_WHITE,.145)
        # Warm oak underside timber ribs & coral front accent trim
        for dx in (-.42,-.21,0,.21,.42):
            rod((dx,-.42,1.02),(dx,.42,1.08),.015,OAK,6)
        box(0,-.48,1.04,.92,.025,.03,CORAL)
        # Curved white-and-oak service desk (top 0.30m) + eye-level holographic directory
        shell(0,-.15,.165,.78,.34,.25,WARM_WHITE,.75,.88)
        shell(0,-.15,.295,.76,.33,.024,OAK,.75)
        shell(0,-.15,.315,.68,.28,.018,LED,.75)
        shell(0,-.14,.56,.46,.042,.36,SKY,.4)
        for j in range(4):
            box(-.03,-.168,.465+j*.054,.30-j*.04,.018,.018,HONEY if j==0 else LED)
        # Two miniature potted plants flanking the pavilion podium
        for sx in (-.46,.46):
            cyl(sx,-.34,.095,.075,.09,TERRACOTTA,n=12)
            foliage(sx,-.34,.18,.085,.075,BEECH[2],1)
    elif i==4:
        # 04 Vibrant Modern Drone & Smart Parcel Logistics Hub
        shell(0,0,.62,1.74,1.10,1.22,WHITE,.44,.88)
        shell(0,0,1.26,1.66,1.14,.14,WHITE,.42)
        shell(0,0,1.18,1.69,1.16,.048,TERRACOTTA,.42)
        # Left automated parcel dispatch bay (open warm-lit sorting interior!)
        box(-.28,-.54,.44,.82,.09,.78,TERRACOTTA)
        box(-.28,-.52,.36,.72,.08,.60,WARM_WIN)
        # Half-raised roller shutter slats at top of dispatch bay
        for j in range(3):
            box(-.28,-.575,.56+j*.078,.72,.025,.058,METAL if j%2 else SLATE)
        shell(-.28,-.61,.88,.94,.26,.065,WHITE,.4)
        box(-.28,-.74,.88,.84,.02,.024,LIT)
        # Right real pedestrian glass entrance door + warm-lit dispatch office window above
        doorway(.46,-.555,z0=0.0,w=.38,h=.60,frame_c=METAL,awning_c=TERRACOTTA,stripe_c=WHITE,with_awning=True)
        box(.46,-.545,.90,.42,.04,.24,WARM_WIN)
        box(.46,-.56,.90,.44,.016,.26,GLASS)
        # Side bright office windows
        for sx in (-1,1):
            box(sx*.855,0,.64,.025,.66,.46,WARM_WIN)
            box(sx*.865,0,.64,.016,.68,.48,GLASS)
        # Rooftop glowing Drone Landing Pad (H) + corner beacons
        cyl(-.12,0,1.35,.46,.055,SLATE,n=40)
        hoop(-.12,0,1.385,.38,.024,LED)
        for x in (-.12-.11,-.12+.11):
            box(x,0,1.392,.058,.40,.02,LED)
        box(-.12,0,1.392,.22,.064,.02,LED)
        # Small rooftop solar panel on right
        for k in range(2):
            box(.52,-.14+k*.28,1.36,.28,.22,.02,GLASS)
        # Realistic human-scale stacked delivery parcels outside the dispatch bay
        for x,z in ((-.50,.074),(-.31,.074),(-.40,.212)):
            shell(x,-.705,z,.155,.142,.138,OAK,.32)
            box(x,-.778,z,.086,.014,.022,WHITE)
        # Sleek smart parcel locker kiosk beside entrance
        shell(.08,-.645,.26,.22,.16,.50,METAL,.32)
        for k in range(4):
            box(.08,-.728,.12+k*.095,.16,.014,.068,WHITE if k!=2 else LED)
    else:
        # 05 Riverfront Streetlight Control Tower (real base door, warm observation deck, gold beacon trim)
        for z,r,h,c,top in [(.14,.44,.28,WARM_WHITE,.425),(1.328,.395,2.23,WHITE,.195),
                            (2.47,.27,.16,WARM_WIN,.29),(2.481,.325,.19,GLASS,.356),
                            (2.61,.394,.08,GOLD,.366)]:
            cyl(0,0,z,r,h,c,top,48)
        for j in range(8):
            a=j*pi/4
            rod((.391*cos(a),.391*sin(a),.269),(.199*cos(a),.199*sin(a),2.423),.022,TEAL_SIGN if j%2 else LED)
        # Real arched control-room entrance door at the tower base
        doorway(0,-.415,z0=0.0,w=.34,h=.54,frame_c=METAL,awning_c=TEAL_SIGN,stripe_c=WHITE,with_awning=True)
        rod((0,-.355,1.817),(0,-.316,1.817),.271,GLASS,40)
        hoop(0,-.366,1.817,.263,.022,GOLD,vertical=True)
        for dx,dz in ((-.148,.071),(.043,.183)):
            rod((0,-.392,1.817),(dx,-.392,1.817+dz),.017,HONEY)
        crystal(0,0,3.089,.215,.785,LIT)
        hoop(0,0,2.949,.314,.021,MINT,.314)


def transit(i):
    if i==6:
        # 06 Open Bright Arched Glass Bus Terminal (warm glowing concourse, benches, coral departure board)
        shell(0,0,.04,1.62,1.90,.08,PAVE_LIGHT,.32)
        # Warm glowing interior departure hall core + open front glass concourse portal
        box(0,.28,.40,1.26,.88,.72,WARM_WIN)
        shell(0,.28,.41,1.38,.96,.78,GLASS,.34)
        # Real wide front glass entrance doors opening onto the terminal forecourt
        doorway(0,-.22,z0=.04,w=.54,h=.64,frame_c=METAL,awning_c=CORAL,stripe_c=WHITE,with_awning=False)
        # Interior waiting benches & warm ceiling light strip under the open front arch
        for sx in (-.52,.52):
            shell(sx,-.62,.16,.18,.48,.045,OAK,.6)
            box(sx,-.89,.43,.042,.042,.66,WHITE)
        def arch(t,y):
            return (.873*cos(t),y,.72+(.924-.127*y)*sin(t))
        for j in range(24):
            a,b=j*pi/24,(j+1)*pi/24
            loft([[(x,y,z+dz) for x,y,z,dz in
                   [(*arch(t,-1.181),0),(*arch(t,.923),0),(*arch(t,.923),.042),(*arch(t,-1.181),.042)]]
                  for t in (b,a)],SKY)
            for k in range(9):
                y=-1.194+k*.264
                rod(arch(a,y),arch(b,y),.052,CORAL if k==0 else (LED if k in (4,8) else WHITE))
        shell(0,-1.001,.723,1.669,.623,.094,WARM_WHITE)
        box(0,-1.307,.691,1.36,.034,.045,CORAL)
        box(0,-1.32,.691,.96,.016,.024,HONEY)
    elif i==7:
        # 07 Sunlit Timber-and-White Smart Bus Stop Shelter
        shell(0,0,.03,1.32,.78,.06,PAVE_LIGHT,.36)
        wing(1.344,.846,.92,WARM_WHITE,.088)
        for dx in (-.44,-.22,0,.22,.44):
            rod((dx,-.32,.93),(dx,.32,.97),.014,OAK,6)
        box(0,-.38,.94,1.12,.024,.026,CORAL)
        shell(0,.189,.495,1.123,.08,.90,SKY)
        # Human-scale timber-and-metal waiting bench (seat top 0.155m)
        shell(-.136,-.018,.138,.64,.195,.044,OAK,.75)
        for x in (-.355,.085):
            cyl(x,-.018,.062,.024,.124,METAL)
        # Sleek transit route totem + 2 terracotta planters
        box(.47,-.22,.462,.23,.055,.76,WHITE)
        box(.47,-.255,.462,.18,.018,.58,GLASS)
        for k in range(4):
            box(.47,-.268,.36+.085*k,.14,.014,.026,LED if k%2 else CORAL)
        for sx in (-.56,.56):
            cyl(sx,.12,.085,.07,.085,TERRACOTTA,n=12)
            foliage(sx,.12,.16,.078,.068,BEECH[2],1)
        rod((-.491,.12,.64),(.278,.12,.765),.014,LED)
        for k in range(5):
            ball(-.491+k*.19,.111,.64+k*.031,.03,MINT)
    else:
        # 14 Shared Smart E-Bike Station: 3 true-to-scale bicycles + warm timber canopy ribs + rental kiosk
        wing(1.66,1.08,.84,SKY,.145)
        for dx in (-.54,-.27,0,.27,.54):
            rod((dx,-.42,.87),(dx,.42,.92),.013,OAK,6)
        for x in (-.66,.66):
            rod((x*.82,.29,.042),(x,.19,.955),.036,WHITE)
        shell(0,0,.032,1.56,.96,.064,PAVE_CURB,.45)
        box(0,-.465,.064,1.24,.036,.024,TEAL_SIGN)
        for j in range(-5,6):
            t=j/6
            rod((.83*t,.10*t*t-.50*(1-.24*t*t),.915+.145*t*t),
                (.83*t,.10*t*t+.50*(1-.24*t*t),1.015+.145*t*t),.01,METAL)
        # Compact bike-rental tap kiosk on left edge + miniature planter on right
        shell(-.66,-.28,.24,.14,.12,.42,WHITE,.4)
        box(-.66,-.345,.28,.09,.014,.16,TEAL_SIGN)
        cyl(.66,-.28,.09,.072,.085,TERRACOTTA,n=12)
        foliage(.66,-.28,.165,.08,.07,BEECH[2],1)
        for x,y in ((-.40,-.10),(0,.04),(.40,-.10)):
            hoop(x,y,.07,.155,.012,MINT)
            wy = .163
            for dx in (-.135,.135):
                hoop(x+dx,y,wy,.088,.011,IRON,vertical=True)
            box(x,y,wy+.038,.095,.034,.032,TEAL_SIGN if x==0 else CORAL)
            for a,b in [((-.135,wy),(-.028,wy+.124)),((-.135,wy),(0,wy-.008)),
                        ((0,wy-.008),(.098,wy+.124)),((0,wy-.008),(-.046,wy+.175)),
                        ((-.028,wy+.124),(.098,wy+.124)),((.135,wy),(.074,wy+.202))]:
                rod((x+a[0],y,a[1]),(x+b[0],y,b[1]),.011,METAL,8)
            box(x-.046,y,wy+.181,.082,.048,.022,IRON)
            box(x+.074,y,wy+.206,.028,.105,.02,IRON)


def observatory():
    # 09 Sunlit Geodesic Map Observatory with real doorway & glowing holographic globe inside!
    cyl(0,0,.343,.695,.682,WARM_WHITE,.63,40)
    # Warm arched windows around the circular stone base
    for j in range(1,7):
        a = -pi/2 + j*TAU/7
        box(.66*cos(a),.66*sin(a),.38,.18,.04,.30,WARM_WIN,a+pi/2)
        box(.675*cos(a),.675*sin(a),.38,.20,.018,.32,GLASS,a+pi/2)
    # Real front portico doorway
    doorway(0,-.67,z0=0.0,w=.42,h=.60,frame_c=OAK,awning_c=CORAL,stripe_c=CREAM,with_awning=True)
    # Glowing interior holographic city globe visible inside the airy sky-glass dome!
    ball(0,0,1.20,.34,MINT,n=24)
    hoop(0,0,1.20,.46,.022,HONEY,.45)
    ball(0,0,1.221,.744,SKY,n=36)
    for j in range(12):
        a=j*pi/6
        def point(k,t):
            return (.758*cos(t)*cos(k),.758*cos(t)*sin(k),1.221+.758*sin(t))
        for k in range(-2,3):
            t=k*.384
            for da,dt in ((pi/6,0),(pi/12,.384),(-pi/12,.384)):
                b=a+(k%2)*pi/12
                rod(point(b,t),point(b+da,t+dt),.012,WHITE)
    hoop(0,0,1.221,.754,.036,GOLD)
    cyl(0,0,1.936,.256,.066,WHITE,n=32)
    for j in range(6):
        a=j*pi/3
        box(.121*cos(a),.121*sin(a),1.981,.193,.029,.019,TEAL_SIGN,a)


def civic(i):
    if i==8:
        # 08 Sunlit Civic Center (warm white + oak louvers + real double glass entrance + rooftop garden)
        tier(1.446,1.167,.016,1.032,GOLD,.72,wall_c=WARM_WHITE,warm_core=True,mullion_c=OAK)
        doorway(0,-.585,z0=0.0,w=.50,h=.66,frame_c=OAK,awning_c=TEAL_SIGN,stripe_c=CREAM,with_awning=True)
        tier(1.925,1.546,1.041,.803,TEAL_SIGN,.78,y=-.12,wall_c=WARM_WHITE,warm_core=True,mullion_c=OAK)
        # Warm rooftop pergola louvers + lush green rooftop terrace planters
        for j in range(-5,6):
            shell(j*.12,-.10,1.90,.055,1.14-.018*j*j,.075,OAK,.4)
        for sx in (-.68,.68):
            box(sx,-.42,1.88,.24,.56,.08,TERRACOTTA)
            for k in range(3):
                foliage(sx,-.58+k*.16,1.96,.09,.07,BEECH[1+k%3],1)
    elif i==9:
        observatory()
    elif i==10:
        # 10 City Service Hall (3 terraced warm-white & glass floors + real lobby doorway + balcony greenery)
        for k in range(3):
            tier(1.68-.18*k,1.37-.14*k,.018+.667*k,.667,TEAL_SIGN if k%2==0 else GOLD,.80,
                 y=.063*k,wall_c=WARM_WHITE,warm_core=True,mullion_c=OAK)
            if k > 0:
                for j in range(-3,4):
                    foliage(j*.16,-.56+k*.14,.06+k*.667,.075,.06,BEECH[1+(j+k)%3],1)
        doorway(0,-.675,z0=0.0,w=.48,h=.64,frame_c=METAL,awning_c=TEAL_SIGN,stripe_c=WHITE,with_awning=False)
        wing(1.36,.56,.71,SKY,.11,-.69)
        hoop(0,.117,2.04,.361,.023,GOLD)
    elif i==13:
        # 13 City Archive (warm-white + vertical oak/gold sun-louvers + grand double glass doorway)
        tier(1.73,1.337,0,1.861,GOLD,.62,wall_c=WARM_WHITE,warm_core=True)
        for k in range(-5,6):
            if abs(k) <= 1:
                continue  # Keep center open for the grand entrance doorway!
            x=k*.12
            y=-.635+.08*(abs(k)/5)**3
            box(x,y,.94,.044,.06,1.52,OAK)
            box(x,y-.032,.94,.018,.018,1.34,GOLD if k%2 else TEAL_SIGN)
        doorway(0,-.655,z0=0.0,w=.48,h=.66,frame_c=OAK,awning_c=TERRACOTTA,stripe_c=CREAM,with_awning=True)
        # Upper warm glowing archive reading window above doorway
        box(0,-.64,1.26,.46,.04,.46,WARM_WIN)
        box(0,-.658,1.26,.48,.018,.48,GLASS)
        shell(0,0,1.921,1.421,.891,.133,WARM_WHITE,.85)
        for k in range(-3,4):
            box(0,k*.084,1.992,.973,.037,.02,SKY)
    else:
        # 19 Flagship Smart City AI Headquarters (grand lobby doorway, sky-gardens, gold & cyan orbital rings)
        for z,r,h,c_ring in ((0,1.01,1.283,TEAL_SIGN),(1.28,.891,.94,GOLD),(2.216,.714,.842,LED)):
            tier(2*r,2*r,z,h,c_ring,.995,wall_c=WHITE,warm_core=True)
        for j in range(18):
            a=j*TAU/18
            if abs(sin(a)+1) < 0.08:
                continue  # Keep front ceremonial entrance clear
            rod((.949*cos(a),.949*sin(a),.104),(.759*cos(a+.23),.759*sin(a+.23),2.123),.028,WARM_WHITE)
        # Ceremonial flagship front lobby doorway
        doorway(0,-.975,z0=0.0,w=.52,h=.68,frame_c=GOLD,awning_c=TEAL_SIGN,stripe_c=WHITE,with_awning=True)
        # Lush sky-garden greenery wrapping tier 2 & tier 3 terraces
        for k in range(12):
            a = k*TAU/12
            foliage(.93*cos(a),.93*sin(a),1.33,.085,.07,BEECH[1+k%3],1)
            if k % 2 == 0:
                foliage(.78*cos(a),.78*sin(a),2.26,.075,.065,BLOSSOM[2+k%2] if k%4==0 else BEECH[2],1)
        cyl(0,0,3.229,.586,.356,SKY,.197,48)
        hoop(0,0,2.827,1.103,.042,LED,.52)
        hoop(0,0,2.828,1.083,.038,GOLD,-.49)
        hoop(0,0,3.435,.231,.031,MINT)
        crystal(0,0,3.963,.227,.841,LED)


def industrial(i):
    if i==11:
        # 11 Robotics & Engineering Maker Lab (white + terracotta accent + workshop door + warm bay window)
        tier(1.614,1.228,0,1.202,TERRACOTTA,.36,wall_c=WHITE,warm_core=True,mullion_c=METAL)
        doorway(-.38,-.605,z0=0.0,w=.40,h=.62,frame_c=METAL,awning_c=TERRACOTTA,stripe_c=WHITE,with_awning=True)
        # Right wide warm-lit robotics workbench window
        box(.34,-.595,.54,.58,.04,.58,WARM_WIN)
        box(.34,-.61,.54,.60,.018,.60,GLASS)
        box(.34,-.615,.54,.025,.025,.60,METAL)
        shell(0,0,1.302,1.617,1.167,.22,METAL,.42,.91)
        for j in range(7):
            box(-.594+j*.127,.056,1.46,.079,.783,.092,SKY if j%2 else WHITE,.198)
        rod((-.604,-.486,1.435),(.212,.423,1.435),.032,TERRACOTTA)
        cyl(.507,.086,1.549,.039,.364,WHITE)
        tilt=Quaternion((1,0,0),.749)
        loft([[Vector((.507,.086,1.731))+tilt@Vector(p) for p in ring(0,0,z,r,24)]
              for z,r in ((0,.052),(.058,.178),(.131,.263),(.154,.251),(.036,.037))],WHITE,True)
        rod((.507,.086,1.762),(.507,-.122,1.977),.014,METAL)
        ball(.507,-.122,1.977,.039,CORAL)
    else:
        # 12 Municipal Inspection Lab (crisp white + teal/copper trim + real door + diagnostic glass tanks)
        shell(0,0,.596,1.312,1.322,1.164,WHITE,.38,.92)
        shell(0,0,1.15,1.32,1.33,.042,TEAL_SIGN,.38)
        # Side sunlit windows
        for sx in (-1,1):
            box(sx*.648,0,.58,.025,.76,.54,WARM_WIN)
            box(sx*.658,0,.58,.016,.78,.56,GLASS)
        # Left sleek diagnostic cylinders + right real entrance door!
        shell(-.26,-.61,.52,.58,.24,.84,SKY,.36)
        for j in range(3):
            x=-.44+j*.18
            cyl(x,-.68,.52,.072,.66,SKY)
            for z in (.24,.78):
                hoop(x,-.68,z,.074,.014,TEAL_SIGN)
        doorway(.32,-.645,z0=0.0,w=.38,h=.60,frame_c=METAL,awning_c=TEAL_SIGN,stripe_c=WHITE,with_awning=True)
        box(.32,-.64,.88,.38,.04,.22,WARM_WIN)
        box(.32,-.655,.88,.40,.016,.24,GLASS)
        for j in range(3):
            y=-.589+j*.405
            for k in range(5):
                x=-.587+k*.236
                pts=[(y+t,1.21+.49*t+h) for t,h in ((0,0),(.378,0),(.378,.048),(0,.048))]
                loft([[(a,b,z) for b,z in pts] for a in (x,x+.223)],GLASS)
            rod((-.577,y,1.258),(.573,y,1.258),.012,LED)
        cyl(.559,.549,1.614,.024,.976,METAL)
        ball(.559,.549,2.111,.048,CORAL)


def modern(i):
    if i==15:
        # 15 City Data Tower (5 stepped warm-and-ice-blue tiers + lobby door + terrace greenery)
        for j in range(5):
            tier(1.553-.103*j,1.43-.084*j,.465*j,.465,TEAL_SIGN if j%2==0 else GOLD,.341,
                 wall_c=WHITE,warm_core=True,mullion_c=METAL if j<3 else None)
            if j in (1,3):
                for sx in (-.48,.48):
                    foliage(sx,-.62+j*.05,.465*j+.05,.075,.06,BEECH[1+j%3],1)
        doorway(0,-.705,z0=0.0,w=.44,h=.60,frame_c=METAL,awning_c=TEAL_SIGN,stripe_c=WHITE,with_awning=True)
        shell(0,0,2.409,.853,.762,.176,METAL,.369,.741)
    elif i==16:
        # 16 Traffic Information Tower (lobby door + bright podium + 360 live-status ticker ring)
        for j in range(3):
            tier(1.184-.121*j,1.161-.116*j,.731*j,.731,CORAL if j==0 else LED,.76,
                 wall_c=WHITE,warm_core=True,mullion_c=METAL if j==0 else None)
        doorway(0,-.575,z0=0.0,w=.40,h=.60,frame_c=METAL,awning_c=CORAL,stripe_c=WHITE,with_awning=True)
        cyl(0,0,2.561,.667,.758,GLASS,n=64)
        for j in range(56):
            a=j*TAU/56
            h=.104+.374*abs(sin(3*a)*cos(7*a))
            box(.668*cos(a),.668*sin(a),2.563,.035,.042,h,CORAL if j%7==0 else (MINT if j%3 else LED),a)
        for z in (2.212,2.917):
            hoop(0,0,z,.659,.045,WHITE)
        ball(0,0,2.934,.428,FROST,.413,32)
        hoop(0,0,3.124,.398,.023,LED)
        cyl(0,0,3.479,.044,.431,METAL,.017)
        ball(0,0,3.703,.052,CORAL)
    elif i==17:
        # 17 Dispatch Analytics Lab (3 terraced vertical-garden levels + real oak lobby doorway + rooftop chart)
        for j in range(3):
            tier(1.718-j*.273,1.486-j*.251,j*.753,.753,TEAL_SIGN if j%2==0 else GOLD,.508,
                 y=j*.064,wall_c=WARM_WHITE,warm_core=True,mullion_c=OAK)
            if j<2:
                for k in range(9):
                    foliage((k-4)*.126,-.616+j*.201,.786+j*.753,.084,.066,
                            BLOSSOM[2+k%2] if k in (1,7) else BEECH[1+k%3])
        doorway(0,-.735,z0=0.0,w=.44,h=.62,frame_c=OAK,awning_c=TEAL_SIGN,stripe_c=CREAM,with_awning=True)
        for j in range(4):
            h=.327+.162*j
            x=-.357+j*.238
            cyl(x,.109,2.283+h/2,.118,h,(SKY,TEAL_SIGN,MINT,CORAL)[j],.102,6)
            crystal(x,.109,2.298+h,.078,.147,HONEY)
    else:
        # 18 AI Inquiry Pavilion (open sunlit glass orb + warm core + welcoming arched entrance portal)
        cyl(0,0,.137,.728,.241,WARM_WHITE,.62,40)
        doorway(0,-.62,z0=0.0,w=.42,h=.56,frame_c=METAL,awning_c=TEAL_SIGN,stripe_c=WHITE,with_awning=True)
        ball(0,0,.798,.653,SKY,.681,36)
        hoop(0,0,.814,.693,.036,MINT,.417)
        hoop(0,0,.766,.679,.023,GOLD,-.547)
        ball(0,0,.791,.28,WARM_WIN)
        shell(0,0,1.478,1.682,1.682,.177,WARM_WHITE,.999,.741)
        hoop(0,0,1.406,.749,.027,TEAL_SIGN)
        hoop(0,0,1.571,.367,.021,GOLD)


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


def _make_custom_mat(name, hex_code, roughness=0.52, metallic=0.0, coat=0.0, emission=0.0):
    mat = bpy.data.materials.new(name)
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    col = linear(hex_code)
    mat.diffuse_color = bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Coat Weight"].default_value = coat
    if emission > 0:
        bsdf.inputs["Emission Color"].default_value = col
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat


def apply_option_a_palette():
    """Apply Option A (HBO Silicon Valley 2026 bold architectural maquette palette):
    - Uses direct `materials[code]` object identity so Blender `.001` suffixes can never break overrides.
    - Removes glowing cyan curb LEDs in favor of clean concrete curbs & matte charcoal asphalt.
    - Rich sunlit California park green lawns.
    - Distinct bold brand/material identity for every single one of the 19 buildings.
    """
    global_overrides = {
        ROAD: ("373d46", 0.78, 0.0, 0.0, 0.0),
        GRASS: ("7dbb4c", 0.86, 0.0, 0.0, 0.0),
        LED: ("cfd6de", 0.65, 0.05, 0.0, 0.0),
        GLASS: ("3a5c7a", 0.14, 0.25, 0.85, 0.0),
        SKY: ("5a9bc4", 0.16, 0.20, 0.75, 0.0),
        WHITE: ("f4f5f7", 0.45, 0.02, 0.15, 0.0),
        WARM_WHITE: ("f5efe3", 0.52, 0.0, 0.08, 0.0),
        METAL: ("b8c0c8", 0.36, 0.45, 0.15, 0.0),
        PAVE_WARM: ("dad5ca", 0.74, 0.0, 0.0, 0.0),
        PAVE_LIGHT: ("cfd4da", 0.72, 0.0, 0.0, 0.0),
        WATER: ("2ba7c4", 0.14, 0.0, 0.6, 0.0),
    }
    for code, (hx, rough, met, coat, em) in global_overrides.items():
        mat = materials.get(code)
        if not mat:
            continue
        bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        col = linear(hx)
        mat.diffuse_color = bsdf.inputs["Base Color"].default_value = col
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = met
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Emission Strength"].default_value = em

    palettes = {
        "Building_01": {
            WARM_WHITE: ("f6e4b8", 0.58, 0.0, 0.0, 0.0),
            TERRACOTTA: ("d93829", 0.50, 0.0, 0.05, 0.0),
        },
        "Building_02": {
            WHITE: ("f7f8fa", 0.44, 0.0, 0.12, 0.0),
            TEAL_SIGN: ("19a95b", 0.42, 0.0, 0.1, 0.0),
            CORAL: ("f26522", 0.42, 0.0, 0.1, 0.0),
        },
        "Building_03": {
            WARM_WHITE: ("f26522", 0.44, 0.0, 0.12, 0.0),
            CORAL: ("ffffff", 0.42, 0.0, 0.1, 0.0),
        },
        "Building_04": {
            WHITE: ("323944", 0.48, 0.25, 0.08, 0.0),
            TERRACOTTA: ("f26522", 0.42, 0.0, 0.1, 0.0),
            LED: ("ffffff", 0.35, 0.0, 0.1, 0.4),
        },
        "Building_05": {
            WHITE: ("f2f4f7", 0.46, 0.0, 0.1, 0.0),
            TEAL_SIGN: ("d93829", 0.44, 0.0, 0.1, 0.0),
            LED: ("f5b82e", 0.35, 0.0, 0.1, 0.35),
        },
        "Building_06": {
            WARM_WHITE: ("d8dde3", 0.45, 0.2, 0.1, 0.0),
            CORAL: ("f4b728", 0.38, 0.0, 0.15, 0.0),
            LED: ("f4b728", 0.38, 0.0, 0.15, 0.0),
        },
        "Building_07": {
            WARM_WHITE: ("f4b728", 0.40, 0.0, 0.15, 0.0),
            CORAL: ("2b323b", 0.50, 0.15, 0.0, 0.0),
        },
        "Building_08": {
            WARM_WHITE: ("e2d5c1", 0.62, 0.0, 0.0, 0.0),
            TEAL_SIGN: ("2563eb", 0.40, 0.0, 0.15, 0.0),
        },
        "Building_09": {
            WARM_WHITE: ("2563eb", 0.44, 0.0, 0.12, 0.0),
            SKY: ("f7f9fc", 0.32, 0.05, 0.25, 0.0),
            CORAL: ("f26522", 0.44, 0.0, 0.1, 0.0),
        },
        "Building_10": {
            WARM_WHITE: ("d9483b", 0.52, 0.0, 0.06, 0.0),
            TEAL_SIGN: ("f5f6f8", 0.44, 0.0, 0.1, 0.0),
        },
        "Building_11": {
            WHITE: ("1f242c", 0.52, 0.18, 0.05, 0.0),
            METAL: ("2d343f", 0.46, 0.30, 0.08, 0.0),
            TERRACOTTA: ("f26522", 0.42, 0.0, 0.1, 0.0),
            GLASS: ("253a4e", 0.14, 0.25, 0.85, 0.0),
        },
        "Building_12": {
            WHITE: ("e9edf2", 0.50, 0.0, 0.08, 0.0),
            TEAL_SIGN: ("19b974", 0.38, 0.0, 0.15, 0.0),
            SKY: ("26c982", 0.25, 0.1, 0.4, 0.0),
        },
        "Building_13": {
            WARM_WHITE: ("e8dcc8", 0.58, 0.0, 0.0, 0.0),
            OAK: ("7a4b2a", 0.56, 0.08, 0.05, 0.0),
            TERRACOTTA: ("c84b31", 0.48, 0.0, 0.05, 0.0),
        },
        "Building_14": {
            SKY: ("f4b728", 0.40, 0.0, 0.12, 0.0),
            TEAL_SIGN: ("19a95b", 0.42, 0.0, 0.1, 0.0),
        },
        "Building_15": {
            WHITE: ("343c48", 0.48, 0.25, 0.08, 0.0),
            TEAL_SIGN: ("22c55e", 0.35, 0.0, 0.1, 0.45),
            GOLD: ("3b82f6", 0.35, 0.0, 0.1, 0.45),
        },
        "Building_16": {
            WHITE: ("e6ebf0", 0.44, 0.15, 0.12, 0.0),
            GLASS: ("1d4ed8", 0.18, 0.1, 0.6, 0.55),
            CORAL: ("e11d48", 0.35, 0.0, 0.1, 0.5),
            MINT: ("38bdf8", 0.25, 0.0, 0.1, 0.8),
            LED: ("facc15", 0.25, 0.0, 0.1, 0.8),
        },
        "Building_17": {
            WARM_WHITE: ("eceae4", 0.54, 0.0, 0.06, 0.0),
            SKY: ("2563eb", 0.35, 0.0, 0.2, 0.0),
            TEAL_SIGN: ("16a34a", 0.35, 0.0, 0.2, 0.0),
            MINT: ("f4b728", 0.35, 0.0, 0.2, 0.0),
            CORAL: ("dc2626", 0.35, 0.0, 0.2, 0.0),
        },
        "Building_18": {
            WARM_WHITE: ("f7f8fa", 0.44, 0.0, 0.12, 0.0),
            SKY: ("2563eb", 0.22, 0.1, 0.5, 0.0),
            TEAL_SIGN: ("2563eb", 0.35, 0.0, 0.15, 0.0),
        },
        "Building_19": {
            WHITE: ("e8ecf0", 0.42, 0.18, 0.15, 0.0),
            WARM_WHITE: ("262d38", 0.46, 0.25, 0.1, 0.0),
            TEAL_SIGN: ("dc2626", 0.38, 0.0, 0.15, 0.0),
            LED: ("dc2626", 0.36, 0.0, 0.15, 0.35),
            GOLD: ("f4b728", 0.32, 0.35, 0.2, 0.0),
        },
        "Autonomous pods": {
            WHITE: ("f4b728", 0.34, 0.02, 0.35, 0.0),
            LED: ("262d38", 0.45, 0.1, 0.0, 0.0),
            GLASS: ("25384c", 0.12, 0.2, 0.9, 0.0),
        },
    }
    for obj_name, mapping in palettes.items():
        obj = bpy.data.objects.get(obj_name)
        if not obj or not obj.data:
            continue
        for idx, slot in enumerate(obj.data.materials):
            if not slot:
                continue
            for code_key, spec in mapping.items():
                if slot == materials.get(code_key):
                    obj.data.materials[idx] = _make_custom_mat(f"{obj_name}.{code_key}", *spec)
                    break


def build_robotaxi():
    """Satin fastback. Longitudinal stations run from nose (-Y) to tail (+Y)."""
    paint, glass, skirt, tyre, disc, alloy, white, ruby = (
        'SatinTitanium', 'Panorama', 'Graphite', 'Rubber', 'Turbine', 'Machined', 'FrontLED', 'RearLED')
    for name, color, rough, metal, coat, emission in [
        (paint, 'f2dcb7', .31, .54, .42, 0),
        (glass, '142539', .115, .32, .85, 0),
        (skirt, '20232b', .34, .42, .2, 0),
        (tyre, '11141b', .74, 0, 0, 0),
        (disc, '424957', .28, .74, .24, 0),
        (alloy, 'b5b7ba', .23, .85, .12, 0),
        (white, 'effaff', .2, .05, .3, 1),
        (ruby, 'ff0819', .2, .05, .3, 1),
    ]:
        materials[name] = _make_custom_mat('Robotaxi_' + name, color, rough, metal, coat, emission)

    # Half sections (station, beam radius, shoulder height). Lift the sill
    # around each axle so there is an actual recess behind the arch trim.
    stations = [
        (-.485,.138,.149), (-.469,.171,.163), (-.422,.185,.187),
        (-.32,.194,.207), (-.19,.189,.218), (.005,.183,.225),
        (.19,.19,.235), (.31,.196,.241), (.431,.19,.232), (.476,.168,.219)]
    axles = (-.302,.302)
    def section(y):
        for (a,w,h),(b,v,k) in zip(stations,stations[1:]):
            if y <= b:
                t = (y-a)/(b-a)
                return w+(v-w)*t, h+(k-h)*t

    def ring(y, left):
        return [(x,y,z) for x,z in left] + [(-x,y,z) for x,z in reversed(left)]

    cuts = {p[0] for p in stations}
    for axle in axles:
        for side in (-1,1):
            lip = []
            for i in range(33):
                angle = pi*i/32
                y = axle-.096*cos(angle)
                cuts.add(y)
                w,_ = section(y)
                lip.append((side*(w+.001),y,.082+.096*sin(angle)))
            for a,b in zip(lip,lip[1:]):
                rod(a,b,.005,skirt)
        cuts.update([axle-.099, axle+.099])

    rows = []
    for y in sorted(cuts):
        w,h = section(y)
        d = abs(abs(y)-.302)
        base = .082+math.sqrt(max(0,.096**2-d**2)) if d <= .096001 else .049 + max(0,abs(y)-.42)*.32
        rows.append(ring(y,[(-w+.026,base),(-w,base+min(.032,(h-base)*.4)),(-w,h-.016),
                            (-w+.009,h-.005),(-w+.042,h)]))
    loft(rows,paint,True)
    box(0,0,.062,.276,.84,.052,skirt)
    for s in (-1,1):
        box(s*.183,0,.055,.016,.409,.023,skirt)
        box(s*.192,0,.063,.003,.38,.004,alloy)
        box(s*.19,.138,.194,.006,.046,.006,disc)

    # Continuous dark side windows, windscreen and roof with rounded shoulders.
    rows = []
    for y, w, top, h in [
        (-.287,.159,.151,.216),(-.225,.17,.145,.245),
        (-.087,.173,.136,.303),(-.036,.173,.134,.314),
        (.025,.172,.134,.317),(.084,.17,.136,.312),
        (.198,.168,.139,.285),(.32,.157,.144,.25),(.385,.151,.146,.236)]:
        _,belt = section(y)
        rows.append(ring(y,[(-w, belt-.012),(-top-.007,h-.014),
                            (-top,h-.005),(-top+.017,h),(-.058,h+.004)]))
    loft(rows,glass,True)
    for side in (-1,1):
        for a,b in zip(rows,rows[1:]):
            edge = 2 if side < 0 else -3
            rod(a[edge],b[edge],.0045,paint)

    # Dark recessed fascias and slim LED ribbons with short corner returns.
    for end,height,led in [(-.485,.136,white),(.476,.193,ruby)]:
        s = 1 if end > 0 else -1
        for mat,depth,half in [(skirt,.003,.018),(led,.006,.006)]:
            ribbon = []
            for x,wrap in [(-.188,.059),(-.184,.024),(-.162,0),(.162,0),(.184,.024),(.188,.059)]:
                y = end+s*(depth-wrap)
                ribbon.append([(x,y+dy,height+dz) for dy,dz in
                               [(-.004,-half),(.004,-half),(.004,half),(-.004,half)]])
            loft(ribbon,mat)
        box(0,end-s*.001,.087,.266,.012,.017,skirt)

    # Turn the tyre and stepped aero cover around the transverse axle.
    for axle in axles:
        for side in (-1,1):
            def wheel(profile,mat):
                rings = [[(side*x,axle+r*cos(i*pi/24),.082+r*sin(i*pi/24))
                          for i in range(48)] for x,r in profile]
                loft(rings if side>0 else rings[::-1],mat,True)
            wheel([(.137,.072),(.142,.082),(.18,.082),(.188,.077),(.19,.067)],tyre)
            wheel([(.189,.066),(.192,.066),(.193,.063)],alloy)
            wheel([(.193,.063),(.194,.058),(.195,.021)],disc)
            wheel([(.195,.016),(.197,.013)],alloy)
            for i in range(14):
                a = i*pi/7
                blade = [(side*.196,axle+r*cos(a+t),.082+r*sin(a+t))
                         for r,t in [(.021,0),(.06,.22),(.06,.42),(.021,.08)]]
                geo.add(blade,[(0,1,2,3) if side>0 else (3,2,1,0)],skirt)


def export_autonomous_pod(glb_path):
    """Build and export a single champagne robotaxi centered at origin facing -Y (+Z in Three.js)."""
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
        build_robotaxi()
        obj = geo.finish("AutonomousPod", bevel=0)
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
            export_draco_mesh_compression_enable=True,
            export_draco_mesh_compression_level=6,
            export_draco_position_quantization=14,
            export_draco_normal_quantization=10,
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
        elif key in ("Monument", "bench", "flowers", "shrub", "cafe_set"):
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
    apply_option_a_palette()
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

