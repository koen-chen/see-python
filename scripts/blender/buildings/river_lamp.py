"""Straight post-top riverside lantern in city metres."""
from math import cos, sin, tau, hypot
from pathlib import Path

IRON, BRASS, GLASS = '1e252d', 'b88a44', 'edaa50'
BULB_X, BULB_Z = 0.0, 1.060


def _forge(c, x, y, angle, radius, start, *segments):
    """Sweep round stock along joined cubic Beziers in a radial plane."""
    rows = []
    a, b = start
    for (u, v), (s, t), (end_x, end_z) in segments:
        for i in range(1 if rows else 0, 17):
            k = i / 16
            j = 1 - k
            px = j**3*a + 3*j*j*k*u + 3*j*k*k*s + k**3*end_x
            pz = j**3*b + 3*j*j*k*v + 3*j*k*k*t + k**3*end_z
            dx = j*j*(u-a) + 2*j*k*(s-u) + k*k*(end_x-s)
            dz = j*j*(v-b) + 2*j*k*(t-v) + k*k*(end_z-t)
            scale = radius / hypot(dx, dz)
            rows.append([(px+dz*scale*cos(q*tau/12), radius*sin(q*tau/12),
                          pz-dx*scale*cos(q*tau/12)) for q in range(12)])
        a, b = end_x, end_z
    u, v = cos(angle), sin(angle)
    c.loft([[(x+r*u-t*v, y+r*v+t*u, z) for r,t,z in row] for row in rows],
           IRON, smooth=True)


def build_river_lamp(c, x=0.0, y=0.0):
    first = len(c.geo.vertices)
    for code, metal, rough in ((IRON, .55, .42), (BRASS, .75, .32)):
        shader = next(n for n in c.material(code).node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        shader.inputs['Metallic'].default_value = metal
        shader.inputs['Roughness'].default_value = rough

    def casting(cx, sides, profile, color=IRON):
        c.loft([[(cx+r*cos(i*tau/sides), y+r*sin(i*tau/sides), z)
                 for i in range(sides)] for z, r in profile], color)

    casting(x, 8, [(0,.061), (.016,.061), (.022,.059), (.026,.059),
                   (.033,.052), (.045,.052), (.053,.046), (.157,.039),
                   (.175,.033), (.181,.041), (.194,.041), (.201,.034),
                   (.219,.027), (.227,.031), (.24,.031)])
    for z, r in ((.035,.051), (.186,.04), (.236,.03), (.856,.023), (.936,.029)):
        c.hoop(x,y,z,r,.003,BRASS)
    c.cyl(x,y,.555,.022,.63,IRON,.015)
    for i in range(12):
        u, v = cos(i*tau/12), sin(i*tau/12)
        c.rod((x+.021*u,y+.021*v,.244), (x+.015*u,y+.015*v,.856), .0026, IRON, 8)
    for z, r in ((.249,.025), (.554,.022), (.866,.025), (.901,.021)):
        c.cyl(x,y,z,r,.008,BRASS)

    # Four scrolled corbels tie the neck of the capital to the lantern sill.
    c.ball(x,y,.873,.024,IRON,.026)
    casting(x,12,[(.886,.017),(.918,.018),(.934,.029),(.942,.03),
                  (.953,.046),(.96,.065),(.966,.065)])
    for i in range(4):
        angle = tau*i/4
        _forge(c,x,y,angle,.0045,(.019,.87),
               ((.033,.893),(.075,.889),(.075,.928)),
               ((.075,.963),(.032,.965),(.034,.93)),
               ((.035,.911),(.061,.913),(.055,.932)))
        c.ball(x+.055*cos(angle),y+.055*sin(angle),.932,.0065,BRASS)

    h = x+BULB_X
    casting(h,6,[(.956,.062),(.962,.071),(.973,.071),(.979,.062)])
    casting(h,6,[(.964,.072),(.968,.072)],BRASS)
    casting(h,6,[(1.158,.08),(1.164,.084),(1.174,.084),(1.178,.076),
                 (1.184,.062),(1.21,.033),(1.218,.031),(1.224,.018)])
    casting(h,6,[(1.166,.085),(1.17,.085)],BRASS)
    c.cyl(h,y,1.226,.018,.008,BRASS)
    c.ball(h,y,1.24,.014,IRON,.015)
    c.hoop(h,y,1.25,.01,.002,BRASS)
    c.cyl(h,y,1.269,.01,.042,BRASS,.0006)
    # Keep the glazing separate so only the pear-shaped bulb emits at night.
    glass = c.material(GLASS)
    glass.surface_render_method = 'BLENDED'
    inputs = next(n for n in glass.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs
    inputs['Alpha'].default_value = .29
    inputs['Roughness'].default_value = .16
    casting(h,6,[(.976,.055),(1.16,.073)],GLASS)
    c.cyl(h,y,1.145,.026,.03,IRON)
    for z in (1.125,1.132,1.139):
        c.cyl(h,y,z,.024,.005,BRASS)
    bulb = [(-.064,.004),(-.059,.015),(-.053,.029),(-.041,.039),
            (-.023,.044),(.004,.045),(.024,.041),(.048,.026),
            (.056,.021),(.064,.021)]
    c.loft([c.ring(h,y,BULB_Z+dz,r,24) for dz,r in bulb], c.HONEY, smooth=True)
    for i in range(6):
        u, v = cos(i*tau/6), sin(i*tau/6)
        def corner(r,z):
            return h+r*u, y+r*v, z
        c.rod(corner(.059,.973),corner(.077,1.16),.0048,IRON)
        c.rod(corner(.062,1.184),corner(.033,1.21),.0024,IRON)
        c.ball(*corner(.076,1.154),.006,BRASS)
        c.ball(*corner(.059,.98),.0055,BRASS)

    assert all(hypot(a-x,b-y) <= .092 and z >= 0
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
    scene.camera = aim(camera, (.39,-4,.98), (.39,0,.645))
    lamp.rotation_euler.z = -.28
    detail = lamp.copy()
    c.group.objects.link(detail)
    detail.scale = (2.86,)*3
    detail.location = (.695,0,-2.39)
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
    scene.render.filepath = str(output/'river_lamp_straight_v2.png')
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    showcase()
