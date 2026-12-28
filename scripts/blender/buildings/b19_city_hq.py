"""19 科技大厦"""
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


def build_building_19(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    white,silver,slate,navy='f6f9fa','b7c8d3','354959','0b2038'
    stone,gold,smoke,glass='eee5d4','d99b45','336583','8dd5f4'
    cyan,mint,amber,coral='26eaff','50ffc7','ffc34f','ff6538'
    cyl=c.cyl
    for col in (silver,gold,smoke,glass,cyan,mint,amber):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.21
        if col==glass:p['Alpha'].default_value=.103
        elif col==smoke:p["Alpha"].default_value=.56
        elif col in (silver,gold):p['Metallic'].default_value=.65
        else:
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=.65

    def slab(w,d,z,h,col,cut=.14,y=.08):
        a,t=w/2,d/2
        pts=[(a,t-cut),(a-cut,t),(-a+cut,t),(-a,t-cut),
             (-a,cut-t),(cut-a,-t),(a-cut,-t),(a,cut-t)]
        c.loft([[(u,v+y,k) for u,v in pts] for k in (z-h/2,z+h/2)],col)

    def badge(x,y,z,size,angle=0):
        first=len(c.geo.vertices)
        for radius,d,color in [(1,.07,slate),(.972,.111,gold),(.877,.145,navy)]:
            r((0,0,0),(0,-d,0),radius,color,64)
        nodes=c.ring(0,0,0,.644,6,pi/6)
        for i,(u,v,_) in enumerate(nodes):
            p,q,_=nodes[i-1]
            r((u,-.17,v),(p,-.17,q),.026,gold)
            r((u,-.183,v),(0,-.183,0),.038,cyan)
            ball(u,-.191,v,.108,amber if i%2 else cyan,n=20)
        ball(0,-.19,0,.223,amber,n=24)
        c.hoop(0,-.215,0,.26,.025,gold,vertical=True)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    def garden(x,y,z,w,d):
        b(x,y,z+.062,w,d,.124,stone)
        b(x,y,z+.12,w+.008,d+.008,.016,gold)
        b(x,y,z+.13,w-.024,d-.024,.012,'305343')
        for k in range(14):
            a=k*2.4
            ball(x+.32*w*cos(a),y+.29*d*sin(a),z+.155,.062,
                 ('247351','72b955','389855')[k%3],.062+.016*(k%4))
        r((x,y,z+.14),(x,y,z+.34),.018,'755332')
        for k in range(5):
            ball(x+.053*cos(k*2.4),y+.051*sin(k*2.4),z+.32+.022*k,.084,
                 ('227751','60ae54','358d4f')[k%3],.094)

    # Limestone podium and bronze portal.
    slab(2.28,2.10,.026,.052,silver,y=0)
    slab(2.26,2.08,.064,.024,stone,y=0)
    slab(2.04,1.56,.122,.092,stone,y=.18)
    for i in range(4):
        slab(1.14-.065*i,.11,.0875+.023*i,.023,white,.025,-.985+.11*i)
    b(0,.884,.751,1.73,.087,1.166,slate)
    for s in (-1,1):
        garden(.83*s,-.814,.076,.425,.31)
        hinge=len(c.geo.vertices)
        x=.135*s
        b(x,-.57,.498,.268,.012,.66,glass)
        for dx in (-.127,.127):b(x+dx,-.58,.498,.016,.024,.66,gold)
        for z in (.182,.814):b(x,-.58,z,.27,.025,.027,gold)
        b(.042*s,-.621,.489,.014,.015,.181,gold)
        for z in (.407,.57):b(.042*s,-.603,z,.014,.04,.014,gold)
        # Both leaves swing outward for the arrival view.
        angle=s*1.21
        for i in range(hinge,len(c.geo.vertices)):
            u,v,z=c.geo.vertices[i]
            u,v=u-.27*s,v+.57
            c.geo.vertices[i]=(.27*s+u*cos(angle)-v*sin(angle),
                               -.57+u*sin(angle)+v*cos(angle),z+.002)
        b(.571*s,-.565,.746,.602,.012,1.134,glass)
        b(.571*s,-.565,.18,.602,.03,.023,silver)
        b(.965*s,.178,.74,.012,1.312,1.144,glass)
        for j in range(4):
            b(.97*s,-.473+.435*j,.74,.024,.025,1.144,silver)
        for u in (.317,.873):
            b(u*s,-.571,.738,.071,.101,1.14,stone)
            b(u*s,-.626,.738,.029,.014,1.14,gold)
        b(.918*s,-.519,.74,.013,.135,1.144,glass,-s*pi/4)
        for j in range(6):b(s*.99,.409+.071*j,.74,.084,.028,1.144,gold)
    b(0,-.57,1.068,.562,.014,.48,glass)
    b(0,-.715,.87,1.455,.44,.053,navy)
    b(0,-.715,.906,1.467,.451,.02,gold)
    for j in range(22):b((j-10.5)*.062,-.713,.84,.031,.381,.013,'cb8948')
    b(0,-.747,1.04,1.36,.068,.237,navy)
    b(0,-.749,1.166,1.368,.069,.016,gold)
    badge(-.493,-.794,1.049,.168)
    lettering(' '.join('科技大厦'),.157,-.783,1.044,.144,white,width=.92)
    b(.897,-.698,1.148,.024,.254,.028,gold)
    for s in (-1,1):badge(.897,-.824,1.034,.118,s*pi/2)
    slab(2.119,1.819,1.299,.069,stone)
    slab(2.146,1.84,1.357,.048,silver)
    slab(2.068,1.778,1.394,.026,gold)

    # Command table with relief blocks and a sinuous river.
    for z,rad,h,col in [(.194,.241,.052,navy),(.304,.174,.17,silver),
                        (.4,.337,.047,navy),(.426,.336,.009,cyan),
                        (.438,.341,.016,gold),(.45,.323,.01,'90c993')]:
        cyl(0,-.033,z,rad,h,col,n=64)
    def bank(j,side):
        return (.052*sin(j*pi/14)+side*.024,j*.011-.033,.456)
    for j in range(-28,28):
        c.geo.add([bank(j,-1),bank(j,1),bank(j+1,1),bank(j+1,-1)],[(0,1,2,3)],'03bbdb')
    for i in range(-4,5):
        for j in range(-4,5):
            if i*i+j*j>19 or abs(i*.064-.052*sin(j*1.3))<.059:continue
            h=.027+.012*((3*i+j)%5)+(.063 if j>1 else 0)
            b(i*.064,j*.064-.033,.455+h/2,.039,.043,h,(white,slate,stone)[(i+j)%3])
            b(i*.064,j*.064-.033,.458+h,.04,.044,.007,(gold,cyan,coral)[(i-j)%3])
    b(0,-.223,.467,.196,.024,.014,silver)
    for s in (-1,1):
        x=.68*s
        b(x,.073,.29,.201,.162,.244,slate)
        b(x,.073,.426,.349,.239,.035,silver)
        b(x,.11,.536,.306,.026,.183,navy)
        for j in range(9):
            h=.013*(2+(j*7)%9)
            b(x-.119+j*.03,.094,.46+h/2,.018,.005,h,cyan if j%3 else amber)
        b(x,.012,.451,.221,.073,.009,slate)

    # Recessed loggia between two finned curtain-wall volumes.
    def storey(z,h,w,d,penthouse=False):
        slab(w,d,z+h/2,h,glass if penthouse else smoke)
        slab(w*.54,d*.5,z+h/2,h,navy,.09)
        for s in (-1,1):
            for i in range(-4,5):
                u=i*(w-.32)/8
                b(u,.08+s*d/2,z+h/2,.019,.058,h,gold if abs(i)==4 else silver)
                b(s*w/2,.08+i*(d-.32)/8,z+h/2,.06,.018,h,silver)
                if i%2==0:
                    b(u*.77,.08+s*d*.326,z+.14,.145,.091,.28,slate)
                    b(u*.77,.08+s*d*.369,z+.234,.121,.018,.053,amber if i else cyan)
            for t in (-1,1):
                b(s*(w/2-.068),.08+t*(d/2-.068),z+h/2,.212,.052,h,slate,-s*t*pi/4)
        slab(w+.047,d+.047,z+h-.067,.111,slate)
        slab(w+.12,d+.12,z+h-.028,.021,amber if penthouse else cyan)
        slab(w+.116,d+.116,z+h+.016,.066,silver)
    storey(1.407,.657,1.687,1.408)
    slab(1.152,.769,2.394,.562,smoke,.1,.31)
    slab(.85,.45,2.394,.56,navy,.09,.33)
    for s in (-1,1):
        garden(.536*s,-.329,2.113,.39,.282)
        b(s*.78,.29,2.396,.061,.806,.568,slate)
        r((s*.758,-.086,2.113),(s*.721,-.486,2.684),.027,gold)
        b(s*.841,-.077,2.236,.012,1.04,.245,glass)
        b(s*.841,-.077,2.362,.018,1.04,.015,gold)
    b(0,-.596,2.236,1.682,.012,.245,glass)
    b(0,-.596,2.362,1.7,.018,.015,gold)
    for i in range(-4,5):b(i*.21,-.596,2.235,.009,.016,.245,silver)
    slab(1.683,1.458,2.693,.066,gold)
    storey(2.726,.516,1.537,1.299)
    storey(3.291,.508,1.356,1.173,True)

    # Cantilevered annular crown, twin tapered blades and optical lantern.
    for z,rad,h,col in [(3.896,.359,.107,slate),(3.962,.328,.026,gold),
                        (4.074,.212,.2,cyan),(4.186,.188,.03,silver)]:
        cyl(0,.08,z,rad,h,col,n=56)
    ball(0,.08,4.196,.144,amber,.123,32)
    for i in range(12):
        a=i*pi/6
        r((.241*cos(a),.08+.241*sin(a),3.964),
          (.193*cos(a),.08+.193*sin(a),4.197),.011,gold)
    for z,h,col in [(4.055,.039,gold),(4.094,.068,silver),(4.162,.014,amber)]:
        rings=[c.ring(0,.08,t,rad,80) for t,rad in
               [(z,.732),(z+h,.732),(z+h,.596),(z,.596),(z,.732)]]
        c.loft(rings,col,caps=False)
    for s in (-1,1):
        for t in (-1,1):
            r((s*.324,.08+t*.324,3.837),(s*.46,.08+t*.46,4.065),.026,slate)
        c.loft([[(s*x+u,.085+v,z) for u,v in [(-w,-d),(w,-d),(w,d),(-w,d)]]
                for x,z,w,d in [(.557,3.84,.06,.152),(.487,4.177,.041,.116),
                                (.348,4.41,.012,.041)]],silver)
        r((s*.554,-.068,3.841),(s*.487,-.032,4.177),.014,gold)
        r((s*.487,-.032,4.177),(s*.348,.043,4.41),.011,gold)

    # city_agent.py: read-only registry, retry cap and checked reply.
    board_start=len(c.geo.vertices)
    b(0,.81,.745,1.614,.057,.873,gold)
    b(0,.777,.745,1.594,.025,.855,slate)
    b(0,.759,.745,1.56,.019,.82,navy)
    lettering('AI Agent · 工具调用与核验',0,.747,1.066,.076,white,width=1.32)
    def outline(w,d,radius):
        for j in range(4):
            for i in range(9):
                a=(j+i/8)*pi/2
                yield ((w/2-radius)*(1 if j in (0,3) else -1)+radius*cos(a),
                       (d/2-radius)*(1 if j<2 else -1)+radius*sin(a))

    def pill(x,z,w,h,col):
        c.profile([(x+u,z+v) for u,v in outline(w,h,h*.42)],.736,.012,col)
    def tick(x,z):
        r((x-.021,.718,z),(x-.005,.718,z-.016),.005,mint)
        r((x-.005,.718,z-.016),(x+.023,.718,z+.019),.005,mint)
    for j,label in enumerate(('意图规划','工具注册表','核验结果','有界收敛')):
        x=(j-1.5)*.374
        pill(x,.898,.316,.119,'174566' if j<3 else '115550')
        lettering(label,x-(.027 if j==3 else 0),.728,.898,.047,white,width=.253)
        if j==3:tick(x+.107,.899)
        else:
            c.profile([(x+.174,.877),(x+.203,.898),(x+.174,.919)],.733,.006,amber)
    # Retry path returns to dispatch only on timeout.
    for u in (-.187,.187):b(u,.735,.804,.004,.004,.063,cyan)
    b(0,.735,.774,.378,.004,.004,cyan)
    c.profile([(-.202,.812),(-.172,.812),(-.187,.835)],.729,.005,cyan)
    lettering('超时重试',0,.724,.806,.031,cyan,width=.218)
    lettering('只读工具',-.579,.726,.663,.049,white,width=.225)
    for x,name,col,ink in [(-.167,'get_bike_status','12506a',cyan),
                           (.43,'get_bakery_stock','633d25',amber)]:
        pill(x,.663,.555,.108,col)
        lettering(name,x,.727,.648,.058,ink)
    b(0,.742,.551,1.425,.005,.003,silver)
    lettering('广场站 · 08:10 · 可借 4 辆',-.34,.727,.455,.049,white,width=.7)
    pill(.39,.455,.605,.111,'115550')
    lettering('步数 2/3 · 已核验',.355,.727,.455,.048,mint,width=.465)
    tick(.623,.455)
    obj=c.geo.finish('Building_19',bevel=.0013)
    obj['board_start']=board_start
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_19(sc.collection)
    bpy.context.view_layer.update()
    print('City HQ metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(2.31063,2.20483,4.4296)))
    assert max(abs(a+b) for a,b in zip(obj.bound_box[0][:2],obj.bound_box[6][:2]))<1e-5
    assert abs(obj.bound_box[0][2])<1e-6
    c=primitives(sc.collection)
    c.box(0,0,-.067,2.76,2.54,.104,'c1c6c7')
    for i in range(10):
        for j in range(9):
            c.box((i-4.5)*.272,(j-4)*.278,-.008,.269,.275,.016,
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
        ('City HQ',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('City HQ')
    cam.type='ORTHO'
    cam.ortho_scale=9.65
    sc.camera=aim(cam,(3.15,-6,4.13),(0,0,1.977))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_19_tech_tower_v2.png')
    bpy.ops.render.render(write_still=True)
    cam.ortho_scale=3.08
    target=Vector((0,-.41,.636))
    direction=Vector((.81,-6,1.54))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_19_lobby_v2.png')
    bpy.ops.render.render(write_still=True)
    if "--agent-wall" not in sys.argv:
        return
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm,geom=list(bm.verts)[:obj['board_start']],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
    c.box(0,.907,.745,2.1,.058,1.27, '273746')
    c.geo.finish('Agent backdrop',bevel=0)
    cam.ortho_scale=1.802
    target=Vector((0,.43,.745))
    direction=Vector((0,-6,0))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_19_agent_detail_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
