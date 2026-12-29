"""06 长途汽车站. Autonomous shuttle terminal at final city scale."""
from math import sin,cos,pi
from pathlib import Path
import sys
import bpy
from mathutils import Vector

if __package__:
    from .b01_bakery import primitives
else:
    sys.path.insert(0,str(Path(__file__).resolve().parent))
    from b01_bakery import primitives


def build_building_06(collection):
    """V12 terminal in metres. Platform at grade, main entrance on local -Y."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    navy,iron,silver,roof='0c2441','314557','aebdc9','dde5eb'
    yellow,white,stone='ffbb05','f9faf6','d8d8d1'
    oak,wood='d59750','92542c'
    glass,sky,warm='97daee','50a6cb','fff1bf'
    routes=['fc5639','0daa82','2680dc','ffc11d']
    mint,amber='66ffd8','ffb335'
    for code in (silver,roof,glass,sky,mint,amber,warm):
        p=next(n for n in c.material(code).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.22 if code!=roof else .39
        if code in (silver,roof):
            p['Metallic'].default_value=.55 if code==silver else .23
        if code in (glass,sky):
            p['Alpha'].default_value=.058 if code==glass else .58
        if code in (mint,amber,warm):
            p['Emission Color'].default_value=c.linear(code)
            p['Emission Strength'].default_value=1.65

    def bus_badge(x,y,z,size,angle=0):
        start=len(c.geo.vertices)
        for rad,thick,col in [(1,.075,iron),(.971,.136,yellow),(.85,.157,navy)]:
            r((0,-thick,0),(0,0,0),rad,col,64)
        for s in (-1,1):
            b(s*.325,-.203,-.522,.176,.087,.218,white)
            b(s*.547,-.201,.145,.119,.082,.202,yellow)
            b(s*.482,-.19,.245,.148,.061,.055,white)
        c.profile([(-.46,-.453),(.46,-.453),(.494,-.38),(.494,.384),
                   (.442,.494),(.316,.549),(-.316,.549),(-.442,.494),
                   (-.494,.384),(-.494,-.38)],-.211,.11,yellow)
        c.profile([(-.412,-.102),(.412,-.102),(.412,.231),(.372,.286),
                   (-.372,.286),(-.412,.231)],-.275,.029,navy)
        b(0,-.297,.094,.033,.02,.393,silver)
        b(0,-.278,.414,.457,.032,.093,navy)
        b(0,-.281,-.308,.283,.036,.065,iron)
        for s in (-1,1):
            r((s*.319,-.315,-.278),(s*.319,-.262,-.278),.079,warm,24)
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+w*size)

    # Low concrete apron with tactile paving at the boarding edge.
    b(0,0,.028,1.84,1.90,.056,'b6bdbe')
    for i in range(10):
        for j in range(10):
            b((i-4.5)*.183,(j-4.5)*.189,.062,.181,.187,.012,stone)
    b(0,-.891,.069,1.815,.049,.004,yellow)
    for i in range(64):
        for j in (-1,1):
            c.cyl((i-31.5)*.028,-.891+.011*j,.072,.004,.003,'e89b11',n=8)

    # Elliptical vault. Each transverse rib shares the shell's exact profile.
    def arc(a,y,d=0):
        return ((.824+d)*sin(a),y,1.052+(.619+d)*cos(a))
    def sweep(y0,y1,a0,a1,d0,d1,col):
        n=max(2,round((a1-a0)*26))
        c.loft([[arc(a0+(a1-a0)*j/n,y,d) for y,d in
                 [(y0,d0),(y1,d0),(y1,d1),(y0,d1)]] for j in range(n+1)],col,True)
    for s in (-1,1):
        sweep(-.457,.874,*sorted([s*.323,s*pi/2]),0,.026,roof)
        sweep(-.46,.88,*sorted([s*.319,s*.35]),.02,.054,iron)
        b(s*.844,.204,1.042,.067,1.36,.062,iron)
        b(s*.878,.204,1.043,.012,1.355,.036,yellow)
        for j in range(4):
            a=s*(.54+.263*j)
            sweep(-.46,.875,a-.006,a+.006,.025,.034,silver)
    sweep(-.457,.874,-.323,.323,.013,.034,sky)
    for i in range(7):
        y=-.448+i*.218
        sweep(y-.018,y+.018,-pi/2,pi/2,-.042,.047,silver)
        if i in (0,6):
            sweep(y-.03,y+.03,-pi/2,pi/2,.043,.072,yellow)
        if i:
            for s in (-1,1):
                b(s*.799,y,.557,.048,.038,.981,silver)
                b(s*.799,y,.13,.068,.061,.124,iron)
                r((s*.795,y,.854),(s*.682,y,1.319),.015,iron)
    # Glazed fanlights with fine radial mullions.
    for y in (-.349,.823):
        c.profile([arc(a,y)[::2] for a in [pi/2-i*pi/64 for i in range(65)]],y,.012,glass)
        for j in range(-4,5):
            r((0,y,1.05),arc(j*.304,y,-.01),.009,silver)
        b(0,y,1.045,1.654,.047,.048,iron)
    for x in (-.092,.092):
        b(x,-.399,1.312,.028,.113,.49,iron)
    bus_badge(0,-.463,1.365,.241)

    # Full-height side glazing, automatic sliders and overhead sensor.
    for s in (-1,1):
        b(s*.775,.234,.548,.01,1.175,.956,glass)
        for z,h in [(.116,.096),(.804,.023),(.998,.041)]:
            b(s*.782,.234,z,.023,1.175,h,iron)
        b(s*.52,-.341,.551,.525,.011,.965,glass)
        for xx in (.263,.536,.778):
            b(s*xx,-.353,.553,.023,.034,.975,iron)
        b(s*.52,-.352,.116,.508,.029,.094,iron)
        b(s*.125,-.375,.398,.244,.011,.66,glass)
        for dx in (-.118,.118):
            b(s*.125+dx,-.38,.398,.012,.021,.66,iron)
        for z,col,h in [(.083,silver,.026),(.362,yellow,.019),(.713,iron,.025)]:
            b(s*.125,-.387,z,.244,.014,h,col)
    b(0,-.352,.892,.51,.009,.256,glass)
    b(0,-.374,.746,.592,.067,.051,iron)
    b(0,-.414,.745,.139,.016,.026,navy)
    ball(0,-.428,.744,.009,mint)
    b(0,-.352,.755,1.55,.03,.021,silver)
    b(0,-.39,.071,.511,.055,.006,silver)

    # Rear route diagram. Stations and transfer rings are raised off the panel.
    b(0,.834,.55,1.545,.036,.964,'efe7d6')
    b(-.104,.806,.648,1.156,.027,.565,iron)
    b(-.104,.787,.648,1.121,.016,.527,white)
    b(-.104,.773,.864,1.119,.015,.085,navy)
    for i,col in enumerate(routes):
        b(-.578+i*.122,.76,.864,.091,.013,.024,col)
    for j,(col,pts) in enumerate(zip(routes,[
            [(-.61,.718),(-.35,.718),(-.19,.558),(.38,.558)],
            [(-.609,.47),(-.35,.47),(-.1,.72),(.37,.72)],
            [(-.44,.796),(-.44,.61),(.117,.61),(.31,.417)],
            [(-.097,.425),(-.097,.658),(.038,.793)]])):
        for (x,z),(u,v) in zip(pts,pts[1:]):
            r((x,.757-j*.004,z),(u,.757-j*.004,v),.012,col)
            for t in (0,.5,1):
                xx,zz=x+t*(u-x),z+t*(v-z)
                r((xx,.726,zz),(xx,.756,zz),.019,navy,16)
                r((xx,.722,zz),(xx,.728,zz),.011,white,16)

    def bench(x,y,width):
        for s in (-1,1):
            xx=x+s*width*.363
            b(xx,y,.144,.025,.112,.151,iron)
            r((xx,y+.045,.182),(xx,y+.077,.348),.011,silver)
        for j in range(4):
            b(x,y-.051+j*.034,.221,width,.03,.023,oak)
        for j in range(3):
            b(x,y+.071,.278+j*.036,width,.022,.03,oak)
        b(x,y,.198,width,.069,.018,wood)
    bench(-.288,.505,.74)
    bench(-.423,.087,.549)
    bench(.473,-.556,.401)
    # Staffed glass ticket booth.
    b(.504,.285,.199,.442,.398,.262,iron)
    b(.504,.271,.335,.479,.47,.029,oak)
    b(.504,.119,.562,.436,.01,.416,glass)
    b(.504,.284,.779,.478,.407,.04,yellow)
    for s in (-1,1):
        b(.504+s*.211,.124,.551,.022,.024,.434,iron)
        x=.504+s*.092
        b(x,.218,.388,.018,.031,.084,iron)
        b(x,.213,.476,.16,.023,.112,navy)
        for j in range(5):
            h=.024+.011*((j+int(s))%5)
            b(x-.056+j*.028,.199,.441+h/2,.018,.005,h,mint if j!=2 else amber)
    for s in (-1,1):
        b(s*.566,.237,1.106,.038,1.025,.024,warm)
        for y in (-.23,.206,.642):
            r((s*.566,y,1.118),(s*.566,y,1.485),.005,iron)

    # Cantilevered laminated glass canopy, edge beam and V stays.
    b(0,-.626,.951,1.692,.557,.016,glass)
    for j in range(-3,4):
        b(j*.278,-.621,.957,.019,.563,.033,silver)
    for s in (-1,1):
        x=s*.748
        c.cyl(x,-.754,.482,.021,.828,iron)
        c.cyl(x,-.754,.125,.036,.114,silver)
        for y in (-.894,-.514):
            r((x,-.754,.758),(x,y,.939),.014,iron)
        b(x,-.625,.929,.043,.571,.028,iron)
    b(0,-.898,.951,1.715,.033,.055,iron)
    b(0,-.919,.957,1.718,.013,.032,yellow)
    for x in (-.618,-.174):
        b(x,-.749,.872,.012,.014,.152,iron)
    b(-.396,-.749,.747,.584,.048,.209,navy)
    for i,col in enumerate(routes):
        z=.814-i*.044
        b(-.626,-.775,z,.075,.007,.025,col)
        for j,length in enumerate((.103,.056,.074,.035)):
            b(-.566+(.124,.246,.346,.421)[j],-.776,z,length,.006,.01,
              mint if j==3 and i!=1 else amber)
        for k in range(3):
            b(-.55+.016*k,-.776,z,.008,.006,.017,white)
    for y in (-.729,-.599):
        b(.843,y,.882,.015,.015,.153,iron)
    for s in (-1,1):
        bus_badge(.843,-.664,.709,.127,s*pi/2)
    # Contactless card kiosk with reader, receipt slot and screen.
    x=-.497
    b(x,-.58,.087,.196,.138,.038,iron)
    b(x,-.58,.327,.174,.11,.482,yellow)
    b(x,-.639,.384,.154,.016,.318,navy)
    b(x,-.649,.448,.133,.007,.14,'247aae')
    for i,col in enumerate((white,mint,amber)):
        b(x,-.654,.481-i*.034,.093,.005,.014,col)
    b(x,-.661,.331,.102,.041,.038,iron)
    b(x,-.683,.331,.067,.006,.008,mint)
    b(x,-.652,.266,.096,.011,.013,silver)
    # Charging post and looped cable on the curbside flank.
    b(.826,-.472,.321,.121,.129,.506,white)
    b(.826,-.472,.562,.128,.137,.037,yellow)
    b(.826,-.542,.455,.1,.014,.155,navy)
    c.profile([(.814,.402),(.858,.462),(.831,.462),(.84,.511),
               (.795,.446),(.82,.446)],-.553,.007,yellow)
    b(.893,-.469,.459,.021,.098,.11,iron)
    def cable(t):
        return (.907,-.47+.068*cos(t),.437-.248*sin(t))
    for j in range(30):
        r(cable(j*pi/30),cable((j+1)*pi/30),.008,iron)
    b(.899,-.533,.439,.03,.03,.087,iron)
    obj=c.geo.finish('Building_06',bevel=.0012)
    obj.modifiers[0].use_clamp_overlap=True
    return obj

def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_06(sc.collection)
    bpy.context.view_layer.update()
    print('TERMINAL metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.883416,2.342506,1.882568)))
    assert max(abs(a+b) for a,b in zip(obj.bound_box[0][:2],obj.bound_box[6][:2]))<1e-5
    assert abs(obj.bound_box[0][2])<1e-6
    c=primitives(sc.collection)
    c.box(0,0,-.067,2.49,2.462,.104,'c1c6c7')
    for i in range(10):
        for j in range(9):
            c.box((i-4.5)*.245,(j-4)*.269,-.008,.242,.266,.016,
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
        ('Terminal',(.25,-.12,.8),5,.43,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Terminal')
    cam.type='ORTHO'
    cam.ortho_scale=4.66
    sc.camera=aim(cam,(2.55,-6,2.43),(0,0,.77))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_06_bus_terminal_v1.png')
    bpy.ops.render.render(write_still=True)
    if '--hall' in sys.argv:
        # Passenger eye level, looking north through the sliding entrance.
        cam.ortho_scale=1.87
        target=(0,.35,.491)
        sc.camera.location=(-.36,-5,.56)
        sc.camera.rotation_euler=(Vector(target)-sc.camera.location).to_track_quat('-Z','Y').to_euler()
        sc.render.filepath=str(c.ART/'building_06_waiting_hall.png')
        bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
