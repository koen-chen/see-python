"""16 通讯信号塔. Riverfront broadcast tower and Ch16 station response board."""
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


def build_building_16(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    white,silver,slate,navy='f6f7f3','b7c8d3','354959','102741'
    cobalt,coral,brass,glass='164bb9','ff503c','eda747','8dd5f4'
    cyan,mint,amber,red='3dd9ff','5affbf','ffbb34','ff3922'
    cyl=c.cyl
    for col in (silver,brass,glass,cyan,mint,amber,red):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.21
        if col==glass:p['Alpha'].default_value=.093
        elif col in (silver,brass):p['Metallic'].default_value=.59
        else:
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=2 if col!=red else 4

    def badge(x,y,z,size,angle=0):
        first=len(c.geo.vertices)
        for radius,d,color in [(1,.043,cobalt),(.956,.105,brass),(.877,.133,navy)]:
            r((0,0,0),(0,-d,0),radius,color,64)
        for side in (-1,1):
            r((0,-.183,.082),(.267*side,-.183,-.59),.055,white)
            for j,col in enumerate((cyan,amber,cyan)):
                radius=.271+.193*j
                def arc(i):
                    t=(i/16-.5)*1.72
                    return (side*radius*cos(t),-.206,.146+radius*sin(t))
                for i in range(16):r(arc(i),arc(i+1),.037,col)
                for i in (0,16):ball(*arc(i),.037,col)
        b(0,-.18,-.387,.327,.072,.064,white)
        ball(0,-.201,.146,.123,amber,n=28)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    # Entry terrace and continuous glazing around the relay hall.
    b(0,0,.019,1.32,1.36,.038,'a9b7c0')
    b(0,0,.046,1.303,1.34,.016,'e1e5e4')
    b(0,.081,.078,1.2,1.03,.048,silver)
    b(0,.56,.463,1.16,.055,.722,slate)
    for j in range(3):
        b(0,-.617+.074*j,.062+.016*j,.526,.074,.016,white)
    for s in (-1,1):
        x=s*.12
        b(x,-.42,.432,.238,.014,.66,glass)
        for dx in (-.114,.114):b(x+dx,-.432,.432,.013,.026,.66,slate)
        for z in (.119,.747):b(x,-.434,z,.238,.028,.031,silver)
        for z in (.361,.511):b(s*.034,-.46,z,.012,.035,.013,silver)
        b(s*.034,-.481,.436,.013,.013,.161,brass)
        b(s*.401,-.411,.478,.318,.013,.654,glass)
        b(s*.565,.072,.474,.014,.939,.653,glass)
        for y in (-.397,-.134,.221,.527):
            b(s*.567,y,.467,.023,.024,.71,slate)
        for y in (-.406,.522):
            b(s*.572,y,.47,.061,.06,.741,cobalt)
        for z,col in [(.133,white),(.794,cobalt)]:
            b(s*.407,-.419,z,.326,.042,.061,col)
            b(s*.569,.068,z,.047,.914,.061,col)
        for j in range(4):
            b(s*.593,.381+j*.044,.467,.049,.018,.62,white)
        # Ground-level patch racks and paired planters.
        x=.461*s
        b(x,.059,.351,.164,.251,.494,navy)
        for j in range(11):
            h=.143+.041*j
            b(x,-.072,h,.148,.016,.033,slate)
            b(x-.025,-.082,h,.068,.005,.009,silver)
            for k in range(3):ball(x+.028+.014*k,-.086,h,.0045,(cyan,mint,amber)[(j+k)%3])
        x=.346*s
        b(x,-.553,.123,.136,.159,.138,slate)
        for j in range(15):
            ball(x+.041*cos(2.4*j),-.553+.051*sin(2.4*j),.22,.023,
                 ('20835e','8aba48','408647')[j%3],.057+.018*sin(j))
    b(0,-.42,.784,.516,.051,.043,cobalt)
    b(0,.109,.341,.55,.165,.021,white)
    for x in (-.218,.218):b(x,.118,.221,.026,.122,.23,slate)
    for x in (-.131,.131):
        b(x,.114,.403,.018,.019,.098,silver)
        b(x,.109,.483,.231,.022,.139,navy)
        for j in range(8):
            h=.032+.055*abs(sin(1.14*j))
            b(x-.084+j*.024,.095,.432+h/2,.015,.005,h,mint if j<5 else cyan)

    # Cantilevered entry fascia, projecting flag and live-count terminal.
    b(0,.065,.845,1.259,1.119,.069,white)
    b(0,.065,.894,1.226,1.097,.033,cobalt)
    b(0,.065,.943,1.189,1.058,.066,silver)
    b(0,-.513,.822,.965,.214,.037,slate)
    b(0,-.55,.905,.922,.078,.149,cobalt)
    b(0,-.593,.841,.924,.01,.012,brass)
    lettering('通讯塔',.129,-.595,.911,.105,white,width=.49)
    badge(-.302,-.599,.93,.16)
    b(.578,-.493,.789,.016,.218,.022,slate)
    for s in (-1,1):badge(.578,-.524,.693,.094,s*pi/2)
    x=-.539
    b(x,-.566,.07,.18,.135,.032,slate)
    b(x,-.566,.215,.077,.065,.292,silver)
    b(x,-.571,.424,.207,.068,.311,cobalt)
    b(x,-.609,.421,.196,.013,.292,navy)
    lettering('实时播报',x,-.618,.527,.037,white,width=.173)
    b(x,-.619,.46,.137,.006,.046,'086c65')
    lettering('200 OK',x,-.625,.447,.037,mint)
    for i in range(6):
        h=.024+.064*abs(sin(2*i))
        b(x-.068+i*.027,-.619,.306+h/2,.018,.006,h,cyan if i<4 else amber)

    # Tapered backbone, hollow-looking rib cage and flared support brackets.
    def radial(a,d,h):return (d*cos(a),d*sin(a),h)
    def drum(z,radius,h,col,top=None):
        cyl(0,0,z,radius,h,col,top,n=64)
    drum(1.018,.359,.084,cobalt,.329)
    drum(1.101,.326,.085,white,.25)
    drum(1.58,.225,.89,silver,.113)
    for j in range(12):
        a=j*pi/6
        r(radial(a,.256,1.118),radial(a,.141,1.934),.023,white)
        r(radial(a,.141,1.934),radial(a,.365,2.129),.019,silver)
    for z,d,h,col in [(1.17,.283,.043,cobalt),(1.302,.258,.026,coral),
                      (1.797,.191,.025,cobalt),(1.909,.177,.063,coral)]:
        drum(z,d,h,col)
    drum(2.055,.163,.132,cobalt,.352)
    drum(2.14,.422,.05,white)
    drum(2.183,.439,.041,cobalt)
    drum(2.213,.421,.022,silver)
    # Faceted insulated glass with console banks visible behind the mullions.
    drum(2.384,.12,.347,slate)
    for j in range(16):
        a=2*pi*j/16
        b(*radial(a,.352,2.393),.012,.14,.345,glass,a)
        b(*radial(a+pi/16,.359,2.393),.017,.017,.352,slate,a)
        b(*radial(a,.207,2.307),.094,.079,.155,navy,a)
        for k in range(4):
            b(*radial(a,.256,2.263+k*.03),.005,.048,.008,cyan if k%2 else mint,a)
    for h in (2.24,2.542):c.hoop(0,0,h,.333,.009,cyan)
    drum(2.572,.424,.043,white)
    drum(2.608,.414,.035,cobalt)
    drum(2.656,.388,.064,silver,.299)

    # Thin rail along the existing gallery deck.
    for h,t in ((2.277,.004),(2.335,.007)):
        c.hoop(0,0,h,.407,t,silver)
    for j in range(16):
        a=(j+.5)*pi/8
        r(radial(a,.407,2.219),radial(a,.407,2.335),.005,slate)

    def dish(mount,a):
        # Parabolic reflector in a tilted local coordinate frame.
        axis=Vector(radial(a,cos(.39),sin(.39)))
        across=Vector(radial(a+pi/2,1,0))
        up=axis.cross(across)
        origin=Vector(radial(mount,.49,2.377))
        def point(u,v,d):
            return tuple(origin+u*across+v*up+d*axis)
        def ring(radius,depth):
            return [point(radius*cos(j*pi/24),radius*sin(j*pi/24),depth) for j in range(48)]
        # Support each reflector outside the gallery railing.
        foot=radial(mount,.47,2.182)
        r(radial(mount,.419,2.182),foot,.018,silver)
        r(foot,point(0,0,-.035),.015,slate)
        r(point(0,0,-.052),point(0,0,0),.046,silver,24)
        rows=[ring(.149*k/10,.046*(k/10)**2) for k in range(1,11)]
        rows.extend(ring(.149*k/10,.046*(k/10)**2-.011) for k in range(10,0,-1))
        c.loft(rows,white,True)
        for j in range(3):
            t=j*2*pi/3+pi/2
            r(point(.136*cos(t),.136*sin(t),.04),point(0,0,.139),.0045,silver)
        r(point(0,0,.115),point(0,0,.164),.022,coral,24)
        r(point(0,0,.163),point(0,0,.17),.014,white,20)
    # Diametrically opposed mounts, with each feed angled toward the front.
    flank=pi/12
    dish(flank,flank-pi/6)
    dish(flank+pi,flank+pi+pi/6)

    # Sector arrays, signal-coral spire and aviation lens.
    drum(2.719,.202,.075,white,.132)
    drum(2.868,.069,.308,slate)
    for j in range(6):
        a=j*pi/3
        for z in (2.782,2.945):
            r(radial(a,.052,z),radial(a,.212,z),.01,silver)
        b(*radial(a,.217,2.874),.046,.093,.306,white,a)
        b(*radial(a,.241,2.753),.006,.091,.015,cobalt,a)
        b(*radial(a,.215,3.029),.046,.093,.007,silver,a)
    drum(3.015,.11,.087,cobalt,.081)
    for j in range(6):
        drum(3.091+j*.071,.067-j*.009,.071,coral if j%2==0 else white,.058-j*.009)
    drum(3.497,.026,.031,slate)
    ball(0,0,3.524,.028,red,.038,24)

    # station_board.py caches on success and reads old values only on timeout.
    board_start=len(c.geo.vertices)
    b(0,.498,.451,1.066,.05,.654,silver)
    b(0,.465,.451,1.046,.021,.632,navy)
    lettering('网络通信 · HTTP API',0,.449,.706,.065,white,width=.866)
    b(-.32,.445,.484,.33,.012,.118,cobalt)
    lettering('GET /stations',-.32,.434,.465,.053,white)
    b(-.112,.439,.484,.089,.006,.005,cyan)
    b(-.069,.439,.484,.005,.006,.229,cyan)
    for j,(status,label,col) in enumerate([('200 OK','正常响应',mint),('503','服务异常',amber),('请求超时','读取缓存',cyan)]):
        z=.598-j*.114
        b(-.042,.439,z,.055,.006,.005,cyan)
        for s in (-1,1):r((-.012,.439,z),(-.026,.439,z+.012*s),.003,cyan)
        b(.242,.448,z,.477,.009,.093,'1c425b')
        if j==2:
            lettering(status,.114,.439,z,.04,col,width=.179)
            for a,d in [((.422,-.001),(.436,-.016)),((.436,-.016),(.463,.017))]:
                r((a[0],.436,z+a[1]),(d[0],.436,z+d[1]),.004,mint)
        else:lettering(status,.114,.439,z-.017,.05,col)
        lettering(label,.317,.439,z,.041,white,width=.187)
    for j,(name,count,stamp) in enumerate([('北站',5,'实时 08:30'),('西站',0,'实时 08:30'),('南站',2,'缓存 08:15')]):
        x=(j-1)*.332
        b(x,.445,.235,.308,.012,.14,'15445a' if j<2 else '684323')
        lettering(f'{name}  {count} 辆',x,.434,.265,.046,white,width=.259)
        lettering(stamp,x,.434,.204,.035,cyan if j<2 else amber,width=.261)
    obj=c.geo.finish('Building_16',bevel=.0013)
    obj['board_start']=board_start
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_16(sc.collection)
    bpy.context.view_layer.update()
    print('Telecom metres',tuple(obj.dimensions),flush=True)
    assert all(abs(a-b)<.00001 for a,b in zip(obj.dimensions,(1.32,1.36,3.562)))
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
        ('Racks',(0,0,2.53),1.8,.66,(.55,.81,1),(0,0,2.21)),
        ('Telecom',(.04,-.03,.78),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Telecom')
    cam.type='ORTHO'
    cam.ortho_scale=7.47
    sc.camera=aim(cam,(1.55,-6,3.243),(0,0,1.6))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_16_comm_tower_v3.png')
    bpy.ops.render.render(write_still=True)
    cam.ortho_scale=2.95
    target=Vector((0,0,2.806))
    direction=Vector((1.608,-6,1.08))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_16_pod_detail_v3.png')
    bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    showcase()
