"""12 应急维修站. South-facing municipal inspection bay and fare diagnostics."""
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


def build_building_12(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    rescue,oak,red,mint="1c7c54","d59b60","e73525","75edc6"
    navy,iron,silver,copper='10233c','28343e','b9cad1','f29151'
    glass,roof,white,stone='b2e6ff','538aa2','faf9f4','e6e6dd'
    stop='ff361a'
    gold,green,lit='ffbd14','00ff72','fff1bd'
    for col in (glass,roof,silver,copper,lit,green,stop):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.22
        if col==glass:p['Alpha'].default_value=.043
        if col==roof:p['Alpha'].default_value=.63
        if col in (silver,copper):p['Metallic'].default_value=.54
        if col in (lit,green,stop):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=1.6

    def disc(x,y,z,radius,d,col):
        r((x,y+d/2,z),(x,y-d/2,z),radius,col,64)

    def shield(x,y,z,size,col,mark):
        outline=[(0,-.72),(.31,-.52),(.5,-.24),(.57,.02),(.57,.43),
                 (0,.664),(-.57,.43),(-.57,.02),(-.5,-.24),(-.31,-.52)]
        c.profile([(x+u*size,z+v*size) for u,v in outline],y,.047*size,col)
        check=[(-.37,.015),(-.122,-.247),(-.032,-.247),(.386,.214),
               (.259,.328),(-.083,-.046),(-.25,.129)]
        c.profile([(x+u*size,z+v*size) for u,v in check],y-.054*size,.066*size,mark)

    def badge(x,y,z,size,angle=0):
        first=len(c.geo.vertices)
        for radius,d,col in [(1,.044,iron),(.969,.103,gold),(.868,.13,navy)]:
            disc(0,-d/2,0,radius,d,col)
        shield(0,-.157,0,1.058,white,white)
        shield(0,-.209,0,.97,rescue,white)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    # Granite apron and a two-bay concrete frame.
    b(0,0,.018,1.32,1.32,.036,'b7bdbd')
    b(0,0,.044,1.304,1.304,.016,stone)
    b(0,.573,.607,1.235,.057,1.11,stone)
    b(0,.044,.058,1.18,.997,.012,'a6b2b5')
    for s in (-1,1):
        x=.592*s
        b(x,.072,.217,.066,1.01,.33,stone)
        b(x,.073,.671,.021,.994,.589,glass)
        b(x,.071,1.049,.081,1.021,.2,stone)
        for y in (-.416,-.187,.064,.315,.555):
            b(x,y,.661,.046,.028,.604,iron)
        for z in (.378,.833,.947):
            b(x,.074,z,.044,1.004,.024,iron)
        for z,d,col in [(.254,.122,rescue),(.17,.015,gold),(.144,.023,red)]:
            b(s*.629,.067,z,.012,1.008,d,col)
        for y in (-.435,.547):
            b(x,y,.57,.084,.069,1.034,rescue)
            b(x,y,.106,.093,.078,.106,iron)
    b(.045,-.29,.51,.041,.344,.892,iron)
    b(.045,-.294,.52,.049,.323,.802,glass)
    b(.045,-.456,.539,.076,.065,.974,rescue)
    b(.287,-.441,.867,.485,.038,.217,glass)
    b(.32,-.449,.394,.44,.019,.66,glass)
    for x in (.1,.54):b(x,-.452,.394,.022,.044,.66,iron)
    for z in (.078,.713):b(.32,-.454,z,.46,.043,.025,iron)
    b(.32,-.463,.318,.42,.007,.021,rescue)
    b(.32,-.463,.337,.42,.007,.007,gold)
    for z in (.35,.492):b(.162,-.481,z,.014,.05,.014,silver)
    b(.162,-.51,.421,.017,.017,.158,silver)
    b(.32,-.522,.058,.453,.158,.012,silver)
    # Suspended canopy, illuminated status box and planter.
    b(.32,-.518,.821,.536,.227,.032,iron)
    b(.32,-.606,.777,.53,.041,.089,rescue)
    lettering('值班室',.32,-.629,.777,.059,lit,width=.329)
    b(.32,-.599,.727,.482,.016,.01,lit)
    for x in (.111,.529):r((x,-.469,.94),(x,-.601,.832),.007,silver)
    b(.045,-.517,.49,.092,.07,.207,red)
    b(.045,-.555,.5,.074,.01,.142,iron)
    disc(.045,-.568,.464,.025,.018,stop)
    for i in range(3):b(.045,-.563,.53+i*.011,.054,.005,.004,silver)
    b(.045,-.558,.583,.062,.009,.012,green)
    b(.583,-.551,.13,.126,.157,.155,iron)
    b(.583,-.551,.209,.114,.144,.009,oak)
    for i in range(14):
        ball(.583+.038*cos(i*2.4),-.55+.049*sin(i*2.4),.239,.021,
             ('589231','89b538','237548')[i%3],.05+.027*sin(i))
    # Raised glazed sectional shutter, protected jambs and threshold.
    for z in (.714,.837,.96):
        b(-.27,-.439,z,.548,.014,.12,glass)
        b(-.27,-.454,z-.058,.56,.033,.015,silver)
    for x in (-.543,-.003):
        b(x,-.45,.527,.023,.033,.928,iron)
    b(-.271,-.457,.643,.562,.038,.016,gold)
    b(-.273,-.525,.055,.53,.081,.006,iron)
    for i in range(10):
        b(-.5+i*.05,-.525,.059,.024,.078,.003,gold,-.41 if i<5 else .41)
    for x in (-.549,-.007):
        c.cyl(x,-.59,.138,.019,.171,iron)
        for z in (.132,.192):c.cyl(x,-.59,z,.02,.033,gold)
        c.cyl(x,-.59,.063,.033,.018,silver)
    # Station identity, continuous rescue stripe and suspended blade.
    def roof_frame(x,y,z,w,d,h,col):
        # Leave a continuous daylight opening below the glazing.
        for a,bound in [(x-w/2,-.5),(.136,x+w/2)]:
            b((a+bound)/2,y,z,bound-a,d,h,col)
        for a,bound in [(y-d/2,-.245),(.36,y+d/2)]:
            b(-.182,(a+bound)/2,z,.636,bound-a,h,col)
    roof_frame(0,.045,.984,1.272,1.101,.043,iron)
    roof_frame(0,.043,1.109,1.28,1.096,.213,stone)
    b(0,-.511,1.111,1.288,.035,.211,rescue)
    b(0,-.532,1.015,1.283,.012,.017,gold)
    lettering('应急维修站',.151,-.533,1.119,.135,white,width=.878)
    badge(-.428,-.54,1.124,.171)
    b(.604,-.517,.952,.018,.222,.022,iron)
    for s in (-1,1):badge(.604,-.544,.854,.091,s*pi/2)
    # Parapet and roof lantern with pitched glazing.
    roof_frame(0,.045,1.224,1.297,1.13,.025,iron)
    for s in (-1,1):
        b(.626*s,.045,1.272,.042,1.128,.074,stone)
        b(0,.045+s*.542,1.271,1.221,.044,.073,stone)
        b(.626*s,.045,1.313,.046,1.13,.009,silver)
    roof_frame(-.182,.057,1.276,.706,.704,.074,rescue)
    for s in (-1,1):
        for i in range(5):
            y=-.272+.165*i
            r((-.182,y,1.461),(-.182+s*.344,y,1.319),.012,silver)
            if i<4:
                c.loft([[(-.182,v,1.454),(-.182+s*.34,v,1.312),
                         (-.182+s*.34,v,1.32),(-.182,v,1.462)]
                        for v in (y,y+.162)],roof)
        c.profile([(-.523,1.312),(.159,1.312),(-.182,1.458)],.058+s*.33,.013,glass)
    b(-.182,.058,1.463,.031,.69,.022,iron)
    # Radio, condenser and raised amber/red emergency light bar.
    b(.392,.298,1.354,.309,.34,.237,silver)
    for i in range(8):
        b(.548,.298,1.27+.023*i,.009,.287,.012,iron)
        b(.392,.125,1.27+.023*i,.256,.009,.012,iron)
    c.cyl(.392,.298,1.477,.121,.014,iron,n=40)
    for i in range(1,6):c.hoop(.392,.298,1.487,.021*i,.003,silver)
    for i in range(4):
        a=i*pi/4
        b(.392,.298,1.491,.236,.006,.006,silver,a)
    c.cyl(.503,.489,1.509,.008,.54,iron)
    c.cyl(.503,.489,1.385,.022,.212,silver)
    ball(.503,.489,1.78,.014,red)
    c.cyl(.356,-.224,1.303,.085,.13,iron)
    c.cyl(.356,-.224,1.511,.031,.312,silver)
    for z in (1.388,1.605):c.cyl(.356,-.224,z,.038,.028,rescue)
    for z in (1.67,1.788):b(.356,-.224,z,.438,.145,.023,iron)
    for i,col in enumerate((red,stop,white,gold,'ff9209')):
        x=.356+.084*(i-2)
        b(x,-.224,1.729,.08,.126,.099,col)
        for j in range(4):b(x-.03+j*.02,-.289,1.729,.005,.005,.081,lit if i==2 else col)

    # Compact electric service cart, tire hubs, tool chests and warning lamp.
    x=-.277
    for u in (-.17,.17):
        for y in (-.345,-.026):
            r((x+u-.026,y,.134),(x+u+.026,y,.134),.071,iron,32)
            r((x+u-.027,y,.134),(x+u+.027,y,.134),.04,silver,24)
        b(x+u,-.17,.247,.017,.375,.14,rescue)
        for j in range(3):
            b(x+u*1.064,-.105,.204+j*.047,.01,.201,.038,silver)
            b(x+u*1.106,-.105,.213+j*.047,.009,.072,.008,iron)
    b(x,-.186,.198,.322,.491,.104,iron)
    b(x,-.194,.26,.342,.482,.107,white)
    b(x,-.439,.254,.336,.018,.071,rescue)
    b(x,-.457,.185,.374,.032,.033,iron)
    for u in (-.127,.127):
        disc(x+u,-.453,.256,.024,.016,lit)
        for y in (-.35,-.039):b(x+u,y,.402,.016,.018,.212,iron)
    for j in range(3):b(x,-.452,.232+j*.021,.137,.008,.01,iron)
    b(x,-.351,.406,.243,.009,.171,glass)
    b(x,-.119,.352,.23,.046,.103,iron)
    c.hoop(x+.064,-.269,.374,.043,.006,iron,tilt=.5)
    r((x+.064,-.269,.374),(x+.064,-.305,.299),.008,silver)
    b(x,-.195,.504,.351,.405,.025,rescue)
    b(x,-.195,.522,.36,.415,.015,white)
    c.cyl(x,-.196,.536,.042,.015,iron)
    c.cyl(x,-.196,.57,.037,.054,gold,.028)

    diagnostics_start=len(c.geo.vertices)
    # Ch12 quote_from_text — three valid returns and one handled ValueError.
    b(0,.518,.668,1.107,.045,.46,silver)
    b(0,.492,.668,1.078,.012,.437,navy)
    b(0,.482,.832,1.074,.01,.101,rescue)
    lettering('异常检测 · 单元测试',0,.474,.832,.066,lit,width=.909)
    b(-.097,.477,.606,.004,.005,.296,silver)
    for i,(word,col) in enumerate([('try',mint),('except',gold)]):
        z=.694-i*.166
        b(-.316,.479,z,.292,.009,.106,'243d4a')
        lettering(word,-.316,.47,z-.022,.081,col)
    r((-.316,.465,.634),(-.316,.465,.59),.004,gold)
    for s in (-1,1):r((-.316,.465,.581),(-.316+s*.019,.465,.601),.004,gold)
    for i,km in enumerate((1,5,6,0)):
        z=.731-i*.076
        b(.211,.48,z,.571,.007,.067,'193347')
        lettering(f'{km} km',.035,.47,z-.016,.048,white)
        if km:
            lettering('3 元' if km<=5 else '5 元',.211,.47,z,.039,white,width=.11)
            lettering('通过',.363,.47,z,.041,mint,width=.115)
            disc(.466,.466,z,.018,.012,green)
        else:
            lettering('异常',.211,.47,z,.039,gold,width=.117)
            lettering('已捕获',.36,.47,z,.039,gold,width=.14)
            shield(.466,.464,z,.034,gold,navy)
    # Bench with a waveform scope, breaker bank and hard hats.
    b(0,.392,.321,1.103,.277,.03,oak)
    for x in (-.487,.487):
        b(x,.4,.184,.043,.197,.245,iron)
    b(-.343,.369,.388,.289,.143,.103,iron)
    b(-.379,.295,.388,.192,.008,.083,'103e42')
    for j in range(36):
        def trace(k):
            return (-.467+k*.0049,.289,.388+.029*sin(k*.394))
        r(trace(j),trace(j+1),.002,mint)
    for z in (.369,.407):disc(-.24,.292,z,.014,.014,silver)
    b(-.015,.384,.389,.282,.103,.105,silver)
    for i in range(6):
        u=-.127+i*.045
        b(u,.327,.388,.036,.015,.076,white)
        b(u,.315,.39,.025,.021,.028,red if i==5 else iron)
    b(.339,.38,.35,.374,.159,.024,iron)
    for x in (.244,.426):
        c.loft([c.ring(x,.372,.37+.057*sin(i*pi/18),.074*cos(i*pi/18),32)
                for i in range(9)],gold,True)
        c.cyl(x,.36,.368,.085,.012,gold,n=32)
        b(x,.369,.418,.016,.096,.013,gold)
    obj=c.geo.finish('Building_12',bevel=.0013)
    obj['diagnostics_start']=diagnostics_start
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_12(sc.collection)
    bpy.context.view_layer.update()
    print('Emergency metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.332,1.508,2.159)))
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
        ('Tools',(0,.285,.89),2.4,.55,(1,.61,.26),(0,.505,.55)),
        ('Emergency',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Emergency')
    cam.type='ORTHO'
    cam.ortho_scale=4.04
    sc.camera=aim(cam,(2.5,-6,3.04),(0,0,.796))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_12_emergency_v1.png')
    bpy.ops.render.render(write_still=True)
    # Isolate the instrument wall for the second plate, without slicing solids.
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm,geom=list(bm.verts)[:obj['diagnostics_start']],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
    c.box(0,.574,.57,1.6,.058,1.14, 'e6e6dd')
    c.geo.finish('Diagnostics backdrop',bevel=0)
    cam.ortho_scale=1.24
    target=Vector((0,.37,.589))
    direction=Vector((0,-6,.41))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_12_diagnostics_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
