"""15 数据中心. Precision cooling plant, server gallery and Ch15 SQLite ledger."""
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


def build_building_15(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    slate,iron,ink,navy='283847','4a6071','0b1421','102640'
    silver,titanium,brass,copper='cfdae1','8ba1af','ebb353','cf7744'
    teal,glass,white='008d99','addcf1','f6fbff'
    cyan,green,amber,ice='20dff7','23ff99','ffad18','bdfaff'
    cyl=c.cyl
    for col in (silver,titanium,brass,copper,glass,cyan,green,amber,ice):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.23
        if col==glass:p['Alpha'].default_value=.023
        elif col in (cyan,green,amber,ice):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=1.85
        else:p['Metallic'].default_value=.58

    def transform(start,x,y,z,angle):
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),z+w)

    def badge(x,y,z,size,angle=0):
        start=len(c.geo.vertices)
        for radius,d,col in [(1,.05,slate),(.97,.106,brass),(.9,.135,navy)]:
            r((0,0,0),(0,-d*size,0),radius*size,col,64)
        c.hoop(0,-.145*size,0,.826*size,.015*size,cyan,vertical=True)
        # Tilt three turned drums forward and compress their depth into relief.
        first=len(c.geo.vertices)
        for j in range(3):
            h=-.313+j*.31
            cyl(0,0,h,.495,.254,teal,n=48)
            cyl(0,0,h+.118,.499,.028,ice if j==2 else silver,n=48)
            c.hoop(0,0,h-.118,.489,.021,cyan)
            c.hoop(0,0,h+.081,.494,.014,brass)
            ball(.299,-.397,h-.012,.034,white)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(size*u,size*(-.225+.15*v),size*(w+.31*v))
        # Shallow relief keeps the entire crest in front of the trim.
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(u,v*.52,w)
        transform(start,x,y,z,angle)

    # Granite entry and clipped-corner titanium floor plates.
    def plate(x,y,z,w,d,h,cut,col):
        outline=[(-w/2,-d/2),(w/2-cut,-d/2),(w/2,-d/2+cut),
                 (w/2,d/2),(-w/2+cut,d/2),(-w/2,d/2-cut)]
        c.loft([[(x+u,y+v,t) for u,v in outline] for t in (z-h/2,z+h/2)],col)
    b(0,0,.017,1.36,1.26,.034,'abb6bb')
    b(0,0,.045,1.335,1.236,.022,'dce0dd')
    for j in range(3):
        b(0,-.567+j*.067,.065+.018*j,.627,.068,.018,'c1c6c7')
    plate(0,.066,.082,1.227,.993,.056,.079,slate)
    plate(0,.064,.845,1.304,1.086,.066,.109,silver)
    plate(0,.064,.889,1.289,1.074,.023,.109,teal)
    plate(0,.047,1.692,1.348,1.126,.059,.14,silver)
    plate(0,.047,1.737,1.319,1.102,.032,.14,slate)
    # Split service core with stepped anodized blades on two elevations.
    b(0,.537,.882,1.129,.072,1.55,slate)
    for level in range(2):
        z=.461+.822*level
        b(-.505,.047,z,.188,.914,.707 if not level else .771,iron)
        b(.506,.465,z,.192,.184,.707 if not level else .771,slate)
        for i in range(7):
            b(-.6+i*.031,-.419,z,.017,.113,.703 if not level else .761,slate,-.27)
        for i in range(6):
            b(.611,.369+.033*i,z,.087+.009*sin(i*.6),.019,.701 if not level else .758,iron,-.27)
        for i in range(21):
            b(-.608,-.388+i*.041,z,.042,.022,.698 if not level else .752,slate)
    # Recessed lobby and access control.
    for s in (-1,1):
        x=.12*s
        b(x,-.406,.44,.234,.012,.66,glass)
        for dx in (-.115,.115):b(x+dx,-.416,.44,.012,.026,.66,iron)
        for h in (.126,.754):b(x,-.42,h,.237,.033,.03,titanium)
        for h in (.372,.53):b(s*.035,-.443,h,.012,.033,.012,silver)
        b(s*.035,-.465,.451,.013,.016,.173,silver)
        b(s*.123,-.418,.296,.218,.006,.014,teal)
        x=.436*s
        b(x,-.526,.129,.197,.133,.146,slate)
        b(x,-.526,.204,.177,.117,.01,ink)
        for j in range(15):
            ball(x+.068*cos(j*2.4),-.526+.04*sin(j*2.4),.235,.026,
                 ('25734d','7faa35','3e965f')[j%3],.056+.022*cos(j))
    b(-.326,-.398,.457,.163,.023,.695,glass)
    b(.362,-.4,.46,.238,.036,.702,slate)
    b(.36,-.436,.531,.199,.038,.244,ink)
    lettering('机房门禁',.36,-.459,.614,.038,white,width=.178)
    b(.36,-.46,.571,.144,.009,.013,green)
    for j in range(4):
        for i in range(3):b(.306+i*.029,-.461,.531-.026*j,.02,.009,.017,titanium)
    b(.404,-.462,.496,.037,.013,.084,teal)
    c.hoop(.404,-.472,.504,.013,.002,ice,vertical=True)
    b(.583,.023,.461,.014,.70,.703,glass)
    b(.528,-.365,.46,.144,.015,.7,glass,pi/4)
    b(.579,-.329,.46,.024,.022,.71,iron)
    b(0,-.494,.825,1.115,.209,.044,iron)
    b(0,-.558,.915,1.11,.072,.153,navy)
    b(0,-.596,.841,1.104,.009,.01,brass)
    lettering('数据中心',.146,-.598,.918,.111,white,width=.595)
    badge(-.36,-.598,.928,.171)
    b(.605,-.403,.809,.014,.214,.019,iron)
    for s in (-1,1):badge(.605,-.459,.704,.104,s*pi/2)

    # Wraparound faceted curtain wall and cold aisle.
    b(.042,-.431,1.282,.903,.012,.761,glass)
    b(.604,.028,1.282,.014,.696,.761,glass)
    b(.548,-.376,1.282,.157,.013,.761,glass,pi/4)
    for x,y in [(-.407,-.434),(-.112,-.434),(.204,-.434),(.492,-.434),
                (.604,-.32),(.604,.365),(.604,.03)]:
        b(x,y,1.282,.014,.018,.761,titanium)
    for h in (.928,1.634):
        b(.046,-.411,h,.921,.021,.015,ice)
        b(.584,-.063,h,.023,.509,.015,ice)
    for x in (-.364,.441):b(x,.027,.905,.017,.853,.008,cyan)

    def rack(x,y,z,index,angle=0):
        start=len(c.geo.vertices)
        b(0,0,.34,.245,.284,.68,ink)
        for side in (-1,1):
            b(side*.117,-.148,.345,.012,.024,.661,iron)
            b(side*.122,-.11,.347,.008,.015,.617,teal)
            for j in range(9):
                b(side*.124,.034,.17+.044*j,.004,.154,.011,slate)
        b(0,-.151,.65,.211,.012,.028,teal)
        for j in range(15):
            h=.048+j*.04
            b(0,-.15,h,.209,.022,.032,slate if j%3 else iron)
            for k in range(4):
                b(-.083+k*.032,-.163,h,.028,.005,.019,ink)
            b(.082,-.164,h,.027,.005,.006,(cyan,green,cyan,amber)[(j+index)%4])
            for k in range(2):
                ball(.032+.016*k,-.165,h,.004,(green,cyan,amber)[(k+j*3+index)%3])
        transform(start,x,y,z,angle)

    for i,x in enumerate((-.267,.046,.359)):rack(x,-.084,.901,i)
    rack(.37,.221,.901,3,pi/2)
    # Security operator's terminal, visible through the side glazing.
    b(.35,-.008,.373,.422,.205,.024,white)
    for x in (.17,.53):b(x,0,.239,.026,.144,.251,iron)
    b(.323,.022,.448,.017,.024,.124,silver)
    b(.323,.011,.536,.259,.023,.15,ink)
    b(.323,-.003,.536,.242,.007,.134,navy)
    for j in range(6):
        b(.24+.032*j,-.009,.508+.005*j,.019,.004,.025+.01*j,cyan if j%2 else green)
    b(.329,-.065,.396,.193,.069,.018,slate)

    # Twin cooling cells with radial impellers beneath concentric safety grilles.
    for x in (-.304,.304):
        y=-.159
        for z,rad,h,col in [(1.79,.246,.074,iron),(1.951,.233,.276,silver),
                            (1.865,.238,.033,teal),(2.074,.241,.046,teal),
                            (2.107,.247,.024,titanium),(2.12,.222,.013,ink)]:
            cyl(x,y,z,rad,h,col,n=56)
        for j in range(32):
            a=j*pi/16
            b(x+.233*cos(a),y+.233*sin(a),1.966,.009,.015,.143,titanium,a)
        for j in range(9):
            a=j*2*pi/9
            pts=[(.026,-.013),(.186,-.05),(.21,-.008),(.152,.033),(.045,.018)]
            c.loft([[(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z) for u,v in pts]
                    for z in (2.128,2.14)],silver)
        cyl(x,y,2.144,.045,.034,teal,n=32)
        for rad in (.075,.117,.159,.204,.232):c.hoop(x,y,2.16,rad,.004,iron)
        for j in range(4):
            a=j*pi/4
            b(x,y,2.164,.462,.008,.007,iron,a)
        cyl(x,y,2.174,.027,.014,silver)
    # Chilled-water headers, rounded elbows and backup power cabinet.
    for j,col in enumerate((copper,silver)):
        h=1.797+j*.056
        pts=[(-.30,.042,h),(-.30,.174,h),(.48,.174,h),(.48,.436,h),(.255,.436,h)]
        for a,d in zip(pts,pts[1:]):r(a,d,.021,col,16)
        for p in pts[1:-1]:ball(*p,.021,col,n=16)
        r((.30,.174,h),(.30,.045,h),.021,col)
        for x in (-.19,.19):r((x,.174,h),(x+.029,.174,h),.026,slate)
    b(-.12,.397,1.899,.652,.266,.289,titanium)
    for j in range(8):
        b(-.12,.259,1.784+j*.032,.601,.027,.017,iron)
        b(.213,.387,1.784+j*.032,.017,.214,.017,iron)
    b(-.12,.398,2.049,.68,.284,.023,slate)
    for j in range(3):b(-.341+j*.218,.398,2.066,.191,.237,.014,iron)
    r((.255,.436,1.797),(.255,.436,1.853),.021,copper)
    r((.255,.436,1.853),(.199,.436,1.853),.021,silver)

    # Ground-floor ledger shows the accepted receipts from trip_ledger.py.
    board_start=len(c.geo.vertices)
    b(0,.463,.466,1.081,.064,.665,titanium)
    b(0,.423,.466,1.056,.025,.64,navy)
    lettering('关系数据库 · SQLite',0,.405,.731,.063,ice,width=.854)
    b(0,.404,.635,.969,.011,.078,teal)
    lettering('SELECT  ·  INSERT  ·  GROUP BY',0,.394,.616,.052,white)
    lettering('trips',-.409,.394,.532,.059,ice)
    lettering('借车汇总',.01,.394,.55,.037,white,width=.177)
    b(.293,.402,.55,.355,.009,.064,'10524e')
    lettering('南站 1   北站 1',.293,.393,.55,.037,green,width=.319)
    b(-.399,.401,.34,.184,.012,.323,'78512a')
    for i in range(5):b(0,.391,.181+i*.079,.979,.005,.003,titanium)
    for x in (-.49,-.307,-.098,.141,.319,.49):b(x,.391,.339,.003,.005,.318,titanium)
    for x,name in zip((-.399,-.202,.021,.23,.405),('PK 主键','回执编号','时间','站点','操作')):
        lettering(name,x,.385,.457,.038,amber if x<-.3 else ice,width=.16)
    for i,(station,action,time) in enumerate([('南站','借车','08:30:00'),('北站','借车','08:30:00'),('北站','还车','08:42:00')]):
        z=.379-.079*i
        for x,text in [(-.399,f'#0{i+1}'),(-.202,f'R10{i+1}'),(.021,time)]:
            lettering(text,x,.385,z-.016,.044,amber if x<-.3 else white)
        lettering(station,.23,.385,z,.041,white,width=.144)
        lettering(action,.405,.385,z,.041,green if i<2 else amber,width=.144)
    obj=c.geo.finish('Building_15',bevel=.0013)
    obj['board_start']=board_start
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_15(sc.collection)
    bpy.context.view_layer.update()
    print('Data Center metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.38217,1.44002,2.22233)))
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
        ('Racks',(0,-.316,1.59),1.8,.66,(.55,.81,1),(0,-.19,1.04)),
        ('Data Center',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Data Center')
    cam.type='ORTHO'
    cam.ortho_scale=4.96
    sc.camera=aim(cam,(2.93,-6,3.99),(0,0,1.03))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_15_data_center_v1.png')
    bpy.ops.render.render(write_still=True)
    # Isolate the ledger wall for the second plate, without slicing solids.
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm,geom=list(bm.verts)[:obj['board_start']],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
    c.box(0,.574,.57,1.6,.058,1.14, '273746')
    c.geo.finish('Server backdrop',bevel=0)
    cam.ortho_scale=1.39
    target=Vector((0,.43,.465))
    direction=Vector((0,-6,0))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_15_sql_detail_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
