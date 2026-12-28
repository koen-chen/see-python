"""11 创客工坊. North-lit engineering studio in final city metres."""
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


def build_building_11(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    teal,oak,orange,mint="00a5ad","cf8b48","ff6217","65eac7"
    navy,iron,silver,copper='10233c','28343e','b9cad1','f29151'
    glass,roof,white,stone='b2e6ff','538aa2','fff9e7','e1ddd2'
    gold,green,lit='ffbd14','15ff91','fff1bd'
    for col in (glass,roof,silver,copper,lit,green):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.22
        if col==glass:p['Alpha'].default_value=.043
        if col in (silver,copper):p['Metallic'].default_value=.54
        if col in (lit,green):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=1.6

    def disc(x,y,z,radius,d,col):
        r((x,y+d/2,z),(x,y-d/2,z),radius,col,64)

    def gear(x,y,z,size,col,depth):
        # Closed toothed rim with a through bore.
        rows=[]
        for i in range(81):
            a=2*pi*i/80
            outer=1 if i%8 in (2,3,4,5) else .77
            rows.append([(x+size*d*cos(a),y+v*depth/2,z+size*d*sin(a))
                         for d,v in ((.47,1),(outer,1),(outer,-1),(.47,-1))])
        c.loft(rows,col,False,False)

    def badge(x,y,z,size,angle=0):
        start=len(c.geo.vertices)
        for rad,d,col in [(1,.075,iron),(.975,.115,copper),(.868,.142,navy)]:
            disc(0,-d/2,0,rad,d,col)
        gear(0,-.172,0,.736,copper,.065)
        # Diagonal open-ended spanner and ring handle.
        r((-.43,-.249,-.43),(.302,-.249,.302),.084,white,24)
        c.hoop(-.42,-.25,-.42,.12,.051,white,vertical=True)
        disc(-.42,-.296,-.42,.072,.012,teal)
        c.profile([(.17,.34),(.21,.204),(.35,.157),(.516,.185),(.61,.32),
                   (.607,.468),(.435,.318),(.325,.347),(.302,.455),
                   (.458,.616),(.293,.595),(.174,.48)],-.26,.107,white)
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    # Granite apron, exposed frame and clear corner shopfront.
    b(0,0,.019,1.6,1.34,.038,'adb3b5')
    b(0,0,.049,1.581,1.32,.022,stone)
    b(-.38,-.534,.067,.548,.232,.014,silver)
    b(0,.601,.59,1.49,.071,1.06,stone)
    for s in (-1,1):
        for y in (-.396,.575):
            b(.705*s,y,.572,.091,.087,1.024,iron)
            b(.705*s,y,.119,.11,.103,.118,stone)
        b(.732*s,.081,.558,.012,.87,.962,glass)
        b(.728*s,.081,.137,.046,.885,.148,stone)
        for y in (-.09,.22):
            b(.733*s,y,.602,.023,.022,.856,iron)
        b(.733*s,.087,.821,.023,.888,.022,iron)
        b(.749*s,.085,.23,.017,.912,.031,teal)
        for i in range(7):
            b(.756*s,.317+.044*i,.611,.06,.016,.815,copper)
    b(0,-.399,.945,1.34,.015,.208,glass)
    for j in range(8):
        b((j-3.5)*.179,-.403,.94,.014,.025,.204,iron)
    b(0,-.41,.833,1.48,.052,.031,iron)
    b(.261,-.404,.131,.812,.041,.14,stone)
    b(.261,-.407,.509,.81,.011,.615,glass)
    for x in (-.137,.235,.657):
        b(x,-.417,.508,.016,.028,.619,iron)
    b(.259,-.423,.206,.818,.038,.022,teal)
    # Centered on the V12 local door axis.
    for s in (-1,1):
        x=-.38+s*.115
        b(x,-.405,.404,.223,.014,.66,glass)
        for dx in (-.11,.11):b(x+dx,-.413,.404,.012,.028,.66,teal)
        for h in (.09,.722):b(x,-.413,h,.23,.028,.027,teal)
        u=-.38+s*.032
        b(u,-.452,.387,.01,.012,.154,copper)
        for h in (.319,.455):b(u,-.434,h,.01,.036,.012,copper)
    b(-.38,-.411,.771,.474,.04,.072,iron)
    # Suspend the status plaque at the canopy lip for a clear elevated view.
    b(-.38,-.609,.778,.266,.018,.083,navy)
    lettering('开放中',-.38,-.62,.778,.056,lit,width=.224)
    b(-.641,-.4,.448,.05,.058,.757,stone)
    b(-.38,-.505,.847,.611,.238,.028,teal)
    b(-.38,-.614,.83,.611,.021,.012,copper)
    for i in range(15):
        b(-.655+i*.039,-.523,.825,.027,.155,.014,oak)

    # Concrete cap, floated enamel fascia and loft glazing.
    b(0,.095,1.061,1.558,1.136,.058,stone)
    b(0,-.444,1.17,1.552,.082,.174,teal)
    b(0,-.487,1.246,1.554,.012,.012,copper)
    lettering('创客工坊',.289,-.49,1.164,.117,white,width=.79)
    badge(-.38,-.506,1.141,.2)
    b(-.38,-.486,1.144,.077,.056,.241,iron)
    b(.743,-.511,.964,.012,.226,.019,iron)
    for s in (-1,1):
        b(.738*s,.11,1.171,.021,1.026,.166,roof)
        for j in range(7):
            b(.742*s,-.395+.168*j,1.17,.039,.014,.17,iron)
        badge(.743,-.554,.829,.115,s*pi/2)
    b(0,.603,1.169,1.46,.047,.167,iron)
    b(0,.1,1.267,1.55,1.105,.041,iron)
    # Local -X is north in the placed building. Two glazed monitors.
    for x in (-.643,-.108):
        for y in (-.333,.519):
            c.loft([[(x,v,1.286),(x,v,1.537),(x+.444,v,1.326),(x+.444,v,1.286)]
                    for v in (y-.014,y+.014)],stone)
        b(x,.093,1.412,.013,.848,.242,roof)
        b(x+.444,.093,1.307,.019,.851,.042,iron)
        for j in range(6):
            y=-.333+.17*j
            b(x-.006,y,1.414,.026,.014,.25,iron)
            r((x,y,1.547),(x+.452,y,1.332),.009,silver)
        c.loft([[(x,y,1.526),(x,y,1.546),(x+.46,y,1.331),(x+.46,y,1.311)]
                for y in (-.355,.543)],teal)
        b(x,.094,1.55,.036,.9,.018,silver)
    # Spun-metal cyclone collector, return duct and rain hood.
    x,y=.541,.341
    b(x,y,1.32,.269,.277,.069,stone)
    for h,a,d,top in [(1.394,.049,.09,.049),(1.48,.05,.117,.106),
                      (1.591,.106,.108,.106),(1.68,.06,.08,.06),(1.731,.124,.037,.044)]:
        c.cyl(x,y,h,a,d,silver,top,48)
    for h in (1.542,1.632):c.hoop(x,y,h,.108,.008,copper)
    r((x,y,1.592),(x,-.14,1.592),.044,silver,32)
    ball(x,-.14,1.592,.044,silver,n=24)
    c.cyl(x,-.14,1.44,.044,.304,silver)
    for v in (.16,-.04):r((x,v,1.592),(x,v+.014,1.592),.049,iron,32)
    b(x,-.14,1.302,.163,.156,.028,copper)

    # Backlit tool board and labeled module trays.
    b(0,.539,.552,1.315,.036,.834,iron)
    b(0,.516,.584,1.279,.014,.718,'996039')
    b(0,.484,.948,1.29,.067,.014,lit)
    for i in range(31):
        for j in range(9):
            u,v=-.6+.04*i,.545+.041*j
            if u<-.135 or v>.72:
                r((u,.505,v),(u,.511,v),.0045,iron,8)
    for i in range(6):
        u=-.577+.074*i
        h=.788-.019*(i%2)
        r((u,.471,h),(u,.471,h-.132),.009,silver)
        r((u,.471,h-.106),(u,.471,h-.196),.018,(teal,orange,gold)[i%3])
        if i%3==0:b(u,.471,h,.068,.029,.035,silver)
        elif i%3==1:c.hoop(u,.471,h,.022,.007,silver,vertical=True)
        else:b(u,.471,h,.019,.022,.051,iron)
        b(u,.494,h-.06,.022,.051,.009,copper)
    for j,title in enumerate(('标准库','模块箱')):
        u=.039+.395*j
        b(u,.467,.867,.371,.049,.088,navy)
        lettering(title,u,.44,.867,.058,lit,width=.30)
        for k in range(3):
            for i in range(4):
                x=u+(i-1.5)*.091
                z=.763-.088*k
                b(x,.454,z,.084,.103,.077,(teal,orange,'416ba3',gold)[(i+k+j)%4])
                b(x,.4,z,.043,.005,.019,white)
                b(x,.395,z+.017,.058,.011,.009,iron)
    # Separate .venv display on its own illuminated shelf.
    b(-.406,.398,.326,.407,.226,.023,oak)
    b(-.406,.39,.362,.352,.173,.05,navy)
    lettering('.venv',-.406,.299,.346,.047,lit)
    b(-.406,.39,.479,.349,.17,.183,glass)
    for u in (-.576,-.236):
        b(u,.307,.479,.009,.008,.184,silver)
    b(-.406,.39,.574,.357,.178,.013,teal)
    for j in range(3):
        b(-.502+.096*j,.39,.427,.08,.08,.08,(orange,teal,gold)[j])
        b(-.502+.096*j,.39,.477,.041,.041,.02,white)

    # Oak bench, drawer pedestal and printer.
    b(.254,-.045,.316,.779,.326,.028,oak)
    for x in (-.109,.616):
        for y in (-.174,.087):b(x,y,.18,.024,.024,.244,iron)
    for z in (.114,.182,.25):
        b(.474,-.041,z,.22,.26,.063,teal)
        b(.474,-.177,z,.094,.012,.009,silver)
    b(.042,-.058,.351,.279,.24,.042,iron)
    b(.042,-.08,.382,.212,.15,.014,lit)
    b(.042,-.08,.425,.078,.077,.075,orange)
    for i in range(5):b(.042,-.119,.396+.013*i,.078,.002,.003,'df4616')
    for x in (-.08,.164):
        b(x,-.044,.501,.02,.024,.299,iron)
        c.cyl(x,-.066,.503,.006,.288,silver)
    for z in (.514,.646):b(.042,-.051,z,.266,.025,.021,iron)
    b(.042,-.08,.519,.065,.043,.058,teal)
    c.cyl(.042,-.084,.477,.008,.028,copper,.016)
    for j in range(5):b(.042,-.104,.5+.008*j,.044,.006,.003,iron)
    disc(.134,.001,.603,.056,.048,orange)
    disc(.134,-.025,.603,.024,.009,iron)
    r((.134,-.028,.603),(.042,-.078,.546),.0025,orange)
    b(.042,-.181,.35,.091,.009,.027,teal)
    for j in range(3):ball(.116+.017*j,-.181,.349,.005,green)
    # Dual coding monitors and soldering dock.
    for j,x in enumerate((.344,.53)):
        b(x,.012,.339,.098,.082,.017,iron)
        b(x,.012,.412,.017,.013,.146,silver)
        b(x,.002,.48,.18,.023,.142,iron)
        b(x,-.011,.48,.163,.006,.123,navy)
        for i in range(8):
            w=.026+.014*((i*5+j)%6)
            b(x-.072+w/2+.012*(i%3),-.016,.529-.014*i,w,.003,.005,(mint,lit,orange)[i%3])
    b(.414,-.115,.341,.191,.084,.021,iron)
    for j in range(4):
        for i in range(10):b(.335+.017*i,-.142+.017*j,.354,.014,.012,.005,silver)
    b(.569,-.127,.35,.076,.094,.039,navy)
    r((.553,-.155,.373),(.595,-.084,.44),.011,orange)
    r((.553,-.155,.373),(.532,-.19,.339),.004,silver)
    c.hoop(.559,-.145,.386,.016,.004,copper,vertical=True)

    # Glazed prototype vitrine and graphite trough.
    b(.44,-.546,.168,.237,.19,.216,iron)
    b(.44,-.546,.284,.25,.201,.016,copper)
    b(.44,-.546,.384,.238,.186,.189,glass)
    for x in (.325,.555):
        for y in (-.634,-.458):b(x,y,.388,.007,.007,.19,silver)
    b(.44,-.546,.484,.244,.194,.012,teal)
    b(.44,-.544,.316,.019,.018,.066,iron)
    gear(.44,-.546,.383,.082,orange,.036)
    b(.066,-.548,.129,.289,.176,.138,iron)
    b(.066,-.548,.198,.269,.158,.009,'654135')
    for i in range(20):
        ball(.066+.106*cos(i*2.4),-.548+.053*sin(i*2.4),.219,.026,
             ('5e973a','97c936','217753')[i%3],.049+.02*sin(i))
    obj=c.geo.finish('Building_11',bevel=.0013)
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_11(sc.collection)
    bpy.context.view_layer.update()
    print('Maker metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.61403,1.417,2.016)))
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
        ('Maker',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Maker')
    cam.type='ORTHO'
    cam.ortho_scale=4.15
    sc.camera=aim(cam,(2.78,-6,3.22),(0,0,.796))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_11_maker_lab_v2_cn.png')
    bpy.ops.render.render(write_still=True)
    # Place the near plane between the storefront and bench for an interior study.
    cam.ortho_scale=1.49
    cam.clip_start=5.64
    target=Vector((0,.14,.515))
    direction=Vector((0,-6,.32))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_11_workshop_v2_cn.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
