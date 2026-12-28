"""Preview only. Run Blender -b -P scripts/blender/build_city_v11_preview.py."""
from pathlib import Path
import json
from math import sin, cos, pi, sqrt, atan2, ceil, dist
from collections import Counter
import sys
import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_city_diorama as c
import buildings
from buildings.river_lamp import build_river_lamp

BUILDERS = {i: getattr(buildings, f"build_building_{i:02d}") for i in range(1, 20)}

X, Y, R = 16.5, 10.8, 3.6
OUT, IN, SOUTH, NORTH = 15.05, 3.35, -9, 9
EDGE, HALF = .7, .49
BANK, DECK = 1.02, 1.73
# Site centre, yaw, coordinate where the entrance meets a sidewalk or plaza.
# The park and exchange each have a transverse walk and a north-south spine.
SITES = {
    17:(-12.65,6.05,0,4.1), 9:(-9.2,6.25,0,4.1), 5:(-5.7,5.85,0,4.1),
    8:(-12.75,1.35,90,-10.78), "Fountain":(-9.2,1.35,0,-2.3),
    13:(-5.6,1.35,-90,-7.62),
    4:(-13.08,-6,0,-8.3), 1:(-10.49,-6,0,-8.3),
    2:(-7.8,-6,0,-8.3), 3:(-5.37,-6,90,-4.05),
    16:(5.74,5.75,-90,4.05), 19:(9.2,6.12,0,3.7), 15:(12.8,5.7,0,3.7),
    18:(5.52,-.65,0,-3.55), "Compass":(8.08,-2.15,180,2.3),
    10:(10.32,-.35,0,-3.55), 11:(13.19,-.95,-90,12.02),
    6:(5.5,-6.23,0,-8.3), 7:(8.08,-6.35,180,-4.55),
    14:(10.42,-6.2,90,11.42), 12:(13.2,-6.2,-90,12.02),
}
walks = []
DOOR_X = {1:-.438, 2:-.26, 4:.46, 11:-.38, 12:.32}
reserved = []
deck_area = []
box, geo, shape = c.box, c.geo, c.shape


def river(y):
    return .76*sin(.395*y+.2)


BRIDGE_X = river(SOUTH)
BRIDGE_HALF = 2.65
BRIDGE_ARCH = 0.22


def bridge_rise(x, y=SOUTH):
    if abs(y - SOUTH) > EDGE + 0.15:
        return 0.0
    u = abs(x - BRIDGE_X) / BRIDGE_HALF
    if u >= 1.0:
        return 0.0
    return BRIDGE_ARCH * 0.5 * (1.0 + cos(pi * u))


def boardwalk_top_z(x, y):
    """Smoothly ramp the riverside boardwalk up to meet the arched bridge sidewalk."""
    dy = abs(y - SOUTH) - EDGE
    if 0.0 <= dy < 0.72:
        t = 1.0 - dy / 0.72
        w = t * t * (3.0 - 2.0 * t)
        return 0.046 + w * (0.053 + bridge_rise(x, SOUTH) - 0.046)
    return 0.046


def rim(y):
    return X-R+sqrt(max(0,R*R-max(0,abs(y)-Y+R)**2))


def quad(points,z,color):
    geo.add([(x,y,z) for x,y in points],[(0,1,2,3)],color)


def island():
    # Sample the same banks for the ground cut, quay walls, decking and audit.
    ys = [-Y+i*.1 for i in range(217)]
    outline = [(rim(y),y) for y in ys]+[(-rim(y),y) for y in reversed(ys)]
    c.loft([[(s*x,s*y,z) for x,y in outline] for s,z in
            [(.96,-1.05),(.995,-.68),(1,-.54),(1,-.29)]],c.STONE)
    for a,b in zip(ys,ys[1:]):
        u,v=river(a),river(b)
        def band(lo,hi):
            return [(u+lo,a),(u+hi,a),(v+hi,b),(v+lo,b)]
        c.banks.append(shape(band(-BANK,BANK)))
        quad(band(-BANK,BANK),-.095,c.WATER)
        for s in (-1,1):
            x,w=u+s*BANK,v+s*BANK
            pts=[(x,a),(s*rim(a),a),(s*rim(b),b),(w,b)]
            quad(pts if s>0 else pts[::-1],0,c.GRASS)
            geo.add([(x,a,-.30),(w,b,-.30),(w,b,0),(x,a,0)],
                    [(0,3,2,1) if s>0 else (0,1,2,3)],c.STONE)
            if abs((a+b)/2-SOUTH)<EDGE:
                continue
            # Heading follows the channel. Thin recessed seams separate boards.
            for lo,hi in [(BANK,BANK+.085),(BANK+.085,DECK),(DECK,DECK+.048)]:
                timber = hi==DECK
                p=band(*sorted((s*lo,s*hi)))
                deck_area.append(shape(p))
                if timber:
                    p=[(xx,yy+(.003 if yy==a else -.003)) for xx,yy in p]
                c.loft([[(xx,yy,0.0) for xx,yy in p],
                        [(xx,yy,boardwalk_top_z(xx,yy)) for xx,yy in p]],
                       c.rng.choice(('c68e61','d7a778','d09b70','deb388')) if timber else c.WALK)
    for a,b in zip(outline,outline[1:]+outline[:1]):
        geo.add([(*a,-.29),(*b,-.29),(*b,0),(*a,0)],[(0,1,2,3)],c.STONE)
    for _ in range(151):
        y=c.rng.uniform(-10.7,10.7)
        box(river(y)+c.rng.uniform(-.8,.8),y,-.093,c.rng.uniform(.05,.22),.012,.004,'83d9df',.09)
    geo.finish('Limestone island and timber promenades',bevel=0)


def streets(include_static_pods=True):
    # Continuous perimeter and two U returns. All junctions are orthogonal tees.
    junctions=[(s*x,y) for s in (-1,1) for x in (IN,OUT) for y in (3*s,)]
    junctions += [(s*IN,SOUTH) for s in (-1,1)]
    def line(a,b):
        n=ceil(dist(a,b)/.1)
        return [(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    def arc(x,y,angle,r=2.65):
        return [(x+r*cos(angle+i*pi/96),y+r*sin(angle+i*pi/96)) for i in range(48)]
    r=2.65
    south_r=1.90
    paths=[line((-OUT+south_r,SOUTH),(OUT-south_r,SOUTH))+[(OUT-south_r,SOUTH)]]
    for s in (-1,1):
        path=(arc(OUT-south_r,SOUTH+south_r,-pi/2,south_r)+line((OUT,SOUTH+south_r),(OUT,NORTH-r))
              +arc(OUT-r,NORTH-r,0)+line((OUT-r,NORTH),(IN+r,NORTH))
              +arc(IN+r,NORTH-r,pi/2)+line((IN,NORTH-r),(IN,SOUTH))+[(IN,SOUTH)])
        paths.append([(s*x,y) for x,y in path])
        for y in (3*s,):
            paths.append(line((s*IN,y),(s*OUT,y))+[(s*OUT,y)])
    for k,path in enumerate(paths):
        pts=list(map(Vector,path))
        normals=[]
        for i,p in enumerate(pts):
            d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]
            normals.append(Vector((-d.y,d.x)).normalized())
        if k in (1,3):
            normals[0]=Vector((0,-1 if k==1 else 1))
        length=0
        dash=.23
        for a,b,n,m in zip(pts,pts[1:],normals,normals[1:]):
            mid=(a+b)/2
            def ribbon(l,h):
                return (a+n*l,b+m*l,b+m*h,a+n*h)
            lane=ribbon(-HALF,HALF)
            c.asphalt.append(shape(lane))
            c.roads.append(shape(ribbon(-EDGE,EDGE)))
            assert len(c.roads[-1][4])==4
            if k or abs(mid.x-river(SOUTH))>1.65:
                assert all(c.box_gap(c.roads[-1],p)>0 for p in c.banks)
            za = bridge_rise(a.x, a.y) if k == 0 else 0.0
            zb = bridge_rise(b.x, b.y) if k == 0 else 0.0
            if za > 0.0 or zb > 0.0:
                p0, p1, p2, p3 = lane
                c.loft([
                    [(p0.x, p0.y, -.045 + za), (p1.x, p1.y, -.045 + zb),
                     (p2.x, p2.y, -.045 + zb), (p3.x, p3.y, -.045 + za)],
                    [(p0.x, p0.y, .021 + za), (p1.x, p1.y, .021 + zb),
                     (p2.x, p2.y, .021 + zb), (p3.x, p3.y, .021 + za)],
                ], c.ROAD)
            else:
                c.strip(*lane,.021-k*.0001,-.006,c.ROAD)
            if length>=dash:
                dash+=.49
                if min(dist(mid,j) for j in junctions)>.82:
                    if za > 0.0 or zb > 0.0:
                        # Follow the bridge arch slope cleanly with zero floating corners
                        x0, x1 = mid.x - .115, mid.x + .115
                        z0 = .024 + bridge_rise(x0, SOUTH)
                        z1 = .024 + bridge_rise(x1, SOUTH)
                        c.loft([
                            [(x0, SOUTH - .0175, z0 - .002), (x1, SOUTH - .0175, z1 - .002),
                             (x1, SOUTH + .0175, z1 - .002), (x0, SOUTH + .0175, z0 - .002)],
                            [(x0, SOUTH - .0175, z0 + .002), (x1, SOUTH - .0175, z1 + .002),
                             (x1, SOUTH + .0175, z1 + .002), (x0, SOUTH + .0175, z0 + .002)],
                        ], c.TRIM)
                    else:
                        box(*mid,.024,.23,.035,.004,c.TRIM,atan2(b.y-a.y,b.x-a.x))
            for s in (-1,1):
                # Omit only curbs facing a joining avenue.
                test=mid+n*(s*.60)
                if any(abs(test.x-x)<EDGE and abs(test.y-y)<EDGE and
                       (y==SOUTH and test.y>SOUTH or y!=SOUTH and IN<abs(test.x)<OUT)
                       for x,y in junctions):
                    continue
                curb = ribbon(s*HALF, s*EDGE)
                if za > 0.0 or zb > 0.0:
                    q0, q1, q2, q3 = curb if s > 0 else (curb[3], curb[2], curb[1], curb[0])
                    za0 = bridge_rise(q0.x, SOUTH)
                    zb0 = bridge_rise(q1.x, SOUTH)
                    c.loft([
                        [(q0.x, q0.y, -.045 + za0), (q1.x, q1.y, -.045 + zb0),
                         (q2.x, q2.y, -.045 + zb0), (q3.x, q3.y, -.045 + za0)],
                        [(q0.x, q0.y, .053 + za0), (q1.x, q1.y, .053 + zb0),
                         (q2.x, q2.y, .053 + zb0), (q3.x, q3.y, .053 + za0)],
                    ], 'c5cfd6')
                else:
                    c.strip(*curb,.053+k*.0002,0,'c5cfd6')
            length+=(b-a).length
    # Cap the two exposed sidewalk corners of each tee.
    span=EDGE-HALF
    offset=(EDGE+HALF)/2
    for x,y in junctions:
        for side in (-1,1):
            inward=(1 if abs(x)==IN else -1)*(1 if x>0 else -1)
            dx,dy=(side,1) if y==SOUTH else (inward,side)
            box(x+dx*offset,y+dy*offset,.027,span+.018,span+.018,.054,'c5cfd6')
    for x,y in [(-8.06,SOUTH),(5.5,SOUTH),(-9.2,-3),(9.2,3)]:
        for j in range(-3,4):
            box(x,y+j*.126,.026,.52,.069,.006,c.WHITE)
    # Riverside boardwalk zebra crossings on both bridge approaches (unobstructed pedestrian pass-through)
    for side_s in (-1, 1):
        cx = BRIDGE_X + side_s * 1.38
        x0, x1 = cx - 0.24, cx + 0.24
        z0 = 0.025 + bridge_rise(x0, SOUTH)
        z1 = 0.025 + bridge_rise(x1, SOUTH)
        for j in range(-3, 4):
            yy = SOUTH + j * 0.126
            c.loft([
                [(x0, yy - 0.032, z0 - 0.002), (x1, yy - 0.032, z1 - 0.002),
                 (x1, yy + 0.032, z1 - 0.002), (x0, yy + 0.032, z0 - 0.002)],
                [(x0, yy - 0.032, z0 + 0.002), (x1, yy - 0.032, z1 + 0.002),
                 (x1, yy + 0.032, z1 + 0.002), (x0, yy + 0.032, z0 + 0.002)],
            ], c.WHITE)
    geo.finish('Charcoal avenues and concrete sidewalks',bevel=0)
    # Graceful wide-span gently-arched stone bridge over the river; railings frame only the water so boardwalks flow open
    bx = BRIDGE_X
    def arch_soffit(xx):
        u = abs(xx - bx) / 1.06
        if u >= 1.0:
            return -0.22
        return -0.22 + 0.37 * sqrt(max(0.0, 1.0 - u * u))
    n_arch = 44
    xs_arch = [bx - BRIDGE_HALF + (2.0 * BRIDGE_HALF * i) / n_arch for i in range(n_arch + 1)]
    yS, yN = SOUTH - EDGE, SOUTH + EDGE
    for x0, x1 in zip(xs_arch, xs_arch[1:]):
        # Tuck top cleanly underneath the +0.021 asphalt while overlapping the -0.045 deck underside
        zt0, zt1 = -0.004 + bridge_rise(x0, SOUTH), -0.004 + bridge_rise(x1, SOUTH)
        zb0, zb1 = min(zt0 - 0.042, arch_soffit(x0)), min(zt1 - 0.042, arch_soffit(x1))
        # Seamless pale limestone arch spandrels (South & North outward faces) + arched soffit underside
        geo.add([(x0, yS, zb0), (x1, yS, zb1), (x1, yS, zt1), (x0, yS, zt0)], [(0, 1, 2, 3)], c.STONE)
        geo.add([(x1, yN, zb1), (x0, yN, zb0), (x0, yN, zt0), (x1, yN, zt1)], [(0, 1, 2, 3)], c.STONE)
        geo.add([(x0, yS, zb0), (x0, yN, zb0), (x1, yN, zb1), (x1, yS, zb1)], [(0, 1, 2, 3)], c.STONE)
        # Sculpted pale-stone arch voussoir rib & deck cornice strictly over the open river span (never blocking boardwalks!)
        xm = (x0 + x1) * 0.5
        if abs(xm - bx) <= 1.08:
            for s in (-1, 1):
                yf = SOUTH + s * (EDGE + 0.010)
                c.rod((x0, yf, zb0 + 0.018), (x1, yf, zb1 + 0.018), 0.022, c.WHITE)
                c.rod((x0, yf, zt0 + 0.046), (x1, yf, zt1 + 0.046), 0.018, c.WHITE)
    # Arched balustrades & 4 corner bridge piers framing ONLY the river water span (|x - bx| <= 1.04) so boardwalks stay open!
    rail_span = 1.04
    n_rail = 16
    xs_rail = [bx - rail_span + (2.0 * rail_span * i) / n_rail for i in range(n_rail + 1)]
    for s in (-1, 1):
        y_rail = SOUTH + s * (EDGE - 0.038)
        for x0, x1 in zip(xs_rail, xs_rail[1:]):
            r0, r1 = bridge_rise(x0, SOUTH), bridge_rise(x1, SOUTH)
            c.rod((x0, y_rail, 0.245 + r0), (x1, y_rail, 0.245 + r1), 0.022, c.WHITE)
            c.rod((x0, y_rail, 0.150 + r0), (x1, y_rail, 0.150 + r1), 0.012, c.METAL)
        for j in range(-4, 5):
            px = bx + j * (rail_span / 4.6)
            pr = bridge_rise(px, SOUTH)
            box(px, y_rail, 0.145 + pr, 0.028, 0.038, 0.19, c.WHITE)
        for end_s in (-1, 1):
            ex = bx + end_s * rail_span
            er = bridge_rise(ex, SOUTH)
            box(ex, y_rail, 0.165 + er, 0.095, 0.095, 0.24, c.WHITE)
            box(ex, y_rail, 0.295 + er, 0.112, 0.112, 0.028, 'b88a44')
    geo.finish('South bridge',bevel=0)
    if include_static_pods:
        c.pod(bx-.16,SOUTH+.235)
        c.pod(10.5,SOUTH-.235)
        geo.finish('Autonomous pods',bevel=.001)


def rect(x,y,w,d):
    return shape([(x+i*w/2,y+j*d/2) for i in (-1,1) for j in (-1,1)])


def road_footprint(name, full, vertices):
    # Only the modern lamps are allowed to overhang the pavement.
    if name and name.startswith('RoadLamp_'):
        return shape(v for v in vertices if v[2] < .55)
    return full


def measured(road_shapes=None):
    bpy.context.view_layer.update()
    graph=bpy.context.evaluated_depsgraph_get()
    for obj,key in c.fixtures:
        mesh=obj.evaluated_get(graph)
        points = [mesh.matrix_world @ v.co for v in mesh.data.vertices]
        full = shape(points)
        if road_shapes is not None:
            road_shapes[obj.name] = road_footprint(obj.name, full, points)
        yield obj.name,key,full


def plots():
    for key,(x,y,yaw,_) in SITES.items():
        # Bespoke meshes are already in final metres, including door offsets.
        scale = 1.0 if key in BUILDERS else c.SITES[key][3]
        c.SITES[key]=(x,y,yaw,scale)
    for key,build in BUILDERS.items():
        x,y,yaw,_=SITES[key]
        obj=build(c.group)
        assert obj.name==f"Building_{key:02d}"
        obj.location=(x,y,0)
        obj.rotation_euler.z=yaw*pi/180
        c.fixtures.append((obj,key))
    c.parks()
    pads={}
    def pave(label,x1,y1,x2,y2):
        w,d=x2-x1,y2-y1
        assert min(w,d)>0,(label,w,d)
        cx,cy=(x1+x2)/2,(y1+y2)/2
        surface=rect(cx,cy,w,d)
        walks.append((label,surface))
        reserved.append(surface)
        warm=cx<0
        box(cx,cy,.011,w,d,.022,'bda98c' if warm else 'a2b4bf')
        nx,ny=max(1,round(w/.39)),max(1,round(d/.39))
        for i in range(nx):
            for j in range(ny):
                tile=(c.PAVE_WARM if warm else c.PAVE_LIGHT)
                if (i+j)%4==0:
                    tile='ede2ce' if warm else 'e3ebef'
                box(x1+(i+.5)*w/nx,y1+(j+.5)*d/ny,.025,w/nx-.008,d/ny-.008,.009,tile)
    for name,key,p in measured():
        x,y,yaw,scale=c.SITES[key]
        end=SITES[key][3]
        # Local south and local right, rotated together with the actual doorway.
        fx,fy={0:(0,-1),90:(1,0),-90:(-1,0),180:(0,1)}[yaw]
        offset=scale*DOOR_X.get(key,0)
        dx,dy=x-fy*offset,y+fx*offset
        left,front=p[0]-.2,p[1]-.2
        w,d=p[2]-p[0]+.4,p[3]-p[1]+.4
        if not isinstance(key,int):
            radius=1.58 if key=='Fountain' else 1.17
            left,front,w,d=x-radius,y-radius,2*radius,2*radius
        pad=rect(left+w/2,front+d/2,w,d)
        pads[key]=pad
        assert c.nearest(pad,c.roads+list(pads.values())[:-1])>0,name
        reserved.append(pad)
        half=.31 if isinstance(key,int) else .45
        if fx:
            start=pad[2 if fx>0 else 0]
            assert fx*(end-start)>0,name
            pave(name,min(start,end),dy-half,max(start,end),dy+half)
        else:
            start=pad[3 if fy>0 else 1]
            assert fy*(end-start)>0,name
            pave(name,dx-half,min(start,end),dx+half,max(start,end))
        stone=c.PAVE_WARM if x<0 else c.PAVE_LIGHT
        nx,ny=round(w/.34),round(d/.34)
        box(left+w/2,front+d/2,.007,w,d,.014,'aca99e')
        for i in range(nx):
            for j in range(ny):
                box(left+(i+.5)*w/nx,front+(j+.5)*d/ny,.017,w/nx-.009,d/ny-.009,
                    .012,stone if (i+j)%3 else ('e7e1d6' if x<0 else 'e2e6e8'))
    pave('Fountain promenade',-14.35,3.2,-4.05,4.1)
    pave('Fountain north',-9.65,2.93,-8.75,3.2)
    pave('Transit promenade',4.05,-4.55,14.35,-3.55)
    pave('Compass south',7.63,-3.55,8.53,-3.32)
    pave('Maker north',11.42,-3.55,12.02,2.3)
    pave('Maker south',11.42,-8.3,12.02,-4.55)
    # Every branch must touch a sidewalk or another paved surface.
    for label,q in walks:
        assert c.nearest(q,c.roads+[v for k,v in walks if k!=label]+
                         [pads['Fountain'],pads['Compass']])<1e-5,label
    geo.finish('Twenty-one entry courts',bevel=.002)


def gardens():
    occupied=[p for _,_,p in measured()]
    def plant(kind,x,y,angle=0,size=.8,species='green',name=None,z=0):
        if kind==c.tree:
            c.tree(size,species)
        elif kind==c.cafe_set:
            c.cafe_set(0,0,[c.TERRACOTTA,c.GOLD,'25998b','467be0'][len(occupied)%4])
        elif kind==build_river_lamp:
            build_river_lamp(c)
        else:
            kind(0,0)
        lamp = kind in (c.lamp, build_river_lamp)
        points = [(x+a*cos(angle)-b*sin(angle), y+a*sin(angle)+b*cos(angle), z+h)
                  for a,b,h in geo.vertices]
        poly = shape(points)
        pole = road_footprint(name, poly, points)
        road_margin = .03 if lamp else .12
        if (any(abs(a)>rim(b)-.09 or abs(b)>Y-.09 for a,b in poly[4])
            or any(c.box_gap(poly,p)<.12 and c.separation(poly,p)<.12
                   for p in occupied+reserved+c.banks+([] if lamp else deck_area))
            or any(c.box_gap(pole,p)<road_margin and c.separation(pole,p)<road_margin
                   for p in c.roads)):
            geo.__init__()
            return False
        if kind==c.cafe_set:
            c.cyl(0,0,.008,.325,.016,c.PAVE_WARM,n=32)
            poly=shape((x+a,y+b) for a,b,_ in geo.vertices)
            assert c.nearest(poly,occupied+reserved+c.roads)>0
        occupied.append(poly)
        obj=geo.finish(name or kind.__name__.title(),(x,y,z),0)
        obj.rotation_euler.z=angle
        c.fixtures.append((obj,'lamp' if lamp else kind.__name__))
        return True
    for i,y in enumerate((-6.6,-2.7,1.2,5.1,9.0)):
        for j,s in enumerate((-1,1)):
            assert plant(build_river_lamp,river(y)+s*1.90,y,pi if s>0 else 0,
                         name=f'RiverLamp_{2*i+j+1:02}',z=0),(s,y)
    # Outer East & West boulevard streetlamps (4 on West road, 4 on East road, arm facing inward over road)
    for i,y in enumerate((-5.6,-1.6,2.4,6.2)):
        for side_code,s in (('W',-1),('E',1)):
            assert plant(c.lamp,s*15.84,y,pi if s>0 else 0,
                         name=f'RoadLamp_{side_code}{i+1:02}',z=0),(side_code,y)
    def seat(x,y,tx,ty):
        # Backrest lies on local +Y. Rotate local -Y onto the sightline.
        angle=atan2(tx-x,y-ty)
        assert plant(c.bench,x,y,angle), (x,y)
        c.fixtures[-1][0]['view_target']=(tx,ty)
    for x,y in [(-9.2,1.35),(8.08,-2.15)]:
        for sign in (-1,1):
            if x<0:
                seat(x+sign*.99,-.63,x,y)
                plant(c.tree,x+sign*1.7,-.88,size=.76,species='blossom')
            else:
                seat(x+sign*1.52,y,x,y)
                plant(c.tree,x+sign*1.43,y+.89,size=.64,species='gold')
    for x,y in [(-12.8,-.4),(-11.97,-.4),(-6.22,-.36),(-5.39,-.36),
                (6.62,.72),(9.42,1.15),(12.8,.84),(13.6,.84),
                (-9.68,-7.62),(-7,-7.65),(9.25,-5.38)]:
        plant(c.cafe_set,x,y)
    for x in (-11.23,-10.14,-8.2,-7.09):
        seat(x,4.31,x,3.65)
    for key,(x,y,yaw,end) in SITES.items():
        if key in (1,4,6,8,9,10,12,14,15,16,17,19):
            plant(c.flowers,x+(-.88 if key in (4,12,14,19) else .85),y-1.61)
        for offset in (-1.25,1.25):
            plant(c.tree,x+offset,y+1.45,size=.71 if y<0 else .85,
                       species=c.rng.choice(['green','sage','pine','grove']))
    for x in (-13.65,-12.52,-11.47,-7.04,-5.88,-4.81):
        plant(c.tree,x,-1.57,size=.82,species=c.rng.choice(['gold','green','grove']))
    for x in (4.89,5.93,9.92,10.85,13.55):
        plant(c.tree,x,1.51,size=.85,species='grove')
    for s in (-1,1):
        for i in range(9):
            x=s*(2.85+i*1.42)
            plant(c.tree,x,10.12,size=.85+(i%3)*.09,species=['pine','sage','green'][i%3])
            if i%3!=1:
                plant(c.tree,x,-10.13,size=.56,species=['grove','green','gold'][i%3])
        for i in range(9):
            plant(c.tree,s*16.13,-7.12+i*1.78,size=.63,species=['green','pine','sage'][i%3])
        for y in (-7.4,-5.3,-3.9,-1.6,0,1.8,3.6,5.3,7.5,9.3):
            plant(c.tree,river(y)+s*2.23,y,size=.68,species='sage' if y>0 else 'green')
        for x,y in [(14,8.9),(14.93,8.2),(14,-9.27),(2.7,8.45),(3.6,9.3)]:
            plant(c.tree,s*x,y,size=.82,species='pine')
    # Small groves soften the island rim and mark the promenade entries.
    for s in (-1,1):
        for t in (-1,1):
            for x,y,species in [(14.92,9.05,'pine'),(14.18,9.74,'sage'),
                                (15.68,8.38,'green'),(13.58,10.01,'green')]:
                plant(c.tree,s*x,t*y,size=.78 if t>0 else .57,species=species)
        for i in range(10):
            y=-7.8+1.65*i
            plant(c.tree,s*16.12,y,size=.51,species='pine')
        for y in (-7.35,-6.15,-4.95,-3.75,-2.55,-1.35,-.15,1.05,2.25,3.45,4.65,5.85,7.05,8.25):
            x=(river(y)+s*(DECK+IN-EDGE))/2
            if s*river(y)<-.2:
                plant(c.tree,x,y,size=.76,species='grove' if y<0 else 'green')
        for x in (6.8,11.1):
            plant(c.tree,s*x,7.26,size=.81,species='gold')
    print(Counter(k for _,k in c.fixtures if isinstance(k,str)),flush=True)


def audit():
    road_shapes = {}
    items=list(measured(road_shapes))
    best={}
    def check(label,value,name,minimum=0):
        best[label]=min(best.get(label,(float('inf'),'')),(value,name))
        if value<=0 or value<minimum:
            raise AssertionError((label,value,name))
    assert sorted(k for _,k,_ in items if isinstance(k,int))==list(range(1,20))
    lamps = [name for name,k,_ in items if k=='lamp']
    expected = [f'RiverLamp_{i:02}' for i in range(1,11)]
    expected += [f'RoadLamp_{side}{i:02}' for side in 'WE' for i in range(1,5)]
    assert sorted(lamps) == sorted(expected)
    print(f'PASS: {len(lamps)} lamps (10 river, 8 road)')
    paths=dict(walks)
    for obj,key in c.fixtures:
        if isinstance(key,int):
            # Transform the path centre back to the building's local front axis.
            x0,y0,x1,y1,_=paths[obj.name]
            local=obj.matrix_world.inverted() @ Vector(((x0+x1)/2,(y0+y1)/2,0))
            assert local.y<0 and abs(local.x-DOOR_X.get(key,0))<1e-5,obj.name
        if key=='bench':
            x,y=obj['view_target']
            facing=obj.rotation_euler.to_matrix() @ Vector((0,-1,0))
            assert facing.dot((Vector((x,y,0))-obj.location).normalized())>.99999
    for i,(name,key,p) in enumerate(items):
        if key=='lamp':
            check('lamp-boardwalk',c.nearest(p,deck_area),name)
        building=isinstance(key,int)
        check('building-sidewalk' if building else 'fixture-sidewalk',c.nearest(road_shapes[name],c.roads),name,.4 if building else 0)
        check('building-bank' if building else 'fixture-bank',c.nearest(p,c.banks),name)
        if not building:
            check('fixture-asphalt',c.nearest(road_shapes[name],c.asphalt),name)
        if building:
            check('building-boardwalk',c.nearest(p,deck_area),name,.4)
        for other,k,q in items[:i]:
            both=building and isinstance(k,int)
            label='building-building' if both else 'other pairs'
            if c.box_gap(p,q)<best.get(label,(float('inf'),''))[0]:
                check(label,c.separation(p,q),name+' / '+other,.85 if both else 0)
    for label,q in walks:
        check('walkway-building',c.nearest(q,[p for _,k,p in items if isinstance(k,int)]),label)
        check('walkway-asphalt',c.nearest(q,c.asphalt),label)
        check('walkway-bank',c.nearest(q,c.banks),label)
        for road in c.roads:
            if c.box_gap(q,road)<1e-6:
                # Shared sidewalk boundaries are intentional. Test the open interior.
                inner=rect((q[0]+q[2])/2,(q[1]+q[3])/2,q[2]-q[0]-2e-5,q[3]-q[1]-2e-5)
                assert c.separation(inner,road)>0,label
    print(f'PASS: {len(BUILDERS)} aligned entrances, {len(walks)} pedestrian paths')
    for label,(value,name) in best.items():
        print(f'AUDIT {label}: {value:.6f} m ({name})',flush=True)
    print(f'PASS: {len(items)} footprints, zero collisions',flush=True)


def render():
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=40
    scene.cycles.max_bounces=4
    scene.cycles.use_denoising=True
    scene.render.resolution_x,scene.render.resolution_y=1440,840
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.world=bpy.data.worlds.new('Soft daylight')
    bg=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
    bg.inputs[0].default_value=(.52,.65,.81,1)
    bg.inputs[1].default_value=.82
    def aim(data,direction,target=(0,0,0)):
        ob=bpy.data.objects.new(data.name,data)
        scene.collection.objects.link(ob)
        ob.location=Vector(target)+Vector(direction)
        ob.rotation_euler=(-Vector(direction)).to_track_quat('-Z','Y').to_euler()
        return ob
    sun=bpy.data.lights.new('West sunlight','SUN')
    sun.energy,sun.angle,sun.color=4.25,.11,(1,.931,.84)
    aim(sun,(-11,-4,16))
    fill=bpy.data.lights.new('Skylight','AREA')
    fill.energy,fill.size,fill.color=2100,14,(.74,.88,1)
    aim(fill,(5,9,15))
    for view,target,direction,width in [
            ('overview',(0,0,.42),(-5,-28,27),39.5),
            ('closeup',(-5.7,0,1.3),(-6.3,-18,4.5),None)]:
        cam=bpy.data.cameras.new(view)
        if width is None:
            cam.type='PERSP'
            cam.lens=27
        else:
            cam.type='ORTHO'
            cam.ortho_scale=width
        scene.camera=aim(cam,direction,target)
        scene.render.filepath=str(c.ART/f'city_v13_all19_{view}.png')
        bpy.ops.render.render(write_still=True)


def export_v11_traffic(json_path):
    """Export mathematically exact right-hand-lane closed figure-8 traffic loop crossing the V12 southern bridge."""
    def line(a, b):
        n = max(2, ceil(dist(a, b) / 0.12))
        return [Vector((a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) for i in range(n + 1)]

    def arc(cx, cy, a0, a1, r, steps=24):
        return [Vector((cx + r * cos(a0 + (a1 - a0) * i / steps), cy + r * sin(a0 + (a1 - a0) * i / steps))) for i in range(steps + 1)]

    lane = 0.235  # Right-hand lane center inside HALF=0.49m road
    r_out = 2.65
    r_s = 1.90

    # 1. South Westbound across bridge: (+IN, SOUTH) -> (-OUT + r_s, SOUTH)
    seg_sw = c._offset_right(line((IN, SOUTH), (-OUT + r_s, SOUTH)), lane)

    # 2. West Loop (clockwise from SW corner up West rim, East along North rim, South down x=-IN back to (-IN, SOUTH))
    west_center = (
        arc(-OUT + r_s, SOUTH + r_s, -pi / 2, -pi, r_s, 18)
        + line((-OUT, SOUTH + r_s), (-OUT, NORTH - r_out))[1:]
        + arc(-OUT + r_out, NORTH - r_out, pi, pi / 2, r_out, 20)[1:]
        + line((-OUT + r_out, NORTH), (-IN - r_out, NORTH))[1:]
        + arc(-IN - r_out, NORTH - r_out, pi / 2, 0.0, r_out, 20)[1:]
        + line((-IN, NORTH - r_out), (-IN, SOUTH))[1:]
    )
    seg_w = c._offset_right(west_center, lane)

    # 3. South Eastbound across bridge: (-IN, SOUTH) -> (+OUT - r_s, SOUTH)
    seg_se = c._offset_right(line((-IN, SOUTH), (OUT - r_s, SOUTH)), lane)

    # 4. East Loop (counter-clockwise from SE corner up East rim, West along North rim, South down x=+IN back to (+IN, SOUTH))
    east_center = (
        arc(OUT - r_s, SOUTH + r_s, -pi / 2, 0.0, r_s, 18)
        + line((OUT, SOUTH + r_s), (OUT, NORTH - r_out))[1:]
        + arc(OUT - r_out, NORTH - r_out, 0.0, pi / 2, r_out, 20)[1:]
        + line((OUT - r_out, NORTH), (IN + r_out, NORTH))[1:]
        + arc(IN + r_out, NORTH - r_out, pi / 2, pi, r_out, 20)[1:]
        + line((IN, NORTH - r_out), (IN, SOUTH))[1:]
    )
    seg_e = c._offset_right(east_center, lane)

    # Trim ends cleanly and join with smooth quadratic Bezier fillets inside intersections
    s_sw = c._trim_ends(seg_sw, 0.48, 0.12)
    s_w = c._trim_ends(seg_w, 0.12, 0.48)
    s_se = c._trim_ends(seg_se, 0.48, 0.12)
    s_e = c._trim_ends(seg_e, 0.12, 0.48)

    def fillet(a, b, corner, steps=7):
        p0, p2 = a[-1], b[0]
        return [p0 * ((1 - i / steps) ** 2) + corner * (2 * (1 - i / steps) * (i / steps)) + p2 * ((i / steps) ** 2) for i in range(1, steps)]

    c_sw = Vector((-OUT + r_s, SOUTH + lane))
    c_w_se = Vector((-IN - lane, SOUTH - lane))
    c_se = Vector((OUT - r_s, SOUTH - lane))
    c_e_sw = Vector((IN - lane, SOUTH + lane))

    raw_loop = (
        s_sw + fillet(s_sw, s_w, c_sw, 5)
        + s_w + fillet(s_w, s_se, c_w_se, 8)
        + s_se + fillet(s_se, s_e, c_se, 5)
        + s_e + fillet(s_e, s_sw, c_e_sw, 8)
    )
    loop_pts, total_len = c._resample_closed(raw_loop, step=0.30)

    payload = {
        "asphaltY": 0.021,
        "grandLoop": {
            "length": round(total_len, 3),
            "points": [[round(p.x, 4), round(-p.y, 4)] for p in loop_pts],
        },
    }
    out = Path(json_path).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Exported V12 traffic loop: {len(loop_pts)} pts, length={total_len:.2f}m -> {out}", flush=True)


def export_v11_buildings(json_path):
    """Export exact evaluated Three.js Y-up bounds (x, z, w, d, h) for all 19 buildings."""
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    district_map = {}
    for ch_id in range(1, 20):
        district_map[ch_id] = 1 if ch_id <= 4 else (2 if ch_id <= 9 else (3 if ch_id <= 14 else 4))
    items = []
    for obj, key in c.fixtures:
        if not isinstance(key, int):
            continue
        ev = obj.evaluated_get(graph)
        mat = ev.matrix_world
        pts = [mat @ v.co for v in ev.data.vertices]
        xs = [p.x for p in pts]
        ys = [p.y for p in pts]
        zs = [p.z for p in pts]
        cx = (min(xs) + max(xs)) / 2
        cz = -(min(ys) + max(ys)) / 2  # Blender Y -> Three.js -Z
        items.append({
            "chapterId": key,
            "x": round(cx, 3),
            "z": round(cz, 3),
            "w": round(max(xs) - min(xs), 3),
            "d": round(max(ys) - min(ys), 3),
            "h": round(max(zs), 3),
            "district": district_map[key],
        })
    items.sort(key=lambda b: b["chapterId"])
    out = Path(json_path).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(items, indent=2), encoding="utf-8")
    print(f"Exported {len(items)} V12 building specs -> {out}", flush=True)


def export_v11_production(glb_path, colliders_json_path, traffic_json_path, buildings_json_path):
    """Build V12 masterplan with Option A palette and export all production web assets in one clean pass."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for rec in (c.roads, c.asphalt, c.banks, c.fixtures, c.routes, reserved, walks, deck_area):
        rec.clear()
    c.materials.clear()
    c.geo.__init__()
    c.group = bpy.context.scene.collection
    c.rng.seed(2718)
    c.flora.seed(712)

    island()
    streets(include_static_pods=False)
    plots()
    gardens()
    audit()
    bpy.context.view_layer.update()

    c._write_colliders_from_fixtures(colliders_json_path)
    export_v11_traffic(traffic_json_path)
    export_v11_buildings(buildings_json_path)

    path = Path(glb_path).resolve()
    path.parent.mkdir(parents=True, exist_ok=True)
    res = bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_animations=False,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
    )
    if "FINISHED" not in res:
        raise RuntimeError("V12 GLB export failed")
    print(f"Exported V12 production GLB -> {path} ({path.stat().st_size} bytes)", flush=True)


if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    c.group=bpy.context.scene.collection
    c.rng.seed(2718)
    c.flora.seed(712)
    island()
    streets()
    plots()
    gardens()
    audit()
    c.apply_option_a_palette()
    render()
