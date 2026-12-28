"""Riverside ironwork in city metres. Local +X points towards the water."""
from math import cos, sin, tau, hypot
from pathlib import Path

IRON, BRASS, GLASS = '1e252d', 'b88a44', 'edaa50'
BULB_X, BULB_Z = .205, 1.050


def _forge(c, x, y, radius, start, *segments):
    """Sweep round stock along joined cubic Beziers in the XZ plane."""
    rows = []
    a, b = start
    for (u, v), (s, t), (end_x, end_z) in segments:
        for i in range(1 if rows else 0, 17):
            k = i / 16
            j = 1 - k
            px = x + j**3*a + 3*j*j*k*u + 3*j*k*k*s + k**3*end_x
            pz = j**3*b + 3*j*j*k*v + 3*j*k*k*t + k**3*end_z
            dx = j*j*(u-a) + 2*j*k*(s-u) + k*k*(end_x-s)
            dz = j*j*(v-b) + 2*j*k*(t-v) + k*k*(end_z-t)
            scale = radius / hypot(dx, dz)
            rows.append([(px+dz*scale*cos(q*tau/12), y+radius*sin(q*tau/12),
                          pz-dx*scale*cos(q*tau/12)) for q in range(12)])
        a, b = end_x, end_z
    c.loft(rows, IRON, smooth=True)


def build_river_lamp(c, x=0.0, y=0.0):
    first = len(c.geo.vertices)
    for code, metal, rough in ((IRON, .55, .42), (BRASS, .75, .32)):
        shader = next(n for n in c.material(code).node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        shader.inputs['Metallic'].default_value = metal
        shader.inputs['Roughness'].default_value = rough

    def casting(cx, sides, profile, color=IRON):
        c.loft([[(cx+r*cos(i*tau/sides), y+r*sin(i*tau/sides), z)
                 for i in range(sides)] for z, r in profile], color)

    casting(x, 8, [(0,.065), (.016,.065), (.022,.059), (.026,.059),
                   (.033,.052), (.045,.052), (.053,.046), (.157,.039),
                   (.175,.033), (.181,.041), (.194,.041), (.201,.034),
                   (.219,.027), (.227,.031), (.24,.031)])
    for z, r in ((.035,.051), (.186,.04), (.236,.03), (.88,.025), (.916,.028)):
        c.hoop(x,y,z,r,.003,BRASS)
    c.cyl(x,y,.58,.022,.68,IRON,.015)
    for i in range(12):
        u, v = cos(i*tau/12), sin(i*tau/12)
        c.rod((x+.021*u,y+.021*v,.244), (x+.015*u,y+.015*v,.874), .0026, IRON, 8)
    for z, r in ((.249,.025), (.869,.021), (.895,.028), (.931,.021)):
        c.cyl(x,y,z,r,.011,BRASS)
    c.ball(x,y,.902,.027,IRON,.032)
    c.cyl(x,y,.922,.028,.009,IRON)

    # Swan neck, with a reverse curl tied into the inside of the arch.
    _forge(c,x,y,.0135,(0,.92),
           ((0,1.04),(-.045,1.128),(.027,1.225)),
           ((.088,1.307),(.205,1.305),(.205,1.242)))
    _forge(c,x,y,.006,(.054,.975),
           ((.066,.946),(.005,.943),(.005,.987)),
           ((.005,1.035),(.092,1.05),(.092,1.134)),
           ((.092,1.216),(-.002,1.198),(.023,1.144)),
           ((.033,1.122),(.067,1.133),(.054,1.153)))
    _forge(c,x,y,.005,(.086,1.165),
           ((.077,1.201),(.058,1.245),(.12,1.278)))
    for a, z in ((.054,.975), (.054,1.153)):
        c.ball(x+a,y,z,.009,BRASS)
    c.box(x+.001,y,.987,.035,.033,.012,BRASS)

    h = x+BULB_X
    c.cyl(h,y,1.242,.019,.009,BRASS)
    c.hoop(h,y,1.222,.016,.004,IRON,vertical=True)
    c.ball(h,y,1.202,.012,BRASS,.01)
    c.cyl(h,y,1.214,.009,.02,BRASS,.001)
    casting(h,6,[(1.144,.088),(1.15,.09),(1.157,.09),(1.16,.077),
                 (1.168,.059),(1.185,.033),(1.191,.032),(1.196,.019)])
    casting(h,6,[(1.15,.091),(1.154,.091)],BRASS)
    casting(h,6,[(.918,.014),(.929,.031),(.942,.068),(.954,.068),(.96,.06)])
    casting(h,6,[(.943,.069),(.947,.069)],BRASS)
    c.ball(h,y,.917,.013,BRASS,.015)
    c.cyl(h,y,.898,.002,.023,IRON,.01)
    # Keep the glazing separate so only the pear-shaped bulb emits at night.
    glass = c.material(GLASS)
    glass.surface_render_method = 'BLENDED'
    inputs = next(n for n in glass.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs
    inputs['Alpha'].default_value = .29
    inputs['Roughness'].default_value = .16
    casting(h,6,[(.956,.054),(1.144,.074)],GLASS)
    c.cyl(h,y,1.132,.026,.026,IRON)
    for z in (1.114,1.121,1.128):
        c.cyl(h,y,z,.024,.005,BRASS)
    bulb = [(-.064,.004),(-.059,.015),(-.053,.029),(-.041,.039),
            (-.023,.044),(.004,.045),(.024,.041),(.048,.026),
            (.056,.021),(.064,.021)]
    c.loft([c.ring(h,y,BULB_Z+dz,r,24) for dz,r in bulb], c.HONEY, smooth=True)
    for i in range(6):
        u, v = cos(i*tau/6), sin(i*tau/6)
        def corner(r,z):
            return h+r*u, y+r*v, z
        c.rod(corner(.058,.953),corner(.078,1.146),.0048,IRON)
        c.rod(corner(.077,1.16),corner(.033,1.186),.0024,IRON)
        c.ball(*corner(.076,1.14),.006,BRASS)
        c.ball(*corner(.059,.96),.0055,BRASS)

    assert all(-.072 <= a-x <= .305 and abs(b-y) <= .095 and z >= 0
               for a,b,z in c.geo.vertices[first:]), 'River lamp outside placement envelope'


def showcase():
    """Studio plate with a full elevation and enlarged lantern detail."""
    import sys
    import bpy
    from mathutils import Vector

    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    import build_city_diorama as c

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    c.group = scene.collection
    c.materials.clear()
    c.geo.__init__()
    build_river_lamp(c)
    lamp = c.geo.finish('RiverLamp_01', bevel=0)
    bpy.context.view_layer.update()
    print(f'Bulb (x,z) = {(BULB_X, BULB_Z)} m')
    print('Dimensions (w,d,h) =', tuple(lamp.dimensions), 'm', flush=True)

    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 20
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 1800, 1600
    scene.render.resolution_percentage = 100
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.world = bpy.data.worlds.new('Slate')
    bg = next(n for n in scene.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = c.linear('647689')

    def aim(data, position, target):
        obj = bpy.data.objects.new(data.name, data)
        c.group.objects.link(obj)
        obj.location = position
        obj.rotation_euler = (Vector(target)-Vector(position)).to_track_quat('-Z','Y').to_euler()
        return obj

    camera = bpy.data.cameras.new('Portrait')
    camera.type, camera.ortho_scale = 'ORTHO', 1.67
    scene.camera = aim(camera, (.54,-4,.98), (.54,0,.645))
    lamp.rotation_euler.z = -.28
    detail = lamp.copy()
    c.group.objects.link(detail)
    detail.scale = (2.86,)*3
    detail.location = (.5,0,-2.45)
    detail.rotation_euler.z = .31
    c.box(.5,0,-.02,10,10,.04,'344553')
    c.box(.5,.85,1,10,.02,3,'344553')
    c.geo.finish('Backdrop',bevel=0)
    for name, pos, energy, size, color in [
            ('Softbox',(-1,-1.3,2),90,1.3,'ffebd2'),
            ('Edge',(1.2,.6,1.7),110,.85,'cce5ff'),
            ('Fill',(2,-1,.75),38,1,'fff1d9')]:
        light = bpy.data.lights.new(name,'AREA')
        light.energy, light.size, light.color = energy, size, c.linear(color)[:3]
        aim(light,pos,(.5,0,.76))
    for obj in (lamp,detail):
        bpy.context.view_layer.update()
        light = bpy.data.lights.new('Amber bounce','POINT')
        light.color = c.linear('ffac52')[:3]
        light.energy = .45*obj.scale.x**2
        light.shadow_soft_size = .09*obj.scale.x
        light.use_shadow = False
        center = obj.matrix_world @ Vector((BULB_X,0,BULB_Z))
        aim(light,center,center+Vector((0,0,-1)))
    output = Path.home()/'.gemini/antigravity/brain/d5a83eae-1507-448b-bcac-43e62e7ec75e'
    output.mkdir(parents=True,exist_ok=True)
    scene.render.filepath = str(output/'river_lamp_vintage_v1.png')
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    showcase()
