"""17 气象站. Fountain Park observatory with the Ch17 morning bike report."""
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


def build_building_17(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    white,silver,slate,navy='f6f9fa','b7c8d3','354959','102741'
    teal,sage,cedar,glass='008ba3','75d7bb','c8874d','8dd5f4'
    cyan,mint,amber,coral='57deff','50ffc7','ffb219','ff6538'
    cyl=c.cyl
    for col in (silver,glass,cyan,mint,amber):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.21
        if col==glass:p['Alpha'].default_value=.103
        elif col==silver:p['Metallic'].default_value=.65
        else:
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=.65

    def badge(x,y,z,size,angle=0):
        first=len(c.geo.vertices)
        for radius,d,color in [(1,.06,teal),(.925,.103,silver),(.87,.134,navy)]:
            r((0,0,0),(0,-d,0),radius,color,64)
        r((-.19,-.14,.19),(-.19,-.21,.19),.308,amber,36)
        for i in range(12):
            a=i*pi/6
            def ray(t):return (-.19+t*cos(a),-.163,.19+t*sin(a))
            r(ray(.38),ray(.527),.034,amber)
        # One continuous silhouette avoids coincident faces between lobes.
        cloud=[]
        for u,w,t,start,end in [(.43,-.22,.232,-90,102),(.055,-.108,.346,18,166),
                                (-.332,-.24,.212,78,270)]:
            for j in range(21):
                a=(start+(end-start)*j/20)*pi/180
                cloud.append((u+t*cos(a),w+t*sin(a)))
        c.profile(cloud,-.25,.133,white)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    # Granite apron, steps and full-height return glazing.
    b(0,0,.021,1.68,1.64,.042,'a9b7c0')
    b(0,0,.052,1.66,1.62,.02,'e1e5e4')
    b(0,.144,.096,1.49,1.16,.068,silver)
    b(0,.65,.58,1.44,.072,.9,slate)
    for j in range(3):
        b(0,-.731+.12*j,.073+.023*j,.63-.038*j,.121,.023,white)
    for s in (-1,1):
        x=s*.12
        b(x,-.42,.46,.238,.014,.66,glass)
        for dx in (-.114,.114):b(x+dx,-.432,.46,.013,.026,.66,slate)
        for z in (.145,.776):b(x,-.434,z,.238,.028,.028,silver)
        b(s*.034,-.463,.46,.013,.018,.166,teal)
        for z in (.39,.53):b(s*.034,-.45,z,.012,.035,.013,silver)
        b(s*.472,-.41,.556,.453,.012,.744,glass)
        b(s*.702,.107,.555,.015,1.04,.75,glass)
        for y in (-.4,-.06,.28,.62):
            b(s*.704,y,.54,.028,.029,.822,slate)
        for dx in (.25,.47,.697):
            b(s*dx,-.418,.54,.024,.038,.82,teal)
        for z in (.16,.883):
            b(s*.482,-.42,z,.469,.046,.058,white)
            b(s*.713,.121,z,.049,1.085,.06,white)
        for j in range(8):
            b(s*.744,.134+.073*j,.525,.102,.031,.664,sage,-s*.41)
        b(s*.713,.66,.551,.101,.124,.881,teal)
        b(s*.66,-.691,.12,.256,.185,.116,slate)
        for k in range(8):
            ball(s*.66+.086*cos(k*2.41),-.691+.05*sin(k*2.41),.18,.042,
                 ['228066','71bf54','369769'][k%3],.045+.013*(k%3))

    b(0,-.42,.837,.486,.031,.092,glass)
    b(0,.097,.965,1.557,1.246,.118,white)
    b(0,-.53,.87,.911,.295,.052,teal)
    for i in range(21):b((i-10)*.042,-.531,.837,.034,.28,.017,cedar)
    b(0,-.528,1.005,.918,.07,.219,navy)
    badge(-.291,-.57,1.007,.154)
    lettering('气象站',.141,-.565,1.006,.135,white,width=.477)
    b(.709,-.503,.986,.029,.255,.024,slate)
    for s in (-1,1):badge(.709,-.63,.906,.088,s*pi/2)

    # Four-legged Stevenson screen and live telemetry post.
    for x in (-.62,-.46):
        for y in (-.56,-.45):b(x,y,.149,.015,.016,.174,white)
    b(-.54,-.505,.304,.192,.135,.165,silver)
    for i in range(9):b(-.54,-.505,.221+i*.021,.22,.164,.012,white)
    b(-.54,-.505,.41,.241,.18,.024,white)
    b(.434,-.631,.186,.042,.045,.248,slate)
    b(.434,-.631,.414,.19,.05,.255,teal)
    b(.434,-.66,.414,.178,.013,.236,navy)
    lettering('实时气象',.434,-.668,.489,.029,white,width=.15)
    lettering('22°C 晴',.434,-.668,.416,.046,amber,width=.151)
    for j,h in enumerate((2,4,3,5,4,6,5)):
        b(.374+j*.02,-.669,.322+h*.004,.013,.004,h*.008,mint)

    # Instrument platform with continuous guardrail.
    b(0,.086,1.059,1.587,1.297,.076,teal)
    b(0,.086,1.126,1.62,1.32,.066,white)
    b(0,.086,1.164,1.515,1.226,.012,'829eaa')
    corners=[(-.735,-.493),(.735,-.493),(.735,.666),(-.735,.666)]
    for (x,y),(u,v) in zip(corners,corners[1:]+corners[:1]):
        for i in range(6):
            a,d=x+(u-x)*i/6,y+(v-y)*i/6
            cyl(a,d,1.287,.009,.236,silver)
        for z in (1.273,1.398):r((x,y,z),(u,v,z),.009,silver)

    # Triangulated dielectric shell and sealed panel joints.
    import bmesh
    for z,radius,h,col in [(1.208,.415,.076,white),(1.39,.36,.29,teal),
                           (1.308,.366,.021,sage),(1.55,.381,.052,silver)]:
        cyl(-.173,.085,z,radius,h,col,n=64)
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.558)
    bm.verts.index_update()
    pts=[tuple(v.co+Vector((-.173,.085,2.005))) for v in bm.verts]
    c.geo.add(pts,[tuple(v.index for v in f.verts) for f in bm.faces],white)
    for e in bm.edges:
        a,d=e.verts
        r(pts[a.index],pts[d.index],.00165,'c4d2da',6)
    bm.free()

    # Stainless mast, balanced vane and three open hemispherical wind cups.
    x,y=.555,.19
    cyl(x,y,1.258,.073,.176,teal)
    cyl(x,y,2.11,.023,1.606,silver,.013)
    for z in (1.37,2.48,2.694,2.921):cyl(x,y,z,.032,.056,teal)
    r((x-.24,y,2.7),(x+.177,y,2.7),.012,slate)
    c.profile([(x-.29,2.7),(x-.146,2.627),(x-.146,2.773)],y,.022,coral)
    c.profile([(x+.11,2.7),(x+.22,2.617),(x+.22,2.783)],y,.022,coral)
    for i in range(3):
        a=i*2*pi/3+.94
        u,v=cos(a),sin(a)
        def cup(p,q,t):return (x+u*p-v*q,y+v*p+u*q,2.929+t)
        r(cup(0,0,0),cup(.16,0,0),.009,silver)
        def shell(radius,j):
            t=.02+j*(pi/2-.02)/8
            return [cup(.173+radius*sin(t)*cos(k*pi/12),-radius*cos(t),
                        radius*sin(t)*sin(k*pi/12)) for k in range(24)]
        c.loft([shell(.066,j) for j in range(9)]+
               [shell(.061,j) for j in range(8,-1,-1)],slate)
    ball(x,y,2.956,.04,coral)
    for u in (.31,.622):b(u,-.311,1.339,.022,.021,.338,silver)
    first=len(c.geo.vertices)
    b(0,0,0,.443,.269,.022,silver)
    for i in range(6):
        for j in range(4):b((i-2.5)*.069,(j-1.5)*.061,.014,.065,.057,.009,'154475')
    for i in range(first,len(c.geo.vertices)):
        u,v,w=c.geo.vertices[i]
        c.geo.vertices[i]=(.466+u,-.311+.866*v-.5*w,1.51+.5*v+.866*w)

    # Dual analyst displays and a split-height console.
    desk_start=len(c.geo.vertices)
    b(.196,-.077,.398,.78,.247,.03,cedar)
    for u in (-.145,.532):b(u,-.077,.262,.036,.209,.264,slate)
    for u in (.024,.36):
        b(u,-.04,.477,.028,.029,.144,silver)
        b(u,-.054,.558,.312,.026,.189,slate)
        b(u,-.069,.558,.294,.008,.169,navy)
        b(u,-.151,.419,.207,.062,.011,slate)
        for j in range(9):
            h=.013*(2+(j*7)%9)
            b(u-.12+j*.03,-.075,.49+h/2,.019,.005,h,mint if u>.1 else cyan)
    cyl(.177,.228,.222,.023,.184,slate)
    cyl(.177,.228,.305,.106,.03,teal)
    b(.177,.32,.398,.206,.035,.18,teal)

    # Keep the west half of the doorway clear for the approach to the chair.
    for i in range(desk_start,len(c.geo.vertices)):
        u,v,w=c.geo.vertices[i]
        c.geo.vertices[i]=(.366+.765*(u-.196),v+.074,w)

    # Ch17 rebalance.py sample: exclude 06:59 and 09:00, rank by mean supply.
    board_start=len(c.geo.vertices)
    b(0,.585,.53,1.342,.05,.728,silver)
    b(0,.553,.53,1.321,.028,.71,teal)
    b(0,.534,.53,1.3,.016,.69,navy)
    lettering('数据筛选 · 图表分析',0,.522,.814,.068,white,width=.97)
    b(0,.521,.713,1.209,.01,.078,'1e4960')
    lettering('07:00–09:00 高峰筛选 · 排序汇总',0,.514,.714,.043,cyan,width=1.15)
    b(.047,.518,.44,.002,.005,.394,'466579')
    lettering('平均可用单车（辆）',-.295,.512,.606,.039,white,width=.56)
    lettering('北站 · 库存趋势（辆）',.344,.512,.606,.039,white,width=.535)
    for i,(name,values,col) in enumerate([('北站',(0,2),amber),('广场站',(3,3),cyan),('南站',(5,5),mint)]):
        z=.514-.093*i
        avg=sum(values)/len(values)
        lettering(name,-.534,.51,z,.036,white,width=.134)
        b(-.425+avg*.036,.513,z,avg*.072,.012,.043,col)
        lettering(str(int(avg)),-.396+avg*.072,.505,z-.014,.044,white)
    b(-.43,.51,.424,.004,.006,.26,silver)
    b(-.296,.514,.245,.37,.01,.063,'704323')
    lettering('优先补车 · 北站',-.296,.507,.245,.034,amber,width=.32)
    for j in range(3):
        z=.321+j*.088
        b(.375,.51,z,.446,.004,.0026,'526e85')
        lettering(str(j),.12,.504,z-.013,.044,white)
    r((.204,.502,.321),(.543,.502,.497),.006,mint)
    for u,z,t in [(.204,.321,'07:30'),(.543,.497,'08:15')]:
        r((u,.502,z),(u,.491,z),.019,white,24)
        r((u,.49,z),(u,.488,z),.012,teal,24)
        lettering(t,u,.505,.232,.048,white)
    obj=c.geo.finish('Building_17',bevel=.0013)
    obj['board_start']=board_start
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_17(sc.collection)
    bpy.context.view_layer.update()
    print('Observatory metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.68364,1.64248,3.12177)))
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
        ('Sky fill',(0,-.316,1.59),1.8,.66,(.55,.81,1),(0,-.19,1.04)),
        ('Observatory',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Observatory')
    cam.type='ORTHO'
    cam.ortho_scale=6.61
    sc.camera=aim(cam,(2.7,-6,3.7),(0,0,1.245))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_17_weather_v1.png')
    bpy.ops.render.render(write_still=True)
    # Isolate the chart wall for the second plate, without slicing solids.
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm,geom=list(bm.verts)[:obj['board_start']],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
    c.box(0,.651,.57,1.6,.058,1.14, '273746')
    c.geo.finish('Chart backdrop',bevel=0)
    cam.ortho_scale=1.463
    target=Vector((0,.43,.53))
    direction=Vector((0,-6,0))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_17_chart_detail_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
