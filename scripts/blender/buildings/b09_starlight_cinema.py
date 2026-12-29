"""09 星光小影院. A south-facing picture house on Fountain Park."""
from math import acos, cos, pi, sin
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


PLATE = Path('/Users/koen/.gemini/antigravity/brain/2d64a3fe-d305-42c6-b2d8-de85279b1c26/codex_b09_starlight_cinema.png')


def build_building_09(collection):
    """One city mesh, centred at grade, with the box office facing -Y."""
    c = primitives(collection)
    b, r, ball = c.box, c.rod, c.ball
    text = lettering_batch(c)
    cream, ivory, stone = 'f3dfb9', 'fff3d9', 'c9b494'
    navy, teal, wine, red = '10223b', '23505a', '841931', 'd52e28'
    brass, gold, glass = 'd49338', 'ffc744', 'acdbe1'
    orange, jade, lens, bulb, milk = 'ff561c', '03dfac', 'ffed9a', 'ffbf56', 'fff0c1'
    glow = {orange: 1.35, jade: 1.1, lens: 3, bulb: 4, milk: 1.6, gold: .24}
    for code in (*glow, brass, glass, wine, teal):
        p = next(n for n in c.material(code).node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value = .24
        if code in (brass, gold):
            p['Metallic'].default_value = .65
        if code == glass:
            p['Alpha'].default_value = .06
        if code in glow:
            p['Emission Color'].default_value = c.linear(code)
            p['Emission Strength'].default_value = glow[code]

    def star(x, y, z, radius):
        # Folded gold leaf, with a ridge running down each point.
        rim = [(x+radius*k*cos(pi/2+i*pi/5), y, z+radius*k*sin(pi/2+i*pi/5))
               for i in range(10) for k in [1 if i%2 == 0 else .46]]
        for i in range(10):
            c.geo.add([rim[i], rim[(i+1)%10], (x,y-.33*radius,z), (x,y+.14*radius,z)],
                      [(0,1,2), (1,0,3)], gold if i%2 else brass)

    # Auditorium and stepped limestone cornice.
    b(0,.16,.045,1.48,1.28,.09,stone)
    b(0,.16,.091,1.492,1.28,.016,ivory)
    b(0,.18,.442,1.36,.068,.7,wine)
    b(0,.486,.438,1.414,.56,.7,cream)
    b(0,.165,1.035,1.414,1.20,.53,cream)
    for z,w,d,h,col in [(.786,1.468,1.238,.054,teal),(.819,1.48,1.24,.012,brass),
                         (1.288,1.46,1.23,.045,ivory),(1.32,1.486,1.25,.022,brass),
                         (1.355,1.516,1.29,.048,teal),(1.387,1.45,1.21,.016,navy)]:
        b(0,.155,z,w,d,h,col)
    for j in range(-5,6):
        b(j*.123,.27,1.4,.009,.94,.013,teal)

    for s in (-1,1):
        # Glazed lobby returns and a cast film reel on each auditorium wall.
        b(s*.695,-.103,.442,.018,.54,.695,glass)
        b(s*.696,-.103,.2,.064,.54,.21,teal)
        for y in (-.226,.016,.16,.695):
            b(s*.709,y,.437,.035,.026,.68,teal)
            b(s*.728,y,.437,.007,.012,.67,brass)
        for j in range(5):
            y = -.29+j*.207
            b(s*.71,y,1.049,.025,.16,.365,teal)
            b(s*.726,y,1.049,.008,.128,.327,c.WARM_WIN)
            for z in (.956,1.145):
                b(s*.732,y,z,.012,.14,.012,brass)
            b(s*.733,y,1.049,.011,.012,.342,navy)
        for radius,x,col in [(.182,.719,navy),(.158,.73,brass),(.144,.736,gold),(.029,.744,navy)]:
            r((s*.708,.452,.452),(s*x,.452,.452),radius,col,48)
        for j in range(5):
            a = j*2*pi/5
            y,z = .452+.092*cos(a),.452+.092*sin(a)
            r((s*.735,y,z),(s*.74,y,z),.038,navy,20)

        # Fluted piers, tiered capitals and paired opal sconces.
        x = s*.652
        b(x,-.414,.761,.133,.154,1.34,cream)
        for j in range(-2,3):
            c.cyl(x+j*.023,-.491,.79,.009,1.246,brass if abs(j)==2 else ivory)
        for z,w,h,col in [(.165,.151,.134,teal),(.237,.156,.016,brass),
                           (1.416,.153,.035,brass),(1.45,.169,.04,ivory),
                           (1.478,.136,.02,teal)]:
            b(x,-.428,z,w,.176,h,col)
        b(x,-.512,.558,.064,.024,.23,navy)
        c.cyl(x,-.542,.558,.029,.154,c.HONEY)
        for dz in (-.084,.084):
            c.cyl(x,-.542,.558+dz,.036,.022,brass)
        for dx in (-.022,.022):
            b(x+dx,-.562,.558,.005,.006,.156,brass)

        # Double glazed doors, brass kick plates and pull handles.
        x = s*.139
        b(x,-.416,.435,.276,.01,.665,glass)
        for dx in (-.132,.132):
            b(x+dx,-.424,.435,.015,.032,.671,teal)
        for z in (.128,.686,.759):
            b(x,-.426,z,.27,.036,.025,brass)
        b(x,-.43,.161,.254,.023,.044,navy)
        r((s*.039,-.471,.341),(s*.039,-.471,.487),.009,brass)
        for z in (.354,.47):
            r((s*.039,-.431,z),(s*.039,-.471,z),.007,brass)
        b(s*.286,-.424,.441,.027,.089,.688,brass)
        b(s*.442,-.424,.72,.295,.073,.108,wine)
        b(s*.442,-.424,.393,.289,.008,.566,glass)

    # A space adventure one-sheet above a numbered seat reservation.
    x = -.442
    b(x,-.439,.435,.29,.055,.664,teal)
    b(x,-.47,.445,.277,.017,.565,brass)
    b(x,-.481,.445,.254,.007,.541,navy)
    r((x,-.488,.607),(x,-.485,.607),.067,orange,40)
    r((x-.094,-.495,.565),(x+.094,-.495,.649),.007,lens)
    for dx,z in [(-.087,.662),(.093,.555),(-.065,.537)]:
        star(x+dx,-.493,z,.016)
    b(x,-.49,.504,.212,.006,.008,milk)
    seat = (3, 5)
    for row in range(1,5):
        for col in range(1,7):
            u,z = x+(col-3.5)*.037,.504-row*.044
            locked = (row,col) == seat
            b(u,-.491,z,.026,.009,.029,bulb if locked else red)
            b(u,-.498,z-.011,.031,.009,.009,lens if locked else 'fc8260')
            if locked:
                c.hoop(u,-.495,z+.012,.009,.003,gold,vertical=True)
                b(u,-.497,z,.004,.004,.009,navy)
    text(str(seat),x-.012,-.492,.221,.083,milk)
    b(x,-.506,.445,.248,.003,.535,glass)

    # Ticket desk and a striped, glass-sided kettle full of popcorn.
    b(.445,-.282,.214,.296,.273,.235,wine)
    for j in range(9):
        b(.321+j*.031,-.422,.215,.008,.012,.201,brass)
    b(.443,-.294,.339,.304,.306,.026,brass)
    b(.443,-.296,.355,.304,.307,.009,c.HONEY)
    b(.439,-.33,.484,.201,.149,.233,glass)
    for dx in (-.098,.098):
        for y in (-.405,-.256):
            b(.439+dx,y,.484,.012,.012,.239,red)
    for z in (.378,.583):
        b(.439,-.33,z,.219,.168,.033,red)
    for j in range(11):
        b(.339+.02*j,-.332,.619,.02,.179,.05,red if j%2 else milk)
    c.cyl(.439,-.33,.544,.055,.047,brass,.068)
    for j in range(64):
        ball(.362+.022*(j%8),-.388+.026*((j//8)%4),.41+.031*(j//32)+.012*sin(j*4),
             .017, (ivory,'ffcc56',c.HONEY)[j%3],n=8)
    b(.416,-.439,.26,.208,.019,.106,brass)
    b(.416,-.451,.26,.194,.009,.092,navy)
    text('售票',.416,-.458,.26,.06,milk,width=.16)
    for j in range(-10,11):
        c.cyl(j*.056,.135,.442,.033,.666,wine if j%2 else 'b72b35')
    for x in (-.15,.15):
        c.cyl(x,-.089,.711,.005,.123,brass)
        c.cyl(x,-.089,.634,.052,.041,brass,.026)
        ball(x,-.089,.603,.036,bulb)

    # Carpet follows each tread, with bound edges and velvet queue ropes.
    for i in range(3):
        y,z = -.744+i*.109,.033*(i+1)
        b(0,y+.003,z/2,.87-.03*i,.106,z,ivory)
        b(0,y,z+.002,.499,.112,.004,wine)
        b(0,y-.054,z-.015,.498,.004,.033,red)
        for s in (-1,1):
            b(s*.231,y,z+.004,.006,.11,.002,gold)
    for s in (-1,1):
        x = s*.292
        for y,z in [(-.744,.033),(-.526,.099)]:
            c.cyl(x,y,z+.013,.044,.026,brass,.023)
            c.cyl(x,y,z+.118,.011,.204,brass)
            ball(x,y,z+.23,.024,gold)
        def rope(t):
            return (x,-.744+.218*t,.232+.066*t-.244*t*(1-t))
        for i in range(16):
            r(rope(i/16),rope((i+1)/16),.012,red)
        x = s*.646
        c.cyl(x,-.636,.075,.069,.15,teal,.096)
        c.cyl(x,-.636,.151,.099,.019,brass)
        ball(x,-.636,.22,.09,c.PINE[1])
        for j in range(24):
            a = j*2.4
            rho = .075*(1-j/29)**.5
            ball(x+rho*cos(a),-.636+rho*sin(a),.191+.0045*j,.036,c.BEECH[j%4],.042,n=8)

    # Stepped shoulders, recessed lantern windows and a central enamel tower.
    for w,h,y,col in [(1.25,1.452,-.394,cream),(.964,1.524,-.42,ivory),
                      (.79,1.59,-.445,cream),(.604,1.658,-.46,ivory),
                      (.423,1.727,-.475,cream),(.244,1.811,-.49,ivory)]:
        b(0,y,(h+1.04)/2,w,.172,h-1.04,col)
        b(0,y,h,w+.012,.184,.016,brass)
    for s in (-1,1):
        x = s*.496
        b(x,-.514,1.276,.181,.038,.354,teal)
        for i in range(-1,2):
            b(x+i*.051,-.536,1.275,.038,.009,.291-.047*i*s,c.WARM_WIN)
        for z in (1.186,1.364):
            b(x,-.544,z,.158,.011,.009,brass)
        for j in range(3):
            h = 1.56-.041*j
            b(s*(.325+.029*j),-.558,(h+1.1)/2,.018,.032,h-1.1,brass)
    for level,(w,h) in enumerate([(.632,1.511),(.503,1.586),(.35,1.648),(.178,1.76)]):
        b(0,-.562-.002*level,(1.075+h)/2,w,.053,h-1.075,navy)
    for i in range(-4,5):
        a = i*.27
        r((.08*sin(a),-.598,1.727-.08*cos(a)),
          (.179*sin(a),-.598,1.727-.179*cos(a)),.005,brass)
    star(0,-.609,1.771,.151)

    # Two friends' watchlists. Repeated films get just one light in the union,
    # shared films occupy the exact lens formed by the two circular arcs.
    left, right = set('AABCD'), set('CDDEEF')
    z, radius, offset = 1.353,.162,.098
    angle = acos(offset/radius)
    arc = [(-offset+radius*cos(t),radius*sin(t)) for t in
           [angle*(i/16-1) for i in range(33)]]
    c.profile([(u,z+v) for u,v in arc+[(-u,-v) for u,v in arc[1:-1]]],-.611,.01,lens)
    for s,col,fill in [(-1,orange,'9b321e'),(1,jade,'006959')]:
        x = s*offset
        r((x,-.602,z),(x,-.585,z),radius,fill,64)
        c.hoop(x,-.608,z,radius,.022,brass,vertical=True)
        c.hoop(x,-.623+.004*s,z,radius,.015,col,vertical=True)
    common = left & right
    for title in sorted(left | right):
        exclusive = left-right if title in left else right-left
        group = common if title in common else exclusive
        x = 0 if title in common else (-.156 if title in left else .156)
        dz = (sorted(group).index(title)-(len(group)-1)/2)*.067
        star(x,-.624,z+dz,.03 if x else .024)

    # Rounded marquee with continuous brass edging and two rows of sockets.
    def canopy(w, front, z, h, col):
        half = w/2
        outline = [(half,-.375),(-half,-.375)]
        for s in (-1,1):
            for i in range(13):
                t = (s-1)*pi/4 + (i/12-1)*pi/2
                outline.append((s*(half-.112)+.112*cos(t),front+.112+.112*sin(t)))
        c.loft([[(x,y,v) for x,y in outline] for v in (z-h/2,z+h/2)],col)

    canopy(1.466,-.747,.935,.294,wine)
    canopy(1.478,-.751,.935,.174,navy)
    for s in (-1,1):
        for dz in (.087,.145):
            canopy(1.504,-.758,.935+s*dz,.014,brass)
        z = .935+s*.116
        for i in range(-13,14):
            ball(i*.047,-.754,z,.015,bulb,n=10)
        for side in (-1,1):
            for i in range(1,5):
                a = i*pi/8
                ball(side*(.621+.119*sin(a)),-.635-.119*cos(a),z,.015,bulb,n=10)
            for i in range(1,4):
                ball(side*.74,-.635+i*.048,z,.015,bulb,n=10)
        star(s*.506,-.759,.935,.069)
        for j in range(3):
            b(s*.379,-.756,.935+.028*(j-1),.098-.027*abs(j-1),.008,.008,gold)
    text('星光小影院',0,-.755,.935,.122,milk,width=.629)
    for j in range(-5,6):
        ball(.113*j,-.68,.783,.021,c.HONEY,.012)
    obj = c.geo.finish('Building_09',bevel=.001)
    obj.modifiers[0].use_clamp_overlap = True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_09(sc.collection)
    bpy.context.view_layer.update()
    print('CINEMA metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.535,1.612,1.936)))
    assert obj.name == 'Building_09' and obj.type == 'MESH'
    assert tuple(obj.location) == (0, 0, 0)
    assert abs(obj.bound_box[0][2]) < 1e-6
    assert max(abs(a+b) for a,b in zip(obj.bound_box[0][:2],obj.bound_box[6][:2])) < 1e-5
    c=primitives(sc.collection)
    c.box(0,0,-.067,2.26,1.948,.104,'c1c6c7')
    for i in range(10):
        for j in range(9):
            c.box((i-4.5)*.222,(j-4)*.212,-.008,.219,.209,.016,
                  ('deded8','deded8','d7d8d3')[(i+2*j)%3])
    c.geo.finish('Studio limestone terrace',bevel=.002)
    c.box(0,0,-.174,200,200,.11,'c6cdd0')
    c.geo.finish('Grey sweep',bevel=0)
    sc.world=bpy.data.worlds.new('Day')
    bg=next(n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND')
    bg.inputs[0].default_value=(.75,.84,1,1)
    bg.inputs[1].default_value=.66
    def aim(data,loc,target):
        ob=bpy.data.objects.new(data.name,data)
        sc.collection.objects.link(ob)
        ob.location=loc
        ob.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
        return ob
    for name,pos,power,size,tint,target in [
        ('Key',(-2,-3,4),410,2.3,(1,.85,.67),(0,0,.6)),
        ('Sky',(3,1,3),245,2.6,(.8,.92,1),(0,0,.6)),
        ('Cinema',(.20,-.20,.733),3,.43,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Cinema')
    cam.type='ORTHO'
    cam.ortho_scale=4.35
    sc.camera=aim(cam,(1.75,-6,2.235),(0,0,.80))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(PLATE)
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
