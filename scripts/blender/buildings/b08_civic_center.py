"""08 市民中心. Resident card hall at final V12 scale."""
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


def build_building_08(collection):
    """Civic hall. Origin on grade, entry at local -Y, 90 degrees in Fountain Park."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    sand,limestone,honey='dfb77c','f3e4c9','c9995d'
    teal,navy,brass='17454c','0c2340','cb923d'
    glass,sky,white='9dcdd9','70b9c8','fffaf0'
    oak,walnut='bd743c','874729'
    warm,display='ffe2a2','d0faff'
    keys=('f1863a','13bca4','4483e0')
    for col in (glass,sky,brass,warm,display,*keys):
        p=next(n for n in c.material(col).node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        if col in (glass,sky,brass):
            p['Roughness'].default_value=.24
        if col==brass:
            p['Metallic'].default_value=.68
        if col==glass:
            p['Alpha'].default_value=.046
        if col in (warm,display,*keys):
            p['Emission Color'].default_value=c.linear(col)
            p['Emission Strength'].default_value=1.55 if col in (warm,display) else .24

    def pairs(x,y,z,w,h,board=False):
        for j,col in enumerate(keys):
            zz=z+(.333-j/3)*h
            b(x-.346*w,y,zz,.257*w,.008*w,.192*h,col)
            for sign in (-1,1):
                r((x-.15*w,y-.012*w,zz+sign*.053*h),
                  (x-.15*w,y,zz+sign*.053*h),.034*h,white if board else navy,12)
            length=(.58,.431,.502)[j]*w
            b(x-.074*w+length/2,y,zz,length,.009*w,.119*h,display if board else col)
            if board:
                b(x-.346*w,y-.004*w-.002,zz,.144*w,.003,.024*h,white)

    def card(x,y,z,w,face=white):
        # Rounded relief with portrait, and three matching key : value pairs.
        c.loft([[(x+u,y+v,z+t) for u,t,_ in c.contour(0,0,0,w,.665*w,.24)]
                for v in (0,-w*.055)],face)
        f=y-.068*w
        b(x-.255*w,f,z,.336*w,.032*w,.443*w,'76c6cc')
        r((x-.255*w,f-.056*w,z+.073*w),(x-.255*w,f,z+.073*w),.085*w,navy,28)
        c.profile([(x+u*w,z+v*w) for u,v in
                   [(-.396,-.171),(-.114,-.171),(-.125,-.091),(-.18,-.04),
                    (-.33,-.04),(-.385,-.091)]],f-.034*w,.047*w,navy)
        pairs(x+.195*w,f-.01*w,z,.461*w,.466*w)

    def badge(x,y,z,size,angle=0):
        start=len(c.geo.vertices)
        for radius,depth,col in [(1,.08,teal),(.978,.122,brass),(.895,.154,navy)]:
            r((0,-depth,0),(0,0,0),radius,col,72)
        card(0,-.154,0,1.395)
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+size*(u*cos(angle)-v*sin(angle)),
                               y+size*(u*sin(angle)+v*cos(angle)),z+size*w)

    def pier(x,y,z,h,w,d):
        b(x,y,z+h/2,w,d,h,sand)
        for i in range(5):
            b(x+(i-2)*w*.175,y-d/2-.004,z+h/2,w*.093,.011,h-.056,limestone)
        for side in (-1,1):
            for i in range(4):
                b(x+side*w/2,y+(i-1.5)*d*.212,z+h/2,.009,d*.108,h-.064,limestone)
            b(x,y,z+h/2+side*(h/2-.021),w+.021,d+.02,.042,limestone)

    def bed(x,y,z,w,d,n):
        b(x,y,z+.031,w,d,.062,sand)
        b(x,y,z+.065,w+.007,d+.007,.012,limestone)
        b(x,y,z+.073,w-.02,d-.02,.006,'725538')
        for i in range(n):
            u=x+(w-.086)*((i+.5)/n-.5)
            for j in (-1,1):
                v=y+j*(d-.085)*.31
                ball(u,v,z+.097+.014*sin(i*3+j),.041,
                     ('34704f','619547','82a448','44855b')[(i+j)%4],.049+.012*cos(i+j))

    # Plinth and three shallow limestone treads.
    b(0,.055,.045,1.768,1.186,.09,honey)
    for j in range(3):
        b(0,-.619+j*.058,.015+j*.03,1.12-j*.063,.162,.03,limestone)
    b(0,-.384,.093,1.737,.302,.009,limestone)
    for s in (-1,1):
        bed(s*.713,-.6,0,.271,.181,6)
        pier(s*.816,-.411,.097,.717,.102,.122)
        pier(s*.385,-.411,.097,.717,.076,.101)
    # Continuous colonnade and projecting copper-edged cornice.
    for z,w,d,h,col in [(.814,1.762,1.157,.032,teal),(.856,1.824,1.21,.061,sand),
                         (.89,1.824,1.21,.009,brass),(.917,1.8,1.19,.045,limestone)]:
        b(0,.095,z,w,d,h,col)
    for x in (-.61,-.21,.21,.61):
        c.cyl(x,-.394,.794,.032,.009,warm)
    b(0,-.525,.926,.079,.105,.222,brass)
    badge(0,-.553,.988,.186)
    for y in (-.607,-.47):
        b(.865,y,.712,.011,.012,.192,teal)
    b(.865,-.537,.778,.017,.224,.022,brass)
    b(.865,-.467,.804,.023,.025,.042,teal)
    for s in (-1,1):
        badge(.865,-.537,.558,.113,s*pi/2)

    # Gallery set back one course behind the portico.
    for z,h,front,half in [(.09,.71,-.228,.836),(.939,.602,-.286,.794)]:
        back=.587
        b(0,back,z+h/2,half*2,.055,h,limestone)
        for s in (-1,1):
            pier(s*half,front,z,h,.094,.104)
            pier(s*half,back,z,h,.094,.104)
            b(s*half,(back+front)/2,z+h/2,.01,back-front,h,glass)
            for j in range(1,4):
                y=front+(back-front)*j/4
                if j==2:
                    pier(s*half,y,z,h,.072,.095)
                else:
                    b(s*half,y,z+h/2,.034,.023,h,teal)
                    b(s*(half+.018),y,z+h/2,.006,.01,h,brass)
            for zz in (z+.027,z+h-.042):
                b(s*half,(front+back)/2,zz,.034,back-front,.03,teal)
            for i in range(3):
                x=s*(.26+i*.18)
                b(x,front,z+h/2,.025,.032,h,teal)
                b(x,front-.017,z+h/2,.009,.005,h,brass)
            b(s*.522,front,z+h/2,.526,.009,h,glass)
        if z>.9:
            b(0,front,z+h/2,.52,.009,h,glass)
            b(0,front,z+h/2,.018,.027,h,teal)
        b(0,front,z+h-.04,half*2,.033,.021,teal)
    for s in (-1,1):
        b(.38*s,-.246,.423,.255,.009,.66,glass)
        for x in (.256,.5):
            b(s*x,-.254,.423,.012,.026,.66,teal)
        for z in (.107,.742):
            b(.38*s,-.254,z,.26,.027,.019,teal)
        r((s*.285,-.283,.333),(s*.285,-.283,.472),.007,brass)
        for z in (.34,.466):
            r((s*.285,-.258,z),(s*.285,-.285,z),.006,brass)

    # Curved slatted oak reception and mirrored display stations.
    def arc(a,radius,z):
        return (radius*sin(a),.65-radius*cos(a),z)
    def sector(z0,z1,inner,outer,col):
        c.loft([[arc(a,rho,z) for rho,z in [(outer,z0),(inner,z0),(inner,z1),(outer,z1)]]
                for a in [-.623+i*.03115 for i in range(41)]],col)
    sector(.09,.335,.52,.67,walnut)
    for j in range(-18,19):
        a=j*.033
        b(*arc(a,.674,.217),.019,.01,.231,oak,a)
    sector(.333,.356,.498,.701,limestone)
    sector(.324,.334,.52,.691,brass)
    for x in (-.141,.141):
        b(x,.048,.393,.023,.024,.075,teal)
        b(x,.036,.438,.15,.022,.098,navy)
        b(x,.023,.438,.132,.006,.079,'296785')
        for j in range(3):
            b(x-.041,.018,.461-.023*j,.019,.005,.014,keys[j])
            b(x+.015,.018,.461-.023*j,.055,.005,.007,display)
    b(-.021,.514,.59,.432,.045,.202,teal)
    b(-.021,.485,.59,.418,.024,.192,brass)
    b(-.021,.468,.59,.402,.014,.182,navy)
    pairs(-.021,.453,.59,.372,.162,True)
    # Self-service card preview, touch buttons, printer throat and emerging card.
    b(-.597,-.397,.119,.198,.145,.043,teal)
    b(-.597,-.397,.357,.154,.099,.456,sand)
    b(-.597,-.422,.426,.18,.084,.332,teal)
    b(-.597,-.468,.487,.161,.011,.164,navy)
    card(-.597,-.474,.49,.14,display)
    for i in range(3):
        b(-.649+i*.052,-.469,.386,.038,.011,.013,keys[i])
    b(-.597,-.47,.327,.148,.017,.04,brass)
    b(-.597,-.48,.327,.124,.012,.019,navy)
    b(-.597,-.497,.327,.082,.046,.005,white)

    # Brass gallery rail, interior library cabinets and suspended globes.
    for j in range(-8,9):
        x=j*.092
        r((x,-.089,.94),(x,-.089,1.166),.006,teal)
    for z in (.987,1.166):
        r((-.746,-.089,z),(.746,-.089,z),.01,brass)
    for x in (-.59,-.295,0,.295,.59):
        r((x,.098,1.523),(x,.098,1.353),.004,brass)
        c.cyl(x,.098,1.35,.024,.025,brass)
        ball(x,.098,1.306,.043,warm,n=20)
        b(x,.469,1.086,.283,.132,.289,oak)
        for j in range(6):
            b(x-.11+j*.044,.394,1.098,.039,.02,.194,(sand,limestone,teal)[j%3])
    # Stepped terrace around the atrium opening.
    for z,w,d,h,col in [(1.55,1.729,.995,.043,teal),(1.602,1.79,1.048,.065,limestone),
                         (1.641,1.778,1.034,.014,brass)]:
        for s in (-1,1):
            b(s*(w+.66)/4,.137,z,(w-.66)/2,d,h,col)
            b(0,.137+s*(d+.36)/4,z,.66,(d-.36)/2,h,col)
    for s in (-1,1):
        b(0,.137+s*.426,1.664,1.662,.176,.046,sand)
        bed(0,.137+s*.426,1.687,1.59,.151,32)
        for j in range(6):
            bed(s*(.531+.11*(j%2)),.137+(j//2-1)*.197,1.648,.105,.176,2)
        x=s*.779
        c.cyl(x,.051,1.68,.042,.068,teal)
        c.cyl(x,.051,1.813,.008,.257,brass)
        ball(x,.051,1.94,.012,brass)
        # Folded civic pennants.
        c.loft([[(x-s*.156*t,.051+.016*sin(t*7)+dy,zz-.029*t)
                 for dy,zz in [(-.002,1.824),(.002,1.824),(.002,1.921),(-.002,1.921)]]
                for t in [i/16 for i in range(17)]],teal if s<0 else keys[0])
    for s in (-1,1):
        b(0,.137+s*.192,1.721,.716,.025,.142,sky)
        b(.347*s,.137,1.721,.024,.402,.142,sky)
        b(0,.137+s*.209,1.793,.778,.02,.029,teal)
        for j in range(-3,4):
            b(j*.116,.137+s*.206,1.721,.013,.015,.142,teal)
        c.loft([[(x,.137+s*t,z) for t,z in [(0,1.872),(.21,1.79),(.21,1.8),(0,1.882)]]
                for x in (-.372,.372)],sky)
        for j in range(-3,4):
            r((j*.122,.137,1.885),(j*.122,.137+s*.21,1.801),.008,brass)
    r((-.381,.137,1.885),(.381,.137,1.885),.01,teal)
    obj=c.geo.finish('Building_08',bevel=.0012)
    obj.modifiers[0].use_clamp_overlap=True
    return obj

def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_08(sc.collection)
    bpy.context.view_layer.update()
    print('CIVIC metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.848,1.48416,1.952386)))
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
        ('Civic',(.05,.163,.773),4,.42,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Civic')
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
    sc.render.filepath=str(c.ART/'building_08_civic_center_v1.png')
    bpy.ops.render.render(write_still=True)
    cam.ortho_scale=2.35
    target=Vector((0,0,.588))
    direction=Vector((.23,-6,.225))
    sc.camera.location=target+direction
    sc.camera.rotation_euler=(-direction).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(c.ART/'building_08_lobby_detail.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
