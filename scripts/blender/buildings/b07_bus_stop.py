"""07 公交站台. Open shelter, modelled in final V12 metres."""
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


def build_building_07(collection):
    """Open south frontage. The city placement rotates this mesh 180 degrees."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    navy,iron,silver,roof='0c2441','314557','aebdc9','dde5eb'
    yellow,white,stone='ffbb05','f9faf6','d8d8d1'
    oak,wood='d59750','92542c'
    glass,sky,warm='97daee','50a6cb','fff1bf'
    routes=['fc5639','0daa82','2680dc','ffc11d']
    mint,amber='66ffd8','ffb335'
    for code in (silver,roof,glass,sky,mint,amber,warm):
        p=next(n for n in c.material(code).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.22 if code!=roof else .39
        if code in (silver,roof):
            p['Metallic'].default_value=.55 if code==silver else .23
        if code in (glass,sky):
            p['Alpha'].default_value=.058 if code==glass else .58
        if code in (mint,amber,warm):
            p['Emission Color'].default_value=c.linear(code)
            p['Emission Strength'].default_value=1.65

    def bus_badge(x,y,z,size,angle=0):
        start=len(c.geo.vertices)
        for rad,thick,col in [(1,.075,iron),(.971,.136,yellow),(.85,.157,navy)]:
            r((0,-thick,0),(0,0,0),rad,col,64)
        for s in (-1,1):
            b(s*.325,-.203,-.522,.176,.087,.218,white)
            b(s*.547,-.201,.145,.119,.082,.202,yellow)
            b(s*.482,-.19,.245,.148,.061,.055,white)
        c.profile([(-.46,-.453),(.46,-.453),(.494,-.38),(.494,.384),
                   (.442,.494),(.316,.549),(-.316,.549),(-.442,.494),
                   (-.494,.384),(-.494,-.38)],-.211,.11,yellow)
        c.profile([(-.412,-.102),(.412,-.102),(.412,.231),(.372,.286),
                   (-.372,.286),(-.412,.231)],-.275,.029,navy)
        b(0,-.297,.094,.033,.02,.393,silver)
        b(0,-.278,.414,.457,.032,.093,navy)
        b(0,-.281,-.308,.283,.036,.065,iron)
        for s in (-1,1):
            r((s*.319,-.315,-.278),(s*.319,-.262,-.278),.079,warm,24)
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+w*size)
    # Cast base and a recessed strip of four actual index inlays.
    deck=.052
    b(0,0,.021,1.424,.9,.042,'b1bbbd')
    xs=[-.411+.212*i for i in range(4)]
    for x,y,w,d in [(0,.15,1.424,.6),(0,-.398,1.424,.104),
                    (-.6145,-.248,.195,.196),(.5215,-.248,.381,.196)]:
        b(x,y,.047,w,d,.01,stone)
    b(0,-.399,.053,1.405,.056,.004,yellow)
    for i in range(52):
        for side in (-1,1):
            c.cyl((i-25.5)*.026,-.399+.013*side,.056,.005,.003,'e19305',n=8)

    def index_tile(x,n):
        # Inlaid geometric numerals face the approaching queue.
        y=-.248
        b(x,y,.0465,.209,.194,.009,silver)
        b(x,y,.051,.185,.171,.002,yellow)
        b(x,y,.052,.173,.159,.002,navy)
        start=len(c.geo.vertices)
        def stroke(points):
            pts=[(x+u*.049,y+v*.055,.054) for u,v in points]
            for a,d in zip(pts,pts[1:]):
                r(a,d,.009,yellow,12)
            for p in pts:
                ball(*p,.009,yellow,.009)
        if n==0:
            stroke([(.68*cos(i*pi/12),sin(i*pi/12)) for i in range(25)])
        elif n==1:
            stroke([(-.46,.61),(.06,1),(.06,-1)])
            stroke([(-.46,-1),(.54,-1)])
        elif n==2:
            stroke([(-.66,.55),(-.56,.84),(-.28,1),(.3,1),(.6,.84),(.66,.54),
                    (.55,.25),(-.64,-.81),(-.64,-1),(.69,-1)])
        else:
            stroke([(-.64,.85),(-.32,1),(.33,1),(.63,.81),(.63,.38),
                    (.36,.08),(-.11,.03),(.37,-.04),(.68,-.29),(.68,-.71),
                    (.43,-.95),(-.25,-1),(-.64,-.82)])
        # Flatten the rounded strokes to a half-millimetre enamel inlay.
        for k in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[k]
            c.geo.vertices[k]=(u,v,.053+.05*(w-.054))

    for i,x in enumerate(xs):
        index_tile(x,i)

    # Tapered support arms carry the wing from the rear columns only.
    def height(y):
        return .918+.126*y
    def panel(x,y,w,d,t,offset,col):
        c.loft([[(u,v,height(v)+dz) for u,v in
                [(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)]]
                for dz in (offset,offset+t)],col)
    for x in (-.59,.042,.473):
        b(x,.312,.482,.036,.043,.86,iron)
        b(x,.312,.092,.063,.067,.08,silver)
        c.loft([[(xx,y,z) for y,z in [(-.132,.861),(.367,.849),(.367,.953),(-.132,.889)]]
                for xx in (x-.019,x+.019)],iron)
    panel(-.063,.135,1.274,.572,.036,0,iron)
    for j in range(38):
        panel(-.674+j*.033,.135,.029,.552,.016,-.016,oak if j%3 else 'be804c')
    b(-.063,-.154,.911,1.278,.036,.063,yellow)
    b(-.063,-.174,.887,1.275,.005,.009,'dc8508')
    for x in (-.69,.564):
        panel(x,.135,.021,.565,.065,-.008,silver)
    for x in (-.418,.245):
        b(x,.013,.892,.294,.019,.021,warm)
    # Four slightly pitched framed PV cassettes, busbars following the glazing.
    pv='14355d'
    shader=next(n for n in c.material(pv).node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Roughness'].default_value=.19
    for j in range(4):
        x=-.522+j*.306
        panel(x,.139,.301,.515,.015,.037,silver)
        panel(x,.139,.285,.496,.005,.052,pv)
        for k in range(-1,2):
            panel(x+.071*k,.139,.002,.494,.001,.057,'7591b3')
        for k in range(-3,4):
            panel(x,.139+.062*k,.284,.002,.001,.057,'7894ae')

    # Laminated rear wall and one short return. Leave the aisle and right end open.
    for x,w in [(-.278,.59),(.257,.39)]:
        b(x,.343,.487,w,.011,.764,glass)
        for z in (.111,.868):
            b(x,.34,z,w,.018,.014,silver)
        for i in range(10):
            b(x+w*(i-4.5)/10,.334,.425,.019,.004,.007,white)
    b(-.609,.157,.48,.01,.337,.75,glass)
    for z in (.11,.85):
        b(-.609,.157,z,.014,.341,.012,silver)
    b(-.61,-.011,.48,.012,.012,.756,silver)
    for x in (-.505,-.098):
        r((x,.312,.086),(x,.161,.169),.012,iron)
        b(x,.211,.164,.026,.193,.022,iron)
        r((x,.285,.18),(x,.304,.348),.009,iron)
    for i in range(5):
        b(-.301,.146+.033*i,.184,.537,.029,.016,oak)
    for i in range(4):
        b(-.301,.282+.004*i,.233+.031*i,.537,.014,.027,oak)
    # Light-box route map in terminal colours with interchange rings.
    b(.261,.321,.542,.248,.037,.228,silver)
    b(.261,.281,.542,.37,.047,.468,navy)
    diffuser='fff6dd'
    backlight=next(n for n in c.material(diffuser).node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    backlight.inputs['Emission Color'].default_value=c.linear(diffuser)
    backlight.inputs['Emission Strength'].default_value=.42
    b(.261,.254,.542,.339,.009,.437,diffuser)
    b(.261,.246,.724,.339,.009,.07,navy)
    b(.211,.239,.724,.187,.005,.014,warm)
    for j in range(3):
        b(.359+j*.022,.239,.724,.013,.006,.014,routes[j])
    lines=[[(.11,.619),(.211,.619),(.321,.509),(.408,.509)],
           [(.12,.413),(.17,.413),(.348,.591),(.407,.591)],
           [(.17,.666),(.17,.55),(.33,.39),(.411,.39)],
           [(.111,.544),(.235,.544),(.345,.654),(.405,.654)]]
    for j,line in enumerate(lines):
        for (x,z),(u,v) in zip(line,line[1:]):
            r((x,.241-j*.002,z),(u,.241-j*.002,v),.006,routes[j])
            for xx,zz in [(x,z),(u,v)]:
                r((xx,.228,zz),(xx,.239,zz),.011,navy,16)
                r((xx,.226,zz),(xx,.229,zz),.0065,white,16)
        b(.141+.079*j,.244,.353,.06,.008,.013,routes[j])

    # Low stainless queue guides at the two ends, no rail crossing the plaza entry.
    for x in (-.551,.357):
        for y in (-.328,-.115):
            c.cyl(x,y,.06,.023,.016,silver)
            c.cyl(x,y,.15,.009,.18,silver)
            c.cyl(x,y,.224,.011,.027,yellow)
        r((x,-.328,.239),(x,-.115,.239),.009,iron)
        r((x,-.303,.239),(x,-.14,.239),.01,yellow)
    # Reader with radiating NFC arcs.
    b(-.638,-.277,.068,.092,.107,.032,iron)
    b(-.638,-.277,.212,.067,.063,.278,silver)
    b(-.638,-.277,.33,.109,.093,.124,yellow)
    b(-.638,-.326,.33,.089,.007,.093,navy)
    for rad in (.014,.024,.034):
        arc=[(-.65+rad*cos(t*.10),-.332,.33+rad*sin(t*.10)) for t in range(-9,10)]
        for a,d in zip(arc,arc[1:]):
            r(a,d,.0024,white)
    ball(-.651,-.332,.33,.005,mint)
    b(-.638,-.279,.394,.057,.012,.004,mint)

    # Front-right arrival pylon and double-sided flag.
    x,y=.552,-.278
    b(x,y,.075,.175,.146,.046,iron)
    b(x,y,.497,.094,.075,.83,yellow)
    b(x,y,.914,.067,.047,.04,iron)
    b(x,y,.556,.162,.093,.58,navy)
    b(x,y-.05,.556,.145,.009,.54,'112332')
    for j,col in enumerate(routes):
        z=.734-j*.112
        b(x-.041,y-.057,z,.038,.005,.059,col)
        b(x+.024,y-.057,z+.015,.06,.005,.009,warm)
        b(x+.014,y-.057,z-.012,.041,.005,.008,amber)
        ball(x+.053,y-.059,z-.012,.006,mint)
        b(x,y-.057,z-.05,.113,.005,.003,silver)
    b(x,y-.057,.805,.105,.004,.013,mint)
    b(x,y-.057,.302,.089,.005,.009,yellow)
    for angle in (0,pi):
        bus_badge(x,y,1.078,.158,angle)

    # Sorting bin and a separate low planted trough.
    b(.524,.103,.158,.133,.133,.212,silver)
    b(.524,.103,.265,.14,.139,.021,iron)
    b(.524,.034,.222,.087,.005,.037,navy)
    b(.524,.034,.158,.059,.005,.012,routes[1])
    b(.236,.221,.113,.321,.154,.122,stone)
    b(.236,.221,.175,.299,.135,.009,wood)
    for j in range(19):
        ball(.101+.015*j,.222+.034*sin(j*2.3),.198+.016*cos(3*j),.029,
             ('387a4a','79a445','3c925c')[j%3],.042+.013*sin(j))
    obj=c.geo.finish('Building_07',bevel=.0011)
    obj.modifiers[0].use_clamp_overlap=True
    obj['boarding_indices']=[0,1,2,3]
    return obj

def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_07(sc.collection)
    bpy.context.view_layer.update()
    print('STOP metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.43913,.922445,1.26668)))
    assert max(abs(a+b) for a,b in zip(obj.bound_box[0][:2],obj.bound_box[6][:2]))<1e-5
    assert abs(obj.bound_box[0][2])<1e-6
    c=primitives(sc.collection)
    c.box(0,0,-.067,2.04,1.49,.104,'c1c6c7')
    for i in range(10):
        for j in range(9):
            c.box((i-4.5)*.2,(j-4)*.162,-.008,.197,.159,.016,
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
        ('Stop',(.25,-.12,.8),5,.43,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Stop')
    cam.type='ORTHO'
    cam.ortho_scale=3.63
    sc.camera=aim(cam,(-1.92,-6,2.79),(0,0,.461))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_07_bus_stop_v1.png')
    bpy.ops.render.render(write_still=True)
    cam.ortho_scale=1.78
    target=Vector((0,-.24,.075))
    direction=Vector((.14,-3,2.64))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_07_boarding_detail.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
