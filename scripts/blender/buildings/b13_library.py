"""13 图书馆. Fountain Park reading room and Chapter 13 archive."""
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


def build_building_13(collection):
    """Metres at final city scale. Apply the parcel yaw once when placing."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lettering=lettering_batch(c)

    ivory,paper,oak,walnut='ede1c6','fff6d9','dc9f5c','824429'
    bronze,brass,slate,navy='67463a','e4ac55','394956','132840'
    glass,sky,light,green='add8e9','79aeba','ffdf99','32efab'
    terra,teal,ochre='ce5231','138c86','f2ad38'
    books=(terra,teal,paper,navy,ochre,'516e92','902f31','78ac98')
    for col in (bronze,brass,slate,glass,sky,light,green):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        if col in (bronze,brass,slate):
            p['Metallic'].default_value=.48
            p['Roughness'].default_value=.31
        if col in (glass,sky):
            p['Roughness'].default_value=.13
            p['Alpha'].default_value=.04 if col==glass else .61
        if col in (light,green):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=2.1

    def book(x,y,z,size,angle=0,flat=False):
        # Mirrored curved page blocks rising from the gutter.
        first=len(c.geo.vertices)
        if not flat:
            for rad,d,col in [(1,.052,bronze),(.965,.095,brass),(.862,.13,navy)]:
                r((0,0,0),(0,-d,0),rad,col,64)
        for s in (-1,1):
            def page(points,v,d,col):
                c.profile([(s*u,w) for u,w in points[::s]],v,d,col)
            page([(0,-.496),(.681,-.331),(.681,.332),(0,.186)],-.161,.074,brass)
            page([(0,-.453),(.644,-.292),(.644,.329),(0,.207)],-.21,.04,'482735')
            for j in range(2):
                edge=[(.606*i/12,-.37+.48*i/12-.337*(i/12)**2+.065*j) for i in range(13)]
                page(edge+[(u,w+.631) for u,w in edge[::-1]],-.249-.038*j,.034,ivory if not j else paper)
        b(0,-.296,.006,.023,.024,.664,bronze)
        c.profile([(.271,-.13),(.341,-.054),(.412,-.13),(.412,.495),(.271,.486)],-.321,.041,terra)
        for i in range(first,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            if flat:v,w=-w,(-v-.125)*.48
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    # Limestone terrace, entry steps and glazed bronze doors.
    b(0,0,.017,1.44,1.26,.034,'bdb5a5')
    b(0,0,.043,1.422,1.24,.018,ivory)
    for j in range(3):
        b(0,-.563+.078*j,.061+.018*j,.612,.078,.018,ivory)
    b(0,.119,.079,1.351,.895,.054,oak)
    b(0,.545,.708,1.356,.046,1.21,walnut)
    for s in (-1,1):
        x=s*.125
        b(x,-.332,.436,.242,.013,.66,glass)
        for dx in (-.119,.119):b(x+dx,-.341,.436,.014,.029,.66,bronze)
        for h in (.127,.75):b(x,-.342,h,.244,.032,.035,bronze)
        for h in (.369,.51):b(s*.033,-.364,h,.012,.035,.012,brass)
        b(s*.033,-.384,.44,.013,.012,.152,brass)
        b(s*.272,-.33,.454,.042,.075,.7,ivory)
        b(s*.476,-.325,.694,.359,.012,1.176,glass)
        b(s*.477,-.341,.153,.368,.049,.093,ivory)
        b(s*.66,.111,.702,.014,.902,1.194,glass)
        b(s*.659,.113,.15,.051,.908,.089,ivory)
        for y in (-.313,-.041,.218,.524):
            b(s*.665,y,.694,.031,.024,1.178,bronze)
        for h in (.8,1.257):
            b(s*.665,.104,h,.028,.865,.02,bronze)
        for x in (.309,.49,.647):
            b(s*x,-.338,.703,.016,.026,1.131,bronze)
        for j in range(4):
            b(s*(.595+.029*j),-.354,.698,.019,.094,1.198,walnut)
        for j in range(8):
            b(s*.673,.222+j*.044,.702,.078,.019,1.198,walnut)
        b(s*.479,-.342,.803,.357,.017,.016,bronze)
        b(s*.275,-.34,1.067,.039,.059,.471,walnut)
    b(0,-.327,1.064,.545,.013,.448,glass)
    for x in (-.096,.096):b(x,-.337,1.064,.014,.018,.441,bronze)
    # Projecting entablature with enamel roundel and matching blade.
    b(0,-.435,.833,.952,.26,.069,ivory)
    b(0,-.529,.913,.947,.081,.158,navy)
    for h in (.836,.99):b(0,-.57,h,.949,.012,.012,brass)
    for i,glyph in enumerate('图书馆'):
        lettering(glyph,.157+(i-1)*.167,-.573,.913,.106,paper,width=.119)
    book(-.318,-.571,.919,.159)
    b(.648,-.431,1.135,.017,.19,.021,bronze)
    for s in (-1,1):book(.648,-.469,1.024,.102,s*pi/2)
    # Paired stone planters and book drop.
    for s in (-1,1):
        x=.391*s
        b(x,-.506,.117,.145,.184,.13,ivory)
        b(x,-.506,.183,.132,.169,.011,walnut)
        for j in range(15):
            ball(x+.045*sin(j*2.4),-.506+.062*cos(j*2.4),.213+.016*sin(j),
                 .024,('3e7046','729d40','9db94b')[j%3],.054)
    b(-.591,-.499,.248,.191,.181,.392,teal)
    b(-.591,-.502,.458,.21,.205,.027,bronze)
    b(-.591,-.592,.353,.179,.014,.069,navy)
    lettering('还书箱',-.591,-.602,.353,.044,paper,width=.154)
    b(-.591,-.595,.414,.145,.021,.023,bronze)
    b(-.591,-.608,.41,.128,.008,.011,light)
    b(-.591,-.593,.2,.15,.009,.193,'176463')
    lettering('24h',-.591,-.6,.184,.049,paper)
    # Stepped standing-seam roof. The ridge is open into the glazed lantern.
    for s in (-1,1):
        def slope(y1,h1,y2,h2,width,col):
            c.loft([[(x,y1,h1-.033),(x,y2,h2-.033),(x,y2,h2),(x,y1,h1)]
                    for x in (-width,width)],col)
        y=.078+s*.515
        inner=.078+s*.138
        slope(y,1.316,inner,1.477,.718,slate)
        b(0,y,1.29,1.435,.036,.056,bronze)
        b(0,y,1.257,1.43,.037,.017,brass)
        for i in range(15):
            x=(i-7)*.101
            r((x,y,1.318),(x,inner,1.48),.0065,'986946')
        b(0,inner,1.524,1.38,.012,.108,sky)
        for h in (1.477,1.578):b(0,inner,h,1.419,.023,.018,bronze)
        slope(.078+s*.166,1.592,.078,1.655,.708,sky)
        for i in range(9):
            x=(i-4)*.172
            b(x,inner,1.528,.014,.021,.098,bronze)
            r((x,.078+s*.168,1.594),(x,.078,1.656),.008,bronze)
        c.loft([[(x,-.374,1.262),(x,.551,1.262),(x,.216,1.456),(x,-.06,1.456)]
                for x in (s*.652,s*.67)],ivory)
        b(s*.692,.078,1.527,.013,.272,.104,sky)
    b(0,.078,1.658,1.43,.021,.018,brass)
    # Reading mezzanine above the archive.
    b(0,.362,.81,1.272,.318,.038,walnut)
    for h in (.9,1.024):
        r((-.62,.202,h),(.62,.202,h),.008,brass)
    for j in range(17):b((j-8)*.077,.202,.927,.009,.009,.195,brass)
    for x in (-.47,0,.47):
        r((x,-.102,1.42),(x,-.102,1.112),.004,bronze)
        c.cyl(x,-.102,1.114,.024,.038,brass)
        ball(x,-.102,1.041,.062,light,n=28)
    # Oak table and brass banker lamps.
    b(0,.045,.352,.833,.24,.028,oak)
    for s in (-1,1):
        for y in (-.032,.122):b(s*.371,y,.222,.031,.032,.232,bronze)
        x=s*.285
        c.cyl(x, .085,.377,.046,.02,brass)
        c.cyl(x, .085,.451,.006,.146,brass)
        r((x-.074, .085,.514),(x+.074, .085,.514),.032,'136448',24)
        b(x,.079,.486,.131,.042,.011,light)
        book(s*.13,.022,.367,.115,s*.17,True)


    def shelf(x,z,n,rows,seed,binders=False):
        step=.109
        width=n*.027+.018
        b(x,.513,z+rows*step/2,width,.016,rows*step,walnut)
        for s in (-1,1):b(x+s*width/2,.468,z+rows*step/2,.013,.107,rows*step,walnut)
        for k in range(rows+1):
            h=z+k*step
            b(x,.463,h,width,.115,.012,oak)
            if k==rows:break
            for j in range(n):
                u=x+(j-(n-1)/2)*.027
                a=j*7+k*13+seed
                height=.084 if binders else .063+.006*(a%6)
                b(u,.462,h+.006+height/2,.024,.081,height,books[(a+j//4)%8])
                b(u,.42,h+.006+height*.76,.018,.004,.019 if binders else .006,paper)
                if binders:ball(u,.419,h+.033,.004,brass)
    for i in range(4):shelf((i-1.5)*.315,.84,10,4,i)
    # Full-height return stack against the left wall, clear of the gallery.
    start=len(c.geo.vertices)
    shelf(0,.114,14,11,3)
    for i in range(start,len(c.geo.vertices)):
        u,v,w=c.geo.vertices[i]
        c.geo.vertices[i]=(-.125-v,u-.041,w)
    archive_start=len(c.geo.vertices)
    for s in (-1,1):shelf(s*.529,.122,7,6,int(s),True)
    # Three file representations and a confirmed disk write.
    b(0,.492,.454,.814,.048,.621,brass)
    b(0,.462,.454,.791,.027,.597,navy)
    lettering('持久归档 · 文件存储',0,.444,.685,.063,light,width=.71)
    for j,(ext,name,col) in enumerate([('.txt','纯文本','aa472b'),('.csv','表格日志','10736e'),('.json','结构档案','305098')]):
        x=(j-1)*.252
        b(x,.432,.464,.23,.026,.323,col)
        lettering(ext,x,.415,.546,.068,paper)
        lettering(name,x,.414,.351,.039,paper,width=.196)
        if j==0:
            for i in range(4):
                w=(.127,.092,.133,.077)[i]
                b(x-.066+w/2,.413,.506-.025*i,w,.006,.008,paper)
        elif j==1:
            for i in range(4):
                b(x,.414,.419+.032*i,.155,.004,.005,paper)
                b(x-.075+.05*i,.414,.467,.005,.004,.096,paper)
            b(x,.41,.499,.147,.003,.021,ochre)
        else:lettering('{ }',x,.412,.431,.123,paper)
    lettering('已落盘保存',-.038,.441,.233,.048,green,width=.33)
    for a,d in [((.145,.24),(.17,.216)),((.17,.216),(.214,.265))]:
        r((a[0],.441,a[1]),(d[0],.441,d[1]),.006,green)
    obj=c.geo.finish('Building_13',bevel=.0013)
    obj['archive_start']=archive_start
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_13(sc.collection)
    bpy.context.view_layer.update()
    print('Library metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.4532,1.27806,1.68168)))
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
        ('Stacks',(0,.285,.76),2.4,.55,(1,.61,.26),(0,.505,.55)),
        ('Library',(.04,-.03,.968),3,.64,(1,.81,.59),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Library')
    cam.type='ORTHO'
    cam.ortho_scale=3.86
    sc.camera=aim(cam,(2.5,-6,2.88),(0,0,.796))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath=str(c.ART/'building_13_library_v2_cn.png')
    bpy.ops.render.render(write_still=True)
    # Isolate the archive wall for the second plate, without slicing solids.
    import bmesh
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm,geom=list(bm.verts)[:obj['archive_start']],context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()
    c.box(0,.574,.57,1.6,.058,1.14, 'e6e6dd')
    c.geo.finish('Archive backdrop',bevel=0)
    cam.ortho_scale=1.37
    target=Vector((0,.45,.45))
    direction=Vector((0,-6,.13))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_13_archive_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
