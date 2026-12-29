"""08 萌宠驿站. Collar tags index the pet profile drawers."""
from math import sin, cos, pi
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


def build_building_08(collection):
    """One local mesh, floor at grade, entrance facing -Y."""
    c = primitives(collection)
    b, r, ball, cyl = c.box, c.rod, c.ball, c.cyl
    lettering = lettering_batch(c)
    cream, ivory, oak, wood, maple = 'f6dfb4','fff4d9','b96b36','663623','e2a25b'
    teal, mint, brass, glass = '104c4b','56bbab','e5a43e','b1d4dc'
    ink, pink, ginger, cocoa = '291d21','ff8983','f58a26','93451d'
    tiles = ('b64c30','c75433','dc7043','cb5d38','c05135')
    tags = ('16ac99','ef4845','477bd5')
    for code in (brass, glass, ink):
        p = next(n for n in c.material(code).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value = .22
        if code == glass:
            p['Alpha'].default_value = .05
        elif code == brass:
            p['Metallic'].default_value = .72

    def oval(x,y,z,w,d,h,col,angle=0):
        # Ellipsoid with a tilt in the sign plane.
        start = len(c.geo.vertices)
        ball(0,0,0,1,col,n=20)
        for i in range(start,len(c.geo.vertices)):
            u,v,t = c.geo.vertices[i]
            c.geo.vertices[i] = (x+w*u*cos(angle)-h*t*sin(angle),y+d*v,
                                 z+w*u*sin(angle)+h*t*cos(angle))

    def paw(x,y,z,s,col):
        for side in (-1,1):
            oval(x+side*.21*s,y,z-.31*s,.33*s,.11*s,.29*s,col,side*.4)
            for u,t,a in ((.57,.16,.46),(.21,.46,.16)):
                oval(x+side*u*s,y,z+t*s,.17*s,.1*s,.24*s,col,-side*a)
        oval(x,y,z-.21*s,.35*s,.12*s,.33*s,col)

    def disc(x,y,z,radius,col,depth=.014):
        r((x,y,z),(x,y+depth,z),radius,col,48)

    def pot(x,y,z,s):
        cyl(x,y,z+.45*s,.53*s,.9*s,tiles[2],.72*s)
        cyl(x,y,z+.9*s,.77*s,.15*s,ivory)
        cyl(x,y,z+.98*s,.66*s,.03*s,wood)
        for i in range(10):
            a = i*2.4
            oval(x+.39*s*cos(a),y+.39*s*sin(a),z+s*(1.28+.18*sin(i*4)),
                 .23*s,.22*s,(.53+.17*cos(i))*s,c.BEECH[i%4],-.76*cos(a))

    # Plaster shell and east gable with exposed framing.
    b(-.2,.1,.036,1.27,1.07,.072,c.STONE)
    b(-.2,.606,.57,1.26,.056,1.1,cream)
    b(-.8,.37,.57,.06,.52,1.1,cream)
    b(.397,.1,.57,.066,1.07,1.1,cream)
    b(-.2,.1,1.02,1.244,1.066,.23,cream)
    c.loft([[(x,y,z) for y,z in [(-.44,1.1),(.64,1.1),(.1,1.68)]]
            for x in (-.83,.43)],cream)
    for x in (-.83,.43):
        for y in (-.41,.1,.61):
            b(x,y,.568,.053,.06,1.086,wood)
        for z in (.116,.87,1.088):
            b(x,.1,z,.056,1.08,.046,wood)
        for j in range(-2,3):
            h = .57-abs(j)*.158
            b(x,.1+j*.15,1.1+h/2,.034,.031,h,oak)
    for side in (-1,1):
        y = .1+side*.255
        b(.435,y,.61,.024,.312,.383,wood)
        b(.452,y,.61,.014,.265,.331,c.WARM_WIN)
        for dy in (-.05,.05):
            b(.465,y+dy,.61,.018,.015,.34,teal)
        b(.466,y,.66,.018,.27,.017,teal)
        b(.46,y,.414,.087,.361,.034,oak)
        r((.44,y,.88),(.44,.1+side*.48,1.09),.023,wood,4)
    for x in (-.813,.027,.405):
        b(x,-.424,.567,.066,.081,1.09,wood)
    b(-.2,-.45,.994,1.29,.063,.198,cream)

    # Projecting glass bay with uninterrupted sight lines across all three pets.
    b(-.401,-.23,.09,.878,.71,.18,teal)
    for j in range(14):
        b(-.804+j*.062,-.59,.098,.058,.018,.132,mint)
    for z,h,col in ((.025,.05,wood),(.181,.036,oak),(.202,.009,maple),(.896,.045,wood)):
        b(-.401,-.24,z,.91,.754,h,col)
    c.geo.add([(-.828,-.581,.21),(.026,-.581,.21),(.026,-.581,.87),(-.828,-.581,.87)],
              [(0,1,2,3)],glass)
    for x,back in ((-.828,.115),(.026,-.42)):
        b(x,(back-.58)/2,.54,.008,back+.58,.67,glass)
        b(x,-.58,.54,.042,.048,.683,wood)
        b(x,-.606,.54,.019,.008,.674,maple)
    for z in (.219,.866):
        b(-.401,-.59,z,.874,.035,.024,oak)
    for x in (-.682,-.404,-.126):
        cyl(x,-.502,.865,.041,.014,c.HONEY)

    # Each column belongs to one collar. Cards pair a colored key with its value.
    b(-.425,-.192,.471,.79,.19,.468,wood)
    for i,(name,food) in enumerate((('MIO','FISH'),('PIP','BEEF'),('LULU','TUNA'))):
        x = -.685+i*.26
        for j,value in enumerate((str(11+i),food,name)):
            z = .497+j*.084
            b(x,-.299,z,.251,.03,.078,oak if (i+j)%2 else 'c68044')
            b(x,-.318,z,.235,.01,.057,brass)
            b(x,-.325,z,.225,.006,.047,ivory)
            b(x-.077,-.33,z,.067,.006,.046,tags[i])
            lettering(('ID','EAT','PET')[j],x-.077,-.334,z-.009,.026,ivory)
            lettering(': '+value,x+.012,-.33,z-.011,.031,wood)
            disc(x+.091,-.349,z,.015,brass,.021)
        # Biscuit jars with glass shoulders, cork stoppers and painted labels.
        for k in (-1,0,1):
            u = x+.081*k
            h = .083 if k==0 else .065
            cyl(u,-.271,.717+h/2,.033,h,glass)
            for m in range(3):
                cyl(u,-.271,.728+m*.016,.028,.017,(maple,cocoa,ginger)[m])
            cyl(u,-.271,.717+h,.035,.016,brass)
            b(u,-.302,.753,.045,.006,.024,tags[i])
    b(-.425,-.212,.707,.812,.234,.019,maple)

    def pet(x,kind):
        y = -.454
        dog = kind==1
        fur = (ginger,ivory,'fff5e2')[kind]
        dark = '423337'
        oval(x,y,.294,.08,.066,.096,fur)
        oval(x,y-.04,.282,.056,.033,.071,ivory)
        for s in (-1,1):
            oval(x+s*.046,y-.045,.233,.031,.044,.027,ivory)
        cyl(x,y,.337,.076,.024,tags[kind])
        disc(x,-.54,.324,.016,brass)
        oval(x,y,.415,.107,.086,.092,fur)
        for s in (-1,1):
            patch = dark if s<0 else ginger
            if dog:
                oval(x+s*.095,y-.006,.408,.038,.06,.078,'b96b36',s*.23)
            else:
                col = patch if kind==2 else ginger
                for scale,v,color in ((1,y,col),(.59,y-.037,pink)):
                    pts = [(x+s*(.068+scale*u),.487+scale*t)
                           for u,t in ((-.045,-.023),(.035,-.04),(.023,.064))]
                    c.profile(pts[::s],v,.069*scale,color)
                if kind==2:
                    oval(x+s*.06,y-.034,.46,.043,.042,.042,patch)
            oval(x+s*.044,y-.079,.42,.012,.009,.016,ink)
            ball(x+s*.044+.003,y-.087,.426,.004,ivory)
            oval(x+s*.067,y-.066,.395,.013,.006,.006,pink)
            oval(x+s*.015,y-.081,.389,.022,.013,.017,ivory)
        if kind==0:
            for j in (-1,0,1):
                oval(x+j*.024,y-.064,.474,.007,.006,.021,cocoa,j*.23)
        if dog:
            oval(x,y-.09,.372,.011,.006,.014,pink)
        oval(x,y-.096,.397,.013,.008,.009,ink if dog else cocoa)
    for i in range(3):
        pet(-.677+.261*i,i)

    # Oak door, inset hinged pet flap, fanlight and caged porch lamp.
    b(.215,-.499,.032,.367,.239,.064,c.PAVE_WARM)
    b(.215,-.429,.48,.326,.05,.835,wood)
    for i in range(6):
        b(.09+i*.05,-.46,.473,.048,.019,.79,oak)
    b(.215,-.475,.641,.259,.02,.376,wood)
    b(.215,-.489,.641,.221,.012,.337,c.WARM_WIN)
    b(.215,-.501,.641,.014,.015,.35,oak)
    b(.215,-.503,.697,.232,.015,.018,oak)
    for w,h,y,col in ((.205,.208,-.478,wood),(.178,.181,-.49,brass),(.155,.159,-.503,teal)):
        b(.215,y,.198,w,.017,h,col)
    b(.215,-.518,.272,.17,.019,.019,brass)
    paw(.215,-.518,.193,.054,mint)
    ball(.333,-.5,.396,.026,brass)
    r((.412,-.43,.866),(.412,-.576,.866),.01,brass)
    cyl(.412,-.555,.771,.045,.119,c.HONEY,n=8)
    cyl(.412,-.555,.845,.071,.051,brass,.018,8)
    cyl(.412,-.555,.706,.051,.017,wood)
    for j in range(4):
        a = j*pi/2+pi/4
        cyl(.412+.046*cos(a),-.555+.046*sin(a),.766,.005,.122,brass)

    # Raised enamel fascia, brass pinstripe and paw seal.
    for y,w,h,col in ((-.534,1.332,.196,wood),(-.618,1.276,.172,brass),(-.63,1.257,.152,teal)):
        b(-.197,y,1.001,w,.163 if col==wood else .016,h,col)
    lettering('萌宠驿站',-.122,-.641,1.001,.126,ivory,width=.72)
    for x in (-.777,.352):
        for z in (.951,1.051):
            ball(x,-.642,z,.008,brass)
    disc(-.612,-.66,1.004,.109,brass,.035)
    disc(-.612,-.667,1.004,.095,teal)
    paw(-.612,-.675,1.004,.101,brass)
    for x in (-.425,.225):
        b(x,-.644,1,.068,.006,.005,brass)

    # Staggered courses overlap at the nose. The dormer cheeks bury the cut ends.
    for s in (-1,1):
        def slope(left,right,a,d,lift,h,col):
            section = [(a,lift),(d,lift),(d,lift+h),(a,lift+h)]
            c.loft([[(x,.1+s*t,1.751-t+dz) for t,dz in section[::s]]
                    for x in (left,right)],col)
        slope(-.909,.509,0,.627,-.046,.045,wood)
        for j in range(9):
            for i in range(14):
                x = -.917+(i-.5*(j%2))*.11
                left,right = max(-.916,x),min(.516,x+.107)
                if right-left>.01:
                    slope(left,right,j*.069,j*.069+.081,.018-.002*j,.024,
                          tiles[(i*3+j*j+i*j)%5])
        b(-.2,.1+s*.623,1.102,1.438,.038,.051,oak)
    for i in range(13):
        x = -.916+.11*i
        r((x,.1,1.771),(x+.108,.1,1.771),.049,tiles[i%5],16)

    # Cat-head dormer with inset maple ears, circular sash and bell pull.
    x = -.213
    b(x,-.159,1.461,.472,.4,.437,wood)
    silhouette = [(-.246,1.222),(.246,1.222),(.246,1.595),(.222,1.853),
                  (.087,1.724),(-.087,1.724),(-.222,1.853),(-.246,1.595)]
    c.profile([(x+u,z) for u,z in silhouette],-.396,.089,wood)
    c.profile([(x+.91*u,1.52+.91*(z-1.52)) for u,z in silhouette],-.448,.025,maple)
    for s in (-1,1):
        c.profile([(x+s*u,z) for u,z in ((.128,1.68),(.198,1.638),(.19,1.772))[::s]],
                  -.465,.014,tiles[1])
    for y,radius,col in ((-.476,.196,wood),(-.49,.174,mint),(-.501,.15,c.WARM_WIN)):
        disc(x,y,1.502,radius,col,.022)
    for a in range(8):
        u,v = .15*cos(a*pi/4),.15*sin(a*pi/4)
        r((x,-.508,1.502),(x+u,-.508,1.502+v),.006,oak)
    disc(x,-.519,1.502,.108,brass)
    disc(x,-.524,1.502,.1,teal)
    paw(x,-.531,1.504,.108,ivory)
    b(x,-.459,1.29,.54,.155,.035,wood)
    b(x,-.475,1.315,.562,.156,.023,oak)
    cyl(x,-.54,1.25,.008,.065,brass)
    ball(x,-.54,1.213,.033,brass,.041)
    cyl(x,-.54,1.19,.051,.04,brass,.03)
    ball(x,-.54,1.163,.013,brass)

    # Planked play deck, two rope posts and a suspended felt toy.
    b(.674,.037,.031,.484,1.366,.062,wood)
    for j in range(17):
        b(.674,-.602+j*.08,.073,.484,.077,.022,oak if j%3 else 'cb834b')
    for u,v,z in ((.746,.197,.439),(.617,.411,.729)):
        cyl(u,v,(z+.084)/2,.039,z-.084,'dab67e')
        for j in range(int((z-.09)/.016)):
            cyl(u,v,.098+j*.016,.041,.006,'b98b53',n=14)
        cyl(u,v,z,.153,.032,wood)
        cyl(u,v,z+.022,.154,.022,mint)
        ball(u,v,z+.037,.135,ivory,.026,24)
    r((.74,.38,.719),(.74,.38,.543),.004,wood)
    ball(.74,.38,.524,.036,tags[1])
    pot(.799,.601,.084,.084)

    # Little gabled sleeping kennel with a piped bolster.
    x = .698
    c.profile([(x-.163,.086),(x+.163,.086),(x+.163,.309),(x,.451),(x-.163,.309)],
              -.101,.31,maple)
    for s in (-1,1):
        c.profile([(x+s*u,z) for u,z in ((0,.44),(.198,.277),(.198,.314),(0,.477))[::s]],
                  -.115,.369,teal)
        c.profile([(x+s*u,z) for u,z in ((0,.443),(.198,.28),(.198,.312),(0,.475))[::s]],
                  -.305,.016,mint)
    for radius,y,col in ((.113,-.27,oak),(.095,-.281,wood)):
        arch = [(x-radius,.102),(x+radius,.102)]
        arch += [(x+radius*cos(j*pi/24),.207+radius*sin(j*pi/24)) for j in range(25)]
        c.profile(arch,y+.008,.016,col)
    oval(x,-.312,.14,.127,.091,.036,'f78662')
    oval(x,-.318,.165,.102,.075,.021,ivory)
    paw(x,-.278,.368,.043,teal)
    b(.762,-.507,.147,.274,.145,.024,maple)
    for u,col in ((.699,teal),(.826,tiles[2])):
        b(u,-.507,.111,.036,.104,.054,wood)
        cyl(u,-.507,.18,.042,.045,col,.059)
        cyl(u,-.507,.204,.049,.004,'71cbdf' if col==teal else wood)
        if col!=teal:
            for j in range(11):
                ball(u+.031*cos(j*2.4),-.507+.03*sin(j*2.4),.21,.009,maple if j%2 else cocoa)
    for s in (-1,1):
        for u in (.46,.58):
            r((u,-.538+s*.075,.089),(u,-.538,.365),.013,wood,6)
    b(.515,-.605,.229,.177,.026,.221,oak)
    b(.515,-.622,.229,.15,.012,.193,teal)
    paw(.515,-.634,.238,.083,ivory)
    r((.419,-.538,.365),(.611,-.538,.365),.013,brass)
    pot(-.783,-.628,0,.13)
    pot(-.618,-.658,0,.084)

    # Keep the full site footprint centered for assembly at either yaw.
    for axis in (0,1):
        coordinates = [v[axis] for v in c.geo.vertices]
        offset = (min(coordinates)+max(coordinates))/2
        for i,point in enumerate(c.geo.vertices):
            v = list(point)
            v[axis] -= offset
            c.geo.vertices[i] = tuple(v)
    obj = c.geo.finish('Building_08',bevel=.0014)
    obj.modifiers[0].use_clamp_overlap = True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_08(sc.collection)
    bpy.context.view_layer.update()
    print('PET STATION metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.848,1.484,1.952)))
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
        ('Pet Station',(-.38,-.49,.84),3,.43,(1,.59,.25),(-.4,-.4,.33))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Pet Station')
    cam.type='ORTHO'
    cam.ortho_scale=4.08
    sc.camera=aim(cam,(1.68,-6,2.14),(0,0,.85))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath="/Users/koen/.gemini/antigravity/brain/2d64a3fe-d305-42c6-b2d8-de85279b1c26/codex_b08_pet_station.png"
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
