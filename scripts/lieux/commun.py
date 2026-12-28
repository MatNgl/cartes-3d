# Les lieux des burgers, rendus par Cycles. La caméra est celle de la 3D du site (src/cuisines/scene3d.js) : même focale, même point visé, et la pente du style.
# 1 unité = 16 cm. Le burger se tiendra à l'origine, sur z = 0. L'image couvre 2,6 S de large et 2,3 S de haut, S étant le côté du carré de la photo ; le point visé est à (1,3 S ; 0,95 S).
import bpy, math, random, sys
from mathutils import Vector
CHAMP, DISTANCE, VISE = math.radians(27), 2.5, 0.30
def lancer(nom, batir, pente):
    """pente : celle du style dans src/cuisines/themes.js, en degrés."""
    PENTE = math.radians(pente)
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; S = int(a[0]) if a else 300; ech = int(a[1]) if len(a) > 1 else 48; sortie = a[2] if len(a) > 2 else f'/home/user/bl/lieux/{nom}.png'
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(4)
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = ech; c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02; c.max_bounces = 12; c.transmission_bounces = 12; c.glossy_bounces = 5; c.diffuse_bounces = 4; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False
    W, H = round(2.6 * S), round(2.3 * S); sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = 100; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cible = Vector((0, 0, VISE)); cam.location = cible + Vector((0, -math.cos(PENTE), math.sin(PENTE))) * DISTANCE; cam.rotation_euler = (math.pi / 2 - PENTE, 0, 0)
    F = S / 2 / math.tan(CHAMP / 2); cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; cam.data.lens = F / W * 36; cam.data.shift_y = -0.2 * S / W; cam.data.clip_end = 4000
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = DISTANCE
    batir(sc, cam); sc.render.filepath = sortie; bpy.ops.render.render(write_still=True); print('rendu', nom, W, H)
def objet(nom, mesh, mat=None, lieu=(0, 0, 0), rot=(0, 0, 0), ech=(1, 1, 1)):
    o = bpy.data.objects.new(nom, mesh); bpy.context.scene.collection.objects.link(o); o.location = lieu; o.rotation_euler = rot; o.scale = ech
    if mat: o.data.materials.append(mat) if not o.data.materials else None
    return o
def boite(nom, taille, lieu, mat, biseau=0.0, rot=(0, 0, 0), seg=3):
    x, y, z = [t / 2 for t in taille]; m = bpy.data.meshes.new(nom); v = [(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    m.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); o = objet(nom, m, mat, lieu, rot)
    if biseau: b = o.modifiers.new('b', 'BEVEL'); b.width = biseau; b.segments = seg; lisser(o)
    return o
def lisser(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def tour(nom, profil, lieu, mat, n=64):
    """Un objet tourné : profil = [(rayon, hauteur)...]"""
    v, f = [], []
    for i in range(n):
        a = i / n * math.tau; v += [(r * math.cos(a), r * math.sin(a), z) for r, z in profil]
    k = len(profil)
    for i in range(n):
        for j in range(k - 1): a, b = i * k + j, ((i + 1) % n) * k + j; f.append((a, b, b + 1, a + 1))
    m = bpy.data.meshes.new(nom); m.from_pydata(v, [], f); return lisser(objet(nom, m, mat, lieu))
def tube(nom, points, r, mat, ferme=False, lieu=(0, 0, 0)):
    c = bpy.data.curves.new(nom, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; s = c.splines.new('POLY'); s.points.add(len(points) - 1); s.use_cyclic_u = ferme
    for p, q in zip(s.points, points): p.co = (*q, 1)
    o = bpy.data.objects.new(nom, c); bpy.context.scene.collection.objects.link(o); o.location = lieu; c.materials.append(mat); return o
def texte(nom, mot, taille, lieu, mat, police=None, ep=0.0, rot=(math.pi / 2, 0, 0), biseau=0.0, contour=0.0):
    c = bpy.data.curves.new(nom, 'FONT'); c.body = mot; c.size = taille; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = ep; c.bevel_depth = biseau
    if police: c.font = bpy.data.fonts.load(police)
    o = bpy.data.objects.new(nom, c); bpy.context.scene.collection.objects.link(o); o.location = lieu; o.rotation_euler = rot; c.materials.append(mat); return o
class Mat:
    """Une matière, nœud par nœud."""
    def __init__(s, nom, **k):
        s.m = bpy.data.materials.new(nom); s.m.use_nodes = True; s.t = s.m.node_tree; s.p = next(n for n in s.t.nodes if n.type == 'BSDF_PRINCIPLED'); s.sortie = next(n for n in s.t.nodes if n.type == 'OUTPUT_MATERIAL'); s.regler(**k)
    def regler(s, couleur=None, rugosite=None, metal=None, vernis=None, emission=None, force=None, transmission=None, ior=None):
        for n, v in (('Base Color', couleur), ('Roughness', rugosite), ('Metallic', metal), ('Coat Weight', vernis), ('Emission Color', emission), ('Emission Strength', force), ('Transmission Weight', transmission), ('IOR', ior)):
            if v is not None: s.p.inputs[n].default_value = (*lin(v), 1) if isinstance(v, str) else v
        return s
    def n(s, sorte, **k):
        x = s.t.nodes.new(sorte)
        for a, v in k.items():
            if a in x.inputs: x.inputs[a].default_value = v
            else: setattr(x, a, v)
        return x
    def lier(s, a, b): s.t.links.new(a, b)
    def coord(s, sorte='Object', ech=(1, 1, 1)): c = s.n('ShaderNodeTexCoord'); m = s.n('ShaderNodeMapping'); m.inputs['Scale'].default_value = ech; s.lier(c.outputs[sorte], m.inputs['Vector']); return m.outputs['Vector']
    def bruit(s, v, echelle, detail=6, rug=0.55, dist=0.0): b = s.n('ShaderNodeTexNoise'); b.inputs['Scale'].default_value = echelle; b.inputs['Detail'].default_value = detail; b.inputs['Roughness'].default_value = rug; b.inputs['Distortion'].default_value = dist; s.lier(v, b.inputs['Vector']); return b.outputs['Fac'] if 'Fac' in b.outputs else b.outputs[0]
    def rampe(s, f, stops, interp='LINEAR'):
        r = s.n('ShaderNodeValToRGB'); e = r.color_ramp.elements; r.color_ramp.interpolation = interp
        while len(e) < len(stops): e.new(0.5)
        for x, (p, c) in zip(e, stops): x.position = p; x.color = (*lin(c), 1) if isinstance(c, str) else (c, c, c, 1)
        s.lier(f, r.inputs['Fac']); return r.outputs['Color']
    def relief(s, h, force=0.3, dist=0.02): b = s.n('ShaderNodeBump'); b.inputs['Strength'].default_value = force; b.inputs['Distance'].default_value = dist; s.lier(h, b.inputs['Height']); s.lier(b.outputs['Normal'], s.p.inputs['Normal']); return s
    def vers(s, a, entree): s.lier(a, s.p.inputs[entree]); return s
def lin(h):
    if not isinstance(h, str): return h
    return tuple((lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))
def surface(nom, lieu, taille, force, couleur='#ffffff', vers=None, rot=None):
    l = bpy.data.lights.new(nom, 'AREA'); l.energy = force; l.color = lin(couleur); l.shape = 'RECTANGLE'; l.size, l.size_y = taille; o = bpy.data.objects.new(nom, l); bpy.context.scene.collection.objects.link(o); o.location = lieu
    if vers is not None: o.rotation_euler = (Vector(vers) - Vector(lieu)).to_track_quat('-Z', 'Y').to_euler()
    elif rot: o.rotation_euler = rot
    return o
def ciel(couleur, force=1.0):
    w = bpy.data.worlds.new('m'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs['Color'].default_value = (*lin(couleur), 1); b.inputs['Strength'].default_value = force; return w.node_tree
