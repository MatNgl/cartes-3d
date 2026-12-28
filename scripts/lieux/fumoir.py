# Le fumoir : une planche brûlée devant un foyer de braises, une grille de fonte, la pénombre d'une rôtisserie. python fumoir.py <S> <échantillons> [sortie]
import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from commun import *
from mathutils import noise
def batir(sc, cam):
    cam.data.dof.aperture_fstop = 0.55; ciel('#0a0808', 0.25)
    # la planche, épaisse, au bord brûlé
    b = Mat('chêne', rugosite=0.5); v = b.coord(ech=(0.55, 6.5, 1)); g = b.bruit(v, 2.2, 9, 0.62, 0.5); fin = b.bruit(b.coord(ech=(1.2, 34, 1)), 3.0, 6, 0.7); tache = b.bruit(b.coord(), 1.5, 5, 0.6)
    m = b.n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); m.inputs[0].default_value = 0.8; b.lier(b.rampe(g, [(0.28, '#3a2012'), (0.48, '#7b4a28'), (0.68, '#a56a3c')]), m.inputs[6]); b.lier(b.rampe(fin, [(0.35, '#5a4a40'), (0.62, '#ffffff')]), m.inputs[7]); m2 = b.n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); m2.inputs[0].default_value = 0.9; b.lier(m.outputs[2], m2.inputs[6]); b.lier(b.rampe(tache, [(0.36, '#4a3a32'), (0.56, '#ffffff')]), m2.inputs[7]); b.vers(m2.outputs[2], 'Base Color'); b.relief(fin, 0.5, 0.012); b.vers(b.rampe(tache, [(0.4, 0.34), (0.6, 0.62)]), 'Roughness')
    boite('planche', (2.5, 1.75, 0.17), (0, 0.10, -0.085), b.m, 0.035); fer = Mat('fer', rugosite=0.46, metal=0.85); fer.vers(fer.rampe(fer.bruit(fer.coord(), 5, 8, 0.7), [(0.35, '#15110f'), (0.7, '#3b302a')]), 'Base Color'); fer.relief(fer.bruit(fer.coord(), 60, 3, 0.6), 0.35, 0.01)
    tab = Mat('table', rugosite=0.4); g = tab.bruit(tab.coord(ech=(7, 0.6, 1)), 1.6, 8, 0.65, 0.4); tab.vers(tab.rampe(g, [(0.3, '#120b08'), (0.55, '#2b1a11'), (0.75, '#40281a')]), 'Base Color'); tab.relief(g, 0.4, 0.02)
    for k in range(-7, 8): boite('lame', (1.24, 5.2, 0.24), (k * 1.27, 0.0, -0.30), tab.m, 0.03)
    # le foyer : un bac de fonte, un lit de braises, des bûches
    boite('bac avant', (15, 0.22, 0.5), (0, 3.2, -0.45), fer.m, 0.05); boite('bac arrière', (15, 0.3, 3.6), (0, 8.6, 0.6), fer.m, 0.05)
    charbon = []
    for q in range(5):
        c = Mat('braise', rugosite=0.95); v = c.coord(); n1 = c.bruit(v, 2.6 + q * 0.4, 7, 0.68, 0.7); c.vers(c.rampe(n1, [(0.36, '#0a0605'), (0.6, '#3b3532')]), 'Base Color'); c.vers(c.rampe(n1, [(0.46, '#000000'), (0.54, '#a81402'), (0.62, '#ff4a08'), (0.74, '#ffa53a')]), 'Emission Color'); c.regler(force=[2.6, 1.3, 4.2, 0.5, 2.0][q]); c.relief(n1, 0.8, 0.05); charbon.append(c.m)
    import bmesh; formes = []
    for q in range(7):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.34); s = random.random() * 90
        for w in bm.verts: k = 0.72 + 0.5 * noise.noise(w.co * 3.1 + Vector((s, 0, 0))) + 0.16 * noise.noise(w.co * 9 + Vector((0, s, 0))); w.co *= k
        me = bpy.data.meshes.new('charbon'); bm.to_mesh(me); formes.append(me)
    for k in range(620):
        y = 3.9 + random.random() * 4.5; o = objet('charbon', formes[k % 7].copy() if k < 0 else formes[k % 7], None, (random.uniform(-7.2, 7.2), y - 0.35, -0.30 + random.random() * 0.34 + (y - 3.9) * 0.24), (random.random() * 6, random.random() * 6, random.random() * 6)); e = 0.5 + random.random() * 0.75; o.scale = (e, e * 0.85, e * 0.8)
        o.data.materials.append(charbon[0]) if not o.data.materials else None; o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = random.choice(charbon)
    for x, r in ((-3.4, 0.35), (2.6, -0.42), (5.4, 0.2)):
        l = Mat('bûche', rugosite=0.95); v = l.coord(ech=(1, 1, 0.35)); n1 = l.bruit(v, 3.4, 8, 0.7, 0.4); l.vers(l.rampe(n1, [(0.4, '#0b0706'), (0.7, '#46362c')]), 'Base Color'); l.vers(l.rampe(n1, [(0.5, '#000000'), (0.57, '#e02c04'), (0.66, '#ff8a26')]), 'Emission Color'); l.regler(force=3); l.relief(n1, 1.0, 0.08); tour('bûche', [(0, 0), (0.36, 0.02), (0.40, 0.8), (0.34, 2.0), (0.38, 3.1), (0, 3.12)], (x - 1.4, 6.0, 0.62), l.m, 40).rotation_euler = (0.08, math.pi / 2, r)
    # la grille, au-dessus du foyer
    for k in range(46): tube('barreau', [(-8 + k * 0.36, 3.4, 1.35), (-8 + k * 0.36, 8.4, 1.75)], 0.045, fer.m)
    for y, z in ((3.45, 1.33), (8.3, 1.72)): tube('traverse', [(-8.2, y, z), (8.2, y, z)], 0.07, fer.m)
    # le mur de briques, les ustensiles, une ampoule nue
    r = Mat('briques', rugosite=0.92); br = r.n('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0; br.inputs['Mortar Size'].default_value = 0.035; br.inputs['Brick Width'].default_value = 1.5; br.inputs['Row Height'].default_value = 0.5
    for n, h in (('Color1', '#4a2117'), ('Color2', '#6b3222'), ('Mortar', '#241b17')): br.inputs[n].default_value = (*lin(h), 1)
    mp = r.n('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (math.pi / 2, 0, 0); t = r.n('ShaderNodeTexCoord'); r.lier(t.outputs['Object'], mp.inputs['Vector']); r.lier(mp.outputs['Vector'], br.inputs['Vector']); r.vers(br.outputs['Color'], 'Base Color'); r.relief(br.outputs['Fac'], 0.6, -0.05); boite('mur', (50, 0.4, 16), (0, 13, 5), r.m)
    acier = Mat('acier', couleur='#9a8f86', metal=1.0, rugosite=0.28).m
    for x, h in ((-5.2, 2.4), (-4.3, 2.0), (-3.5, 2.7), (4.4, 2.3), (5.3, 2.7)): tube('manche', [(x, 12.6, 5.2), (x, 12.6, 5.2 - h)], 0.07, acier); boite('pelle', (0.7, 0.06, 0.8), (x, 12.6, 4.9 - h), acier, 0.05)
    amp = Mat('filament', couleur='#ffcf80', emission='#ffa53a', force=60).m
    for x, y, z in ((-2.6, 10.5, 3.5), (2.2, 11.0, 4.0), (6.4, 10.4, 3.4), (-6.9, 10.6, 3.9)): tour('ampoule', [(0, -0.3), (0.17, -0.22), (0.23, -0.02), (0.12, 0.2), (0.08, 0.3), (0, 0.31)], (x, y, z), amp, 24); tube('fil', [(x, y, z + 0.3), (x, y, 14)], 0.02, fer.m)
    # la fumée : une brume basse qui prend la lumière du feu
    fm = bpy.data.materials.new('brume'); fm.use_nodes = True; T = fm.node_tree; T.nodes.clear(); so = T.nodes.new('ShaderNodeOutputMaterial'); vol = T.nodes.new('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = (0.8, 0.72, 0.66, 1); vol.inputs['Anisotropy'].default_value = 0.35; nz = T.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.42; nz.inputs['Detail'].default_value = 5; nz.inputs['Distortion'].default_value = 1.1; tc = T.nodes.new('ShaderNodeTexCoord'); ra = T.nodes.new('ShaderNodeMapRange'); ra.inputs[1].default_value = 0.46; ra.inputs[2].default_value = 0.78; ra.inputs[4].default_value = 0.085
    T.links.new(tc.outputs['Object'], nz.inputs['Vector']); T.links.new(nz.outputs[0], ra.inputs[0]); T.links.new(ra.outputs[0], vol.inputs['Density']); T.links.new(vol.outputs[0], so.inputs['Volume']); boite('brume', (22, 8.4, 6), (0, 8.4, 3.6), fm)
    surface('fenêtre', (-4.5, 3.2, 6.0), (3.2, 3), 620, '#ffe6c8', (0, 0.1, 0)); surface('feu', (0, 3.0, 0.9), (9, 1.2), 70, '#ff7a2e', (0, 0, 0.1)); surface('face', (3, -5.5, 4), (5, 4), 46, '#ffcf9f', (0, 0.4, 0)); surface('mur', (0, 9, 8.5), (16, 3), 700, '#ff9a55', (0, 13, 3))
if __name__ == '__main__': lancer('fumoir', batir, 7)
