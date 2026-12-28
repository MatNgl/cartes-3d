# Le diner : un comptoir de formica rouge cerclé de chrome, des banquettes capitonnées, un mur de carreaux, des néons. python flipper.py <S> <échantillons> [sortie]
import os, sys; sys.path.insert(0, os.path.dirname(__file__)); from commun import *
POLICE = '/home/user/bl/lieux/yellowtail.ttf'
def batir(sc, cam):
    cam.data.dof.aperture_fstop = 0.42; ciel('#1a0d12', 0.35)
    chrome = Mat('chrome', couleur='#e8e6e4', metal=1.0, rugosite=0.09).m
    f = Mat('formica', rugosite=0.2, vernis=0.35); v = f.coord(ech=(1, 1, 1)); g = f.bruit(v, 46, 3, 0.6); f.vers(f.rampe(g, [(0.42, '#a3130f'), (0.52, '#c01a14'), (0.66, '#d3281d')]), 'Base Color')
    boite('comptoir', (40, 6.4, 0.3), (0, 0.7, -0.15), f.m, 0.03)
    for k in range(5): tube('jonc', [(-20, 3.92, -0.04 - k * 0.055), (20, 3.92, -0.04 - k * 0.055)], 0.03, chrome)
    # carreaux du mur, frise à damier
    c = Mat('carreaux', rugosite=0.14, vernis=0.4); b = c.n('ShaderNodeTexBrick'); b.offset = 0.5; b.inputs['Scale'].default_value = 1.0; b.inputs['Mortar Size'].default_value = 0.012; b.inputs['Brick Width'].default_value = 0.95; b.inputs['Row Height'].default_value = 0.47
    for n, h in (('Color1', '#f1e8d4'), ('Color2', '#e9dec6'), ('Mortar', '#8f8370')): b.inputs[n].default_value = (*lin(h), 1)
    m = c.n('ShaderNodeMapping'); m.inputs['Rotation'].default_value = (math.pi / 2, 0, 0); t = c.n('ShaderNodeTexCoord'); c.lier(t.outputs['Object'], m.inputs['Vector']); c.lier(m.outputs['Vector'], b.inputs['Vector']); c.vers(b.outputs['Color'], 'Base Color')
    boite('mur', (60, 0.4, 16), (0, 13.4, 4), c.m)
    d = Mat('damier', rugosite=0.15); k = d.n('ShaderNodeTexChecker'); k.inputs['Scale'].default_value = 1.0; k.inputs['Color1'].default_value = (*lin('#17110f'), 1); k.inputs['Color2'].default_value = (*lin('#f3ead8'), 1); d.lier(d.coord(ech=(1.15, 1.15, 1.15)), k.inputs['Vector']); d.vers(k.outputs['Color'], 'Base Color'); boite('frise', (60, 0.1, 0.87), (0, 13.14, 1.45), d.m)
    # banquettes capitonnées
    vin = Mat('vinyle', couleur='#b8141a', rugosite=0.24, vernis=0.5).m; blanc = Mat('vinyle blanc', couleur='#efe5d3', rugosite=0.28, vernis=0.4).m
    for x0 in (-9.2, 0.0, 9.2):
        for i in range(9):
            u = x0 + (i - 4) * 0.86; b1 = boite('dossier', (0.86, 0.9, 4.2), (u, 8.2, -1.35), vin if i % 2 == 0 else blanc, 0.36, seg=6)
        tube('lisse', [(x0 - 4, 8.2, 0.84), (x0 + 4, 8.2, 0.84)], 0.12, chrome)
    # un néon au mur
    rose = Mat('néon rose', couleur='#ff4a58', emission='#ff2f45', force=26).m; bleu = Mat('néon bleu', couleur='#3fd0ff', emission='#28b8ff', force=20).m; jaune = Mat('ampoules', couleur='#ffd58a', emission='#ffb84a', force=30).m
    texte('enseigne', 'Diner', 2.5, (-4.6, 12.9, 3.7), rose, POLICE, 0.02, biseau=0.05)
    tube('cadre', [(-4.6 + 3.0 * math.cos(a / 40 * math.tau), 12.95, 3.7 + 1.45 * math.sin(a / 40 * math.tau)) for a in range(40)], 0.07, bleu, True)
    for z in (2.35, 2.6): tube('filet', [(-30, 13.0, z), (30, 13.0, z)], 0.045, rose if z < 2.5 else bleu)
    for x in (1.9, 5.2, 8.6, -9.5): # suspensions
        tour('abat-jour', [(0.18, 1.0), (0.3, 0.9), (0.95, 0.3), (1.25, 0.0), (1.2, 0.0), (0.9, 0.28), (0.2, 0.86)], (x, 9.0, 2.9), Mat('émail', couleur='#c51e1a', rugosite=0.2, vernis=0.7).m); tour('ampoule', [(0.0, -0.42), (0.26, -0.3), (0.34, -0.06), (0.2, 0.2), (0.0, 0.3)], (x, 9.0, 3.0), jaune, 24); tube('fil', [(x, 9.0, 3.8), (x, 9.0, 14)], 0.03, chrome)
    # sur le comptoir : bouteilles, distributeur, milkshake, salière
    def bouteille(x, y, coul, e=1.0): tour('bouteille', [(0, 0), (0.24 * e, 0), (0.25 * e, 0.03), (0.25 * e, 0.78), (0.2 * e, 0.92), (0.1 * e, 1.02), (0.09 * e, 1.05)], (x, y, 0), Mat('plastique', couleur=coul, rugosite=0.32).m); tour('bec', [(0.13 * e, 1.02), (0.12 * e, 1.1), (0.035 * e, 1.34), (0, 1.36)], (x, y, 0), Mat('bec', couleur=coul, rugosite=0.3).m)
    bouteille(-0.98, 2.45, '#c4120f'); bouteille(-1.6, 2.75, '#e8a80c')
    boite('serviettes', (0.72, 0.5, 0.86), (1.16, 2.85, 0.44), chrome, 0.06); boite('papier', (0.5, 0.52, 0.6), (1.16, 2.84, 0.46), Mat('papier', couleur='#f7f2e8', rugosite=0.9).m)
    verre = Mat('verre', couleur='#ffffff', rugosite=0.02, transmission=1.0, ior=1.45).m; tour('coupe', [(0, 0), (0.3, 0), (0.3, 0.04), (0.07, 0.1), (0.07, 0.24), (0.2, 0.4), (0.34, 1.3), (0.32, 1.3), (0.18, 0.42), (0, 0.36)], (2.2, 2.3, 0), verre); tour('lait', [(0, 0.4), (0.17, 0.43), (0.31, 1.22), (0.3, 1.3), (0.2, 1.5), (0.06, 1.68), (0, 1.7)], (2.2, 2.3, 0), Mat('fraise', couleur='#f0a3a4', rugosite=0.5).m); tour('cerise', [(0, 0), (0.09, 0.04), (0.11, 0.11), (0.07, 0.19), (0, 0.2)], (2.22, 2.3, 1.66), Mat('cerise', couleur='#a50812', rugosite=0.12, vernis=0.8).m, 24); tube('paille', [(2.28, 2.32, 0.6), (2.48, 2.35, 1.95)], 0.035, Mat('paille', couleur='#d8231d', rugosite=0.4).m)
    for x, y in ((-2.5, 1.9), (-2.85, 2.15)): tour('sel', [(0, 0), (0.15, 0), (0.13, 0.44), (0.12, 0.45)], (x, y, 0), verre, 24); tour('capuchon', [(0.13, 0.43), (0.135, 0.5), (0.1, 0.58), (0, 0.6)], (x, y, 0), chrome, 24)
    # lumière : une fenêtre à l'arrière gauche, comme dans la 3D
    surface('fenêtre', (-6, 5.5, 7.5), (5, 4), 900, '#fff3e0', (0, 0.4, 0)); surface('face', (3.5, -6, 6), (3, 2.5), 90, '#ffe6d0', (0, 2.2, 0)); bpy.data.objects['face'].visible_glossy = False; bpy.data.objects['fenêtre'].visible_glossy = False; surface('salle', (0, 8, 11), (22, 5), 1500, '#ffe0c0', (0, 11, 0))
if __name__ == '__main__': lancer('flipper', batir, 9.5)
