"""04 甜品外送屋. Standalone studio study for the conditional dispatch lane."""
from math import cos, pi, sin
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


def build_building_04(collection):
    """One south-facing mesh, centred on the site at grade."""
    c = primitives(collection)
    b, r, ball, cyl = c.box, c.rod, c.ball, c.cyl
    lettering = lettering_batch(c)
    plaster, cream, oak, walnut = 'f7dbab', 'fff2d6', 'b86a38', '673421'
    brass, glass, glow, iron = 'd69b43', 'b1d4dc', 'ffbd66', '233638'
    berry, blush, clay, mint = '941f39', 'ffd9cb', 'd85438', '39bca9'
    pink, red, cocoa, sponge = 'f58b9a', 'cd102a', '58271e', 'df8939'
    lamps = ('ff1812', 'ff9703', '00e576')
    for col in (brass, glass, glow, mint, *lamps):
        p = next(n for n in c.material(col).node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs
        p['Roughness'].default_value = .21
        if col == brass:
            p['Metallic'].default_value = .78
        if col == glass:
            p['Alpha'].default_value = .06
        if col in (*lamps, glow):
            p['Emission Color'].default_value = c.linear(col)
            p['Emission Strength'].default_value = 2.4 if col == glow else 1.6

    def cupcake(x, y, z, s):
        def disc(radius, offset, col):
            r((x,y-s*offset,z), (x,y,z), radius*s, col, 48)
        disc(1,.13,brass)
        disc(.92,.16,berry)
        c.profile([(x+s*u,z+s*v) for u,v in
                   [(-.37,-.63),(.37,-.63),(.52,-.04),(-.52,-.04)]],y-.19*s,.08*s,sponge)
        for j in range(-2,3):
            r((x+.13*j*s,y-.24*s,z-.56*s),(x+.17*j*s,y-.24*s,z-.12*s),.035*s,blush)
        for u,v,a in [(-.32,.07,.23),(.32,.07,.23),(0,.11,.28),(-.1,.33,.21),(.11,.36,.18)]:
            ball(x+s*u,y-.24*s,z+s*v,s*a,cream)
        ball(x,y-.27*s,z+.615*s,.145*s,red)

    def gift(x,y,z,col):
        b(x,y,z+.032,.114,.09,.064,col)
        b(x,y,z+.065,.12,.096,.012,col)
        b(x,y-.049,z+.036,.013,.003,.071,cream)
        b(x,y,z+.072,.013,.098,.003,cream)
        for side in (-1,1):
            c.hoop(x+.011*side,y,z+.082,.01,.0028,berry,vertical=True)
        ball(x,y,z+.076,.006,berry)

    def cake(x,y,z,icing,filling):
        cyl(x,y,z+.004,.071,.008,cream)
        for j,col in enumerate((filling,icing,filling,icing)):
            cyl(x,y,z+.018+j*.019,.058 if j<3 else .061,.019,col,n=32)
        for j in range(10):
            a = j*pi/5
            xx, yy = x+.044*cos(a), y+.044*sin(a)
            ball(xx,yy,z+.089,.012,cream,.012)
            if j%2 == 0:
                ball(xx,yy,z+.103,.009,red,.012)
        ball(x,y,z+.093,.016,pink,.012)

    def tart(x,y,z):
        cyl(x,y,z+.004,.047,.008,cream)
        cyl(x,y,z+.018,.032,.021,sponge,.041)
        cyl(x,y,z+.03,.035,.006,'ffcf61')
        for j in range(7):
            a = j*2*pi/7
            ball(x+.022*cos(a),y+.022*sin(a),z+.039,.009,red if j%2 else '3e345d')
        ball(x,y,z+.04,.012,cream,.015)

    # Open shell, with a glazed return and a tiled dado beneath the pastry case.
    b(0,.11,.016,1.20,.66,.032,'dec6a6')
    b(0,.47,.49,1.2,.06,.98,plaster)
    b(-.63,.14,.49,.06,.72,.98,plaster)
    for y in (-.128,.42):
        b(.63,y,.49,.06,.076 if y<0 else .16,.98,plaster)
    for z,h in ((.1,.20),(.835,.29)):
        b(.63,.125,z,.06,.43,h,plaster)
    b(.632,.125,.445,.009,.43,.49,glass)
    for y in (-.09,.053,.197,.34):
        b(.65,y,.445,.028,.018,.5,walnut)
    for z in (.2,.574,.69):
        b(.65,.125,z,.035,.46,.023,oak)
    b(.65,.125,.187,.079,.49,.026,cream)
    for x,w in ((-.632,.056),(-.298,.076),(.297,.074),(.623,.074)):
        b(x,-.203,.334,w,.074,.668,plaster)
        b(x,-.245,.351,.033,.028,.67,oak)
        for z in (.058,.655):
            b(x,-.249,z,w,.04,.046,walnut)
    b(0,-.2,.855,1.319,.079,.27,plaster)
    b(0,-.198,.694,1.32,.088,.052,oak)
    for y in (-.202,.46):
        b(.66,y,.48,.024,.054,.96,oak)
    b(.663,.135,.038,.027,.716,.076,walnut)
    b(0,-.192,.075,.526,.093,.15,plaster)
    for j in range(4):
        for i in range(7):
            b((i-3)*.074,-.244,.019+j*.035,.071,.015,.032,
              ('c26947','dc8258','ab5039')[(i+2*j)%3])
    b(0,-.234,.41,.526,.008,.52,glass)
    for x in (-.255,.255):
        b(x,-.245,.41,.022,.037,.525,walnut)
    for z in (.155,.614,.667):
        b(0,-.246,z,.535,.038,.021,oak)
    b(0,-.25,.143,.571,.104,.027,cream)

    # Three lit shelves, with a strip recessed under each front lip.
    for x in (-.229,.229):
        b(x,-.048,.37,.017,.024,.52,brass)
    for j in range(3):
        z = (.174,.29,.45)[j]
        b(0,-.13,z,.48,.176,.019,oak)
        b(0,-.219,z,.48,.006,.005,brass)
        b(0,-.202,z-.011,.45,.009,.005,glow)
        if j == 0:
            for i in range(5):
                tart((i-2)*.093,-.164,z+.01)
        elif j == 1:
            for i,col in enumerate((pink,cocoa,cream)):
                cake((i-1)*.154,-.14,z+.01,col,cocoa if i==2 else sponge)
        else:
            for i,col in enumerate((blush,'8ad8c2','ffc863')):
                gift((i-1)*.151,-.156,z+.01,col)
    for j in range(3):
        z = .18+.161*j
        b(.04,.35,z,1.08,.166,.017,walnut)
        for i in range(7):
            gift(-.41+.15*i,.345,z+.009,(blush,'95cfc3',pink)[(i+j)%3])
    b(0,.012,.65,.49,.04,.014,glow)

    # Oak pickup door, divided transom, pull and limestone doorstep.
    door = .46
    b(door,-.202,.43,.25,.009,.48,glass)
    b(door,-.217,.12,.25,.033,.176,walnut)
    b(door,-.236,.12,.184,.012,.12,oak)
    b(door,-.244,.12,.153,.009,.092,'cf8953')
    for x in (door-.12,door+.12):
        b(x,-.22,.352,.03,.07,.65,walnut)
        b(x,-.259,.353,.017,.013,.646,oak)
    for z in (.209,.552,.665):
        b(door,-.228,z,.25,.051,.026,oak)
    for x in (.42,.5):
        b(x,-.228,.608,.009,.028,.096,brass)
    for z in (.28,.394):
        r((.378,-.23,z),(.378,-.29,z),.007,brass)
    r((.378,-.29,.271),(.378,-.29,.403),.009,brass)
    b(door,-.345,.018,.376,.27,.036,'e3cbb0')
    b(door,-.376,.038,.223,.106,.004,'a85a39')
    r((.623,-.25,.591),(.623,-.347,.591),.008,iron)
    cyl(.623,-.347,.574,.047,.036,brass,.016)
    ball(.623,-.347,.532,.031,glow,.043,20)
    cyl(.623,-.347,.489,.019,.01,iron)

    def flowers(x,y,z,size):
        for j in range(13):
            a = j*2.4
            xx,yy = x+size*.72*cos(a),y+size*.72*sin(a)
            top = z+size*(.86+.54*sin(j*4))
            r((x,y,z),(xx,yy,top),size*.055,'356837')
            ball(xx,yy,top,size*.33,('357449','749e38','529046')[j%3],size*.48)
            if j%3 == 0:
                ball(xx,yy,top+size*.52,size*.25,pink if j%2 else red)
    cyl(.591,-.396,.087,.042,.103,clay,.057)
    cyl(.591,-.396,.14,.061,.019,'ed8a5f')
    cyl(.591,-.396,.15,.052,.004,walnut)
    flowers(.591,-.396,.151,.062)

    # A small flower box under the side window.
    b(.655,.125,.153,.065,.368,.067,clay)
    b(.656,.125,.18,.066,.38,.013,'ec9365')
    for j in range(6):
        flowers(.648,-.026+.06*j,.186,.038)

    # Dispatch hatch and the three branch indicators above its serving ledge.
    b(-.47,-.197,.141,.271,.067,.282,oak)
    for i in range(8):
        b(-.587+.033*i,-.235,.14,.029,.012,.26,'9d522c')
    b(-.47,-.237,.283,.302,.147,.024,walnut)
    gift(-.472,-.199,.295,blush)
    for x in (-.59,-.349):
        b(x,-.244,.47,.022,.047,.37,walnut)
    b(-.47,-.218,.451,.23,.011,.176,glass)
    b(-.47,-.263,.54,.29,.076,.122,iron)
    for i,col in enumerate(lamps):
        x = -.47+(i-1)*.09
        for y,radius,shade in ((-.31,.041,brass),(-.319,.036,iron),(-.324,.029,col)):
            r((x,y,.54),(x,y+.013,.54),radius,shade,32)
    b(-.47,-.272,.609,.306,.12,.016,oak)
    for x in (-.665,-.166):
        for j in range(3):
            b(x,-.487+j*.087,.001,.012,.058,.002,'f1b451')

    # Low step-through electric scooter, with a flared front apron and insulated trunk.
    y = -.416
    for x in (-.535,-.249):
        c.hoop(x,y,.067,.049,.018,'25282e',vertical=True)
        for depth,radius,col in ((.022,.046,iron),(.024,.035,cream),(.027,.02,brass)):
            r((x,y-depth,.067),(x,y+depth,.067),radius,col,32)
    b(-.402,y,.085,.238,.088,.025,mint)
    b(-.377,y,.099,.118,.076,.009,iron)
    for side in (-1,1):
        r((-.249,y+side*.03,.067),(-.294,y+side*.03,.222),.01,iron)
    c.profile([(-.352,.08),(-.302,.093),(-.252,.219),(-.261,.248),
               (-.289,.245),(-.318,.131)],y,.095,mint)
    for x,z,rx,ry,rz,col in ((-.496,.142,.109,.065,.057,mint),
                             (-.249,.126,.072,.047,.023,mint),
                             (-.459,.203,.075,.054,.022,walnut),
                             (-.29,.265,.047,.042,.035,mint)):
        start = len(c.geo.vertices)
        ball(0,0,0,1,col,n=24)
        for i in range(start,len(c.geo.vertices)):
            u,v,w = c.geo.vertices[i]
            c.geo.vertices[i] = (x+rx*u,y+ry*v,z+rz*w)
    r((-.264,y,.265),(-.245,y,.265),.026,brass,24)
    r((-.245,y,.265),(-.242,y,.265),.021,glow,24)
    for side in (-1,1):
        r((-.29,y,.27),(-.312,y+.09*side,.27),.008,iron)
        r((-.307,y+.067*side,.27),(-.314,y+.101*side,.27),.011,walnut)
        r((-.302,y+.055*side,.27),(-.279,y+.085*side,.318),.004,brass)
        ball(-.279,y+.085*side,.318,.016,iron)
    b(-.58,y,.198,.153,.123,.015,iron)
    b(-.58,y,.263,.139,.127,.119,cream)
    b(-.58,y,.322,.148,.136,.023,clay)
    cupcake(-.58,y-.064,.259,.044)

    # Quarter-ellipse fabric canopy and individual scalloped valances.
    for i in range(15):
        x = (i-7)*.09
        col = clay if i%2 == 0 else blush
        arc = [(-.23-.304*sin(j*pi/32),.723+.121*cos(j*pi/32)) for j in range(17)]
        outline = arc+[(v,w+.009) for v,w in reversed(arc)]
        c.loft([[(x+dx,v,w) for v,w in outline] for dx in (.045,-.045)],col)
        c.profile([(x-.045,.73),(x+.045,.73)]+
                  [(x+.045*cos(j*pi/16),.704-.039*sin(j*pi/16)) for j in range(17)],
                  -.534,.01,col)
    for x in (-.64,.64):
        r((x,-.246,.58),(x,-.526,.724),.006,brass)

    # Cornice, standing seam roof and raised enamel fascia.
    for z,w,d,h,col in ((.959,1.378,.783,.042,oak),(.994,1.38,.808,.035,cream),
                        (1.017,1.36,.796,.016,'355753')):
        b(0,.135,z,w,d,h,col)
    for j in range(-6,7):
        b(.106*j,.135,1.03,.009,.789,.014,'59827c')
    b(0,-.284,.961,1.208,.056,.193,walnut)
    b(0,-.315,.961,1.19,.015,.18,brass)
    b(0,-.326,.961,1.167,.012,.16,berry)
    cupcake(-.477,-.335,.964,.132)
    # Retain the fitted Heiti outlines and give the lettering real relief.
    start = len(c.geo.vertices)
    face_start = len(c.geo.faces)
    lettering('甜品外送屋',.105,-.341,.961,.119,cream,width=.857)
    points = c.geo.vertices[start:]
    faces = [tuple(i-start for i in f) for f in c.geo.faces[face_start:]]
    edges = set()
    for f in faces:
        for a,d in zip(f,f[1:]+f[:1]):
            if (d,a) in edges:
                edges.remove((d,a))
            else:
                edges.add((a,d))
    n = len(points)
    c.geo.vertices.extend((x,-.331,z) for x,y,z in points)
    for a,d in sorted(edges):
        c.geo.faces.append((start+d,start+a,start+a+n,start+d+n))
        c.geo.styles.append((cream,False))
    for x in (-.56,.56):
        for z in (.898,1.024):
            ball(x,-.334,z,.006,brass)
    obj = c.geo.finish('Building_04',bevel=.0012)
    obj.modifiers[0].use_clamp_overlap = True
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    obj=build_building_04(sc.collection)
    bpy.context.view_layer.update()
    print('DESSERT metres',tuple(obj.dimensions),flush=True)
    assert all(a<=b+.0001 for a,b in zip(obj.dimensions,(1.382,1.081,1.115)))
    assert obj.type == 'MESH' and obj.name == 'Building_04'
    assert obj.location.length < 1e-6 and abs(obj.bound_box[0][2]) < 1e-6
    assert max(abs(a+b) for a,b in zip(obj.bound_box[0][:2],obj.bound_box[6][:2])) < 1e-5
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
        ('Dessert',(0,-.107,.635),2.3,.43,(1,.59,.25),(0,-.14,.3))]:
        l=bpy.data.lights.new(name,'AREA')
        l.energy,l.size,l.color=power,size,tint
        aim(l,pos,target)
    cam=bpy.data.cameras.new('Dessert')
    cam.type='ORTHO'
    cam.ortho_scale=2.94
    sc.camera=aim(cam,(2.15,-6,2.12),(0,0,.494))
    sc.render.engine='CYCLES'
    sc.cycles.samples=32
    sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y=1440,840
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.render.filepath='/Users/koen/.gemini/antigravity/brain/2d64a3fe-d305-42c6-b2d8-de85279b1c26/codex_b04_dessert_delivery.png'
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    showcase()
