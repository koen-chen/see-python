"""03 街角咖啡亭. Corner specialty coffee kiosk and studio views."""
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


def build_building_03(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    steel,navy,stone,white='293638','102947','ded6c4','fffdf4'
    verm,amber,oak,grain='f04a19','ffab16','dda365','894724'
    glass,sky,light='b7dcec','6dabb9','ffe3a1'
    cedar=('c37b42','d18b4d','e1a561','b76a34','d99153')
    for col in (glass,sky,light):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.16
        if col==glass:
            p['Alpha'].default_value=.10
        if col==light:
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=3

    cream,coffee,brass,mint='fff2cf','482619','f5b84a','68ddbd'
    slate,chrome,ink='172727','b3c2ca','211d2c'
    cyl=c.cyl
    for col in (chrome,brass):
        inputs=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        inputs['Metallic'].default_value=.56
        inputs['Roughness'].default_value=.32

    def lettering(text,x,y,z,size,col):
        # Bake Blender's built-in type into the same mesh as the sign.
        font=bpy.data.curves.new('Coffee lettering','FONT')
        font.body,font.size,font.align_x=text,size,'CENTER'
        ob=bpy.data.objects.new('Coffee lettering',font)
        bpy.context.scene.collection.objects.link(ob)
        try:
            mesh=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
            c.geo.add([(x+p.co.x,y,z+p.co.y) for p in mesh.vertices],
                      [tuple(f.vertices) for f in mesh.polygons],col)
        finally:
            bpy.data.objects.remove(ob,do_unlink=True)
            bpy.data.curves.remove(font)

    def cup(x,y,z,scale,angle=0,badge=False):
        # Flatten a turned ceramic cup into bas-relief, tipping its rim forward.
        start=len(c.geo.vertices)
        if badge:
            for rad,depth,col in [(1,.046,steel),(.977,.115,brass),(.88,.131,ink)]:
                r((0,-depth,0),(0,0,0),rad,col,64)
            c.hoop(0,-.132,0,.816,.009,brass,vertical=True)
        relief=len(c.geo.vertices)
        c.loft([c.ring(-.052,0,h,a,48) for h,a in
                [(-.409,.206),(-.374,.295),(-.31,.354),(-.214,.396),(.035,.425)]],cream,True)
        c.hoop(.416,0,-.125,.151,.048,cream,vertical=True)
        cyl(-.052,0,.043,.383,.016,coffee,n=48)
        c.hoop(-.052,0,.041,.414,.025,white)
        cyl(-.025,0,-.472,.365,.072,cream,.58,48)
        for j in (-1,0,1):
            prev=None
            for i in range(17):
                t=i/16
                p=(.195*j-.045+.042*sin(2*pi*t),0,.202+t*(.449-.104*abs(j)))
                if prev:r(prev,p,.031-.017*t,amber)
                prev=p
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            if i>=relief:
                v,w=(-.19 if badge else -.057)+.105*v,w+.245*v
            c.geo.vertices[i]=(x+scale*(u*cos(angle)-v*sin(angle)),
                               y+scale*(u*sin(angle)+v*cos(angle)),z+scale*w)

    # Ground slab, steel posts and individual cedar rainscreen boards.
    b(0,0,.015,1.108,.936,.03,'aca99e')
    b(0,0,.034,1.134,.956,.02,stone)
    b(0,.382,.442,.877,.044,.796,grain)
    b(-.412,.093,.442,.043,.582,.796,grain)
    for i in range(21):
        b((i-10)*.04,.409,.442,.037,.02,.796,cedar[i%5])
    for i in range(15):
        b(-.44,-.18+.038*i,.441,.018,.035,.79,cedar[i%5])
    for x in (-.428,.428):
        for y in (-.21,.385):
            b(x,y,.442,.046,.046,.796,steel)
            b(x,y,.075,.055,.055,.062,'4e5a5e')
    for i in range(16):
        y=-.181+i*.036
        bottom=.741 if -.15<y<.345 else .044
        b(.425,y,(bottom+.839)/2,.049,.033,.839-bottom,cedar[i%5])
    # East staff entrance with a glazed upper panel, lever and sill.
    for y in (-.132,.332):
        b(.427,y,.39,.058,.024,.692,steel)
    b(.427,.10,.719,.058,.488,.042,steel)
    b(.45,.10,.054,.13,.472,.02,'b7b8ad')
    b(.417,.10,.385,.026,.44,.66,steel)
    for j in range(12):
        b(.433,-.098+j*.036,.238,.014,.033,.329,cedar[j%5])
    b(.435,.10,.548,.012,.391,.233,sky)
    b(.443,.10,.528,.012,.396,.012,steel)
    b(.444,-.063,.323,.019,.038,.085,steel)
    b(.46,-.025,.335,.021,.096,.015,amber)
    # Espresso menu and stocked floating shelves.
    b(0,.343,.536,.426,.031,.331,oak)
    b(0,.325,.536,.403,.009,.309,slate)
    cup(-.141,.32,.637,.059)
    lettering('COFFEE',.044,.318,.615,.066,cream)
    b(0,.318,.589,.367,.003,.004,brass)
    for j,(label,price,col) in enumerate([('ESPRESSO','03',cream),('FLAT WHITE','04',amber),
                                          ('LATTE','04',cream),('COLD BREW','05',mint)]):
        z=.545-.035*j
        lettering(label,-.063,.318,z,.033,col)
        lettering(price,.145,.318,z,.034,col)
        for k in range(4):
            ball(.054+.014*k,.318,z+.007,.0025,col)
    for side in (-1,1):
        for row in range(2):
            z=.337+.184*row
            b(.304*side,.304,z,.168,.11,.014,oak)
            b(.304*side,.256,z-.01,.156,.008,.006,light)
            for j in range(3):
                x=.304*side+(j-1)*.052
                col=(verm,mint,'4679ad',amber)[(j+row+side)%4]
                if row:
                    b(x,.29,z+.061,.046,.042,.108,col)
                    b(x,.29,z+.119,.048,.013,.01,col)
                    b(x,.268,z+.069,.031,.003,.039,cream)
                    ball(x,.265,z+.071,.008,coffee,.011)
                else:
                    cyl(x,.294,z+.049,.021,.084,coffee)
                    cyl(x,.294,z+.1,.021,.019,coffee,.009)
                    cyl(x,.294,z+.122,.009,.029,brass)
                    cyl(x,.294,z+.05,.022,.043,col)
                    b(x+.009,.294,z+.138,.027,.009,.006,steel)
    b(0,.308,.26,.74,.102,.022,oak)
    # Front desk, 270 mm finished height above grade.
    b(0,-.205,.147,.815,.115,.206,grain)
    for i in range(24):
        b((i-11.5)*.0335,-.27,.149,.03,.021,.197,cedar[(3*i)%5])
    b(0,-.224,.246,.875,.205,.017,steel)
    b(0,-.224,.262,.882,.217,.016,oak)
    # Twin brew groups, fluted drain tray and porcelain demitasses.
    b(-.125,-.215,.286,.278,.168,.028,chrome)
    for j in range(26):
        b(-.25+.01*j,-.259,.301,.005,.073,.003,steel)
    b(-.125,-.161,.363,.275,.065,.149,steel)
    for x in (-.253,.003):
        b(x,-.203,.369,.022,.132,.15,chrome)
        b(x,-.272,.368,.017,.007,.145,brass)
    b(-.125,-.212,.426,.283,.162,.068,chrome)
    b(-.125,-.296,.449,.282,.008,.009,brass)
    for x in (-.186,-.084):
        cyl(x,-.259,.384,.028,.022,brass)
        cyl(x,-.259,.368,.023,.013,chrome)
        r((x,-.26,.368),(x+.013,-.299,.362),.006,brass)
        r((x+.013,-.299,.362),(x+.024,-.339,.357),.009,ink)
        for sign in (-1,1):
            cyl(x+sign*.009,-.259,.356,.003,.013,chrome)
        b(x,-.298,.421,.073,.009,.031,steel)
        for k in range(4):
            ball(x-.024+.016*k,-.304,.421,.0048,mint if k==1 else cream)
    r((-.025,-.294,.422),(-.025,-.307,.422),.017,brass)
    r((-.025,-.308,.422),(-.025,-.31,.422),.013,cream)
    r((-.025,-.311,.422),(-.018,-.311,.43),.0016,ink)
    r((-.023,-.271,.395),(.025,-.284,.36),.004,chrome)
    r((.025,-.284,.36),(.031,-.284,.32),.004,chrome)
    for j in range(4):
        x=-.231+.064*j
        cyl(x,-.22,.479,.022,.038,cream,.014)
        c.hoop(x+.021,-.22,.478,.009,.0035,cream,vertical=True)
    # Grinder with smoked hopper and beans.
    cyl(-.33,-.21,.278,.046,.016,steel)
    cyl(-.33,-.194,.338,.03,.12,steel)
    cyl(-.33,-.206,.402,.041,.055,chrome)
    b(-.33,-.248,.394,.032,.033,.043,ink)
    cyl(-.33,-.206,.473,.024,.09,glass,.05)
    for i in range(42):
        a=i*2.4
        d=.005*(i%6)
        ball(-.33+d*cos(a),-.206+d*sin(a),.441+.0014*i,.007,(grain,coffee)[i%2],.009)
    cyl(-.33,-.206,.521,.051,.009,steel)
    # Nested takeaway cups and lids.
    for x,y,count in [(.085,-.211,6),(.149,-.205,3)]:
        cyl(x,y,.309,.022,.078,'ce8c50',.03)
        for i in range(count):
            cyl(x,y,.348+i*.008,.031,.007,cream,.03)
        cyl(x,y,.35+count*.008,.032,.009,ink,.03)
        cyl(x,y,.356+count*.008,.025,.005,ink)
        ball(x,y-.026,.312,.011,coffee)
    # Clear bell jar over three chocolate-chip muffins.
    cyl(.251,-.222,.28,.077,.02,grain)
    cyl(.251,-.222,.292,.073,.006,brass)
    for x,y in [(.222,-.24),(.278,-.24),(.251,-.193)]:
        cyl(x,y,.31,.017,.029,'b56832',.022)
        ball(x,y,.326,.024,'f0a54f',.019)
        for k in range(5):
            ball(x+.012*cos(k*1.26),y+.012*sin(k*1.26),.341,.0035,coffee)
    c.loft([c.ring(.251,-.222,h,d,40) for h,d in
            [(.296,.071),(.344,.071),(.361,.064),(.378,.042),(.385,.009)]],glass,True)
    c.hoop(.251,-.222,.301,.07,.002,chrome)
    ball(.251,-.222,.394,.011,brass)
    b(.372,-.233,.277,.067,.066,.014,steel)
    b(.372,-.233,.317,.017,.022,.075,brass)
    b(.372,-.244,.368,.096,.02,.083,ink)
    b(.372,-.256,.368,.084,.005,.072,'166360')
    cup(.372,-.259,.378,.031)
    b(.372,-.26,.344,.057,.003,.008,mint)
    # Top-hinged glazed hatch and steel gas stays.
    for x in (-.405,.405):
        r((x,-.232,.775),(x,-.457,.693),.009,steel)
        r((x,-.23,.521),(x,-.411,.71),.005,'a3afb4')
    for y,z in [(-.232,.775),(-.457,.693)]:
        b(0,y,z,.825,.018,.016,steel)
    c.loft([[(x,y,z) for y,z in [(-.455,.694),(-.233,.775),
                                      (-.233,.781),(-.455,.700)]]
            for x in (-.4,.4)],glass)
    for x in (-.287,.287):
        r((x,-.132,.844),(x,-.132,.68),.004,steel)
        c.cyl(x,-.132,.674,.023,.027,steel)
        ball(x,-.132,.629,.042,light,n=24)

    # Hinged oak sandwich board, both feet on the terrace.
    x=-.445
    for side in (1,-1):
        start=len(c.geo.vertices)
        for dx in (-.096,.096):
            b(x+dx,0,.263,.018,.019,.438,oak)
        for z in (.127,.456):
            b(x,0,z,.18,.019,.021,oak)
        b(x,0,.291,.175,.013,.31,slate)
        if side==1:
            cup(x,-.007,.371,.1)
            lettering('COFFEE',x,-.01,.27,.037,cream)
            for i,col in enumerate((amber,cream,mint)):
                b(x-.015,-.01,.237-.03*i,.093-.012*i,.003,.007,col)
                b(x+.055,-.01,.237-.03*i,.02,.003,.007,col)
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(u,-.39+side*(v+.16*(w-.482)),w)
    r((x-.11,-.39,.48),(x+.11,-.39,.48),.009,brass)
    b(.423,-.391,.106,.189,.129,.124,stone)
    b(.423,-.391,.171,.168,.108,.009,grain)
    for i in range(13):
        x=.423+.063*cos(i*2.4)
        y=-.391+.035*sin(i*2.4)
        ball(x,y,.192+.023*cos(i),.023,('387c4c','82ad34','46995b')[i%3],.055)
    for x in (.112,.288):
        b(x,-.395,.101,.024,.103,.115,steel)
    for j in range(3):
        b(.202,-.435+.04*j,.166,.246,.036,.021,oak)

    # Cantilevered orange cap, open clerestory well and timber soffit.
    for i in range(29):
        x=(i-14)*.039
        for a,d in ([(-.461,-.095),(.271,.461)] if abs(x)<.36 else [(-.461,.461)]):
            b(x,(a+d)/2,.844,.036,d-a,.023,oak)
    for x in (-.466,.466):
        b(x,0,.875,.224,.974,.042,steel)
    for y,d in [(-.291,.392),(.379,.216)]:
        b(0,y,.875,.713,d,.042,steel)
    for x in (-.468,.468):
        b(x,0,.937,.234,.99,.103,verm)
    for y,d in [(-.262,.334),(.383,.224)]:
        b(0,y,.937,.703,d,.103,verm)
    for side in (-1,1):
        b(side*.263,-.462,.937,.177,.066,.103,verm)
        b(side*.38,-.482,1.001,.41,.026,.035,verm)
    # Leave the middle of the front lip open for the badge.
    for s in (-1,1):
        if s>0: b(0,.482,1.001,1.17,.026,.035,verm)
        b(s*.572,0,1.001,.026,.938,.035,verm)
    for s in (-1,1):
        for z in (1.012,1.144):
            b(0,.088+s*.193,z,.747,.02,.026,steel)
            b(s*.365,.088,z,.02,.369,.026,steel)
        for j in range(6):
            b((j-2.5)*.143,.088+s*.193,1.076,.016,.02,.15,steel)

    for i in range(5):
        x=(i-2)*.143
        for y in (-.116,.292):
            b(x,y,1.075,.128,.012,.116,sky)
        b(x,.088,1.162,.136,.387,.016,sky)
        b(x-.0715,.088,1.152,.009,.394,.02,steel)
    for s in (-1,1):
        b(s*.375,.088,1.075,.011,.349,.116,sky)
        b(0,.088+s*.205,1.172,.787,.028,.039,verm)
        b(s*.38,.088,1.172,.027,.388,.039,verm)
    # Frontal badge recessed into a shallow fascia pocket.
    b(0,-.424,1.014,.086,.056,.178,steel)
    cup(0,-.451,1.091,.168,badge=True)
    for y in (-.404,-.313):
        b(.518,y,.778,.012,.012,.128,steel)
    for side in (-1,1):
        cup(.518,-.357,.641,.094,side*pi/2,badge=True)
    obj=c.geo.finish('Building_03',bevel=.0011)
    obj.modifiers[0].use_clamp_overlap=True
    return obj

def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_03(sc.collection)
    bpy.context.view_layer.update()
    print('KIOSK metres',tuple(obj.dimensions),flush=True)
    assert all(abs(a-b)<.00001 for a,b in zip(obj.dimensions,(1.17,.99,1.259)))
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
        ('Kiosk',(.25,-.12,.8),5,.43,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Kiosk')
    cam.type='ORTHO'
    cam.ortho_scale=3.12
    sc.camera=aim(cam,(2.55,-6,2.38),(0,0,.615))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_03_coffee_v2.png')
    bpy.ops.render.render(write_still=True)

    cam.ortho_scale=1.40
    sc.camera.location=(.38,-6,1.15)
    sc.camera.rotation_euler=(Vector((0,-.15,.392))-sc.camera.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_03_coffee_detail.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
