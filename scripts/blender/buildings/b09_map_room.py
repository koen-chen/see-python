"""09 城市规划馆. Fountain Park cartography observatory in final city metres."""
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



def build_building_09(collection):
    """South-facing map gallery, centred at grade. No additional site scaling."""
    c=primitives(collection)
    b,r,ball,ring=c.box,c.rod,c.ball,c.hoop
    ivory,stone,cream='fff9e9','d2c6ae','eee3ca'
    blue,navy,brass,gilt='1546b9','102845','c88d32','ffcb54'
    glass,oak,warm='89cde8','a96130','ffe4a0'
    aqua,coral,cyan='09b6bf','ff5737','34daff'
    for col in (glass,blue,brass,gilt,warm,cyan,coral,aqua,'f6fed2','1fafd6','ff7352'):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.26
        if col in (brass,gilt):
            p['Metallic'].default_value=.56
        if col in (glass,'1fafd6','ff7352'):
            p['Alpha'].default_value=.047 if col==glass else .36
        if col in (warm,cyan,coral,aqua,'f6fed2'):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=.6 if col!=warm else 2

    # Folded facets give both the enamel badges and finial a directional glint.
    def rose(x,y,z,size,angle=0,plaque=True):
        start=len(c.geo.vertices)
        if plaque:
            for rad,depth,col in [(1,.096,navy),(.97,.14,brass),(.873,.161,navy)]:
                r((0,-depth,0),(0,0,0),rad,col,64)
            ring(0,-.182,0,.57,.021,brass,vertical=True)
            for i in range(24):
                a=i*pi/12
                r((.705*cos(a),-.18,.705*sin(a)),(.78*cos(a),-.18,.78*sin(a)),.013,gilt)
        for j in range(8):
            a=j*pi/4
            length=.835 if j%2==0 else .544
            pts=[(.244*cos(a+s*pi/8),-.195,.244*sin(a+s*pi/8)) for s in (-1,1)]
            pts.extend([(length*cos(a),-.204,length*sin(a)),(0,-.427,0),(0,-.164,0)])
            c.geo.add(pts,[(0,2,3),(0,4,2)],gilt)
            c.geo.add(pts,[(2,1,3),(2,4,1)],brass)
        ball(0,-.403,0,.092,ivory,n=20)
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+w*size)

    # Stone threshold and gallery. Pull the glazed door leaves back to open
    # a clear sightline from the park to the coordinate display.
    b(0,.131,.042,1.444,1.24,.084,stone)
    b(0,.131,.083,1.469,1.258,.016,cream)
    for i in range(3):
        b(0,-.692+i*.091,.015+i*.03,.909-i*.058,.136,.03,ivory)
        b(0,-.754+i*.091,.031+i*.03,.881-i*.058,.008,.002,brass)
    b(0,.662,.474,1.379,.061,.769,ivory)
    for s in (-1,1):
        for y in (-.324,.623):
            b(.659*s,y,.468,.112,.132,.764,ivory)
            b(.659*s,y,.131,.129,.151,.084,cream)
        b(.668*s,.145,.473,.012,.937,.76,glass)
        for y in (-.176,.133,.442):
            b(.674*s,y,.467,.026,.018,.746,navy)
            b(.69*s,y,.467,.007,.009,.746,brass)
        for z in (.139,.766):
            b(.673*s,.155,z,.032,.941,.029,navy)
        b(.43*s,-.328,.458,.369,.011,.735,glass)
        b(.245*s,-.353,.454,.021,.041,.729,navy)
        b(.365*s,-.367,.421,.24,.01,.66,glass)
        for x in (.254,.477):
            b(s*x,-.375,.421,.013,.02,.66,brass)
        for z in (.105,.739):
            b(s*.365,-.375,z,.24,.02,.023,navy)
        r((s*.281,-.396,.312),(s*.281,-.396,.458),.008,brass)
        for z in (.32,.45):
            r((s*.281,-.375,z),(s*.281,-.396,z),.006,brass)
        b(.43*s,-.331,.115,.344,.036,.043,navy)
        # Slender square columns recessed behind the two planters.
        b(.403*s,-.485,.425,.062,.064,.686,ivory)
        for z in (.125,.733):
            b(.403*s,-.485,z,.078,.08,.066,cream)
            b(.403*s,-.485,z+.032,.081,.081,.009,brass)
        x=.602*s
        b(x,-.573,.088,.227,.204,.176,ivory)
        b(x,-.573,.181,.237,.213,.022,cream)
        b(x,-.573,.196,.211,.19,.009,'765338')
        for i in range(15):
            a=i*2.4
            ball(x+.063*cos(a),-.573+.051*sin(a),.234+.015*sin(i),
                 .04,('41784c','749c3f','4d9256')[i%3],.052+.015*cos(3*a))
    b(0,-.362,.764,1.298,.043,.039,navy)
    for z,w,d,h,col in [(.772,1.034,.249,.028,brass),(.815,1.095,.27,.061,blue),
                         (.858,1.12,.281,.026,ivory)]:
        b(0,-.46,z,w,d,h,col)
    for z,w,d,h,col in [(.834,1.46,1.139,.047,ivory),(.888,1.51,1.17,.071,blue),
                         (.929,1.51,1.17,.012,brass),(.949,1.48,1.15,.031,ivory)]:
        # Four beams around the open well of the lantern.
        for s in (-1,1):
            b(s*(w+.86)/4,.139,z,(w-.86)/2,d,h,col)
            b(0,.139+s*(d+.84)/4,z,.86,(d-.84)/2,h,col)
    b(0,-.548,.915,.095,.124,.149,navy)
    rose(0,-.61,.935,.171)
    for y in (-.419,-.537):
        b(.68,y,.696,.012,.012,.143,brass)
    b(.68,-.447,.768,.029,.211,.024,navy)
    for s in (-1,1):
        rose(.68,-.478,.542,.107,s*pi/2)

    # A single inclined index with a glass cover, coordinate grid and cursor.
    x=-.557
    b(x,-.445,.116,.16,.104,.048,navy)
    b(x,-.445,.262,.05,.054,.253,brass)
    def panel(u,v,w,d,t,off,col):
        c.loft([[(x+a,-.447+q,.407+.47*q+z) for a,q in
                 [(u-w/2,v-d/2),(u+w/2,v-d/2),(u+w/2,v+d/2),(u-w/2,v+d/2)]]
                for z in (off,off+t)],col)
    panel(0,0,.211,.133,.022,-.022,brass)
    panel(0,0,.192,.116,.004,0,navy)
    for j in range(-2,3):
        panel(j*.032,0,.002,.104,.001,.004,cyan)
        panel(0,j*.021,.176,.002,.001,.004,cyan)
    panel(.032,.021,.018,.016,.003,.005,coral)
    panel(0,0,.19,.116,.004,.008,glass)

    # Walnut pedestal and illuminated relief. The S bends and the one south
    # bridge mirror the city, with brass pin stems on the two banks.
    for z,w,d,h,col in [(.112,.55,.314,.042,brass),(.21,.47,.245,.162,oak),
                         (.304,.558,.318,.033,navy),(.327,.702,.415,.028,brass),
                         (.346,.68,.393,.012,'f6fed2')]:
        c.shell(0,-.045,z,w,d,h,col,.27)
    for j in range(-9,10):
        b(j*.023,-.169,.217,.011,.009,.153,'d69856')
    def river(t):
        return .042*sin(17*t)
    for i in range(40):
        a=-.19+i*.0095
        c.loft([[(river(v)+u,v-.045,z) for u,v in
                 [(-.021,a),(.021,a),(.021,a+.0095),(-.021,a+.0095)]]
                for z in (.351,.356)],aqua)
    b(river(-.147),-.192,.361,.096,.018,.012,navy)
    for s in (-1,1):
        for i in range(3):
            for j in range(3):
                x=s*(.111+.083*i)
                y=-.159+.112*j
                h=.033+.013*((i+2*j+s)%4)
                b(x,y,.354+h/2,.057,.07,h,ivory)
                b(x,y,.357+h,.059,.072,.009,(blue,'db5834',brass)[(i+j)%3])
    for x,y,col in [(-.153,-.095,coral),(.161,-.11,blue),(.048,.071,'00a079')]:
        r((x,y,.354),(x,y,.496),.004,brass)
        ball(x,y,.501,.022,col,n=18)

    # Rear light box with an axes panel and a two-set translucent Venn panel.
    board_start=len(c.geo.vertices)
    b(0,.584,.522,.698,.053,.355,brass)
    b(0,.554,.522,.676,.018,.334,navy)
    b(0,.539,.522,.005,.006,.265,brass)
    for i in range(-2,3):
        b(-.169+i*.046,.542,.522,.002,.003,.241,'496282')
        b(-.169,.542,.522+i*.046,.257,.003,.002,'496282')
    for a,d in [((-.301,.52),(-.037,.52)),((-.169,.39),(-.169,.658))]:
        r((a[0],.535,a[1]),(d[0],.535,d[1]),.004,warm)
    for s in (-1,1):
        r((-.037,.535,.52),(-.056,.535,.52+s*.01),.004,warm)
        r((-.169,.535,.658),(-.169+s*.01,.535,.638),.004,warm)
    b(-.077,.53,.567,.004,.004,.094,cyan)
    b(-.123,.53,.614,.092,.004,.004,cyan)
    ball(-.077,.519,.614,.014,coral)
    for x,y,col,edge in [(.115,.535,'1fafd6',cyan),(.219,.524,'ff7352',coral)]:
        r((x,y,.522),(x,y+.004,.522),.101,col,64)
        ring(x,y-.005,.522,.102,.006,edge,vertical=True)
    for x in (.066,.167,.267):
        ball(x,.508,.522,.011,warm)
    # Keep both panels within the sightline through the 480 mm entrance.
    for i in range(board_start,len(c.geo.vertices)):
        x,y,z=c.geo.vertices[i]
        c.geo.vertices[i]=(.64*x,y,.529+.64*(z-.522))
    for s in (-1,1):
        b(s*.465,.095,.801,.027,.745,.014,warm)


    # Faceted skylight drum, continuous cobalt shell and brass graticule.
    def polar(a,rho,z):
        return (rho*sin(a),.09-rho*cos(a),z)
    for z,rad,h,col in [(.978,.606,.032,blue),(1.002,.588,.016,brass),
                        (1.177,.598,.021,brass),(1.204,.632,.04,navy)]:
        c.cyl(0,.09,z,rad,h,col,n=80)
    for j in range(20):
        a=j*pi/10
        b(*polar(a,.554,1.087),.176,.013,.166,'73b9cf',a)
        b(*polar(a+pi/20,.562,1.087),.018,.028,.17,navy,a)
        b(*polar(a+pi/20,.579,1.087),.007,.008,.164,brass,a)
    def dome(t):
        return .607*cos(t),1.214+.482*sin(t)
    c.loft([c.ring(0,.09,dome(j*.039)[1],dome(j*.039)[0],96)
            for j in range(41)],blue,True)
    for i in range(24):
        a=i*pi/12
        for j in range(24):
            r(polar(a,*dome(j*.064)),polar(a,*dome((j+1)*.064)),
              .007 if i%2 else .009,'285ec1' if i%2 else brass,10)
    for t in (.028,.327,.642,.978,1.292):
        radius,z=dome(t)
        ring(0,.09,z,radius+.003,.007,brass)
    c.cyl(0,.09,1.704,.083,.038,brass,.047)
    ball(0,.09,1.736,.038,gilt)
    c.cyl(0,.09,1.835,.014,.187,brass,.002)
    rose(0,.108,1.827,.094,plaque=False)
    obj=c.geo.finish('Building_09',bevel=.001)
    obj.modifiers[0].use_clamp_overlap=True
    return obj

def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_09(sc.collection)
    bpy.context.view_layer.update()
    print('MAP metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.535284,1.612275,1.936916)))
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
        ('Map',(0,.088,.775),2.4,.42,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Map')
    cam.type='ORTHO'
    cam.ortho_scale=4.74
    sc.camera=aim(cam,(1.87,-6,2.72),(0,0,.814))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_09_map_room_v1.png')
    bpy.ops.render.render(write_still=True)
    cam.ortho_scale=2.34
    target=Vector((0,0,.556))
    direction=Vector((0,-6,.705))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_09_interior_detail.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
