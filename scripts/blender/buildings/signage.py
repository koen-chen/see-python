"""Chinese signboards for the city. Preserve genuine code and math identifiers."""
from pathlib import Path
import bpy


def lettering_batch(c):
    """Fit Chinese ink bounds to plaque centers. Preserve baselines for formulas."""
    face = None

    def lettering(text, x, y, z, size, col, *, width=None):
        nonlocal face
        chinese = any('\u3400' <= ch <= '\u9fff' for ch in text)
        if chinese and face is None:
            for name in ('STHeiti Medium.ttc', 'Hiragino Sans GB.ttc'):
                path = Path('/System/Library/Fonts') / name
                if path.exists():
                    face = bpy.data.fonts.load(str(path), check_existing=True)
                    break
            if face is None:
                raise FileNotFoundError('Chinese station signage requires STHeiti or Hiragino Sans GB')
        curve = bpy.data.curves.new('Sign', 'FONT')
        curve.body, curve.align_x = text, 'CENTER'
        if chinese:
            curve.font = face
            curve.resolution_u = 4
            curve.space_character = 1.09
        else:
            curve.size = size
        obj = bpy.data.objects.new('Sign', curve)
        bpy.context.scene.collection.objects.link(obj)
        try:
            evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
            mesh = evaluated.to_mesh()
            points = [(v.co.x, v.co.y) for v in mesh.vertices]
            if chinese:
                xs, zs = zip(*points)
                cx = (min(xs) + max(xs)) / 2
                cz = (min(zs) + max(zs)) / 2
                scale = min(size / (max(zs) - min(zs)), width / (max(xs) - min(xs)))
                points = [((u-cx)*scale, (v-cz)*scale) for u, v in points]
            c.geo.add([(x+u, y, z+v) for u, v in points],
                      [tuple(f.vertices) for f in mesh.polygons], col)
            evaluated.to_mesh_clear()
        finally:
            bpy.data.objects.remove(obj, do_unlink=True)
            bpy.data.curves.remove(curve)
    return lettering
