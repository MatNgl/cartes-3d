# Le motel au bord de la route, juste après le coucher du soleil. python motel.py <S> <échantillons> [sortie]
import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from commun import *
from mathutils import noise
POLICE = '/home/user/bl/lieux/fontdiner.ttf'
def batir(sc, cam):
    cam.data.dof.aperture_fstop = 1.5
    # le ciel : du violet au feu, le soleil juste sous l'horizon
    t = ciel('#000000'); n, L = t.nodes, t.links; g = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], s.inputs[0]); r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    stops = [(0.0, '#ffb35a'), (0.035, '#ff8a3c'), (0.09, '#f0603f'), (0.17, '#b8405f'), (0.30, '#5f3377'), (0.52, '#27255e'), (1.0, '#0c1236')]
    while len(e) < len(stops): e.new(0.5)
    for x, (p, c) in zip(e, stops): x.position = p; x.color = (*lin(c), 1)
    nu = n.new('ShaderNodeTexNoise'); nu.inputs['Scale'].default_value = 3.0; nu.inputs['Detail'].default_value = 9; nu.inputs['Roughness'].default_value = 0.62; mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.9, 0.9, 9.0); L.new(g.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], nu.inputs['Vector'])
    L.new(s.outputs['Z'], r.inputs[0]); cr = n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.53; cr.color_ramp.elements[1].position = 0.72; L.new(nu.outputs[0], cr.inputs[0]); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MIX'; coul = mx.inputs[7]; coul.default_value = (*lin('#ff9a6a'), 1); L.new(r.outputs[0], mx.inputs[6]); ml = n.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = 0.55; L.new(cr.outputs[0], ml.inputs[0]); L.new(ml.outputs[0], mx.inputs[0]); L.new(mx.outputs[2], n['Background'].inputs['Color']); n['Background'].inputs['Strength'].default_value = 1.0
    # le sol : sable et broussailles, puis l'asphalte
    a = Mat('asphalte', rugosite=0.62); v = a.coord(); g1 = a.bruit(v, 95, 4, 0.7); g2 = a.bruit(v, 1.3, 7, 0.65); m = a.n('ShaderNodeMath', operation='MULTIPLY'); a.lier(g1, m.inputs[0]); a.lier(g2, m.inputs[1]); a.vers(a.rampe(m.outputs[0], [(0.14, '#2a262e'), (0.27, '#4a434c'), (0.42, '#766b72')]), 'Base Color'); a.relief(g1, 0.45, 0.012); a.vers(a.rampe(g2, [(0.35, 0.34), (0.7, 0.72)]), 'Roughness')
    boite('route', (7.2, 900, 0.1), (0, 440, -0.05), a.m)
    li = Mat('peinture', rugosite=0.6); w = li.bruit(li.coord(), 24, 6, 0.7); li.vers(li.rampe(w, [(0.36, '#5a4a36'), (0.47, '#e0a024'), (1, '#f0b437')]), 'Base Color'); lb = Mat('peinture blanche', rugosite=0.6); w = lb.bruit(lb.coord(), 24, 6, 0.7); lb.vers(lb.rampe(w, [(0.38, '#4a444a'), (0.49, '#cfc4b8'), (1, '#e6dccf')]), 'Base Color')
    for k in range(60): boite('axe', (0.17, 4.6, 0.006), (0, -4.4 + k * 9.0, 0.003), li.m)
    for x in (-3.25, 3.25): boite('rive', (0.13, 900, 0.006), (x, 440, 0.003), lb.m)
    N = 150; vs, fs = [], []
    for j in range(N):
        y = -8 + (j / (N - 1)) ** 2.6 * 1400
        for i in range(N): x = (i / (N - 1) - 0.5) * (70 + y * 2.6); h = noise.fractal(Vector((x * 0.13, y * 0.13, 3)), 0.9, 2.1, 5) * 0.30 - 0.14; h *= min(1, max(0, (abs(x) - 3.4) / 2.2)); vs.append((x, y, h - 0.02))
    for j in range(N - 1):
        for i in range(N - 1): q = j * N + i; fs.append((q, q + 1, q + N + 1, q + N))
    ms = bpy.data.meshes.new('sable'); ms.from_pydata(vs, [], fs); sa = Mat('sable', rugosite=0.95); v = sa.coord(); g1 = sa.bruit(v, 5, 8, 0.7); sa.vers(sa.rampe(g1, [(0.32, '#5c3526'), (0.55, '#9a5f3f'), (0.75, '#c68757')]), 'Base Color'); sa.relief(sa.bruit(v, 38, 5, 0.7), 0.6, 0.04); lisser(objet('sable', ms, sa.m))
    br = Mat('sauge', couleur='#5f5a3a', rugosite=0.9).m
    base = bpy.data.meshes.new('touffe'); vv, ff = [], []
    for k in range(90):
        a0 = random.random() * math.tau; r0 = random.random() * 0.12; ht = 0.35 + random.random() * 0.5; dx, dy = math.cos(a0) * (0.25 + random.random() * 0.35), math.sin(a0) * (0.25 + random.random() * 0.35); q = len(vv); vv += [(math.cos(a0) * r0 - 0.012, math.sin(a0) * r0, 0), (math.cos(a0) * r0 + 0.012, math.sin(a0) * r0, 0), (dx * 0.6 + 0.01, dy * 0.6, ht * 0.7), (dx, dy, ht)]; ff.append((q, q + 1, q + 2, q + 3))
    base.from_pydata(vv, [], ff)
    for k in range(420):
        y = 1 + random.random() ** 1.8 * 120; x = (4.2 + random.random() ** 1.3 * (6 + y * 1.1)) * random.choice((-1, 1)); e = 0.5 + random.random() * 1.1; objet('touffe', base, br, (x, y, -0.05), (0, 0, random.random() * 6), (e, e, e))
    # les mesas, au loin, dans la brume
    for (x, y, l, h, c) in ((-150, 520, 190, 46, '#5a2c48'), (170, 560, 230, 62, '#642f4a'), (40, 760, 260, 38, '#7c3a50'), (-330, 640, 240, 70, '#6a3350'), (420, 700, 260, 52, '#74384f')):
        P = 60; vs, fs = [], []
        for i in range(P): u = i / (P - 1); prof = min(1, u * 5, (1 - u) * 5) ** 0.6; z = h * prof * (0.86 + 0.14 * noise.noise(Vector((u * 7 + x, 0, 0)))) + 2.5 * noise.noise(Vector((u * 30 + x, 5, 0))); vs += [(x + (u - 0.5) * l * 1.25, y, -3), (x + (u - 0.5) * l, y + 6, max(0, z))]
        for i in range(P - 1): fs.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        me = bpy.data.meshes.new('mesa'); me.from_pydata(vs, [], fs); mm = Mat('mesa', couleur=c, rugosite=1.0, emission=c, force=0.55); objet('mesa', me, mm.m)
    # le motel, à gauche : un long bâtiment bas, ses portes et ses fenêtres allumées
    mur = Mat('crépi', rugosite=0.9); mur.vers(mur.rampe(mur.bruit(mur.coord(), 3, 7, 0.7), [(0.3, '#b9684f'), (0.7, '#d98a68')]), 'Base Color'); toit = Mat('toit', couleur='#2f8a86', rugosite=0.5).m; porte = Mat('porte', couleur='#1f6f73', rugosite=0.4).m; chaud = Mat('fenêtre', couleur='#ffcf82', emission='#ffae48', force=7).m; cadre = Mat('cadre', couleur='#f0e2cc', rugosite=0.6).m
    ox, oy, rz = -5.3, 13.5, math.radians(5); co, si = math.cos(rz), math.sin(rz); P = lambda x, y, z: (ox + x * co - y * si, oy + x * si + y * co, z); R = (0, 0, rz + math.pi / 2)
    for (nm, tx, ty, tz, x, y, z, mt) in [('corps', 34, 6, 3.3, -3, 14, 1.65, mur.m), ('toit', 35.4, 8.6, 0.32, -2.2, 14, 3.5, toit), ('dalle', 35, 8.4, 0.16, -2.2, 14, 0.06, cadre)]: boite(nm, (ty, tx, tz), P(x, y, z), mt, 0.04, (0, 0, rz))
    for k in range(7):
        y = -0.6 + k * 4.9; boite('porte', (0.1, 1.15, 2.35), P(0.06, y, 1.3), porte, 0.02, (0, 0, rz)); boite('cadre', (0.08, 1.95, 1.4), P(0.04, y + 2.05, 1.75), cadre, 0.02, (0, 0, rz)); boite('vitre', (0.1, 1.7, 1.15), P(0.06, y + 2.05, 1.75), chaud if k != 2 else porte, 0, (0, 0, rz)); tube('poteau', [P(2.05, y - 0.9, 0), P(2.05, y - 0.9, 3.4)], 0.07, cadre)
        l = bpy.data.lights.new('applique', 'POINT'); l.energy = 95; l.color = lin('#ffb465'); l.shadow_soft_size = 0.1; o = bpy.data.objects.new('applique', l); sc.collection.objects.link(o); o.location = P(0.7, y + 0.95, 2.75)
    tube('liseré', [P(2.2, -3.6, 3.38), P(2.2, 31.4, 3.38)], 0.05, Mat('néon', couleur='#ff6a8a', emission='#ff3f6e', force=16).m)
    # l'enseigne, à droite
    ac = Mat('acier', couleur='#4a4650', rugosite=0.5, metal=0.6).m; X, Y = 4.9, 23.0
    for d in (-0.75, 0.75): tube('mât', [(X + d, Y, 0), (X + d, Y, 5.9)], 0.1, ac)
    tq = Mat('tôle', rugosite=0.45, vernis=0.3); tq.vers(tq.rampe(tq.bruit(tq.coord(), 4, 8, 0.7), [(0.34, '#8a4a30'), (0.42, '#177a78'), (0.8, '#1f9490')]), 'Base Color'); boite('panneau', (4.6, 0.4, 1.6), (X - 0.2, Y, 5.3), tq.m, 0.16); texte('motel', 'Motel', 1.5, (X - 0.2, Y - 0.25, 5.28), Mat('néon crème', couleur='#fff0cc', emission='#ffdf9a', force=11).m, POLICE, 0.02, biseau=0.012)
    amp = Mat('ampoules', couleur='#ffd890', emission='#ffbe58', force=34).m; boule = bpy.data.meshes.new('b'); import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.07); bm.to_mesh(boule)
    fl = [(X - 2.6, 6.9), (X + 2.4, 6.9), (X + 2.4, 3.9), (X + 3.0, 3.9), (X + 2.05, 2.7), (X + 1.1, 3.9), (X + 1.7, 3.9), (X + 1.7, 6.35), (X - 2.6, 6.35)]; me = bpy.data.meshes.new('flèche'); me.from_pydata([(x, Y - 0.15, z) for x, z in fl] + [(x, Y + 0.15, z) for x, z in fl], [], [tuple(range(9)), tuple(range(17, 8, -1))] + [(i, (i + 1) % 9, (i + 1) % 9 + 9, i + 9) for i in range(9)]); objet('flèche', me, Mat('jaune', couleur='#e2a31c', rugosite=0.45).m)
    for i in range(9):
        (x0, z0), (x1, z1) = fl[i], fl[(i + 1) % 9]; q = max(1, round(math.hypot(x1 - x0, z1 - z0) / 0.36))
        for j in range(q): objet('ampoule', boule, amp, (x0 + (x1 - x0) * j / q, Y - 0.24, z0 + (z1 - z0) * j / q))
    boite('chambres', (2.6, 0.24, 0.7), (X - 0.5, Y, 4.05), Mat('blanc', couleur='#f4e8d2', rugosite=0.5, emission='#f4d8a8', force=0.8).m, 0.05); texte('mot', 'VACANCY', 0.44, (X - 0.5, Y - 0.15, 4.05), Mat('rouge', couleur='#c8281f', emission='#ff3a2a', force=6).m, None, 0.01)
    # les poteaux de la ligne, le long de la route
    bois = Mat('bois', couleur='#33232a', rugosite=0.9).m; pts = []
    for k in range(9): y = 34 + k * 24; tube('poteau', [(5.6, y, 0), (5.6, y, 8.4)], 0.12, bois); boite('traverse', (2.4, 0.14, 0.16), (5.6, y, 7.7), bois); pts.append(y)
    for d in (-1.05, 0, 1.05):
        for y0, y1 in zip(pts, pts[1:]): tube('câble', [(5.6 + d, y0 + (y1 - y0) * q / 12, 7.85 - 1.0 * (1 - (q / 6 - 1) ** 2)) for q in range(13)], 0.018, bois)
    # le soleil rasant, derrière à gauche ; un peu de ciel devant
    l = bpy.data.lights.new('soleil', 'SUN'); l.energy = 2.6; l.angle = math.radians(5); l.color = lin('#ff8a4a'); o = bpy.data.objects.new('soleil', l); sc.collection.objects.link(o); o.rotation_euler = Vector((0.75, -1.0, -0.34)).to_track_quat('-Z', 'Y').to_euler(); surface('ciel', (2, -9, 9), (14, 10), 760, '#a59be0', (0, 2, 0))
if __name__ == '__main__': lancer('motel', batir, 5)
