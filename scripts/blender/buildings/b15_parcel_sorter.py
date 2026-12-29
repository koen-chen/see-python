"""15 智能快递分拣屋. Standalone review plate for the parcel workshop."""
from math import sin, cos, pi
from pathlib import Path
import sys

import bpy
from mathutils import Vector

if __package__:
    from .b01_bakery import primitives
    from .signage import lettering_batch
else:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from b01_bakery import primitives
    from signage import lettering_batch


def build_building_15(collection):
    """One city-scale mesh, centred at grade with the shopfront on -Y."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)
    cream,white,oak,wood='ffe6ba','fff9eb','cb8041','874526'
    blue,navy,orange,gold='1454be','123058','fa561b','ffb333'
    steel,glass,teal,led='a7b8c4','9eddf6','00877f','05ffba'
    kraft,paper='edb56e','ffe2a8'
    for col in (steel,glass,led,blue,orange):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.32
        if col==steel:
            p['Metallic'].default_value=.76
        elif col==glass:
            p['Alpha'].default_value=.055
            p['Roughness'].default_value=.13
        elif col==led:
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=3.2

    def parcel(x,y,base,w,d,h,col):
        z=base+h/2
        b(x,y,z,w,d,h,col)
        tape=gold if col==orange else oak
        b(x-w*.21,y,base+h,w*.15,d+.002,.002,tape)
        front=y-d/2
        b(x-w*.21,front,z,w*.15,.002,h,tape)
        b(x+w*.16,front-.001,z,w*.43,.003,h*.45,white)
        for i in (0,1,3,5,6,8):
            b(x+w*(.01+i*.037),front-.003,z,.002 if i%2 else .003,.0015,h*.26,navy)

    def greenery(x,y,z):
        b(x,y,z,.385,.095,.071,oak)
        b(x,y,z+.031,.399,.105,.016,wood)
        for i in range(17):
            u=x+(i-8)*.022
            ball(u,y+.018*sin(i*4),z+.052,.028,('347553','80ac37','509438')[i%3],
                 .038+.018*cos(i*3),8)
            if i%4==1:
                ball(u,y-.025,z+.088,.015,gold if i%3 else orange)

    # Stone apron, recessed pickup alcove and glazed return at the corner.
    b(0,0,.018,1.37,1.42,.036,'c9bba6')
    b(0,0,.044,1.35,1.40,.016,'f3e3c9')
    b(0,.604,.733,1.24,.062,1.362,cream)
    b(-.593,.06,.733,.054,1.1,1.362,cream)
    b(.495,.242,.42,.046,.67,.736,cream)
    b(.589,.606,.416,.061,.056,.728,cream)
    b(.598,-.301,.419,.009,.373,.734,glass)
    for y in (-.102,.567):
        b(.555,y,.416,.13,.048,.728,cream)
    for x in (-.59,-.29,.59):
        b(x,-.477,.416,.063,.078,.728,cream)
        b(x,-.52,.416,.032,.018,.728,oak)
    # One pane avoids doubling the alpha over the sorting demonstration.
    c.geo.add([(-.26,-.49,.145),(.56,-.49,.145),(.56,-.49,.725),
               (-.26,-.49,.725)],[(0,1,2,3)],glass)
    b(.15,-.501,.098,.83,.065,.092,blue)
    b(.15,-.511,.148,.86,.083,.021,oak)
    b(.15,-.502,.743,.84,.05,.052,oak)
    b(.598,-.302,.101,.048,.372,.098,blue)
    b(.598,-.303,.15,.061,.377,.019,oak)
    # Oak-framed street door with a brass pull and a ribbed mat.
    b(-.44,-.455,.4,.253,.012,.69,glass)
    for x in (-.55,-.33):
        b(x,-.475,.401,.025,.043,.687,blue)
    for z in (.075,.217,.648,.741):
        b(-.44,-.475,z,.24,.043,.028,blue)
    b(-.44,-.472,.145,.21,.032,.124,blue)
    b(-.44,-.493,.145,.161,.015,.077,navy)
    for z in (.306,.43):
        r((-.365,-.49,z),(-.365,-.533,z),.008,c.GOLD)
    r((-.365,-.533,.299),(-.365,-.533,.437),.009,c.GOLD)
    b(-.44,-.595,.056,.294,.15,.008,navy)
    for i in range(7):
        b(-.44,-.651+i*.019,.061,.269,.009,.004,oak)

    # Select eligible parcels, scan the address and route by priority.
    # Individual steel rollers and exposed bearings on the viewer's side.
    for y in (-.414,-.206):
        for x in (-.206,.145,.505):
            b(x,y,.195,.024,.027,.286,navy)
        b(.15,y,.343,.807,.025,.041,steel)
        b(.15,y,.323,.807,.028,.012,blue)
    for i in range(26):
        x=-.232+i*.0305
        r((x,-.406,.359),(x,-.214,.359),.013,steel,16)
        r((x,-.432,.346),(x,-.422,.346),.006,navy)
    for x,w,h,col in [(-.167,.116,.096,paper),(-.006,.14,.13,orange),
                      (.181,.105,.083,kraft),(.391,.156,.12,orange),(.506,.059,.063,paper)]:
        parcel(x,-.31,.372,w,.145,h,col)
    # Swept-back reader leaves a clear sightline through the arch.
    a=(.09,-.441,.603)
    d=(.216,-.177,.603)
    for x,y,z in (a,d):
        b(x,y,.474,.052,.05,.259,navy)
        b(x,y-.026,.477,.023,.008,.219,led)
        b(x,y,.362,.065,.061,.047,teal)
        ball(x,y,z,.034,teal)
    r(a,d,.035,teal,16)
    for dz in (-.025,.012):
        r((a[0],a[1]-.026,a[2]+dz),(d[0],d[1]-.026,d[2]+dz),.01,led)
    b(.09,-.469,.605,.088,.018,.06,navy)
    lettering('re',.09,-.48,.591,.058,led)
    for i,col in enumerate((teal,blue,orange)):
        x=-.069+i*.204
        b(x,-.34,.155,.184,.193,.015,col)
        for s in (-1,1):
            b(x+s*.088,-.34,.218,.009,.19,.121,col)
            b(x,-.34+s*.093,.207,.18,.009,.108,col)
            b(x,-.34+s*.093,.263,.19,.018,.014,col)
        b(x,-.44,.222,.065,.006,.016,navy)
        parcel(x,-.344,.163,.126,.13,.118+.009*i,(paper,kraft,orange)[i])

    # Pickup lockers face east, with dark reveals and a recessed terminal.
    b(.541,.238,.371,.067,.598,.61,navy)
    for j in range(5):
        for i in range(4):
            y,z=.016+i*.148,.135+j*.118
            col=(blue,white,orange,cream,blue,teal,white)[(i+3*j)%7]
            if i==1 and j==3:
                b(.593,y,z,.038,.14,.111,navy)
                b(.614,y,z+.014,.006,.099,.059,led)
                for k in range(3):
                    b(.619,y-.03+k*.03,z-.032,.005,.017,.009,white)
            else:
                b(.59,y,z,.033,.141,.111,col)
                b(.608,y-.042,z,.007,.016,.032,navy)
                b(.61,y+.045,z+.035,.004,.028,.009,white)
    b(.584,.238,.694,.19,.652,.034,orange)
    # Small hand truck parked on the apron.
    for x in (.508,.622):
        r((x,-.572,.09),(x,-.539,.339),.01,wood)
        r((x-.016,-.573,.084),(x+.016,-.573,.084),.032,navy,20)
        r((x-.018,-.573,.084),(x+.018,-.573,.084),.014,steel)
    for z in (.14,.204,.266,.333):
        b(.565,-.584+.132*z,z,.138,.018,.022,oak)
    b(.565,-.619,.097,.151,.126,.016,oak)
    parcel(.565,-.623,.105,.116,.098,.093,kraft)

    # Projecting enamel fascia with an isometric taped carton medallion.
    for z,w,depth,h,col in [(.767,1.29,1.17,.04,wood),(.86,1.25,1.13,.151,cream),
                             (.948,1.31,1.19,.031,oak)]:
        b(0,.058,z,w,depth,h,col)
    b(0,-.55,.85,1.288,.097,.184,blue)
    b(0,-.602,.769,1.28,.012,.014,orange)
    lettering('智能快递分拣屋',.119,-.603,.859,.113,white,width=.94)
    for rad,y,col in [(.143,-.617,orange),(.129,-.627,white),(.118,-.634,navy)]:
        r((-.463,-.58,.866),(-.463,y,.866),rad,col,64)
    def facet(points,col,y=-.641):
        c.profile([(-.463+u*.089,.866+v*.089) for u,v in points],y,.012,col)
    facet([(-.92,.47),(0,.05),(.92,.47),(0,.94)],paper)
    facet([(-.92,-.48),(-.035,-.96),(-.035,-.01),(-.92,.4)],orange)
    facet([(.035,-.96),(.92,-.48),(.92,.4),(.035,-.01)],gold)
    facet([(-.58,.31),(-.36,.21),(.59,.64),(.36,.76)],oak,-.649)
    facet([(-.58,-.11),(-.36,-.22),(-.36,.14),(-.58,.25)],white,-.649)

    # Daylit packing loft with planters, pendants and a pigeonhole shelf.
    b(0,-.46,1.185,1.18,.01,.45,glass)
    b(.591,.052,1.185,.01,1.046,.45,glass)
    for x in (-.586,0,.586):
        b(x,-.466,1.185,.068,.077,.45,cream)
    for x in (-.291,.291):
        greenery(x,-.525,1.007)
        b(x,-.47,1.192,.021,.037,.451,oak)
        r((x,-.206,1.574),(x,-.206,1.231),.005,navy)
        c.cyl(x,-.206,1.221,.069,.058,orange,.025)
        ball(x,-.206,1.194,.024,c.HONEY)
    for y in (-.204,.064,.332,.565):
        b(.597,y,1.185,.046,.036,.45,oak)
    for z in (1.002,1.319,1.397):
        b(0,-.47,z,1.219,.046,.029,oak)
        b(.599,.067,z,.044,1.095,.029,oak)
    # Wrapping bench under the two pendant shades.
    b(0,-.169,1.073,.962,.218,.023,oak)
    for x in (-.428,.428):
        b(x,-.17,1.012,.036,.174,.101,wood)
    for x,col in [(-.366,kraft),(-.174,paper),(.205,orange)]:
        parcel(x,-.174,1.085,.136,.134,.081,col)
    for j in range(3):
        z=.975+j*.142
        b(0,.384,z,1.1,.246,.019,wood)
        for i in range(6):
            parcel(-.44+.176*i,.367,z+.01,.145,.175,.075+.018*((i+j)%3),
                   (kraft,paper,orange,kraft)[(i+2*j)%4])

    # Glazed gables and pitched skylights between standing-seam edges.
    for y in (-.466,.599):
        c.profile([(-.61,1.41),(.61,1.41),(0,1.793)],y,.014,glass)
        for i in range(-2,3):
            h=.37-abs(i)*.104
            b(i*.166,y,1.41+h/2,.021,.037,h,oak)
    for s in (-1,1):
        b(s*.624,.048,1.397,.11,1.259,.041,blue)
        def slope(lo,hi,y,depth,offset,thick,col):
            pts=[(s*u,1.802-.625*u+offset+v) for u,v in
                 [(lo,0),(hi,0),(hi,thick),(lo,thick)]]
            c.profile(pts[::s],y,depth,col)
        slope(0,.672,.05,1.244,0,.014,glass)
        for lo,hi in [(0,.105),(.539,.674)]:
            slope(lo,hi,.05,1.244,0,.028,blue)
        for j in range(8):
            y=-.56+j*.174
            slope(0,.674,y,.027,-.012,.056,blue)
            if j==0:
                slope(0,.673,y-.016,.013,-.023,.023,white)
        slope(.307,.326,.05,1.24,.012,.017,steel)
    r((0,-.586,1.82),(0,.684,1.82),.033,blue,24)
    # Gable clock.
    for rad,y,col in [(.122,-.523,blue),(.106,-.535,gold),(.095,-.541,white)]:
        r((0,-.445,1.554),(0,y,1.554),rad,col,48)
    for i in range(12):
        t=i*pi/6
        ball(.079*sin(t),-.545,1.554+.079*cos(t),.006,navy,n=8)
    for x,z in [(-.044,1.584),(.05,1.598)]:
        r((0,-.55,1.554),(x,-.55,z),.007,navy)
    ball(0,-.556,1.554,.012,orange)
    obj=c.geo.finish('Building_15',bevel=.0013)
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_15(sc.collection)
    bpy.context.view_layer.update()
    print('PARCEL SORTER metres',tuple(obj.dimensions),flush=True)
    assert all(a <= b + 0.0001 for a, b in zip(obj.dimensions, (1.382, 1.440, 2.222)))
    assert obj.type=='MESH' and obj.name=='Building_15' and obj.location.length==0
    assert abs(obj.bound_box[0][2])<1e-6
    assert max(abs(a+b) for a,b in zip(obj.bound_box[0][:2],obj.bound_box[6][:2]))<1e-5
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
        ('Parcel workshop',(.12,-.3,.713),3,.54,(1,.79,.56),(.12,-.31,.28))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Parcel workshop')
    cam.type='ORTHO'
    cam.ortho_scale=4.28
    sc.camera=aim(cam,(3.12,-6,2.66),(0,0,.822))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath='/Users/koen/.gemini/antigravity/brain/2d64a3fe-d305-42c6-b2d8-de85279b1c26/codex_b15_parcel_sorter.png'
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
