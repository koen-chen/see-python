"""14 共享单车站. East-facing shared-bike pavilion and Chapter 14 class diagram."""
from math import sin,cos,pi
from pathlib import Path
import sys
import bpy
from mathutils import Vector

if __package__:
    from .b01_bakery import primitives
    from .signage import lettering_batch
else:
    sys.path.insert(0,str(Path(__file__).resolve().parent))
    from b01_bakery import primitives
    from signage import lettering_batch


def build_building_14(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    navy,steel,silver,black='102941','344550','bccbd1','20262e'
    mint,teal,gold,white='65e4bd','009a91','ffb512','fff9ec'
    birch,grain,glass,frost='e9b678','b87138','bdebf0','a3d9db'
    glow,amber,light='36ffc2','ffb000','fff3cb'
    colors=('fa5327','00c7a1','ffbf00','4751c9')
    for col in (silver,glass,frost,glow,amber,light):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.24
        if col==silver:p['Metallic'].default_value=.62
        if col in (glass,frost):p['Alpha'].default_value=.09 if col==glass else .56
        if col in (glow,amber,light):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=1.45

    def place(start,x,y,z,a,scale=1):
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+scale*(u*cos(a)-v*sin(a)),y+scale*(u*sin(a)+v*cos(a)),z+scale*w)

    def bolt(x,y,z,size,col):
        pts=[(-.06,-.59),(.42,.08),(.106,.08),(.26,.55),(-.08,.55),(-.39,-.1),(-.08,-.1)]
        c.profile([(x+size*u,z+size*v) for u,v in pts],y,size*.06,col)

    def icon(x,y,z,size,col,angle=0,badge=False):
        start=len(c.geo.vertices)
        if badge:
            for rad,d,tint in [(1,.05,steel),(.966,.103,gold),(.881,.13,navy)]:
                r((0,0,0),(0,-d,0),rad,tint,64)
            c.hoop(0,-.14,0,.815,.017,mint,vertical=True)
        v=-.194 if badge else -.046
        for u in (-.445,.445):c.hoop(u,v,-.171,.254,.043,white,vertical=True)
        def line(points,tint):
            for a,d in zip(points,points[1:]):
                r((a[0],v-.045,a[1]),(d[0],v-.045,d[1]),.043,tint)
        line([(-.445,-.171),(-.183,.22),(.276,.22),(-.034,-.171),(-.445,-.171)],col)
        line([(-.034,-.171),(-.23,.369)],col)
        line([(-.35,.369),(-.103,.369)],white)
        line([(.445,-.171),(.214,.454),(.076,.454)],col)
        c.profile([(.369,.173),(.563,.173),(.61,.358),(.326,.358)],v-.04,.067,gold)
        place(start,x,y,z,angle,size)

    # Angled parking. The tire contact plane is local z=0 before placement.
    deck=.052
    yaw=pi*.344
    def bicycle(x,y,col,electric):
        start=len(c.geo.vertices)
        rear,front=-.16,.16
        for u in (rear,front):
            c.hoop(u,0,.1,.09,.01,black,vertical=True)
            c.hoop(u,0,.1,.083,.003,silver,vertical=True)
            for j in range(14):
                a=j*pi/7
                r((u,(-1)**j*.006,.1),(u+.082*cos(a),0,.1+.082*sin(a)),.0011,silver,6)
            r((u,-.021,.1),(u,.021,.1),.022 if electric and u==rear else .009,steel,20)
            # Painted mudguards.
            for i in range(12):
                a=.57+i*.183
                r((u+.109*cos(a),0,.1+.109*sin(a)),
                  (u+.109*cos(a+.183),0,.1+.109*sin(a+.183)),.005,col)
        crank=(-.022,0,.092)
        seat=(-.075,0,.244)
        head=(.107,0,.247)
        for side in (-1,1):
            for p in (seat,crank):r((rear,side*.014,.1),p,.0055,col)
            r((front,side*.014,.1),head,.007,col)
        r(crank,seat,.009,col)
        r(crank,(.119,0,.217),.012 if not electric else .019,col)
        r((-.067,0,.224),head,.008,col)
        r((.117,0,.214),(.094,0,.295),.009,col)
        r(seat,(-.086,0,.278),.006,silver)
        r((-.106,0,.281),(-.05,0,.281),.012,black)
        ball(-.096,0,.284,.024,black,.011)
        r((.094,0,.292),(.093,0,.315),.006,silver)
        r((.093,-.065,.315),(.093,.065,.315),.0055,steel)
        for s in (-1,1):
            r((.093,s*.058,.315),(.074,s*.087,.321),.008,black)
            r(crank,(-.022+s*.022,s*.026,.092+s*.018),.003,silver)
            b(-.022+s*.022,s*.031,.092+s*.018,.024,.024,.007,black)
        c.hoop(-.022,-.016,.092,.026,.004,steel,vertical=True)
        for s in (-1,1):r((rear,-.016,.1+s*.009),(-.022,-.016,.092+s*.025),.002,steel)
        # Wire basket and headlamp.
        b(.176,0,.227,.087,.09,.006,steel)
        for h in (.23,.264,.292):
            for s in (-1,1):
                b(.176,s*.045,h,.092,.004,.004,steel)
                b(.176+s*.044,0,h,.004,.091,.004,steel)
        for i in range(5):
            for s in (-1,1):
                b(.132+i*.022,s*.045,.26,.003,.003,.067,steel)
                b(.176+s*.044,(i-2)*.022,.26,.003,.003,.067,steel)
        r((.109,0,.238),(.161,0,.229),.005,steel)
        ball(.222,0,.238,.009,light)
        if electric:
            c.profile([(-.019,.126),(.059,.126),(.082,.203),(-.03,.203)],0,.042,navy)
            for s in (-1,1):bolt(.026,s*.023,.165,.056,amber)
            b(-.162,0,.222,.133,.072,.014,steel)
            b(-.16,0,.239,.124,.064,.022,col)
            for s in (-1,1):r((rear,s*.017,.1),(-.2,s*.031,.219),.004,silver)
        pts=c.geo.vertices[start:]
        dims=tuple(max(p[i] for p in pts)-min(p[i] for p in pts) for i in range(3))
        assert .48<=dims[0]<=.54 and .30<=dims[2]<=.34
        print('Bike L/W/H',tuple(round(d,6) for d in dims),flush=True)
        place(start,x,y,deck,yaw)
        # Side lock sits beside the front hub. The charging post has a shielded contact.
        start=len(c.geo.vertices)
        h=.221 if electric else .159
        b(.16,-.068,h/2,.079,.068,h,steel)
        b(.16,-.068,h,.084,.073,.018,amber if electric else glow)
        b(.16,-.068,h+.017,.086,.073,.015,navy)
        b(.16,-.033,.1,.026,.038,.025,silver)
        if electric:bolt(.16,-.105,.131,.073,gold)
        else:b(.16,-.105,.095,.038,.005,.012,mint)
        place(start,x,y,deck,yaw)

    # Pale paving, inset green cycle strip, and four wheel guides.
    b(0,0,.017,1.66,1.08,.034,'abb5b3')
    b(0,0,.043,1.646,1.066,.018,'e0dfd5')
    b(0,-.439,.053,1.64,.129,.003,'4bc19a')
    for s in (-1,1):
        b(0,-.439+s*.057,.055,1.63,.005,.002,white)
        for i in range(7):
            u=-.713+.223*i
            r((u,-.439+s*.029,.055),(u+.042,-.439,.055),.005,white)
    for i,col in enumerate(colors):
        x=-.396+i*.289
        for s in (-1,1):
            b(x-s*.023*sin(yaw),-.045+s*.023*cos(yaw),.058,.51,.011,.012,silver,yaw)
        bicycle(x,-.045,col,i==3)

    # Laminated timber arches taper into a cantilever beyond the rear posts.
    def height(t):return .883+.047*t+.077*t*t
    for i in range(9):
        x=(i-4)*.198
        rows=[]
        for j in range(21):
            t=j/20
            y=.484-.954*t
            z=height(t)
            rows.append([(x+a,y,z+d) for a,d in [(-.016,-.047),(.016,-.047),(.016,0),(-.016,0)]])
        c.loft(rows,birch)
        if i==8:continue
        rows=[]
        for j in range(21):
            t=j/20
            rows.append([(x+a,.484-.954*t,height(t)+d) for a,d in
                         [(.002,0),(.196,0),(.196,.012),(.002,.012)]])
        c.loft(rows,frost)
    for s in (-1,1):
        x=s*.786
        b(x,.398,.463,.065,.071,.822,birch)
        b(x,.398,.103,.079,.084,.103,steel)
        r((x,.397,.552),(x,-.096,.901),.033,birch)
        for k in range(20):
            t=k/20
            r((s*.809,.484-.954*t,height(t)),(s*.809,.484-.954*(t+.05),height(t+.05)),.012,teal)
        b(s*.332,.448,.461,.04,.055,.817,birch)
        b(s*.39,.452,.445,.754,.012,.761,glass)
        for j in range(7):
            b(s*(.539+j*.035),.422,.465,.019,.038,.789,birch if j%2 else grain)
        b(s*.649,.301,.109,.231,.162,.114,steel)
        for j in range(23):
            ball(s*.649+.087*cos(j*2.4),.3+.054*sin(j*2.4),.189,.024,
                 ('52923e','90bf45','237a61')[j%3],.069+.027*sin(j))
    for y,z in [(.482,.879),(-.47,1.003)]:
        b(0,y,z,1.634,.035,.043,steel)
        b(0,y-.02,z,.982 if y>0 else 1.634,.01,.02,mint)
    b(0,-.454,.922,1.147,.063,.147,navy)
    b(0,-.487,.851,1.146,.011,.013,gold)
    lettering('共享单车站',.154,-.49,.923,.105,white,width=.724)
    icon(-.386,-.49,.948,.164,mint,badge=True)
    b(.768,-.294,.894,.015,.016,.161,steel)
    for s in (-1,1):icon(.768,-.294,.734,.101,mint,s*pi/2,True)

    # Rental terminal with a miniature matrix display and floor pump.
    x=-.693
    b(x,-.196,.075,.189,.151,.046,steel)
    b(x,-.196,.267,.14,.092,.376,teal)
    b(x,-.201,.398,.196,.102,.303,navy)
    b(x,-.201,.55,.201,.105,.014,gold)
    lettering('扫码借车',x,-.257,.507,.036,light,width=.173)
    b(x,-.256,.406,.134,.006,.134,light)
    for i in range(17):
        for j in range(17):
            d=min(max(abs(i-u),abs(j-v)) for u,v in [(2,2),(14,2),(2,14)])
            if d in (0,2) or (d>3 and (i*31+j*13+i*j)%11<5):
                b(x+(i-8)*.007,-.261,.406+(j-8)*.007,.007,.004,.007,navy)
    lettering('可借 4 辆',x,-.257,.293,.032,glow,width=.16)
    pump_start=len(c.geo.vertices)
    x=-.608
    b(x,.013,.065,.143,.086,.026,steel)
    c.cyl(x,.013,.181,.021,.217,gold)
    c.cyl(x,.013,.314,.008,.052,silver)
    b(x,.013,.343,.116,.019,.015,black)
    r((x,-.004,.266),(x,-.027,.266),.025,white)
    r((x,-.029,.266),(x+.011,-.029,.277),.002,black)
    for j in range(18):
        a=pi*j/18
        r((x+.064*sin(a),.013,.166+.089*cos(a)),
          (x+.064*sin(a+pi/18),.013,.166+.089*cos(a+pi/18)),.005,black)

    place(pump_start,-.10944,-.342,.00936,0,.82)

    # Bike is the teaching example. Three independent instances and one subtype.
    board_start=len(c.geo.vertices)
    b(0,.397,.602,1.05,.044,.454,birch)
    b(0,.372,.602,1.022,.015,.432,navy)
    lettering('面向对象 · 类与实例',0,.361,.768,.055,light,width=.827)
    b(0,.358,.674,.352,.012,.077,teal)
    lettering('class Bike',0,.348,.654,.061,white)
    b(0,.354,.619,.006,.005,.034,mint)
    b(0,.354,.599,.503,.005,.006,mint)
    for s,title in [(-1,'普通单车'),(1,'电助力车（继承）')]:
        x=s*.251
        b(x,.354,.584,.006,.005,.024,mint)
        b(x,.357,.486,.469,.009,.174,'20495a')
        lettering(title,x,.346,.542,.042,white,width=.411)
    for i,col in enumerate(colors[:3]):icon(-.402+i*.151,.343,.456,.086,col)
    icon(.171,.343,.456,.086,colors[3])
    b(.331,.335,.449,.094,.013,.063,mint)
    b(.384,.335,.449,.013,.014,.029,mint)
    bolt(.331,.324,.449,.051,navy)
    obj=c.geo.finish('Building_14',bevel=.0013)
    obj['board_start']=board_start
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_14(sc.collection)
    bpy.context.view_layer.update()
    print('Bike metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.673645,1.095883,1.171785)))
    assert max(abs(a+b) for a,b in zip(obj.bound_box[0][:2],obj.bound_box[6][:2]))<1e-5
    assert abs(obj.bound_box[0][2])<1e-6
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
        ('Panel',(0,.145,.76),.85,.55,(1,.61,.26),(0,.505,.55)),
        ('Bike',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Bike')
    cam.type='ORTHO'
    cam.ortho_scale=3.09
    sc.camera=aim(cam,(2.18,-6,2.49),(0,0,.54))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_14_bike_station_v1.png')
    bpy.ops.render.render(write_still=True)
    # Dock-level study, including the pump and illuminated charging port.
    cam.ortho_scale=2.17
    target=Vector((0,.01,.553))
    direction=Vector((1.03,-6,.186))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_14_docks_v1.png')
    bpy.ops.render.render(write_still=True)
    # Isolate the OOP board without slicing solids.
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm,geom=list(bm.verts)[:obj['board_start']],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
    c.box(0,.574,.57,1.6,.058,1.14, 'e6e6dd')
    c.geo.finish('Board backdrop',bevel=0)
    cam.ortho_scale=1.15
    target=Vector((0,.37,.602))
    direction=Vector((0,-6,0))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_14_bikes_detail_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
