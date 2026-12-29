"""05 城市照明控制塔. Riverfront lighting station, built in final city metres."""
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



def build_building_05(collection):
    """South entrance at X=0. Rows run south to north, odd lamps on the left."""
    c=primitives(collection)
    b,r,ball,ring=c.box,c.rod,c.ball,c.hoop
    cream,stone,white='fff1d5','cdc5b5','fffaf0'
    red,iron,navy,brass='c44029','253840','0c2341','d69940'
    slate,steel,port='344d5a','879998','215473'
    window,lantern,glow,gold,screen='75bbd2','ffe1a6','ffc24d','ff9c14','76e6dd'
    def shader(code):
        return next(n for n in c.material(code).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
    for code in (brass,steel,port,window,lantern):
        p=shader(code)
        p['Roughness'].default_value=.21
        if code in (brass,steel):
            p['Metallic'].default_value=.64
    shader(window)['Alpha'].default_value=.145
    shader(lantern)['Alpha'].default_value=.073
    def emit(code,level):
        p=shader(code)
        p['Emission Color'].default_value=c.linear(code)
        p['Emission Strength'].default_value=level
    for code,power in [(glow,3.4),(gold,1.5),(screen,1.2)]:
        emit(code,power)

    def badge(x,y,z,size,angle=0):
        start=len(c.geo.vertices)
        for radius,depth,col in [(1,.08,iron),(.975,.133,brass),(.85,.16,navy)]:
            r((0,-depth,0),(0,0,0),radius,col,56)
        # Raised bulb, screw threads and radial rays.
        ball(0,-.185,.124,.335,glow,n=28)
        c.profile([(-.16,-.315),(.16,-.315),(.284,-.044),(-.284,-.044)],-.232,.125,glow)
        for i in range(3):
            b(0,-.24,-.382-.092*i,.348-.045*i,.115,.057,white)
        for j in range(7):
            a=-.46+j*(pi+.92)/6
            r((.455*cos(a),-.201,.119+.455*sin(a)),
              (.608*cos(a),-.201,.119+.608*sin(a)),.031,gold)
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    # Limestone architrave, recessed glazing, two threshold steps.
    b(0,0,.012,.944,.94,.024,stone)
    b(0,.063,.048,.844,.742,.048,stone)
    b(0,.075,.436,.753,.647,.752,cream)
    for s in (-1,1):
        b(s*.316,-.279,.434,.178,.142,.724,stone)
        for j in range(6):
            b(s*.316,-.349,.131+j*.117,.174,.018,.114,cream)
        b(s*.395,.057,.433,.037,.688,.724,white)
        b(s*.111,-.267,.405,.217,.017,.66,port)
        b(s*.111,-.284,.242,.183,.007,.282,'41718c')
        for dx in (-.103,.103):
            b(s*.111+dx,-.286,.405,.015,.026,.66,iron)
        for z in (.091,.39,.718):
            b(s*.111,-.286,z,.214,.027,.026,iron)
        r((s*.041,-.31,.305),(s*.041,-.31,.445),.008,brass)
        for z in (.32,.432):
            r((s*.041,-.292,z),(s*.041,-.31,z),.006,brass)
    b(0,-.375,.03,.543,.187,.012,stone)
    b(0,-.348,.054,.489,.151,.036,white)
    b(0,-.329,.759,.544,.28,.039,iron)
    b(0,-.464,.755,.546,.012,.014,brass)
    for x in (-.173,.173):
        c.cyl(x,-.402,.737,.023,.009,glow)
    for z,w,d,h,col in [(.799,.87,.8,.048,stone),(.836,.9,.828,.036,white),
                        (.864,.862,.789,.023,slate)]:
        b(0,.034,z,w,d,h,col)
    badge(0,-.392,.91,.143)
    b(0,-.365,.878,.078,.059,.14,brass)
    # Double-sided blade suspended outside the left portal pier.
    b(-.347,-.4,.681,.023,.132,.019,iron)
    b(-.347,-.414,.646,.013,.016,.068,brass)
    for s in (-1,1):
        badge(-.347,-.413,.566,.056,s*pi/2)

    # Five bank pairs in independently addressable material slots.
    b(.318,-.371,.446,.148,.029,.298,brass)
    b(.318,-.389,.446,.135,.014,.284,navy)
    b(.318,-.398,.566,.09,.006,.009,white)
    relay_names=[]
    for i in range(10):
        name=f'RiverLamp_{i+1:02d}'
        code=f'ff{166+i:02x}24'
        emit(code,2.4)
        c.material(code).name='Relay.'+name
        relay_names.append(name)
        x=.291+.054*(i%2)
        z=.526-.045*(i//2)
        c.shell(x,-.399,z,.048,.012,.029,steel,.98)
        c.shell(x,-.407,z,.039,.013,.019,code,.99)
    # Cable risers and louvered switch cabinet above the herb trough.
    for y in (.108,.181):
        r((.424,y,.103),(.424,y,.476),.01,steel)
        r((.424,y,.474),(.424,y-.18,.474),.01,steel)
        for z in (.205,.339):
            b(.422,y,z,.031,.032,.013,iron)
    b(.426,-.064,.462,.076,.211,.251,slate)
    b(.464,-.064,.462,.004,.194,.232,steel)
    for j in range(5):
        b(.467,-.064,.395+.018*j,.004,.151,.008,iron)
    b(.468,-.064,.531,.003,.082,.025,brass)
    b(.421,-.083,.09,.098,.386,.132,stone)
    b(.423,-.083,.161,.089,.365,.014,'65412a')
    for j in range(15):
        ball(.424,-.247+j*.023,.195+.011*sin(4*j),.039,
             ('517e3f','709940','2e684e')[j%3],.059+.02*cos(j))

    # Tapered masonry courses and deeply framed marine windows.
    def drum(z0,z1,r0,r1,col):
        c.cyl(0,0,(z0+z1)/2,r0,z1-z0,col,r1,n=64)
    drum(.867,.954,.371,.337,cream)
    def radius(z):
        return .33-.073*(z-.95)
    for i in range(5):
        z=.95+i*.28
        drum(z,z+.28,radius(z),radius(z+.28),red if i%2==0 else cream)
        drum(z,z+.013,radius(z)+.005,radius(z)+.005,red if i%2==0 else white)
    for z in (1.36,1.92):
        for j in range(4):
            a=j*pi/2
            def pos(d):
                return (d*sin(a),-d*cos(a),z)
            d=radius(z)
            r(pos(d-.018),pos(d+.017),.087,stone,40)
            r(pos(d+.016),pos(d+.031),.079,iron,40)
            r(pos(d+.031),pos(d+.033),.063,port,40)
            if j%2==0:
                ring(*pos(d+.037),.067,.006,brass,tilt=pi/2)
            b(*pos(d+.035),.124,.008,.009,steel,a)
    # Flared corbels and a continuous gallery with two guard rails.
    def radial(a,rho,z):
        return (rho*sin(a),-rho*cos(a),z)
    for i in range(12):
        a=i*pi/6
        r(radial(a,.216,2.157),radial(a,.408,2.368),.019,iron)
    for z,h,rad,col in [(2.325,.055,.32,cream),(2.376,.055,.463,iron),
                        (2.408,.012,.457,brass),(2.43,.034,.354,cream)]:
        c.cyl(0,0,z,rad,h,col,n=64)
    for i in range(24):
        a=i*pi/12
        r(radial(a,.449,2.409),radial(a,.449,2.61),.0065,iron)
    for z in (2.499,2.609):
        ring(0,0,z,.449,.008,iron)
    # Twelve transparent panes frame the console and interior instrument bank.
    for i in range(12):
        a=i*pi/6
        b(*radial(a,.329,2.697),.178,.009,.5,window,a)
        b(*radial(a+pi/12,.34,2.697),.014,.017,.514,iron,a+pi/12)
    b(0,-.052,2.545,.263,.125,.196,slate)
    b(0,-.052,2.652,.408,.16,.023,brass)
    for i in (-1,0,1):
        x=i*.129
        b(x,-.058,2.693,.018,.022,.065,iron)
        b(x,-.065,2.765,.125,.022,.104,iron)
        b(x,-.078,2.765,.11,.005,.086,'155476')
        for k in range(4):
            h=.017+.009*((k+2*i)%5)
            b(x-.035+k*.023,-.083,2.735+h/2,.014,.006,h,screen if k!=2 else gold)
    for j in range(10):
        b((j-4.5)*.033,-.124,2.668,.019,.013,.008,gold)
    for z,h,rad,col in [(2.943,.023,.357,brass),(2.976,.047,.395,iron),
                        (3.014,.034,.366,cream),(3.049,.039,.269,slate)]:
        c.cyl(0,0,z,rad,h,col,n=64)

    # Stacked prismatic lens rings, bronze glazing bars and ribbed metal cupola.
    for i in range(8):
        a=i*pi/4
        b(*radial(a,.223,3.223),.183,.006,.317,lantern,a)
        r(radial(a+pi/8,.24,3.057),radial(a+pi/8,.24,3.39),.009,iron)
    ball(0,0,3.226,.116,glow,.146,40)
    for j in range(-5,6):
        ring(0,0,3.225+.025*j,.14-.0019*j*j,.011,gold)
    for z in (3.071,3.379):
        ring(0,0,z,.237,.013,brass)
    c.cyl(0,0,3.401,.278,.033,iron,n=64)
    def dome(t):
        return .244*cos(t),3.413+.177*sin(t)
    c.loft([c.ring(0,0,dome(i*.098)[1],dome(i*.098)[0],64) for i in range(17)],slate,True)
    for i in range(12):
        a=i*pi/6
        for j in range(12):
            r(radial(a,*dome(j*.13)),radial(a,*dome((j+1)*.13)),.006,steel)
    drum(3.57,3.624,.051,.023,brass)
    ball(0,0,3.631,.033,brass)
    drum(3.648,3.75,.014,.002,iron)
    obj=c.geo.finish('Building_05',bevel=.0011)
    obj.modifiers[0].use_clamp_overlap=True
    obj['relay_order']=','.join(relay_names)
    return obj

def showcase(details=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_05(sc.collection)
    bpy.context.view_layer.update()
    print('TOWER metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(.947789,1.135935,3.762229)))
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
        ('Tower',(0,.05,2.91),2,.34,(1,.59,.25),(0,-.072,2.62))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Tower')
    cam.type='ORTHO'
    cam.ortho_scale=7.88
    sc.camera=aim(cam,(2.55,-6,2.68),(0,0,1.737))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_05_lamp_tower_v1.png')
    bpy.ops.render.render(write_still=True)
    if details:
        for label,target,width in [('entrance',.524,2.23),('beacon',2.995,3.16)]:
            cam.ortho_scale=width
            sc.camera.location.z=target+.943
            sc.render.filepath=str(c.ART/f'building_05_{label}_detail.png')
            bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase(details="--details" in sys.argv)
