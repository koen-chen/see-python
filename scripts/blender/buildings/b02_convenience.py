"""02 智能便利店. Standalone Blender studio or importable parcel mesh."""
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


def build_building_02(collection):
    """One grade-centred shop mesh in metres. Doors open toward local south."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    white,alum,slate,ink='f8f9f4','b7c2c6','30414a','102331'
    green,orange,oak,wood='009755','ff6414','dfa563','ae6b38'
    sign_bg,sign_green,sign_orange='fffff6','008f4c','f2540c'
    glass,lit,cool,pv='95d8e4','fff0c7','dcfaff','133463'
    for col in (glass,lit,cool,pv,alum,sign_bg,sign_green,sign_orange):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.18 if col in (pv,glass) else .39
        if col==glass:
            p['Alpha'].default_value=.055
        if col in (lit,cool):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=2.1
        if col==sign_bg:
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=1.05
        if col in (sign_green,sign_orange):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=0.65
        if col==alum:
            p['Metallic'].default_value=.46

    # Custom raised numerals and shopping bag, drawn in the XZ plane.
    def brand(x,y,z,s,angle=0):
        first=len(c.geo.vertices)
        def relief(points,col):
            c.profile(points,-.010,.022,col)
        relief([(-.047,-.075),(.065,-.075),(.065,-.043),(.004,-.043),
                (.05,.001),(.061,.02),(.061,.048),(.048,.067),(.024,.078),
                (-.012,.078),(-.034,.067),(-.048,.046),(-.049,.028),(-.014,.028),
                (-.009,.04),(.002,.046),(.018,.046),(.026,.037),(.026,.025),
                (.017,.012),(-.047,-.048)],sign_green)
        # Open-top four, a single continuous face with no coplanar joins.
        relief([(.068,-.039),(.132,-.039),(.132,-.075),(.167,-.075),
                (.167,-.039),(.188,-.039),(.188,-.007),(.167,-.007),
                (.167,.075),(.132,.075),(.132,-.007),(.105,-.007),
                (.129,.075),(.094,.075),(.068,-.007)],sign_green)
        relief([(-.211,-.069),(-.084,-.069),(-.092,.025),(-.203,.025)],sign_orange)
        for i in range(16):
            def pt(j):
                return (-.1475+.032*cos(j*pi/16),-.011,.021+.046*sin(j*pi/16))
            r(pt(i),pt(i+1),.009,sign_orange)
        c.profile([(-.147,-.055),(-.138,-.031),(-.116,-.022),(-.138,-.014),
                   (-.147,.009),(-.157,-.014),(-.18,-.022),(-.157,-.031)],-.024,.007,sign_bg)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+s*(u*cos(angle)-v*sin(angle)),
                               y+s*(u*sin(angle)+v*cos(angle)),z+s*w)

    # Tile floor and opaque service core. The northeast recess holds pickup lockers.
    b(0,.097,.016,1.446,1.043,.032,alum)
    for i in range(8):
        for j in range(6):
            b((i-3.5)*.18,.097+(j-2.5)*.173,.034,.178,.171,.006,'ede9db')
    b(0,.595,.434,1.428,.042,.80,white)
    b(-.694,.087,.434,.05,1.02,.80,white)
    b(.533,.385,.434,.06,.456,.80,slate)
    for y in (.17,.583):
        b(.625,y,.432,.19,.047,.80,white)
    for z,h in [(.082,.091),(.746,.176)]:
        b(.625,.376,z,.19,.37,h,white)
    b(.625,.377,.394,.145,.365,.54,ink)
    for i in range(3):
        for j in range(4):
            yy=.259+i*.119
            zz=.192+j*.132
            b(.699,yy,zz,.016,.113,.125,green if i==1 and j==2 else 'e1e8e6')
            b(.709,yy-.034,zz+.028,.005,.026,.009,slate)
    b(.711,.378,.456,.011,.084,.077,ink)
    b(.718,.378,.46,.004,.066,.044,cool)
    b(.719,.378,.421,.005,.055,.006,orange)
    # Transparent corner glazing with kick plates, transoms and door pockets.
    for left,right in [(-.695,-.528),(.008,.34),(.34,.698)]:
        x=(left+right)/2
        b(x,-.391,.434,right-left,.008,.765,glass)
        for z,h in [(.072,.069),(.73,.019),(.814,.028)]:
            b(x,-.397,z,right-left,.032,h,slate)
    for x in (-.695,-.525,.005,.34,.698):
        b(x,-.397,.434,.023,.036,.799,slate)
    b(.698,-.106,.434,.009,.563,.76,glass)
    for z,h in [(.072,.069),(.73,.019),(.814,.028)]:
        b(.698,-.106,z,.036,.563,h,slate)
    for y in (-.112,.144):
        b(.699,y,.434,.032,.02,.79,slate)
    b(-.26,-.392,.769,.506,.008,.104,glass)
    b(-.26,-.42,.708,.603,.059,.049,slate)
    b(-.26,-.456,.715,.162,.027,.032,ink)
    ball(-.26,-.474,.714,.011,'4585a8')
    b(-.26,-.455,.021,.549,.116,.042,alum)
    for x in (-.385,-.135):
        b(x,-.429,.366,.245,.008,.642,glass)
        for side in (-1,1):
            b(x+side*.12,-.431,.365,.01,.018,.647,slate)
        for z,h,col in [(.063,.032,alum),(.678,.014,alum),(.351,.015,green),(.334,.006,orange)]:
            b(x,-.435,z,.244,.014,h,col)
    # Warm timber soffit, recessed downlights and continuous fascia returns.
    b(0,0,.849,1.568,1.24,.049,wood)
    for i in range(31):
        b((i-15)*.05,0,.819,.048,1.23,.014,oak)
    for x in (-.59,-.26,.13,.55):
        for y in (-.521,.073):
            c.cyl(x,y,.808,.031,.009,lit)
    for z,h,col in [(.876,.037,white),(.918,.047,sign_orange),(.96,.038,sign_bg),
                    (1.023,.088,sign_green),(1.083,.032,white)]:
        b(0,.022,z,1.58,1.226,h,col)
    b(-.26,-.575,.989,.563,.041,.264,sign_bg)
    # Inset luminous white light-box field behind the projecting 24h letters.
    b(-.26,-.6003,.983,.54,.01,.225,sign_bg)
    brand(-.246,-.6053,.983,1.08)
    # Two-sided projecting light box suspended from the southeast soffit.
    for y in (-.529,-.397):
        b(.72,y,.77,.014,.014,.107,ink)
    b(.72,-.463,.651,.052,.278,.152,sign_green)
    for side in (-1,1):
        b(.72+side*.029,-.463,.651,.009,.253,.127,sign_bg)
        brand(.72+side*.033,-.463,.651,.536,side*pi/2)

    # Refrigerated back wall and merchandise families.
    goods=['e93233','ffbd21','37a976','2572c9','f57922','f7e5b8','874d93']
    def stock(x,y,z,i,bottle):
        col=goods[i%len(goods)]
        if bottle:
            c.cyl(x,y,z+.033,.016,.066,col,n=10)
            c.cyl(x,y,z+.071,.016,.012,col,.009,n=10)
            c.cyl(x,y,z+.083,.009,.012,white,n=10)
            c.cyl(x,y,z+.036,.0165,.022,white,n=10)
        else:
            b(x,y,z+.034,.039,.05,.068,col)
            b(x,y-.026,z+.038,.026,.003,.014,ivory)
            b(x,y-.026,z+.014,.019,.003,.004,white)
    ivory='fff1cc'
    b(-.085,.504,.402,1.139,.129,.727,slate)
    for k in range(4):
        x=-.506+k*.28
        b(x,.434,.39,.265,.016,.642,'b1d1d0')
        b(x,.382,.749,.27,.112,.039,cool)
        b(x,.322,.394,.264,.006,.635,glass)
        for j in range(5):
            z=.09+j*.124
            b(x,.385,z,.267,.114,.014,white)
            b(x,.331,z-.008,.263,.009,.006,cool)
            for i in range(5):
                stock(x+(i-2)*.049,.376,z+.007,2*k+j+i//3,j>=2)
        b(x-.134,.317,.391,.012,.018,.676,slate)
        b(x+.107,.307,.412,.009,.012,.128,alum)
    for k,x in enumerate((-.406,.252)):
        start=len(c.geo.vertices)
        y=.119
        b(x,y+.072,.232,.48,.019,.39,oak)
        for j in range(3):
            z=.078+j*.123
            b(x,y,z,.498,.167,.018,oak)
            b(x,y-.086,z,.493,.008,.013,white)
            for i in range(9):
                stock(x+(i-4)*.052,y-.04,z+.009,i//2+j+3*k,j==1)
        if k==0:
            # Face the short aisle, keeping a clear line from door to coolers.
            for n in range(start,len(c.geo.vertices)):
                u,v,w=c.geo.vertices[n]
                c.geo.vertices[n]=(-.579-(v-y),.035+(u-x),w)
    # Self checkout with customer display, scanner glass and status indicator.
    b(.18,-.204,.14,.267,.203,.208,wood)
    for i in range(13):
        b(.18+(i-6)*.02,-.309,.145,.018,.016,.206,oak)
    b(.18,-.204,.258,.29,.22,.024,white)
    b(.117,-.245,.272,.106,.082,.006,ink)
    b(.117,-.245,.276,.08,.004,.003,'ff3933')
    b(.23,-.194,.311,.027,.026,.09,slate)
    b(.23,-.205,.39,.157,.026,.119,ink)
    b(.23,-.219,.39,.14,.004,.1,'235467')
    for j in range(3):
        b(.212,-.222,.414-j*.02,.079-.011*j,.002,.008,cool)
    b(.267,-.222,.36,.047,.002,.014,green)

    # Separated recycling apertures and a low corner planting trough.
    for x,col in [(-.699,green),(-.59,orange)]:
        b(x,-.511,.119,.105,.135,.238,'d4ddde')
        b(x,-.511,.244,.106,.137,.017,col)
        b(x,-.511,.253,.067,.052,.006,ink)
        b(x,-.58,.176,.077,.004,.028,col)
    b(.472,-.524,.064,.335,.145,.128,white)
    b(.472,-.524,.13,.306,.12,.009,wood)
    for i in range(13):
        x=.335+i*.023
        for j in range(3):
            a=i*2.4+j*2.09
            tip=(x+.036*cos(a),-.524+.051*sin(a),.207+.049*sin(3*i+j))
            r((x,-.524,.132),tip,.009,'26704b')
            ball(*tip,.023,('33854c','83b83f','49a660')[j],.044)
    # Flat service roof with parapet and an aluminium-framed rooflight.
    b(0,0,1.107,1.548,1.238,.02,'b7c2c8')
    for s in (-1,1):
        b(0,s*.61,1.144,1.56,.033,.083,white)
        b(s*.764,0,1.144,.032,1.199,.083,white)
    b(0,-.443,1.144,1.295,.174,.054,alum)
    for i in range(8):
        b((i-3.5)*.158,-.443,1.175,.148,.147,.012,'74bbd0')
    # Tilted solar modules. Cell lines follow the rack slope.
    for x in (-.179,.254,.687):
        for y in (-.209,.427):
            top=1.206+.26*y
            b(x,y,(1.117+top)/2,.025,.024,top-1.117,alum)
    def tilted(x,y,w,d,h,off,col):
        c.loft([[(u,v,1.218+.26*v+dz+off) for u,v in
                 [(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)]]
                for dz in (-h,0)],col)
    for x in (.034,.476):
        for y in (-.058,.298):
            tilted(x,y,.433,.345,.027,0,alum)
            tilted(x,y,.41,.324,.008,.007,pv)
            for i in range(-2,3):
                tilted(x+.068*i,y,.002,.324,.001,.008,'6584a5')
            for j in (-1,0,1):
                tilted(x,y+.081*j,.41,.002,.001,.009,'6584a5')
    # Louvered heat pump with fan, grille and two conduit runs.
    b(-.472,.114,1.14,.377,.45,.044,slate)
    b(-.472,.114,1.252,.36,.432,.197,'e0e6e8')
    for j in range(7):
        b(-.472,-.105,1.19+.019*j,.307,.012,.01,slate)
        b(-.289,.112,1.19+.019*j,.012,.368,.01,alum)
    c.cyl(-.472,.115,1.355,.153,.012,slate,n=48)
    for j in range(8):
        a=j*pi/4
        b(-.472+.067*cos(a),.115+.067*sin(a),1.363,.126,.036,.005,ink,a+.28)
    for j in range(1,6):
        c.hoop(-.472,.115,1.37,.028*j,.0025,alum)
    c.cyl(-.472,.115,1.374,.032,.012,white)
    for x in (-.521,-.444):
        r((x,.317,1.177),(x,.477,1.177),.012,alum)
        r((x,.477,1.177),(x,.477,1.119),.012,alum)
    obj=c.geo.finish('Building_02',bevel=.0013)
    obj.modifiers[0].use_clamp_overlap=True
    return obj

def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_02(sc.collection)
    bpy.context.view_layer.update()
    print('STORE metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.5985,1.4564,1.385)))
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
        ('Store',(.25,-.12,.8),5,.43,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Store')
    cam.type='ORTHO'
    cam.ortho_scale=4.38
    sc.camera=aim(cam,(2.55,-6,2.38),(0,0,.735))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_02_convenience_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
