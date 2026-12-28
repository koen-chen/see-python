"""18 AI 体验馆. Compass Plaza gallery and Ch18 dialogue state exhibit."""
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


def build_building_18(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    white,silver,slate,navy='f6f9fa','b7c8d3','354959','141540'
    indigo,violet,oak,glass='4338ca','7675fc','e6b67d','8dd5f4'
    cyan,mint,amber,coral='26eaff','50ffc7','ffb219','ff6538'
    cyl=c.cyl
    for col in (silver,glass,cyan,mint,amber):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.21
        if col==glass:p['Alpha'].default_value=.103
        elif col==silver:p['Metallic'].default_value=.65
        else:
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=.65

    def outline(w,d,radius):
        for j in range(4):
            for i in range(9):
                a=(j+i/8)*pi/2
                yield ((w/2-radius)*(1 if j in (0,3) else -1)+radius*cos(a),
                       (d/2-radius)*(1 if j<2 else -1)+radius*sin(a))

    def slab(x,y,z,w,d,h,radius,col):
        c.loft([[(x+u,y+v,t) for u,v in outline(w,d,radius)]
                for t in (z-h/2,z+h/2)],col)

    def spark(x,y,z,size,col):
        # Four concave arms with raised diamond facets.
        edge=[(x+size*cos(i*pi/8)**3,y,z+size*sin(i*pi/8)**3) for i in range(16)]
        c.geo.add(edge+[(x,y-size*.33,z),(x,y+size*.33,z)],
                  [(i,(i+1)%16,16) for i in range(16)]+
                  [((i+1)%16,i,17) for i in range(16)],col)

    def badge(x,y,z,size,angle=0):
        first=len(c.geo.vertices)
        for radius,d,color in [(1,.06,indigo),(.952,.103,silver),(.89,.134,navy)]:
            r((0,0,0),(0,-d,0),radius,color,64)
        loop=list(outline(1.27,1.07,.375))
        for i,(u,v) in enumerate(loop):
            p,q=loop[(i+1)%len(loop)]
            if i==26:
                c.profile([(u,.06+v),(-.424,-.72),(.057,-.425)],-.184,.07,white)
            r((u,-.184,v+.06),(p,-.184,q+.06),.047,white)
        spark(-.06,-.236,.065,.447,cyan)
        spark(.315,-.225,.297,.154,amber)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    # Pearl terrace and continuous bent glazing.
    slab(0,0,.022,1.52,1.52,.044,.166,'b5bcca')
    slab(0,0,.05,1.508,1.508,.012,.165,'e5e6ee')
    slab(0,.112,.08,1.389,1.116,.048,.166,silver)
    slab(0,.112,.11,1.362,1.097,.012,.166,oak)
    for j in range(3):
        slab(0,-.688+.099*j,.066+.02*j,.638-.032*j,.104,.02,.025,white)
    for s in (-1,1):
        x=s*.13
        b(x,-.42,.446,.258,.012,.66,glass)
        for z in (.123,.768):b(x,-.42,z,.258,.017,.014,silver)
        b(.032*s,-.448,.442,.011,.014,.155,silver)
        for z in (.374,.509):b(.032*s,-.435,z,.012,.024,.01,silver)
        b(s*.265,-.42,.454,.012,.023,.677,silver)
        b(s*.39,-.42,.454,.24,.011,.677,glass)
        b(s*.665,.085,.454,.012,.7,.677,glass)
        for y in (-.265,.09,.435):b(s*.665,y,.453,.016,.018,.677,silver)
        for y in (-.265,.435):
            for j in range(12):
                a=(j+.5)*pi/24
                t=1 if y>0 else -1
                b(s*(.51+.155*cos(a)),y+t*.155*sin(a),.454,.011,.02035,.677,glass,s*t*a)
        b(.51*s,-.42,.454,.016,.018,.677,silver)
        for j in range(5):
            b(s*.666,.326+j*.047,.456,.055,.014,.676,indigo,-s*.48)
        # Flared ceramic planters.
        x=s*.592
        cyl(x,-.574,.122,.083,.132,white,.114,40)
        cyl(x,-.574,.19,.098,.007,slate)
        for k in range(12):
            a=k*2.4
            ball(x+.066*cos(a),-.574+.066*sin(a),.215,.034,
                 ('21936e','93ce60','3fb493')[k%3],.041+.016*(k%4))
        ball(x,-.574,.238,.049,'268467',.098)
    b(0,.604,.456,1.071,.066,.682,indigo)
    b(0,-.42,.785,.55,.034,.018,slate)

    # Overhanging deck with an open oculus and concentric reveals.
    def deck(w,d,z,h,col):
        edge=list(outline(w,d,.207))
        def loop(t,inner):
            return [(u*f,.027+v*f,t) for u,v in edge
                    for f in [.427/(u*u+v*v)**.5 if inner else 1]]
        c.loft([loop(z,False),loop(z+h,False),loop(z+h,True),
                loop(z,True),loop(z,False)],col,caps=False)
    deck(1.438,1.305,.79,.023,oak)
    deck(1.483,1.364,.813,.04,indigo)
    deck(1.49,1.37,.853,.009,cyan)
    deck(1.515,1.4,.862,.108,white)
    deck(1.46,1.343,.97,.023,silver)
    for radius,z,t,col in [(.474,.999,.024,indigo),(.44,1.009,.011,amber),
                            (.432,.81,.009,amber),(.494,.793,.006,cyan)]:
        c.hoop(0,.027,z,radius,t,col)

    # Staggered triangular glass panes above the luminous atrium.
    rows=[]
    for j in range(5):
        a=j*pi/10
        rows.append(c.ring(0,.027,1.012+.378*sin(a),.462*cos(a),20,j*pi/20))
    rows.append([(0,.027,1.39)]*20)
    for j,(lower,upper) in enumerate(zip(rows,rows[1:])):
        for i,p in enumerate(lower):
            q=lower[(i+1)%20]
            u,v=upper[i],upper[(i-1)%20]
            c.geo.add([p,q,u,v],[(0,1,2)]+([(0,2,3)] if j<4 else []),
                      ('a7defa','a8baff','ceeafa')[(i+j)%3])
            for end in ([q,u,v] if j<4 else [q,u]):r(p,end,.0046,silver,8)
    for col in ('a7defa','a8baff','ceeafa'):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Alpha'].default_value=.34
        p['Roughness'].default_value=.17
    cyl(0,.027,1.392,.037,.01,silver)
    # Suspended annular luminaires leave the skylight open to the gallery.
    glow='ffac46'
    p=next(n for n in c.material(glow).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
    p['Emission Color'].default_value=c.linear(glow)
    p['Emission Strength'].default_value=4
    for radius,z in ((.284,1.148),(.192,1.202),(.099,1.256)):
        c.hoop(0,.027,z,radius,.015,glow)
        for k in range(3):
            a=k*2*pi/3
            if radius<.28:
                r((radius*cos(a),.027+radius*sin(a),z),
                  (radius*cos(a),.027+radius*sin(a),1.39-.89*radius**2),.003,silver)
    for i in range(3):
        a=i*pi*2/3
        r((.284*cos(a),.027+.284*sin(a),1.148),
          (.284*cos(a),.027+.284*sin(a),1.299),.004,silver)

    # Street identity and voice sampler.
    b(0,-.676,.896,.777,.034,.158,navy)
    badge(-.249,-.697,.898,.121)
    lettering('AI 体验馆',.117,-.695,.895,.098,white,width=.448)
    b(.642,-.488,.812,.018,.223,.017,slate)
    for s in (-1,1):badge(.642,-.597,.743,.087,s*pi/2)
    x,y=.401,-.603
    cyl(x,y,.074,.082,.036,silver)
    cyl(x,y,.222,.068,.267,indigo,.053)
    b(x,y-.051,.289,.144,.036,.086,navy)
    lettering('语音体验',x,y-.071,.29,.026,white,width=.129)
    cyl(x,y,.359,.074,.017,cyan)
    ball(x,y,.424,.052,cyan,n=32)
    c.hoop(x,y,.428,.081,.008,violet,vertical=True)

    # The atrium sculpture floats over a circular plinth.
    for z,radius,h,col in [(.136,.171,.04,indigo),(.219,.145,.126,white),
                           (.286,.155,.009,cyan),(.308,.186,.036,white),
                           (.327,.137,.005,navy)]:
        cyl(0,.027,z,radius,h,col,n=56)
    spark(0,.027,.531,.163,cyan)
    spark(.111,.024,.644,.055,amber)
    c.hoop(0,.027,.535,.183,.006,violet,tilt=1.12)
    for s in (-1,1):
        x=.483*s
        cyl(x,.045,.233,.057,.234,white,.034)
        slab(x,.045,.359,.211,.27,.025,.033,white)
        slab(x,.045,.375,.186,.249,.009,.026,navy)
        for j in range(5):
            b(x,.119-.036*j,.381,.123-.012*j,.019,.004,cyan if j%2 else violet)

    # inquiry_clerk.handle_turn retains the previous station when omitted.
    board_start=len(c.geo.vertices)
    b(0,.552,.454,1.095,.039,.618,silver)
    b(0,.528,.454,1.08,.014,.602,indigo)
    b(0,.516,.454,1.062,.012,.588,navy)
    lettering('大模型交互 · 结构化输出',0,.508,.691,.053,white,width=.92)
    b(0,.505,.631,.972,.005,.003,violet)
    for j,(msg,label) in enumerate([('北站还有车吗？','第一轮'),('现在还有几辆车？','第二轮')]):
        z=.492-.186*j
        lettering(label,-.394,.501,z+.082,.034,cyan,width=.16)
        b(-.29,.495,z,.39,.014,.103,indigo)
        c.profile([(-.45,z-.079),(-.403,z-.05),(-.45,z-.05)],.495,.013,indigo)
        lettering(msg,-.29,.486,z,.038,white,width=.355)
    for z in (.492,.306):
        b(-.048,.493,z,.066,.005,.005,cyan)
        c.profile([(-.029,z-.015),(-.006,z),(-.029,z+.015)],.493,.005,cyan)
    b(.252,.497,.409,.484,.016,.39,'263463')
    lettering('多轮状态 · JSON',.252,.485,.558,.037,cyan,width=.42)
    for x,z,line in [(.061,.49,'{'),(.252,.437,'"intent": "check_bikes",'),(.061,.317,'}')]:
        lettering(line,x,.483,z,.041,white)
    lettering('"station": "北站"',.22,.483,.392,.035,amber,width=.37)
    lettering('沿用上一轮站名',.252,.483,.26,.033,mint,width=.38)
    obj=c.geo.finish('Building_18',bevel=.0013)
    obj['board_start']=board_start
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_18(sc.collection)
    bpy.context.view_layer.update()
    print('AI Pavilion metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.52645,1.52645,1.447697)))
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
        ('AI Pavilion',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('AI Pavilion')
    cam.type='ORTHO'
    cam.ortho_scale=3.66
    sc.camera=aim(cam,(2.13,-6,2.02),(0,0,.525))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_18_ai_pavilion_v1.png')
    bpy.ops.render.render(write_still=True)
    # Isolate the dialogue wall for the second plate, without slicing solids.
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm,geom=list(bm.verts)[:obj['board_start']],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
    c.box(0,.651,.57,1.6,.058,1.14, '273746')
    c.geo.finish('Dialogue backdrop',bevel=0)
    cam.ortho_scale=1.206
    target=Vector((0,.43,.454))
    direction=Vector((0,-6,0))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_18_llm_detail_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
