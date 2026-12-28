"""10 城轨站. Metro entrance pavilion and Chapter 10 fare concourse, in final metres."""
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


def build_building_10(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    red='c32634'
    navy,iron,silver,brass='10233c','28343e','b9cad1','ecad49'
    glass,roof,white,stone='b2e6ff','538aa2','fff9e7','ddd8cb'
    gold,green,stop,lit='ffbd14','15ff91','ff3029','fff1bd'
    for col in (glass,roof,silver,brass,lit,green,stop):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.22
        if col==glass:p['Alpha'].default_value=.105
        if col in (silver,brass):p['Metallic'].default_value=.54
        if col in (lit,green,stop):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=1.6

    def disc(x,y,z,radius,d,col):
        r((x,y+d/2,z),(x,y-d/2,z),radius,col,64)

    def train(x,y,z,size,angle=0):
        start=len(c.geo.vertices)
        for radius,d,col in [(1,.083,red),(.93,.12,brass),(.86,.15,navy)]:
            disc(0,-d/2,0,radius,d,col)
        for s in (-1,1):
            r((s*.19,-.177,-.28),(s*.41,-.177,-.64),.034,silver)
        for h,w in [(-.46,.29),(-.58,.35)]:
            b(0,-.179,h,w*2,.035,.03,white)
        def nose(w,lo,hi,corner,y,col):
            pts=[]
            for i,(a,h) in enumerate([(1,hi),(-1,hi),(-1,lo),(1,lo)]):
                for j in range(9):
                    t=(i+j/8)*pi/2
                    pts.append((a*(w-corner)+corner*cos(t),h+corner*(sin(t)+(-1 if i<2 else 1))))
            c.profile(pts,y,.046,col)
        nose(.49,-.36,.661,.25,-.17,white)
        nose(.42,.045,.49,.15,-.214,navy)
        b(0,-.247,.265,.028,.025,.428,silver)
        b(0,-.219,.561,.26,.05,.066,red)
        c.profile([(-.39,-.243),(0,-.32),(.39,-.243),(.477,.018),(-.477,.018)],-.216,.045,red)
        for s in (-1,1):disc(.297*s,-.252,-.119,.075,.036,lit)
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    # A hollow terrace. The well floor is 10 mm above the city datum.
    b(0,0,.005,1.46,1.45,.01,stone)
    for i in range(5):
        height=.042*(i+1)
        y=-.725+i*.059
        end=y+.059 if i<4 else -.035
        b(0,(y+end)/2,(height+.01)/2,1.45,end-y,height-.01,stone)
        b(0,y+.008,height,.99,.009,.002,silver)
    b(0,-.441,.212,1.06,.054,.004,gold)
    for i in range(40):
        for j in (-1,0,1):ball((i-19.5)*.026,-.441+j*.017,.215,.005,gold,.002)
    for s in (-1,1):
        x=s*.65
        b(x,.344,.147,.15,.758,.274,stone)
        b(x,.344,.29,.155,.758,.015,silver)
        b(s*.69,-.236,.25,.07,.4,.08,stone)
        for i in range(4):
            b(s*.675,-.26+.277*i,.435,.011,.272,.285,glass)
        b(.675*s,.155,.58,.018,1.112,.019,silver)
        for i in range(5):
            b(.675*s,-.398+i*.277,.431,.014,.015,.293,silver)
        if s<0:continue
        r((s*.654,-.69,.316),(s*.654,-.416,.49),.012,iron)
        for y,z,h in [(-.69,.042,.274),(-.416,.21,.28)]:
            b(s*.654,y,z+h/2,.015,.015,h,silver)

    # Central granite flight with a pair of moving stairs, one on each side.
    for i in range(12):
        y=-.035+(i+.5)*.045
        h=.21-(i+1)*.2/12
        b(0,y,h/2,.364,.045,h,'8b9296')
        b(0,y+.019,h+.001,.364,.005,.002,white)
        for s in (-1,1):
            x=s*.38
            b(x,y,h/2,.282,.045,h,iron)
            for k in range(23):
                b(x+(k-11)*.012,y,h+.002,.006,.042,.004,silver)
            b(x,y+.019,h+.004,.282,.005,.004,gold)
    for s in (-1,1):
        for u in (.209,.551):
            x=s*u
            # Solid brushed skirts, glass inserts and continuous return rails.
            for lo,hi,col,w in [(0,.087,silver,.057),(.087,.24,glass,.022),(.24,.259,iron,.05)]:
                c.loft([[(a,-.035,.21+lo),(a,.505,.01+lo),(a,.505,.01+hi),(a,-.035,.21+hi)]
                        for a in (x-w/2,x+w/2)],col)
            for k in (-1,1):
                a=x+k*.026
                r((a,-.035,.444),(a,.505,.244),.007,lit)
            for y,h,d in [(-.035,.21,-1),(.505,.01,1)]:
                b(x,y,h+.129,.043,.022,.258,silver)
                r((x,y,h+.25),(x,y+d*.04,h+.25),.014,iron)
                r((x,y+d*.04,h+.25),(x,y+d*.04,h+.04),.013,iron)
                r((x,y+d*.04,h+.04),(x,y,h+.04),.013,iron)
    b(0,.592,.0105,1.15,.174,.001,iron)
    # Recessed lower landing, lit nested portal frames.
    b(0,.699,.352,1.15,.042,.684,navy)
    for i in range(4):
        y=.562+i*.034
        z=.583-.048*i
        w=.565-.046*i
        b(0,y,z,2*w,.036,.038,iron)
        b(0,y-.016,z-.02,2*w,.01,.012,lit)
        for s in (-1,1):
            b(s*w,y,z/2+.005,.021,.034,z-.01,iron)
            b(s*w,y-.019,z/2+.005,.009,.005,z-.01,lit)
    b(0,.57,.662,1.155,.058,.137,navy)
    b(0,.538,.724,1.155,.008,.013,red)
    lettering('1站台 / 2站台',0,.535,.656,.081,lit,width=.55)
    for x in (-.335,.335):
        r((x,.534,.7),(x,.534,.619),.007,gold)
        for s in (-1,1):r((x,.534,.619),(x+s*.03,.534,.649),.007,gold)

    # Cantilevered glass skin follows a parabolic rake toward the subway.
    def crown(t):
        return 1.212-.076*t-.342*t*t
    def ribbon(x,w,lo,hi,col):
        rows=[]
        for i in range(25):
            t=i/24
            y=-.466+1.166*t
            rows.append([(x+u*w/2,y,crown(t)+v) for u,v in
                         [(-1,lo),(-1,hi),(1,hi),(1,lo)]])
        c.loft(rows,col)
    for i in range(6):
        ribbon((i-2.5)*.234,.231,0,.012,glass)
    for i in range(7):
        x=(i-3)*.234
        ribbon(x,.034 if abs(i-3)==3 else .015,-.031,.001,iron)
        ribbon(x,.035 if abs(i-3)==3 else .016,.001,.014,silver)
    for i in range(5):
        t=i/4
        y=-.466+1.166*t
        b(0,y,crown(t)-.018,1.425,.019,.038,silver)
        if i in (1,3,4):
            for s in (-1,1):
                x=s*.673
                r((x,y,.29),(x,y,crown(t)-.016),.019,iron)
                r((x,y,crown(t)-.223),(x,y-.177,crown(t-.152)-.03),.014,silver)
    # Crimson leading edge with train crest and station clock.
    b(0,-.462,1.126,1.432,.055,.181,navy)
    b(0,-.47,1.21,1.438,.064,.034,red)
    b(0,-.491,1.04,1.433,.014,.011,red)
    train(-.263,-.497,1.159,.132)
    lettering('城轨站',.184,-.495,1.125,.113,white,width=.51)
    for radius,y,col in [(.081,-.499,silver),(.071,-.511,lit)]:
        disc(.589,y,1.122,radius,.014,col)
    for i in range(12):
        a=i*pi/6
        r((.589+.056*sin(a),-.52,1.122+.056*cos(a)),
          (.589+.067*sin(a),-.52,1.122+.067*cos(a)),.003,navy)
    for a,d in [(-.96,.04),(1.04,.055)]:
        r((.589,-.524,1.122),(.589+d*sin(a),-.524,1.122+d*cos(a)),.004,iron)
    disc(.589,-.532,1.122,.007,.006,red)
    # Street-level beacon.
    b(-.643,-.621,.091,.129,.127,.099,iron)
    b(-.643,-.621,.628,.075,.074,1.02,silver)
    b(-.643,-.661,.628,.068,.009,1.02,navy)
    for i,col in enumerate((red,gold,green)):
        b(-.643,-.669,1.012-.036*i,.069,.008,.027,col)
    b(-.643,-.621,1.208,.166,.166,.169,red)
    b(-.643,-.707,1.208,.153,.009,.145,navy)
    lettering('M',-.643,-.714,1.158,.146,lit)
    b(-.557,-.621,1.208,.009,.151,.145,navy)
    start=len(c.geo.vertices)
    lettering('M',0,0,1.158,.146,lit)
    for i in range(start,len(c.geo.vertices)):
        x,y,z=c.geo.vertices[i]
        c.geo.vertices[i]=(-.55,-.621+x,z)

    def relocate(start,dx,dy,dz,sx=1,sy=1):
        for i in range(start,len(c.geo.vertices)):
            x,y,z=c.geo.vertices[i]
            c.geo.vertices[i]=(x*sx+dx,y*sy+dy,z+dz)
    start=len(c.geo.vertices)
    # Fare hall. All fares follow Ch10 calc_fare(km, kind).
    b(0,-.223,.881,1.191,.042,.145,silver)
    b(0,-.248,.881,1.17,.011,.13,navy)
    for s in (-1,1):b(s*.479,-.222,.998,.012,.012,.108,iron)
    lettering('f(km)',-.49,-.256,.86,.065,lit)
    for i,km in enumerate((2,4,6)):
        x=-.265+.223*i
        b(x-.115,-.256,.881,.003,.003,.09,silver)
        lettering(f'{km}km',x-.055,-.258,.865,.045,white)
        lettering(f'{2+2*km:02}',x+.067,-.258,.86,.061,gold)
        r((x-.004,-.26,.881),(x+.024,-.26,.881),.0025,lit)
        for s in (-1,1):r((x+.025,-.26,.881),(x+.014,-.26,.881+s*.01),.0025,lit)
    lettering('学生半价',.439,-.258,.881,.055,green,width=.254)
    relocate(start,0,-.199,.068)
    start=len(c.geo.vertices)
    for j,x in enumerate((-.219,0,.219)):
        b(x,.217,.24,.084,.334,.282,silver)
        b(x,.217,.388,.085,.335,.016,iron)
        b(x,.091,.398,.058,.054,.004,navy)
        c.hoop(x,.091,.401,.019,.002,gold)
        b(x,.047,.327,.073,.01,.081,iron)
        if j==2:
            disc(x,.038,.329,.028,.009,stop)
            b(x,.031,.329,.038,.005,.009,white)
        else:
            for s in (-1,1):r((x-.02,.037,.327+s*.021),(x+.02,.037,.327),.006,green)
            b(x,.037,.327,.043,.006,.009,green)
    relocate(start,0,-.287,.111,1.01,.414)
    start=len(c.geo.vertices)
    for j,x in enumerate((-.517,-.357)):
        b(x,-.097,.341,.148,.159,.486,red)
        b(x,-.181,.354,.134,.019,.455,iron)
        b(x,-.195,.5,.126,.011,.11,'137989')
        lettering('购票机',x,-.204,.519,.032,lit,width=.11)
        for i in range(3):b(x+(i-1)*.037,-.204,.474,.031,.005,.016,(gold,white,green)[i])
        b(x,-.197,.405,.102,.009,.015,silver)
        disc(x+.034,-.201,.369,.014,.008,gold)
        b(x,-.198,.263,.108,.014,.066,navy)
        b(x,-.207,.27,.078,.01,.009,lit)
        b(x,-.106,.591,.149,.164,.014,red)
    relocate(start,-.187,-.15,.112,.79)
    start=len(c.geo.vertices)
    b(.453,-.02,.226,.304,.213,.255,red)
    b(.453,-.073,.359,.326,.24,.022,'dc9956')
    b(.453,-.115,.525,.303,.009,.287,glass)
    for x in (.305,.597):b(x,-.113,.517,.011,.014,.31,silver)
    b(.45,-.113,.658,.308,.041,.074,red)
    lettering('售票处',.45,-.136,.658,.048,lit,width=.235)
    b(.501,-.008,.43,.016,.021,.129,iron)
    b(.501,-.025,.493,.147,.03,.093,iron)
    b(.501,-.042,.493,.128,.005,.074,roof)
    b(.367,-.145,.387,.061,.048,.033,navy)
    b(.367,-.17,.39,.042,.005,.009,green)

    relocate(start,.18,-.18,.112,.78)
    obj=c.geo.finish('Building_10',bevel=.0013)
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_10(sc.collection)
    bpy.context.view_layer.update()
    print('Metro metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.46,1.45,1.35)))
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
        ('Landing',(0,.485,.51),1.8,.45,(1,.61,.26),(0,.28,.08)),
        ('Metro',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Metro')
    cam.type='ORTHO'
    cam.ortho_scale=3.75
    sc.camera=aim(cam,(3.32,-6,4.14),(0,0,.596))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_10_metro_v3_cn.png')
    bpy.ops.render.render(write_still=True)
    cam.type='PERSP'
    cam.lens=15.5
    cam.shift_y=.076
    target=Vector((0,.187,.245))
    direction=Vector((0,-.582,.745))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_10_concourse_v3_cn.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
