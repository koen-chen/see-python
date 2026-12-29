"""East bay berth in city coordinates. Run with Blender -b -P for a review plate."""
from math import cos, sin, pi
from pathlib import Path
import sys

import bpy
from mathutils import Vector

if __package__:
    from .b01_bakery import primitives
    from .signage import lettering_batch
else:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from b01_bakery import primitives
    from signage import lettering_batch

OUTPUT = Path('/Users/koen/.gemini/antigravity/brain/2d64a3fe-d305-42c6-b2d8-de85279b1c26/codex_east_yacht_marina.png')
LANDING_Y = (-1.36, 2.16)
WATER = -.125
BOAT = Vector((19.23, -.638, WATER))
NAVY, GOLD, STEEL, WHITE = '102c49', 'e5ac55', 'd5e0ee', 'fffaf0'
GLASS, CREAM, ROPE, TEAK = '123651', 'ffe7bc', 'f4d69d', 'b66a39'
BOARDS = ('cf8951', 'dfa36b', 'd9965b', 'e4a870', 'ce8850', 'd69359')
# Endpoints in vessel space and city space respectively.
LINES = [((-1.32,.485,.354),(17.47,.255,.092)), ((1.13,.30,.412),(19.68,.255,.092))]


def finish_material(c, code, rough=.28, metal=0, glow=0):
    p = next(n for n in c.material(code).node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs
    p['Roughness'].default_value = rough
    p['Metallic'].default_value = metal
    if glow:
        p['Emission Color'].default_value = c.linear(code)
        p['Emission Strength'].default_value = glow
    return p


def rounded(x,y,z,length,width,r):
    return [(x+sx*(length/2-r)+r*cos(a), y+sy*(width/2-r)+r*sin(a), z)
            for j,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1)))
            for i in range(9) for a in [(j+i/8)*pi/2]]


def pad(c,x,y,z,l,w,h,color,r=.045):
    r = min(r,l*.48,w*.48)
    d = min(.018,h*.4,r*.65)
    c.loft([rounded(x,y,z+t,l-2*s,w-2*s,r-s) for t,s in
            [(-h/2,d),(-h/2+d*.33,d*.25),(-h/2+d,0),(h/2-d,0),
             (h/2-d*.33,d*.25),(h/2,d)]],color,True)


def tube(c,points,r,color):
    for a,b in zip(points,points[1:]):
        c.rod(a,b,r,color,12)
    for p in points[1:-1]:
        c.ball(*p,r,color,n=8)


def cleat(c,x,y,z):
    c.box(x,y,z-.043,.13,.051,.014,GOLD)
    for s in (-1,1):
        c.rod((x+s*.032,y,z-.045),(x+s*.044,y,z),.012,GOLD)
    tube(c,[(x-.086,y,z+.009),(x-.042,y,z),(x+.042,y,z),(x+.086,y,z+.009)],.013,GOLD)


def sign(c):
    start = len(c.geo.vertices)
    for x in (-.655,.655):
        c.box(x,0,.57,.068,.075,1.14,NAVY)
        for z in (.09,.75,1.18):
            c.cyl(x,0,z,.056,.045,GOLD)
    c.box(0,0,.981,1.48,.096,.409,GOLD)
    c.box(0,-.007,.981,1.445,.099,.374,NAVY)
    c.box(0,0,1.209,1.58,.19,.045,TEAK)
    c.box(0,0,1.238,1.605,.21,.018,GOLD)
    # Extend the lettering's boundary edges back to the enamel face.
    first = len(c.geo.faces)
    lettering_batch(c)('游艇码头',.137,-.064,.983,.231,'fff3ce',width=.99)
    edges = set()
    for face in c.geo.faces[first:]:
        for i,j in zip(face,face[1:]+face[:1]):
            if (j,i) in edges:
                edges.remove((j,i))
            else:
                edges.add((i,j))
    for i,j in sorted(edges):
        a,b = c.geo.vertices[i],c.geo.vertices[j]
        c.geo.add([b,a,(a[0],-.056,a[2]),(b[0],-.056,b[2])],[(0,1,2,3)],GOLD)
    # Gold sailing burgee and wake.
    c.profile([(-.625,.94),(-.50,1.105),(-.50,.94)],-.062,.01,GOLD)
    c.profile([(-.48,.94),(-.48,1.055),(-.39,.94)],-.062,.01,WHITE)
    c.profile([(-.64,.922),(-.405,.922),(-.446,.88),(-.598,.88)],-.062,.01,GOLD)
    a = -.38
    for i in range(start,len(c.geo.vertices)):
        x,y,z = c.geo.vertices[i]
        c.geo.vertices[i] = (17.42+x*cos(a)-y*sin(a),1.68+x*sin(a)+y*cos(a),z)


def pier(c):
    b = c.box
    # The city's limestone cap already covers x=16.50..16.62 at grade.
    low, high = LANDING_Y
    b(16.93,(low+high)/2,-.077,.62,high-low,.097,'b9a990')
    for i in range(2):
        for j in range(11):
            b(16.775+i*.31,-1.2+j*.32,-.015,.306,.316,.03,('ede1c9','e5d7bf')[(i+j)%2])
    # Short stone riser and the wider head of the L.
    b(17.31,.71,-.033,.14,1.12,.10,'e4ceac')
    for x,y,l,w,n in [(18.59,.71,2.42,1.12,28),(17.86,1.77,.96,1,11)]:
        b(x,y,-.034,l,w,.076,'754028')
        for i in range(n):
            u = x-l/2+(i+.5)*l/n
            b(u,y,.019,l/n-.004,w,.032,BOARDS[(i*5+i//4)%6])
            for s in (-1,1):
                c.cyl(u,y+s*(w/2-.051),.036,.005,.003,'735037',n=8)
    b(17.31,1.715,-.026,.14,.89,.085,'e4ceac')
    for x,y in [(17.14,-1.22),(17.14,2.03),(17.51,2.13),(18.22,2.13),
                (17.52,.23),(18.57,.23),(19.68,.23),(18.57,1.17),(19.68,1.17)]:
        c.cyl(x,y,-.71,.068,1.38,'382f30')
        if x<17.4:
            c.cyl(x,y,.006,.058,.013,GOLD)
        if x>17.4 and (y>.3 or x==18.57):
            c.cyl(x,y,.084,.067,.102,'473734')
            c.cyl(x,y,.139,.072,.023,GOLD)
    for x,y in [(16.79,-1.18),(17.12,-.31),(17.53,2.12),(18.28,1.16),(19.68,1.17)]:
        c.cyl(x,y,.155,.052,.27,NAVY)
        for z in (.064,.276,.377):
            c.cyl(x,y,z,.062,.019,GOLD)
        c.cyl(x,y,.325,.048,.084,c.HONEY)
        c.cyl(x,y,.403,.068,.035,NAVY,.034)
    for i in range(5):
        x=18.39+i*.292
        c.cyl(x,1.206,.238,.015,.41,STEEL)
        c.cyl(x,1.206,.054,.034,.038,GOLD)
    for z,r,col in [(.19,.006,STEEL),(.306,.006,STEEL),(.45,.023,TEAK)]:
        c.rod((18.36,1.206,z),(19.59,1.206,z),r,col)
    # Slatted seat against the rear rail.
    for x in (18.57,19.15):
        b(x,1,.134,.045,.274,.2,NAVY)
        b(x,1.123,.324,.034,.03,.25,NAVY)
    for i in range(4):
        b(18.86,.896+.061*i,.244,.81,.055,.032,TEAK)
    for z in (.34,.419):
        b(18.86,1.098,z,.81,.033,.066,TEAK)
    # Rescue station and dockside electrical hookup.
    b(17.08,-.83,.29,.054,.06,.58,NAVY)
    c.cyl(17.08,-.83,.59,.05,.027,GOLD)
    for i in range(48):
        def point(j):
            a=j*pi/24
            return (17.08+.155*cos(a),-.917,.372+.155*sin(a))
        col = WHITE if (i+2)%12<4 else 'ef3826'
        c.rod(point(i),point(i+1),.042,col,16)
        c.ball(*point(i),.042,col)
    pad(c,17.68,.49,.244,.17,.155,.417,WHITE)
    pad(c,17.68,.49,.44,.188,.175,.079,NAVY)
    b(17.68,.408,.38,.12,.015,.03,c.HONEY)
    for z in (.18,.28):
        c.rod((17.68,.42,z),(17.68,.387,z),.035,NAVY,20)
    for local,end in LINES:
        cleat(c,*end)
        c.rod(end,BOAT+Vector(local),.011,ROPE,14)
    for i in range(4):
        c.hoop(19.38,.378,.046,.045+i*.019,.009,ROPE)
    sign(c)
    return c.geo.finish('East_Yacht_Marina',bevel=.0016)


def sheer(t):
    return .094*t**5


def half_beam(t):
    return .576*(.91+.09*(1-(2*t-1)**2))*(1-t**4.5)**.74


def hull(c):
    # Horizontal sections share a rising sheer and recede at the stem below the chine.
    def section(z,w,stern,bow,rise):
        def at(i,s):
            t=i/64
            return (stern+(bow-stern)*t,s*w*half_beam(t),z+rise*sheer(t))
        return [at(i,-1) for i in range(64)]+[at(i,1) for i in range(64,0,-1)]+[at(0,1)]
    rows = [(-.235,.045,-1.24,.96,0),(-.164,.57,-1.36,1.22,0),
            (-.076,.84,-1.42,1.42,0),(.012,.935,-1.44,1.54,.12),
            (.035,.948,-1.445,1.56,.12),(.086,.963,-1.45,1.585,.4),
            (.205,.988,-1.455,1.65,.76),(.275,1,-1.46,1.694,1),
            (.292,1.008,-1.46,1.704,1),(.318,1,-1.46,1.71,1)]
    for a,b,col in zip(rows,rows[1:],['105255']*3+[GOLD,WHITE,NAVY,WHITE,GOLD,WHITE]):
        c.loft([section(*a),section(*b)],col,True,False)
    for row,reverse,col in [(rows[0],True,'105255'),(rows[-1],False,WHITE)]:
        pts=section(*row)
        if reverse:
            pts.reverse()
        c.geo.add(pts,[tuple(range(len(pts)))],col)
    for s in (-1,1):
        rail=[]
        for i in range(25):
            t=.58+.42*i/24
            x=-1.46+t*3.17
            y=s*half_beam(t)*.964
            z=.318+sheer(t)
            if i%4==0:
                c.rod((x,y,z-.009),(x,y,z+.153),.008,STEEL)
            rail.append((x,y,z+.153))
        tube(c,rail,.011,STEEL)
        for i in range(4):
            x=-.86+i*.393
            t=(x+1.45)/3.07
            y=s*half_beam(t)*.979
            z=.147+.55*sheer(t)
            for r,d,col in [(.046,.011,STEEL),(.035,.016,'071723')]:
                c.rod((x,y-s*.025,z),(x,y+s*d,z),r,col,24)


def yacht(c):
    hull(c)
    # Swim step, ladder, U-shaped cockpit.
    pad(c,-1.54,0,.115,.343,.97,.069,WHITE)
    for i in range(6):
        c.box(-1.669+i*.044,0,.155,.04,.881,.017,BOARDS[i])
    for y in (-.317,-.169):
        tube(c,[(-1.6,y,.164),(-1.716,y,.179),(-1.734,y,.14),(-1.734,y,-.084)],.011,STEEL)
    for z in (.095,.015,-.065):
        c.rod((-1.734,-.317,z),(-1.734,-.169,z),.009,STEEL)
    pad(c,-.995,0,.323,.872,.966,.024,TEAK)
    for s in (-1,1):
        pad(c,-1.014,s*.452,.41,.838,.127,.198,WHITE)
        pad(c,-1.04,s*.342,.392,.586,.188,.115,CREAM)
        pad(c,-1.04,s*.426,.508,.6,.09,.139,CREAM)
    pad(c,-1.34,0,.404,.167,.671,.14,CREAM)
    pad(c,-1.405,0,.513,.087,.703,.146,CREAM)
    c.cyl(-.994,0,.417,.029,.183,STEEL)
    pad(c,-.994,0,.514,.293,.34,.04,TEAK)
    # Sloping glasshouse, contrasting reveals, cantilevered flybridge.
    def body(rows,col):
        c.loft([rounded(x,0,z,l,w,r) for z,x,l,w,r in rows],col,True)
    body([(.313,.038,1.61,1.013,.176),(.425,.028,1.536,.985,.19),
          (.51,-.04,1.39,.951,.188)],WHITE)
    body([(.508,-.04,1.39,.949,.188),(.532,-.05,1.362,.933,.182)],GOLD)
    body([(.532,-.05,1.362,.933,.182),(.789,-.175,1.01,.797,.154)],GLASS)
    for s in (-1,1):
        for x in (-.51,-.2,.25):
            c.rod((x,s*.467,.528),(x-.114,s*.398,.788),.013,STEEL)
        c.profile([(-.875,.397),(-.72,.421),(-.477,.796),(-.582,.796)],s*.423,.092,WHITE)
        c.rod((-.505,s*.466,.551),(.413,s*.466,.551),.009,'ffcf70')
    for y in (-.215,0,.215):
        c.rod((-.716,y,.531),(-.689,y,.778),.018,'ffcf70')
    pad(c,-.216,0,.803,1.382,.97,.079,WHITE,.19)
    pad(c,-.216,0,.848,1.278,.852,.024,TEAK,.153)
    for s in (-1,1):
        pad(c,-.351,s*.368,.898,1,.108,.115,WHITE)
        pad(c,-.488,s*.177,.91,.59,.321,.111,CREAM)
        pad(c,-.694,s*.177,.986,.159,.311,.08,CREAM)
        pad(c,1.006,s*.14,.39,.541,.261,.094,CREAM)
        pad(c,.823,s*.14,.451,.142,.25,.058,CREAM)
    body([(.855,.248,.253,.673,.092),(.987,.22,.221,.608,.105)],WHITE)
    body([(.984,.22,.222,.61,.105),(1.056,.181,.183,.582,.085)],GLASS)
    # Helm wheel faces aft.
    wheel=[(.077,-.14+.056*cos(i*pi/16),.98+.056*sin(i*pi/16)) for i in range(33)]
    tube(c,wheel,.008,NAVY)
    c.rod((.07,-.14,.98),(.204,-.14,.98),.014,STEEL)
    for i in (0,16,24):
        c.rod((.077,-.14,.98),wheel[i],.005,STEEL)
    for i in range(3):
        c.cyl(.182,-.155+i*.15,1.057,.042,.009,NAVY)
        c.cyl(.182,-.155+i*.15,1.063,.032,.006,'49b6c4')
    for i in range(9):
        c.box(-.12,(i-4)*.078,.861,.49,.004,.002,'8a482d')
    for s in (-1,1):
        pad(c,-.324,s*.177,.969,.144,.312,.017,'197887',.014)
        for x in (-.371,-.278):
            c.box(x,s*.177,.978,.012,.304,.003,WHITE)
        pad(c,-1.23,s*.312,.502,.12,.143,.13,'238896',.04)
    for s,col in [(-1,'22e480'),(1,'ff4036')]:
        c.profile([(-.536,.846),(-.395,.846),(-.674,1.186),(-.766,1.186)],s*.36,.07,WHITE)
        c.ball(-.701,s*.392,1.177,.032,col)
    pad(c,-.716,0,1.19,.177,.817,.056,WHITE)
    c.cyl(-.713,0,1.258,.022,.105,STEEL)
    c.cyl(-.713,0,1.305,.081,.056,WHITE)
    c.ball(-.713,0,1.36,.025,'fffde4')
    for x in (-1.08,-.42,.243):
        tube(c,[(x,.493,.319),(x,.59,.353),(x,.628,.243)],.008,ROPE)
        for z,r,h,col in [(.159,.052,.204,NAVY),(.23,.053,.015,WHITE),(.087,.053,.015,WHITE)]:
            c.cyl(x,.628,z,r,h,col)
        for z in (.06,.26):
            c.ball(x,.628,z,.052,NAVY,.027)
    for local,_ in LINES:
        cleat(c,*local)
    return c.geo.finish('East_Yacht',location=BOAT,bevel=0)


def build_east_yacht_marina(collection):
    """Return the fixed quay (including lines) and a separate waterline-pivoted boat."""
    c=primitives(collection)
    finish_material(c,GOLD,.26,.68)
    finish_material(c,WHITE,.22)['Coat Weight'].default_value=.39
    finish_material(c,GLASS,.13,.32)['Coat Weight'].default_value=.72
    for col in ('22e480','ff4036','fffde4','ffcf70',c.HONEY):
        finish_material(c,col,glow=2.4)
    return pier(c),yacht(c)


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    dock,boat=build_east_yacht_marina(sc.collection)
    bpy.context.view_layer.update()
    print('Metres:',tuple(dock.dimensions),tuple(boat.dimensions),flush=True)
    # Reuse the seeded reef, including the submerged shelf, only in this studio scene.
    sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
    import build_city_v11_preview as city
    city.c.group=sc.collection
    city.coastal_foundation([-city.Y+i*.1 for i in range(217)])
    c=primitives(sc.collection)
    c.box(13,0,-.11,7,18,.2,'b1aaa0')
    for i in range(10):
        for j in range(-16,17):
            c.box(16.3-i*.4,j*.416,-.006,.396,.412,.012,('dfd9ca','d6d3c9','e9e3d5')[(i+j)%3])
    c.geo.finish('Studio paving',bevel=.002)
    p=finish_material(c,'20baba',.165)
    p['Transmission Weight'].default_value=.55
    p['IOR'].default_value=1.333
    graph=c.material('20baba').node_tree
    noise=graph.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=5
    noise.inputs['Detail'].default_value=2
    graph.links.new(graph.nodes.new('ShaderNodeTexCoord').outputs['Object'],noise.inputs['Vector'])
    ramp=graph.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color=c.linear('007e92')
    ramp.color_ramp.elements[1].color=c.linear('49dfcf')
    graph.links.new(noise.outputs['Fac'],ramp.inputs[0])
    graph.links.new(ramp.outputs[0],p['Base Color'])
    bump=graph.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.26
    bump.inputs['Distance'].default_value=.029
    graph.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    graph.links.new(bump.outputs['Normal'],p['Normal'])
    c.geo.add([(x,y,WATER) for x,y in [(16.51,-9),(30,-9),(30,9),(16.51,9)]],[(0,1,2,3)],'20baba')
    c.box(20,0,-2.44,26,30,.1,'248f99')
    c.geo.finish('Studio bay',bevel=0)
    sc.world=bpy.data.worlds.new('Coastal sky')
    bg=next(n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND')
    bg.inputs[0].default_value=(.69,.84,1,1)
    bg.inputs[1].default_value=.75
    target=Vector((18.52,.28,.32))

    def aim(data,offset):
        obj=bpy.data.objects.new(data.name,data)
        sc.collection.objects.link(obj)
        obj.location=target+Vector(offset)
        obj.rotation_euler=(-Vector(offset)).to_track_quat('-Z','Y').to_euler()
        return obj

    for name,pos,power,size,tint in [
            ('Sun',(-3,-4,6),680,2.6,(1,.84,.63)),
            ('Sky',(3,4,5),520,3.5,(.83,.93,1))]:
        light=bpy.data.lights.new(name,'AREA')
        light.energy,light.size,light.color=power,size,tint
        aim(light,pos)
    cam=bpy.data.cameras.new('East bay')
    cam.type='ORTHO'
    cam.ortho_scale=6.54
    sc.camera=aim(cam,(-3.32,-8,6.85))
    sc.render.engine='CYCLES'
    sc.cycles.samples=40
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(OUTPUT)
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
