"""04 配送服务站. Standalone studio plate and importable V12 parcel hub."""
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


def build_building_04(collection):
    """Final city metres. South-facing dispatch lane and customer entry at x=.46."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    coal,iron,zinc,steel='202930','36414a','acbac2','566674'
    amber,white,base='ffb009','f8f9f3','d4d3cd'
    glass,blue,lit='81bfdb','376383','ffe6ac'
    lamps=('ee3423','ff9404','00bf72')
    for col in (glass,blue,zinc,lit,*lamps):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.22
        if col==zinc:
            p['Metallic'].default_value=.48
        if col==glass:
            p['Alpha'].default_value=.07
        if col in (*lamps,lit):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=2 if col==lit else 1.45

    def badge(x,y,z,size,angle=0):
        # Three separately extruded faces and a cream tape strip folded over the edge.
        first=len(c.geo.vertices)
        for rad,front,col in [(1,.08,coal),(.965,.13,amber),(.855,.15,coal)]:
            r((0,-front,0),(0,0,0),rad,col,48)
        c.profile([(-.63,.36),(0,.04),(.63,.36),(0,.717)],-.186,.08,'ffd38a')
        c.profile([(-.63,.309),(-.63,-.335),(-.025,-.69),(-.025,-.009)],-.186,.08,'e79c45')
        c.profile([(.025,-.009),(.025,-.69),(.63,-.335),(.63,.309)],-.186,.08,'c36a25')
        c.profile([(-.39,.496),(.25,.164),(.389,.24),(-.25,.576)],-.234,.02,white)
        c.profile([(.25,.164),(.25,-.12),(.389,-.044),(.389,.24)],-.234,.02,white)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    def parcel(x,y,z,w=.104,d=.093,h=.084,col='c68346'):
        b(x,y,z+h/2,w,d,h,col)
        b(x,y,z+h+.001,.015,d,.002,'f5cf90')
        b(x,y-d/2-.001,z+h*.86,.015,.003,h*.28,'f5cf90')
        b(x+w*.21,y-d/2-.001,z+h*.44,w*.34,.003,h*.3,white)
        for j in (-1,0,1):
            b(x+w*(.21+j*.069),y-d/2-.003,z+h*.44,.003,.001,.014,coal)

    # Raised concrete sill, corrugated skins and ribbon windows on both flanks.
    b(0,.106,.022,1.362,.694,.044,base)
    b(0,.412,.437,1.31,.045,.789,iron)
    for s in (-1,1):
        x=s*.653
        for z,h in [(.19,.293),(.764,.13)]:
            b(x,.101,z,.032,.63,h,iron)
            for i in range(23):
                b(s*.672,-.197+i*.027,z,.013,.011,h,steel)
        b(x,.101,.517,.011,.619,.362,blue)
        for y in (-.205,-.053,.101,.255,.406):
            b(s*.663,y,.517,.03,.017,.376,coal)
        for z in (.333,.603,.701):
            b(s*.663,.10,z,.035,.635,.019,coal)
        b(x,.10,.079,.056,.656,.071,base)
        b(s*.667,.41,.423,.038,.042,.846,amber)
    for x,w in [(-.615,.114),(.149,.167),(.67,.034)]:
        b(x,-.207,.434,w,.048,.78,iron)
        for j in range(int(w/.025)):
            b(x-w/2+.014+.025*j,-.235,.434,.01,.011,.777,steel)
    # Loading guides, corrugated shutter and clear upper light.
    for x in (-.553,.06):
        b(x,-.242,.371,.037,.058,.657,amber)
        b(x,-.273,.371,.013,.008,.654,coal)
    for i in range(8):
        z=.488+i*.026
        b(-.247,-.235,z,.579,.024,.025,zinc)
        b(-.247,-.249,z-.009,.579,.006,.005,steel)
    b(-.247,-.24,.462,.59,.044,.024,coal)
    b(-.247,-.264,.463,.55,.005,.009,amber)
    b(-.247,-.223,.75,.604,.012,.114,glass)
    for x in (-.55,-.397,-.247,-.097,.058):
        b(x,-.233,.748,.014,.024,.123,steel)
    for z in (.693,.804):
        b(-.247,-.238,z,.638,.045,.022,coal)
    # Glazed customer door with outer steel frame, closer, push rail and status display.
    door=.46
    b(door,-.211,.375,.44,.012,.66,glass)
    b(door,-.211,.763,.436,.013,.102,blue)
    for side in (-1,1):
        b(door+side*.213,-.222,.428,.023,.034,.774,coal)
        b(door+side*.202,-.243,.38,.008,.008,.65,amber)
    for z in (.064,.701,.807):
        b(door,-.224,z,.432,.039,.031,coal)
    b(door,-.291,.025,.444,.16,.05,base)
    b(door,-.233,.345,.399,.021,.019,zinc)
    r((.31,-.266,.26),(.31,-.266,.446),.009,amber)
    for z in (.27,.436):
        r((.31,-.216,z),(.31,-.267,z),.007,iron)
    b(.151,-.255,.402,.116,.032,.198,coal)
    b(.151,-.273,.409,.099,.005,.163,'15374c')
    for i,col in enumerate((lamps[2],lamps[1],lit)):
        b(.12,-.278,.458-.046*i,.013,.005,.017,col)
        b(.163,-.278,.458-.046*i,.053,.005,.009,white)
    b(.429,-.32,.737,.516,.270,.035,amber)
    b(.429,-.32,.714,.507,.251,.014,coal)
    b(.429,-.426,.705,.404,.012,.006,lit)
    # Projecting two-sided parcel sign.
    for y in (-.402,-.309):
        b(.646,y,.675,.012,.012,.083,iron)
    for side in (-1,1):
        badge(.646,-.355,.56,.094,side*pi/2)

    # Rear distribution racks, ordered by route colour.
    colours=('c68646','e3ad68','268a92','df6632','6288ae')
    for x in (-.61,-.198,.214,.626):
        b(x,.258,.394,.019,.027,.695,zinc)
    for j in range(4):
        z=.113+.161*j
        b(.008,.309,z,1.248,.163,.015,steel)
        b(.008,.223,z,1.248,.011,.012,amber)
        for i in range(9):
            parcel(-.544+i*.137,.309,z+.008,.112,.111,.082+.016*((j+i)%3),colours[(i+2*j)%5])
    for x in (-.35,.35):
        b(x,.113,.79,.415,.055,.013,lit)
    # Powered belt running through the three-way routing signal.
    cx=-.235
    for x in (cx-.096,cx+.096):
        for y in (-.269,.152):
            foot=0 if y<0 else .044
            b(x,y,(foot+.158)/2,.021,.022,.158-foot,iron)
        b(x,-.082,.161,.016,.54,.034,zinc)
    b(cx,-.082,.163,.179,.531,.027,coal)
    for i in range(13):
        b(cx,-.329+.041*i,.177,.172,.003,.003,steel)
    r((cx-.093,-.346,.16),(cx+.093,-.346,.16),.017,steel)
    for x in (cx-.108,cx+.108):
        b(x,-.111,.25,.022,.038,.265,amber)
    b(cx,-.111,.379,.245,.053,.066,coal)
    for i,col in enumerate(lamps):
        x=cx+.065*(i-1)
        r((x,-.143,.379),(x,-.136,.379),.024,zinc,16)
        r((x,-.15,.379),(x,-.14,.379),.017,col,20)
    parcel(cx,-.261,.179,.122,.114,.101)
    parcel(cx,.082,.179,col='378c98')
    # Striped bollards and wheeled hand truck.
    for x in (-.574,.064):
        c.cyl(x,-.306,.032,.037,.064,iron)
        for j in range(5):
            c.cyl(x,-.306,.083+j*.038,.023,.038,amber if j%2==0 else coal)
        c.cyl(x,-.306,.258,.024,.01,coal)
    for x in (-.513,-.378):
        r((x-.012,-.386,.028),(x+.012,-.386,.028),.028,coal,16)
        r((x,-.329,.05),(x,-.31,.298),.008,zinc)
    r((-.514,-.31,.298),(-.377,-.31,.298),.011,amber)
    b(-.445,-.386,.064,.182,.128,.017,amber)
    parcel(-.445,-.39,.073,.136,.103,.098)
    parcel(-.46,-.389,.173,.104,.084,.077,'ecac55')

    # Parapet, rooflight and mechanical bay.
    b(0,.101,.829,1.378,.69,.051,coal)
    b(0,.101,.858,1.332,.65,.014,steel)
    for s in (-1,1):
        b(0,.105+s*.336,.875,1.378,.028,.064,iron)
        b(s*.674,.105,.875,.028,.65,.064,iron)
    b(0,-.25,.823,1.378,.023,.018,amber)
    badge(-.22,-.263,.838,.127)
    b(.402,.295,.902,.453,.187,.079,coal)
    for i in range(4):
        x=.24+i*.108
        b(x,.295,.949,.098,.16,.017,'69a9cb')
        b(x,.198,.909,.098,.009,.047,blue)
    b(.458,-.027,.931,.295,.243,.132,zinc)
    for i in range(6):
        b(.458,-.151,.886+.018*i,.26,.01,.009,iron)
    c.cyl(.458,-.027,1.001,.099,.011,coal,n=32)
    for i in range(1,5):
        c.hoop(.458,-.027,1.009,i*.022,.002,zinc)
    r((.255,-.104,.865),(.255,-.104,1.084),.006,iron)
    ball(.255,-.104,1.084,.011,lamps[0])

    # A dark octagonal landing deck with inset luminous perimeter markers.
    px,py=-.215,.094
    for s in (-1,1):
        for t in (-1,1):
            x,y=px+s*.201,py+t*.201
            c.cyl(x,y,.89,.025,.05,zinc)
            c.cyl(x,y,.935,.019,.029,coal)
            c.cyl(x,y,.957,.014,.018,lamps[1])
    c.cyl(px,py,.91,.325,.024,amber,n=8)
    c.cyl(px,py,.924,.315,.012,'253444',n=8)
    c.hoop(px,py,.931,.261,.006,white)
    for s in (-1,1):
        b(px+s*.105,py,.933,.045,.321,.005,amber)
    b(px,py-.035,.933,.169,.047,.005,amber)
    # Parked quadcopter with skids, underslung cargo, arm nacelles and propellers.
    dx,dy=px-.025,py+.089
    for s in (-1,1):
        x=dx+.063*s
        r((x,dy-.079,.941),(x,dy+.079,.941),.006,coal)
        for t in (-1,1):
            r((x,dy+.047*t,.941),(dx+.041*s,dy+.047*t,1.01),.005,zinc)
            mx,my=dx+.122*s,dy+.105*t
            r((dx+.047*s,dy+.037*t,1.029),(mx,my,1.047),.011,iron)
            c.cyl(mx,my,1.05,.023,.034,coal)
            c.cyl(mx,my,1.066,.024,.009,amber)
            c.cyl(mx,my,1.08,.009,.023,zinc)
            a=.34 if s*t>0 else 1.17
            for blade in (-1,1):
                b(mx+.039*blade*cos(a),my+.039*blade*sin(a),1.086,.081,.015,.005,coal,a)
            ball(mx,my,1.092,.011,iron)
    parcel(dx,dy,.945,.093,.086,.057)
    c.shell(dx,dy,1.022,.151,.134,.045,coal,.77)
    c.shell(dx,dy,1.048,.144,.124,.042,white,.8)
    b(dx,dy,1.07,.044,.095,.005,amber)
    r((dx,dy-.077,1.029),(dx,dy-.062,1.029),.018,iron,20)
    r((dx,dy-.08,1.029),(dx,dy-.076,1.029),.011,blue,20)
    obj=c.geo.finish('Building_04',bevel=.0012)
    obj.modifiers[0].use_clamp_overlap=True
    return obj

def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_04(sc.collection)
    bpy.context.view_layer.update()
    print('HUB metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.382832,1.08108,1.115038)))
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
        ('Hub',(.25,-.12,.8),5,.43,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Hub')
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
    sc.render.filepath=str(c.ART/'building_04_delivery_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
