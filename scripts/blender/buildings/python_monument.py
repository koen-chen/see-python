"""Python 纪念碑 | completion landmark. Run with Blender -b -P for the lit plate."""
from math import cos, sin, pi, tau, hypot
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


OUTPUT = Path('/Users/koen/.gemini/antigravity/brain/2d64a3fe-d305-42c6-b2d8-de85279b1c26/codex_python_monument.png')
BLUE, GOLD, BEACON = '2f7cf6', 'ffc933', '7ef6e8'
BRASS, SLATE, NAVY = 'dda64e', '243952', '0c203a'
STONE, TRIM = 'efd6ac', 'fff0cf'
CAPITAL_TOP = 2.117
CENTER = CAPITAL_TOP + .643


def _serpents(c):
    # Draw the upper snake in the XZ plane. A half turn produces its mate.
    path = [Vector((-24, 27))]

    def line(x, z):
        path.append(Vector((x, z)))

    def bend(x1, z1, x2, z2, x3, z3):
        a, b, d, e = path[-1], Vector((x1,z1)), Vector((x2,z2)), Vector((x3,z3))
        for i in range(1, 11):
            t = i / 10
            u = 1 - t
            path.append(u**3*a + 3*t*u*u*b + 3*t*t*u*d + t**3*e)

    line(-24, 37)
    bend(-24, 47, -14, 50, 0, 50)
    bend(14, 50, 24, 47, 24, 37)
    line(24, 14)
    bend(24, 6, 19, 1.3, 11, 1.3)
    line(-11, 1.3)
    bend(-21, 1.3, -27, -5, -27, -14)
    line(-27, -21)
    bend(-27, -23, -28, -24, -30, -24)
    line(-36, -24)
    bend(-46, -24, -50, -12, -50, 0)
    bend(-50, 13, -46, 24, -36, 24)
    line(-2, 24)
    line(-2, 27)
    path.reverse()

    # Quarter-round shoulders along both faces, independent of the city micro-bevel.
    normals = []
    for i, p in enumerate(path):
        a = (p - path[i-1]).normalized()
        b = (path[(i+1) % len(path)] - p).normalized()
        normals.append(Vector((-a.y-b.y, a.x+b.x)) / (1+a.dot(b)))
    for sign, color in ((1, BLUE), (-1, GOLD)):
        scale = sign * .0081  # 405 mm half-height leaves 9 mm above the tallest petal.
        rows = []
        for side in (1,-1):
            for j in (range(6, -1, -1) if side == 1 else range(7)):
                t = j*pi/12
                y = side*(.052 + .024*sin(t))
                row = []
                for p, n in zip(path, normals):
                    x, z = scale*(p + 1.85*(1-cos(t))*n)
                    row.append((x,y,z))
                rows.append(row)
        c.loft(rows, color, True)
        for side in (-1,1):
            x, z = -14*scale, 38*scale
            c.rod((x,side*.075,z),(x,side*.079,z),.044,NAVY,32)
            start = len(c.geo.vertices)
            c.ball(x,side*.079,z,.037,'fffaf0',.037,24)
            # Flatten the cabochon along the viewing axis.
            for i in range(start, len(c.geo.vertices)):
                u,v,w = c.geo.vertices[i]
                c.geo.vertices[i] = (u,side*.079+(v-side*.079)*.32,w)


def _crown(c):
    # Turned collar with two ranks of folded lotus leaves.
    for z,r,h,top,col in [
        (-.625,.224,.05,.19,BRASS),(-.579,.19,.052,.16,SLATE),
        (-.540,.16,.028,.19,BRASS),(-.505,.19,.044,.175,BEACON),
        (-.465,.176,.044,.205,BRASS)]:
        c.cyl(0,0,CENTER+z,r,h,col,top,64)
    for i in range(12):
        a = i*tau/12
        rows = []
        for r,w,z in [(.13,.038,-.584),(.192,.049,-.507),(.216,.032,-.466),
                      (.237,.002,-.414 if i%2 else -.437)]:
            rows.append([((r+u)*cos(a)-v*sin(a),(r+u)*sin(a)+v*cos(a),CENTER+z)
                         for u,v in ((.019,0),(0,w),(-.018,0),(0,-w))])
        c.loft(rows,BRASS)
    lotus_top = max(z for _, _, z in c.geo.vertices)
    for radius, tube, yaw in ((.586,.019,0),(.534,.011,.23)):
        rows = []
        for i in range(129):
            a = tau*i/128
            row = []
            for j in range(12):
                t = tau*j/12
                r = radius+tube*cos(t)
                row.append((r*cos(a)*cos(yaw)-tube*sin(t)*sin(yaw),
                            r*cos(a)*sin(yaw)+tube*sin(t)*cos(yaw),CENTER+r*sin(a)))
            rows.append(row)
        c.loft(rows,BRASS,True,False)
    for side in (-1,1):
        c.ball(side*.586,0,CENTER,.041,BRASS,.059,20)
        c.ball(side*.586,-.03,CENTER,.022,BEACON)
    c.cyl(0,0,CENTER+.571,.031,.09,BRASS,.046)
    # Faceted eight-point compass star, with a taller zenith ray.
    rim = []
    for i in range(16):
        a = i*tau/16
        r = .04 if i%2 else (.074 if i%4 else .111)
        rim.append((r*cos(a),0,CENTER+.658+r*sin(a)))
    for i in range(16):
        p,q = rim[i],rim[(i+1)%16]
        c.geo.add([p,q,(0,-.055,CENTER+.658),(0,.055,CENTER+.658)],[(0,1,2),(1,0,3)],BEACON)
        c.rod(p,q,.004,BRASS,8)
    return lotus_top


def _ashlar(c,z,w,d,h,col,taper=0):
    c.loft([[(sx*(w/2-k),sy*(d/2-k),zz)
             for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]
            for zz,k in ((z,0),(z+h,taper))],col)


def _obelisk(c):
    # Width and depth recede equally so the flutes keep a constant reveal.
    foot, neck = .967, 1.967
    for course in [
        (.917,.555,.415,.027,BRASS,.014),
        (.944,.527,.387,.023,SLATE,.012),
        (foot,.472,.352,neck-foot,STONE,.068),
        (neck,.377,.257,.026,BRASS),
        (1.993,.38,.26,.058,SLATE,-.055),
        (2.051,.502,.382,.018,BRASS),
        (2.069,.546,.426,CAPITAL_TOP-2.069,TRIM,.012)]:
        _ashlar(c,*course)

    def inset(z):
        return .068*(z-foot)/(neck-foot)

    for side in (-1,1):
        for face in (-1,1):
            for u,v,r in ((.009,.009,.018),(.037,0,.009),(0,.037,.009)):
                c.rod((side*(.236-u),face*(.176-v),foot),
                      (side*(.168-u),face*(.108-v),neck),r,BRASS,12)

        # Slate channels on the flanks receive the ends of each chapter bar.
        c.loft([[(side*(.236-inset(z))+x,y*w,z)
                 for x,y in ((-.008,-1),(.008,-1),(.008,1),(-.008,1))]
                for z,w in ((foot,.111),(neck,.065))],SLATE)

        # Stepped sunburst inlays follow the sloped front and back faces.
        start = len(c.geo.vertices)
        for width,lo,hi,depth,col in [
                (.224,foot,1.366,.006,SLATE),(.166,foot,1.719,.008,SLATE),
                (.103,foot,neck,.010,NAVY)]:
            c.box(0,side*depth,(lo+hi)/2,width,.012,hi-lo,col)
        for x,hi in ((.096,1.343),(.066,1.695),(.038,1.808)):
            for sign in (-1,1):
                c.box(sign*x,side*.016,(foot+hi)/2,.009,.012,hi-foot,BRASS)
        c.box(0,side*.018,1.365,.013,.012,.796,BRASS)
        for w,h,d,col in ((.049,.094,.022,BRASS),(.031,.066,.032,BEACON)):
            c.profile([(-w,1.846),(0,1.846-h),(w,1.846),(0,1.846+h)],
                      side*d,.012,col)
        for i in range(start,len(c.geo.vertices)):
            x,y,z = c.geo.vertices[i]
            c.geo.vertices[i] = (x,y+side*(.176-inset(z)),z)

    # Eighteen through-bars, with a longer accent at every third chapter.
    for chapter in range(1,19):
        z = foot + chapter*(neck-foot)/19
        accent = chapter % 3 == 0
        c.box(0,0,z,2*(.254-inset(z)),(.193-.09*chapter/19)*(1 if accent else .72),
              .022 if accent else .014,BRASS)


def _pedestal(c):
    for course in [
        (.142,.796,.59,.054,TRIM,.023),(.196,.75,.544,.022,BRASS),
        (.218,.73,.524,.064,SLATE,.02),(.282,.70,.494,.036,TRIM),
        (.318,.658,.452,.46,STONE,.052),(.778,.59,.39,.031,BRASS),
        (.809,.606,.406,.056,SLATE,-.032),(.865,.71,.51,.052,TRIM,.014)]:
        _ashlar(c,*course)
    for s in (-1,1):
        for t in (-1,1):
            for u,v in ((0,.034),(.008,.008),(.034,0)):
                c.rod((s*(.329-u),t*(.226-v),.314),
                      (s*(.277-u),t*(.174-v),.782),.013,BRASS,12)
        c.loft([[(s*(.304-(z-.548)*.052/.46)+x,y,z)
                 for x,y in ((-.009,-.109),(.009,-.109),(.009,.109),(-.009,.109))]
                for z in (.347,.749)], SLATE)

    # The face sits behind the projecting brass lip.
    c.box(0,-.221,.548,.678,.09,.223,SLATE)
    c.box(0,-.268,.548,.658,.011,.204,NAVY)
    for s in (-1,1):
        c.box(0,-.276,.548+s*.096,.656,.018,.012,BRASS)
        c.box(s*.322,-.276,.548,.012,.018,.19,BRASS)
        for t in (-1,1):
            c.ball(s*.298,-.274,.548+t*.071,.006,BRASS)
    lettering_batch(c)('PYTHON 纪念碑',0,-.275,.548,.105,'fff7df',width=.574)
    for z in (.372,.716):
        c.box(0,-.231+(z-.318)*.052/.46,z,.314,.014,.009,BRASS)
        c.profile([(-.033,z),(0,z-.025),(.033,z),(0,z+.025)],
                  -.239+(z-.318)*.052/.46,.015,BRASS)


def _uplights():
    for i in range(4):
        a = pi/2 + (i//2)*pi + (.37 if i%2 else -.37)
        pivot = Vector((.574*cos(a),.574*sin(a),.244))
        axis = Vector((-cos(a),-sin(a),1.55)).normalized()
        yield pivot, axis


def _garden(c):
    for z,r,h,top,col in [
        (.033,.72,.066,.72,STONE),(.073,.72,.014,.708,TRIM),
        (.094,.627,.028,.627,SLATE),(.125,.643,.034,.632,TRIM)]:
        c.cyl(0,0,z,r,h,col,top,96)
    c.hoop(0,0,.048,.719,.006,BRASS)
    c.hoop(0,0,.08,.674,.006,BRASS)
    c.hoop(0,0,.099,.627,.005,BEACON)
    for r,t,col in ((.546,.014,BRASS),(.546,.009,BEACON),(.516,.004,BRASS)):
        c.hoop(0,0,.14 if col==BRASS else .148,r,t,col)
    for i in range(18):
        a = tau*i/18
        x,y = .546*cos(a),.546*sin(a)
        c.cyl(x,y,.154,.016,.009,BRASS)
        c.cyl(x,y,.16,.009,.004,BEACON)
    for i in range(4):
        a = pi/4+i*pi/2
        x,y = .504*cos(a),.504*sin(a)
        c.cyl(x,y,.208,.091,.132,STONE,.122,12)
        c.cyl(x,y,.268,.124,.018,BRASS,n=12)
        c.cyl(x,y,.283,.129,.023,TRIM,n=12)
        c.cyl(x,y,.296,.11,.006,c.MULCH)
        for j in range(15):
            b = j*2.4+a
            d = .084 if j<9 else .044
            h = .092+.027*cos(4*j)+(.07 if j>=9 else 0)
            rows = []
            for t,w in ((0,.008),(.43,.035),(.72,.029),(1,.001)):
                rows.append([(x+(d*t*1.37+u)*cos(b)-v*sin(b),
                              y+(d*t*1.37+u)*sin(b)+v*cos(b),.286+h*t)
                             for u,v in ((.55*w,0),(0,w),(-.55*w,0),(0,-w))])
            c.loft(rows,('347453','67a050','94bf56','438d62')[j%4],True)
    for pivot,axis in _uplights():
        x,y = pivot.xy
        c.cyl(x,y,.158,.048,.032,SLATE)
        c.cyl(x,y,.2,.026,.061,BRASS)
        for lo,hi,r,col in ((-.044,.035,.039,BRASS),(.035,.046,.043,SLATE),
                            (.046,.05,.034,BEACON)):
            c.rod(pivot+lo*axis,pivot+hi*axis,r,col,20)


def build_python_monument(collection):
    """Grade-centred monument facing -Y with an independently rotating logo."""
    c = primitives(collection)
    for code,strength in ((BLUE,.72),(GOLD,.54),(BEACON,1.9),(BRASS,0)):
        shader = next(n for n in c.material(code).node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        p = shader.inputs
        p['Roughness'].default_value = .29
        if strength:
            p['Emission Color'].default_value = c.linear(code)
            p['Emission Strength'].default_value = strength
            p['Coat Weight'].default_value = .22
            p['Metallic'].default_value = .68 if code == BEACON else .46
        else:
            p['Metallic'].default_value = .78
    _garden(c)
    _pedestal(c)
    _obelisk(c)
    lotus_top = _crown(c)
    obj = c.geo.finish('Python_Monument',bevel=.0014)
    obj.modifiers[0].use_clamp_overlap = True

    _serpents(c)
    logo = c.geo.finish('Python_Monument_Logo', (0, 0, CENTER), bevel=.0014)
    logo.modifiers[0].use_clamp_overlap = True
    logo.parent = obj

    # Z rotation preserves height and both radii. The sphere also clears the
    # sloping parts of the inner hoop (523 mm inside radius before faceting).
    points = [v.co for v in logo.data.vertices]
    r_max = max(hypot(p.x, p.y) for p in points)
    assert r_max < .50 and max(p.length for p in points) < .52
    assert logo.location.z + min(p.z for p in points) > lotus_top
    return obj


def showcase():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    obj = build_python_monument(sc.collection)
    bpy.context.view_layer.update()
    corners = [part.matrix_world @ Vector(p) for part in (obj, *obj.children)
               for p in part.bound_box]
    lo = Vector(map(min, zip(*corners)))
    hi = Vector(map(max, zip(*corners)))
    size = hi - lo
    print('Python_Monument metres',tuple(size),'origin',tuple(obj.location),flush=True)
    assert size.x <= 1.50 and size.y <= 1.50 and 3.35 <= size.z <= 3.65
    assert obj.location.length == 0 and abs(lo.z) < .0001
    assert all(abs(lo[i] + hi[i]) < .0001 for i in (0,1))
    c = primitives(sc.collection)
    c.box(0,0,-.067,2.22,1.98,.104,'989eaa')
    for i in range(10):
        for j in range(9):
            c.box((i-4.5)*.222,(j-4)*.22,-.008,.219,.217,.016,
                  ('deded8','deded8','d7d8d3')[(i+2*j)%3])
    c.geo.finish('Studio limestone terrace',bevel=.002)
    c.box(0,0,-.174,200,200,.11,'415476')
    c.geo.finish('Twilight sweep',bevel=0)
    sc.world = bpy.data.worlds.new('Blue hour')
    bg = next(n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND')
    bg.inputs[0].default_value = (.45,.65,1,1)
    bg.inputs[1].default_value = .42

    def aim(data,loc,target):
        ob = bpy.data.objects.new(data.name,data)
        sc.collection.objects.link(ob)
        ob.location = loc
        ob.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
        return ob

    for name,pos,power,size,tint in [
        ('Key',(-2.6,-2.6,4.6),205,2.3,(1,.82,.6)),
        ('Sky',(3,-.8,3.5),165,2.6,(.66,.85,1)),
        ('Rim',(-1,1.6,3.6),105,1.2,(1,.68,.35))]:
        light = bpy.data.lights.new(name,'AREA')
        light.energy,light.size,light.color = power,size,tint
        aim(light,pos,(0,0,1.75))
    # Studio light pools follow the axes of the four modelled luminaires.
    for pivot,axis in _uplights():
        light = bpy.data.lights.new('Uplight','SPOT')
        light.energy,light.color = 1.8,(.42,1,.89)
        light.spot_size,light.spot_blend,light.shadow_soft_size = 1.18,.85,.024
        aim(light,pivot+.055*axis,pivot+axis)
    cam = bpy.data.cameras.new('Python Monument')
    cam.type = 'ORTHO'
    cam.ortho_scale = 7.19
    sc.camera = aim(cam,(1.75,-6,2.77),(0,0,1.61))
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 32
    sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.resolution_x,sc.render.resolution_y = 1440,840
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    # A soft bloom confined to the studio composite. No halo planes in the mesh.
    tree = bpy.data.node_groups.new('Beacon bloom','CompositorNodeTree')
    sc.compositing_node_group = tree
    tree.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    layers = tree.nodes.new('CompositorNodeRLayers')
    glow = tree.nodes.new('CompositorNodeGlare')
    glow.inputs['Type'].default_value = 'Fog Glow'
    glow.inputs['Quality'].default_value = 'High'
    glow.inputs['Threshold'].default_value = .68
    glow.inputs['Strength'].default_value = .58
    glow.inputs['Size'].default_value = .27
    output = tree.nodes.new('NodeGroupOutput')
    tree.links.new(layers.outputs['Image'],glow.inputs['Image'])
    tree.links.new(glow.outputs['Image'],output.inputs['Image'])
    OUTPUT.parent.mkdir(parents=True,exist_ok=True)
    sc.render.filepath = str(OUTPUT)
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    showcase()
