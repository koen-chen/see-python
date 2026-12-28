"""01 面包店. Run directly with Blender -b -P for the studio plate."""
from pathlib import Path
from math import pi, sin, cos, sqrt
import importlib.util
import bpy
from mathutils import Vector


def primitives(collection):
    # Private mesh batch so importing this module cannot change the city's state.
    path=Path(__file__).resolve().parents[1]/'build_city_diorama.py'
    spec=importlib.util.spec_from_file_location('_bakery_mesh',path)
    c=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(c)
    c.group=collection
    return c


def build_building_01(collection):
    """Return a single mesh with its grade origin at (0,0,0), front toward -Y."""
    c=primitives(collection)
    b,r,ball=c.box,c.rod,c.ball
    lime,ivory,oak,wood,red='edc58b','fff1ce','b46a38','663425','be1931'
    brass,iron,sky,glass,light='d69b43','273f43','78afbc','b1d4dc','ffb54d'
    clay=['aa4930','c65a37','ba5031','d77448','b0432d']
    for code in (brass,sky,glass,light,'ff6514'):
        mat=c.material(code)
        p=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value=.21
        if code==brass:
            p['Metallic'].default_value=.78
        if code==glass:
            p['Alpha'].default_value=.065
        if code in (light,'ff6514'):
            p['Emission Color'].default_value=c.linear(code)
            p['Emission Strength'].default_value=4
    # A single crowned profile for the three enamel signs and the Pullman slices.
    def slice_shape(x,y,z,size,depth,colour):
        points=[(-.53,-.68),(.53,-.68),(.59,-.66),(.62,-.60),(.62,.09)]
        points += [(.77*cos(t),.335+.39*sin(t))
                   for t in [-.62+(pi+1.24)*i/40 for i in range(41)]]
        points += [(-.62,.09),(-.62,-.60),(-.59,-.66)]
        c.profile([(x+size*u,z+size*v) for u,v in points],y,depth,colour)

    def badge(x,y,z,size,angle=0):
        start=len(c.geo.vertices)
        for radius,front,back,col in [(1,-.06,.06,brass),(.926,-.095,-.05,'102441')]:
            r((0,front*size,0),(0,back*size,0),radius*size,col,64)
        for scale,offset,depth,col in [(1,-.15,.125,'b45519'),(.96,-.216,.04,'ed932b'),
                                       (.761,-.252,.04,'fff2c6')]:
            slice_shape(0,offset*size,0,scale*size,depth*size,col)
        # Small butter pat inset on the crumb.
        c.profile([(size*u,size*v) for u,v in
                   [(-.17,-.075),(.084,-.155),(.16,.071),(-.095,.15)]],
                  -.286*size,.035*size,'ffbb19')
        for i in range(start,len(c.geo.vertices)):
            u,v,w=c.geo.vertices[i]
            c.geo.vertices[i]=(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),z+w)

    def pullman(x,y,z,sliced):
        if sliced:
            for j in range(6):
                slice_shape(x,y-.04+j*.016,z+.032,.047,.014,'be5e1c')
            slice_shape(x,y-.048,z+.032,.039,.003,'ffe0a0')
        else:
            slice_shape(x,y,z+.032,.047,.096,'da7924')
            for j in (-1,0,1):
                ball(x,y+j*.03,z+.058,.03,'c6681e',.014)

    def croissant(x,y,z):
        # Rolled laminations taper into the two curved tips.
        rows=[]
        for i in range(33):
            t=i/16-1
            radius=.002+.017*(1-t*t)**1.6*(.89+.11*cos(7*pi*t))
            rows.append([(x+.043*sin(t*1.67),y+.014-.034*t*t+radius*cos(a),
                          z+.015+radius*.88*sin(a)) for a in (j*pi/6 for j in range(12))])
        c.loft(rows,'db7617',True)

    def boule(x,y,z):
        ball(x,y,z+.018,.037,'bf5d17',.027,24)
        for dx in (-.014,0,.014):
            cut=[]
            for j in range(9):
                v=(j-4)*.005
                u=dx+.34*v
                cut.append((x+u,y+v,z+.018+.027*sqrt(1-(u*u+v*v)/.037**2)))
            for a,d in zip(cut,cut[1:]):
                r(a,d,.0024,'ffe1a2',6)

    def tray(x,y,z,count,tier):
        w=.061*count+.014
        b(x,y,z,w,.132,.009,oak)
        for s in (-1,1):
            b(x,y+s*.064,z+.006,w,.006,.014,wood)
        n=int(w/.096)
        for i in range(n):
            xx=x+(i-(n-1)/2)*w/n
            if tier==0:
                for dy in (-.026,.03):
                    croissant(xx,y+dy,z+.005)
            elif tier==1:
                boule(xx,y,z+.009)
            else:
                pullman(xx,y,z+.005,i%2==0)

    def baguette_basket(x,y):
        c.cyl(x,y,.075,.05,.15,'89512a',.076)
        for i in range(16):
            a=i*pi/8
            r((x+.05*cos(a),y+.05*sin(a),.004),
              (x+.076*cos(a),y+.076*sin(a),.15),.0035,wood)
        for i in range(14):
            c.hoop(x,y,.006+.011*i,.051+.00185*i,.005,'cd9047' if i%2 else 'bb7439')
        c.cyl(x,y,.151,.072,.003,'63381d')
        for i in range(6):
            a=i*pi/3
            h=.292+.028*cos(2*a)+.016*sin(a)
            def axis(t):
                return (x+(.042+.035*t)*cos(a),y+(.042+.05*t)*sin(a),.14+t*(h-.14))
            r(axis(0),axis(1),.016,'df8329',16)
            ball(*axis(1),.016,'df8329',.021)
            for j in range(4):
                xx,yy,zz=axis(.28+.185*j)
                r((xx-.009,yy-.013,zz-.006),(xx+.009,yy-.013,zz+.006),.003,'ffdf99')
    # Open shop shell with a return window on the east wall.
    b(0,.13,.016,1.61,1.03,.032,'c7b59f')
    b(0,.61,.55,1.47,.065,1.1,lime)
    b(-.77,.13,.55,.07,1.03,1.1,lime)
    for y in (-.304,.544):
        b(.77,y,.55,.07,.21,1.10,lime)
    b(.77,.12,.147,.068,.65,.294,lime)
    b(.77,.12,.958,.068,.65,.285,lime)
    b(.77,.12,.555,.009,.648,.522,glass)
    for y in (-.20,.013,.226,.439):
        b(.791,y,.556,.044,.024,.534,wood)
    for z in (.296,.677,.815):
        b(.79,.12,z,.05,.66,.026,oak)
    b(.807,.12,.276,.082,.72,.037,ivory)
    for x,w in [(-.739,.132),(-.144,.116),(.742,.126)]:
        b(x,-.345,.52,w-.003,.135,1.04,lime)
        b(x,-.42,.54,.052,.045,.88,oak)
        for z in (.18,.92):
            b(x,-.423,z,.032+.05,.055,.048,wood)
    b(.298,-.35,.118,.766,.10,.236,lime)
    b(0,-.348,.971,1.604,.124,.29,lime)
    # Staggered fired brick base, interrupted by the entrance.
    for j in range(5):
        for side in (-1,1):
            for i in range(11):
                y=-.40+(i+.5)*.094-.047*(j%2)
                if y>-.39:
                    b(side*.812,y,.021+j*.041,.018,.091,.038,clay[(i+j*3)%5])
        for left,right in [(-.814,-.67),(-.20,.814)]:
            start=left
            while start<right-.001:
                end=min(right,start+(.052 if start==left and j%2 else .102))
                b((start+end)/2,-.418,.021+j*.041,end-start-.002,.026,.038,clay[int(35*start+j)%5])
                start=end
    # Recessed paired doors and glazed fanlight.
    for x in (-.548,-.328):
        b(x,-.31,.37,.21,.016,.647,glass)
        b(x,-.321,.133,.213,.031,.172,wood)
        b(x,-.341,.138,.165,.012,.118,oak)
        for s in (-1,1):
            b(x+s*.098,-.331,.37,.024,.046,.66,wood)
        for z in (.221,.68):
            b(x,-.333,z,.215,.045,.035,wood)
        hx=x+(.074 if x<-.44 else -.074)
        r((hx,-.376,.313),(hx,-.376,.416),.007,brass)
        for z in (.32,.409):
            r((hx,-.35,z),(hx,-.38,z),.006,brass)
    for x in (-.67,-.207):
        b(x,-.356,.444,.032,.119,.805,oak)
    b(-.438,-.34,.767,.44,.014,.13,glass)
    for x in (-.51,-.366):
        b(x,-.358,.764,.013,.019,.13,brass)
    for z in (.711,.826):
        b(-.438,-.359,z,.48,.094,.025,wood)
    b(-.438,-.465,.021,.506,.34,.042,'e2cdb1')
    b(-.438,-.606,.044,.455,.012,.004,brass)
    b(.296,-.372,.529,.758,.01,.602,glass)
    for x in (-.082,.17,.422,.674):
        b(x,-.398,.533,.022,.043,.605,wood)
    for z in (.236,.691,.823):
        b(.296,-.397,z,.784,.047,.023,wood)
    b(.296,-.41,.219,.815,.117,.032,ivory)
    # Oak display tiers and a brick oven with radiating voussoirs.
    for j in range(3):
        y,z=-.26+j*.154,.242+j*.066
        b(.3,y,z/2,.744,.154,z,oak)
        b(.3,y,z,.76,.156,.016,wood)
        tray(.3,y,z+.013,11,j)
    b(0.038,.427,.428,.536,.27,.81,clay[0])
    b(0.038,.285,.526,.36,.018,.196,'ff6514')
    r((0.038,.272,.614),(0.038,.29,.614),.179,'ff6514',32)
    for j in range(13):
        a=j*pi/13
        c.profile([(0.038+rr*cos(t),.614+rr*sin(t)) for rr,t in
                   [(.18,a),(.239,a),(.239,a+.23),(.18,a+.23)]],.261,.057,clay[j%5])
    for x in (-.171,.247):
        b(x,.26,.519,.059,.054,.19,clay[2])
    b(.038,.252,.422,.53,.094,.036,wood)
    for j in range(3):
        b(.483,.446,.426+j*.159,.426,.174,.02,wood)
        tray(.483,.44,.443+j*.159,6,2-j)
    # Low slatted tasting counter. Worktop finishes at 220 mm.
    for x in (.145,.615):
        for y in (-.634,-.504):
            b(x,y,.099,.027,.027,.198,wood)
    b(.38,-.569,.079,.49,.151,.021,oak)
    for i in range(12):
        b(.16+i*.04,-.642,.147,.036,.018,.116,oak)
    b(.38,-.569,.208,.55,.197,.024,wood)
    tray(.247,-.569,.225,4,2)
    tray(.512,-.569,.225,4,0)
    baguette_basket(.745,-.555)
    badge(.38,-.656,.147,.05)
    for x in (-.736,-.147,.741):
        r((x,-.445,.83),(x,-.51,.83),.009,brass)
        r((x,-.51,.83),(x,-.51,.737),.006,iron)
        c.cyl(x,-.51,.736,.052,.037,brass,.021)
        ball(x,-.51,.702,.031,light,.039,20)
    # Sewn canopy with individual curved hems.
    for i in range(17):
        x=(i-8)*.096
        color=red if i%2==0 else ivory
        c.profile([(x-.048,.876),(x+.048,.876)]+
                  [(x+.048*cos(j*pi/16),.827-.044*sin(j*pi/16)) for j in range(17)],-.673,.008,color)
        c.loft([[(x+dx,y,z+dz) for y,z,dz in
                 [(-.675,.872,0),(-.399,1.004,0),(-.399,1.004,.009),(-.675,.872,.009)]]
                for dx in (-.048,.048)],color)

    # Standing seam roof and a raised glazed ridge lantern.
    for z,w,d,h,col in [(1.045,1.66,1.103,.052,oak),(1.097,1.695,1.118,.062,ivory),
                         (1.138,1.655,1.09,.026,iron)]:
        b(0,.123,z,w,d,h,col)
    def pitch(x,w,off,col):
        c.loft([[(xx,y,z+off) for y,z in [(-.294,1.15),(.189,1.393),(.651,1.15)]]
                for xx in (x-w/2,x+w/2)],col)
    pitch(0,1.55,0,'466469')
    for j in range(-7,8):
        pitch(j*.106,.009,.01,'779093')
    b(-.05,.19,1.424,.93,.345,.204,iron)
    for i in range(5):
        x=-.41+i*.18
        b(x,.013,1.449,.161,.016,.119,sky)
        b(x,.19,1.537,.161,.312,.014,sky)
    for y in (.01,.37):
        b(-.05,y,1.532,.961,.021,.027,brass)
    b(.419,.19,1.448,.016,.293,.123,sky)
    for j in range(10):
        b(-.63,.39,1.177+j*.052,.191,.198,.05,clay[j%5])
    b(-.63,.39,1.684,.226,.233,.043,wood)
    c.cyl(-.63,.39,1.726,.074,.046,clay[2])
    c.cyl(-.63,.39,1.749,.057,.002,iron)
    b(.497,-.304,1.197,.44,.142,.115,clay[1])
    b(.497,-.304,1.25,.458,.156,.022,clay[3])
    for i in range(15):
        x=.304+i*.027
        ball(x,-.31+.025*sin(i*4),1.279,.031,['517e37','79a340','376649'][i%3],.042+.024*cos(i*2))
    # Parapet medallion and a two-sided iron blade below the east awning.
    for x in (-.14,.14):
        b(x,-.39,1.19,.028,.049,.224,brass)
    badge(0,-.405,1.263,.218)
    r((.743,-.426,.63),(.743,-.661,.63),.009,iron)
    r((.743,-.43,.546),(.743,-.521,.63),.007,iron)
    ball(.743,-.661,.63,.014,brass)
    for y in (-.527,-.615):
        r((.743,y,.63),(.743,y,.565),.004,brass)
    for side in (-1,1):
        badge(.743+side*.0053,-.571,.493,.088,side*pi/2)
    obj=c.geo.finish('Building_01',bevel=.0014)
    obj.modifiers[0].use_clamp_overlap=True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_01(sc.collection)
    bpy.context.view_layer.update()
    print('BAKERY metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.72,1.38,1.75)))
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
        ('Bakery',(.25,-.12,.8),5,.43,(1,.59,.25),(.25,-.12,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Bakery')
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
    sc.render.filepath=str(c.ART/'building_01_bakery_codex.png')
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
