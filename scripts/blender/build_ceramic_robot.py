"""Build the ceramic robot in Blender 4/5. Run with blender -b -P this_file.py.

From MCP, import this module and call build_and_export(glb_path, preview_png_path).
Coordinates are metres, Z up, -Y forward. Only CeramicRobot owns generated meshes.
"""

from math import copysign, cos, pi, radians, sin, tau
from pathlib import Path

import bpy
from mathutils import Vector


COLLECTION = "CeramicRobot"
FACE_Z = -0.015


def _collection(scene):
    group = bpy.data.collections.get(COLLECTION) or bpy.data.collections.new(COLLECTION)
    if group not in scene.collection.children_recursive:
        scene.collection.children.link(group)
    for obj in list(group.objects):
        mesh = obj.data if obj.type == 'MESH' else None
        bpy.data.objects.remove(obj, do_unlink=True)
        if mesh and not mesh.users:
            bpy.data.meshes.remove(mesh)
    return group


def _linear(rgb):
    channels = [int(rgb[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
                 for c in channels) + (1.0,)


def _material(name, rgb, roughness, coat=0., metal=0., glow=0.):
    # Reuse only our own orphaned datablocks. Leave unrelated session materials alone.
    mat = next((m for m in bpy.data.materials
                if m.get("ceramic_source") == name and not m.users), None)
    if mat is None:
        mat = bpy.data.materials.new(name)
        mat["ceramic_source"] = name
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    bsdf = tree.nodes.new('ShaderNodeBsdfPrincipled')
    output = tree.nodes.new('ShaderNodeOutputMaterial')
    output.location.x = 340
    tree.links.new(bsdf.outputs['BSDF'], output.inputs['Surface'])
    color = _linear(rgb)
    mat.diffuse_color = color
    values = {"Base Color": color, "Roughness": roughness, "Metallic": metal,
              "Coat Weight": coat, "Coat Roughness": roughness * .65}
    if glow:
        values.update({"Emission Color": color, "Emission Strength": glow})
    for input_name, value in values.items():
        if input_name in bsdf.inputs:
            bsdf.inputs[input_name].default_value = value
    return mat


def _object(group, name, parent=None, position=(0, 0, 0), data=None):
    obj = bpy.data.objects.new(name, data)
    group.objects.link(obj)
    obj.parent = parent
    obj.location = position
    return obj


def _loft(group, name, parent, material, rings, position=(0, 0, 0), subdivide=False):
    """Closed surface. Each ring winds CCW as viewed from the final cap."""
    n = len(rings[0])
    vertices = [v for ring in rings for v in ring]
    faces = [tuple(reversed(range(n)))]
    for i in range(0, len(vertices) - n, n):
        for j in range(n):
            a, b = i + j, i + (j + 1) % n
            faces.append((a, b, b + n, a + n))
    faces.append(tuple(range(len(vertices) - n, len(vertices))))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(material)
    for poly in mesh.polygons:
        poly.use_smooth = True
    mesh.update()
    obj = _object(group, name, parent, position, mesh)
    if subdivide:
        modifier = obj.modifiers.new("Porcelain finish", 'SUBSURF')
        modifier.levels = modifier.render_levels = 2
    return obj


def _turn(group, name, parent, mat, profile, sides, position=(0, 0, 0),
          subdivide=False):
    angles = [tau * i / sides for i in range(sides)]
    rings = [[(r * cos(a), r * sin(a), z) for a in angles] for z, r in profile]
    return _loft(group, name, parent, mat, rings, position, subdivide)


def _contour(width, height, power, count):
    """Superellipse in the XZ plane, with extra samples around the corners."""
    def signed(t):
        return copysign(abs(t) ** power, t)

    for i in range(count):
        a = tau * i / count
        yield width * signed(cos(a)), height * signed(sin(a))


def _lens_y(x, z):
    return -.332 + .48 * x * x + .65 * z * z


def _head(group, root, white, glass, mint, orange):
    # Cross sections from occiput to brow, then roll the lip back INTO the
    # shell. The last two rings form a recessed wall and closed socket floor.
    # Each row gives half width, half height, depth, exponent, Z offset, bow.
    sections = [
        (.105, .080, .329, .82, 0, 0),
        (.264, .202, .289, .82, 0, 0),
        (.384, .291, .169, .80, 0, 0),
        (.408, .313, .012, .79, 0, 0),
        (.399, .306, -.153, .79, 0, 0),
        (.365, .269, -.252, .78, -.004, .25),
        (.319, .201, -.324, .76, -.011, .85),
        (.287, .154, -.342, .72, FACE_Z, 1),
        (.276, .143, -.342, .71, FACE_Z, 1),
        (.270, .136, -.337, .71, FACE_Z, 1),
        (.269, .135, -.323, .71, FACE_Z, 1),
        (.268, .134, -.281, .71, FACE_Z, 1),
        (.245, .112, -.252, .71, FACE_Z, 1),
    ]
    rings = [[(x, y + bow * (_lens_y(x, z) + .332), z + offset)
              for x, z in _contour(w, h, exponent, 16)]
             for w, h, y, exponent, offset, bow in sections]
    # Broaden the underside into a shallow seat for the neck ring.
    rings = [[(x, y, max(-.307, z + min(0., z + .165) * .45))
              for x, y, z in ring] for ring in rings]
    head = _loft(group, "Head", root, white, rings, (0, 0, 1.07), True)

    # Opaque coated optical surface. Put the emissive inlays on this same
    # paraboloid with a small clearance to avoid real-time depth fighting.
    def optic(name, mat, cx, width, height, exponent, sides, offset, layers):
        rings = []
        for scale, depth in layers:
            ring = []
            for dx, z in _contour(width * scale, height * scale, exponent, sides):
                x = cx + dx
                ring.append((dx, _lens_y(x, z) + offset + depth - _lens_y(cx, 0), z))
            rings.append(ring)
        _loft(group, name, head, mat, rings, (cx, _lens_y(cx, 0), FACE_Z))

    optic("VisorGlass", glass, 0, .268, .134, .71, 48, 0,
          [(.95, .027), (1, .012), (.999, .004), (.983, .0006),
           (.955, 0), (.80, 0), (.62, 0), (.44, 0), (.26, 0), (.09, 0)])
    for side, sign in (("Left", 1), ("Right", -1)):
        optic(side + "Eye", mint, sign * .132, .035, .035, 1, 32, -.0014,
              [(.96, .005), (1, .001), (.98, 0), (.55, -.0004)])

    _turn(group, "AntennaStem", head, white,
          [(-.015, .046), (0, .038), (.006, .029), (.016, .025),
           (.041, .023), (.076, .022)], 24, (0, 0, .303))
    radius = .058
    bulb = [(radius * sin(a), radius * cos(a))
            for a in (pi * i / 16 for i in range(-7, 8))]
    _turn(group, "AntennaBulb", head, orange, bulb, 28, (0, 0, .412))


def _build(group):
    white = _material("Mat_CeramicWhite", "F6F8FB", .26, .35)
    glass = _material("Mat_VisorGlass", "132238", .06, 1, .15)
    mint = _material("Mat_MintEye", "6AF5C6", .28, glow=2.6)
    orange = _material("Mat_OrangeAntenna", "F4963F", .24, .4)
    slate = _material("Mat_NeckSeam", "2D3D52", .5)
    root = _object(group, "RobotRoot")
    root.empty_display_size = .12
    _turn(group, "Body", root, white,
          [(0, .055), (0, .152), (.083, .302), (.243, .389),
           (.496, .378), (.675, .318), (.763, .239), (.770, .182)], 10,
          subdivide=True)
    _turn(group, "NeckSeam", root, slate,
          [(-.010, .183), (-.006, .202), (0, .204), (.014, .202),
           (.020, .180)], 40, (0, 0, .76))
    for side, sign in (("Left", 1), ("Right", -1)):
        # Local geometry extends below the shoulder, never recenter its origin.
        arm = _turn(group, side + "Arm", root, white,
                    [(-.302, .023), (-.284, .070), (-.20, .091),
                     (-.036, .092), (.059, .071), (.079, .024)],
                    8, (sign * .35, 0, .63), True)
        arm.rotation_euler.y = -sign * radians(15)
    _head(group, root, white, glass, mint, orange)
    return root


def _preview(group, path):
    """Render in an isolated scene, without touching the current camera or world."""
    studio = bpy.data.scenes.new("Ceramic studio")
    helpers = []
    resources = []
    try:
        studio.collection.children.link(group)
        render = studio.render
        try:
            render.engine = 'BLENDER_EEVEE_NEXT'
        except TypeError:
            render.engine = 'BLENDER_EEVEE'
        render.resolution_x = render.resolution_y = 896
        render.resolution_percentage = 100
        render.image_settings.file_format = 'PNG'
        render.filepath = str(path)
        world = bpy.data.worlds.new("Pastel sky")
        resources.append((bpy.data.worlds, world))
        studio.world = world
        world.use_nodes = True
        world.node_tree.nodes.clear()
        sky = world.node_tree.nodes.new('ShaderNodeBackground')
        sky.inputs[0].default_value = (.42, .55, .68, 1)
        sky.inputs[1].default_value = .5
        output = world.node_tree.nodes.new('ShaderNodeOutputWorld')
        world.node_tree.links.new(sky.outputs[0], output.inputs[0])

        def helper(bank, name, position, *args):
            data = bank.new(name, *args)
            resources.append((bank, data))
            obj = _object(studio.collection, name, position=position, data=data)
            helpers.append(obj)
            obj.rotation_euler = (Vector((0, 0, .77)) - obj.location).to_track_quat(
                '-Z', 'Y').to_euler()
            return obj

        camera = helper(bpy.data.cameras, "Hero", (2.1, -4.7, 1.42))
        camera.data.lens = 95
        studio.camera = camera
        for name, position, power, size, color in [
            ("Key", (-2.9, -3, 2.85), 360, 3., (1, .91, .81)),
            ("Fill", (3, -2, 2), 165, 3., (.76, .89, 1)),
            ("Rim", (1, 2, 3.5), 350, 2., (.86, .96, 1)),
        ]:
            light = helper(bpy.data.lights, name, position, 'AREA').data
            light.energy, light.size, light.color = power, size, color
        floor = helper(bpy.data.meshes, "Backdrop", (0, 0, 0))
        floor.rotation_euler = (0, 0, 0)
        # A seamless cyclorama keeps the horizon out of the visor and frame.
        sweep = [(-8, 0)] + [(3 + 2 * sin(i * pi / 32), 2 - 2 * cos(i * pi / 32))
                             for i in range(17)] + [(5, 8)]
        floor.data.from_pydata(
            [(x, y, z) for y, z in sweep for x in (-12, 12)], [],
            [(i, i + 1, i + 3, i + 2) for i in range(0, 2 * len(sweep) - 2, 2)])
        for poly in floor.data.polygons:
            poly.use_smooth = True
        pastel = _material("Pastel blue", "B5D9EC", .9, glow=1.15)
        resources.append((bpy.data.materials, pastel))
        floor.data.materials.append(pastel)
        bpy.ops.render.render(scene=studio.name, write_still=True)
    finally:
        for obj in helpers:
            bpy.data.objects.remove(obj, do_unlink=True)
        bpy.data.scenes.remove(studio)
        for bank, data in resources:
            if not data.users:
                bank.remove(data)


def _path(value):
    path = Path(bpy.path.abspath(str(value))).expanduser().resolve()
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def build_and_export(glb_path=None, preview_png_path=None):
    """Rebuild CeramicRobot, export it, optionally render a PNG. Return the GLB path."""
    if bpy.context.mode != 'OBJECT':
        raise RuntimeError("Switch to Object Mode before building CeramicRobot.")
    if glb_path is None:
        glb_path = Path(__file__).resolve().parents[2] / "public/models/ceramic_robot.glb"
    path = _path(glb_path)
    layer = bpy.context.view_layer
    group = _collection(bpy.context.scene)
    selected = list(bpy.context.selected_objects)
    active = layer.objects.active
    try:
        root = _build(group)
        layer.update()
        for obj in selected:
            obj.select_set(False)
        for obj in group.objects:
            obj.select_set(True)
        layer.objects.active = root
        if set(bpy.context.selected_objects) != set(group.objects):
            raise RuntimeError("CeramicRobot must be visible and selectable for export.")
        result = bpy.ops.export_scene.gltf(
            filepath=str(path), export_format='GLB', use_selection=True,
            export_yup=True, export_apply=True, export_materials='EXPORT',
            use_active_scene=True, export_extras=False, export_animations=False)
        if 'FINISHED' not in result:
            raise RuntimeError(f"GLB export failed: {result}")
        if preview_png_path:
            _preview(group, _path(preview_png_path))
    finally:
        for obj in group.objects:
            obj.select_set(False)
        for obj in selected:
            obj.select_set(True)
        layer.objects.active = active
    return path


if __name__ == "__main__":
    build_and_export()
