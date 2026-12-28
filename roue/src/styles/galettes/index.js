// Les six styles des galettes, pour La roue et Vue de haut. Chacun est un lieu vu d'en haut, avec une vraie matière : la mer, le lin, le tricot, le sable, le bois peint, le drapeau.
// L'assiette et ce qui est dessous sont dans vaisselle.js. tons : [accent, fond, second], par produit.
import { GESTES, fiche, rangee, scene } from '../commun.js';
const IDS = ['complete', 'oceane', 'forestiere', 'chevre_miel', 'savoyarde', 'paysanne', 'poulet_champignons', 'guemene', 'caramel', 'choco_noisette', 'choco_banane', 'beurre_sucre', 'cidre'];
const tons = (L) => Object.fromEntries(IDS.map((id, i) => [id, L[i % L.length]]));
/** Plus petite qu'une pizza : on voit toute l'assiette, et un morceau des voisines de chaque côté. */
const composer = (lettres) => function (W, H) {
  const o = scene(W, H, lettres.carte ? { carte: true } : {}); if (!o.large) { const d = Math.min(Math.max(0, o.mer - 232 - rangee.haut), H * 0.06); o.mer -= d; o.horizon += d; } // une fiche plus basse : la galette se voit en entier
  fiche(o, { nom: [66, 0.46], prix: [38, 0.86], parNom: true, ...lettres }); const haut = o.large ? 16 : 100, r = o.large ? Math.min(o.rayon * 0.92, H * 0.36) : Math.min(o.rayon, W * 0.338); o.cy = o.large ? Math.max(o.cy, haut + r * 1.16) : Math.max(haut + r * 1.16, Math.min(o.horizon - r * 1.1, (haut + o.horizon) / 2)); o.rayon = r; o.pas = 2.36 * r; return o; };
// de quoi peindre une matière
const OUTILS = /* glsl */`
  float ech(){ return clamp(min(uTaille.x, uTaille.y * .62) / 390., .8, 2.2); }
  float nuage(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * bruit(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= .5; } return s; }
  float ombres(vec2 p, float r){ float o = 0.; for (int k = 0; k < MAX; k++) o = max(o, 1. - smoothstep(r - .10, r + .20, length(pose(p, k) / uPlat - vec2(.10, .14)))); return o; }
`;
const MER = /* glsl */`${OUTILS}
  // des blocs de roche : x, le fond des fentes ; y, la teinte du bloc ; zw, sa pente
  vec4 blocs(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 9., d2 = 9.; vec2 a = vec2(0.), g1 = vec2(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 c = i + g; vec2 o = vec2(hasard(c), hasard(c + 31.7)) * .86; float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; a = c; g1 = f - g - o; } else if (d < d2) d2 = d; } return vec4(d2 - d1, hasard(a + 5.), g1); }
  vec3 couleur(vec2 p){
    float e = ech(); vec2 q = p / e / 46.; vec3 fond = fondu(p, 1), clair = fondu(p, 2);
    vec2 w = vec2(nuage(q * .6 + 9.), nuage(q * .6 + 21.)); vec2 v = q * vec2(1.1, 2.7) + w * vec2(1.6, 2.6);
    float h = nuage(v), hx = nuage(v + vec2(.08, 0.)) - h, hy = nuage(v + vec2(0., .08)) - h; vec3 n = normalize(vec3(-hx * 6., -hy * 6., 1.));   // la houle et sa pente
    vec3 c = mix(fond, clair, .10 + .42 * smoothstep(.30, .74, h)) * (.72 + .56 * h); c += vec3(.55, .70, .86) * pow(max(0., dot(n, normalize(vec3(-.52, -.60, .60)))), 34.) * .30;
    float crete = pow(1. - abs(2. * nuage(v * 1.7 + 4.) - 1.), 9.); c += vec3(.55, .66, .72) * crete * smoothstep(.50, .70, h) * .34;                      // un peu d'écume sur les crêtes
    // les deux faisceaux : ils partent de la lanterne et tournent avec la galette
    vec2 d = p - uC[0].xy; float r = length(d) / uPlat, a = atan(d.y, d.x) - uC[0].w + 2.18, f = 0., coeur = 0.;
    for (int k = 0; k < 2; k++) { float t = a + float(k) * 3.14159265; t = abs(atan(sin(t), cos(t))); f += 1. - smoothstep(.13, .27, t); coeur += exp(-t * t / .006); }
    float loin = smoothstep(1.35, 1.62, r) * exp(-max(r - 1.6, 0.) * .30); f *= loin; coeur *= loin;
    c = c * (1. + 1.9 * f) + vec3(1., .82, .46) * (f * .17 + coeur * .20) * (.62 + .60 * h);
    for (int k = MAX - 1; k >= 0; k--) { // le rocher de chaque phare, et l'écume qui bat autour
      vec2 g = p - uC[k].xy; float R = length(g) / uPlat; if (R > 2.7) continue; float A = atan(g.y, g.x), b = nuage(vec2(cos(A), sin(A)) * 2.6 + 4.) - .5, bord = 1.80 + b * .70;
      vec4 B = blocs(g / e / 17. + 40.), B2 = blocs(g / e / 7. + 90.); float cote = bord + (B.y - .5) * .20 - R;                                     // > 0 : sur le rocher
      float m = nuage(q * 7. + w * 4.), ec = smoothstep(-.44, -.02, cote) * smoothstep(.46, .60, m + (cote + .22) * .62) + smoothstep(.05, .0, abs(cote + .04)) * .55; c = mix(c, vec3(.74, .82, .87) * (.70 + .70 * f), clamp(ec, 0., 1.) * .80);
      vec3 pierre = mix(vec3(.052, .050, .050), vec3(.165, .150, .132), B.y) * (.78 + .44 * B2.y) * (1. - 1.15 * dot(B.zw, vec2(.55, .66))) * (.42 + .58 * smoothstep(.02, .20, B.x)) * (.72 + .28 * smoothstep(.02, .16, B2.x));
      pierre *= mix(.46, 1., smoothstep(.0, .26, cote)); pierre += f * vec3(.24, .18, .09) * (.4 + B.y); c = mix(c, max(pierre, 0.), smoothstep(-.008, .012, cote));
    }
    c *= 1. - .66 * ombres(p, 1.50); return c * (1.06 - .36 * smoothstep(.25, 1.2, length(p / uTaille - vec2(.42, .34))));
  }`;
const LIN = /* glsl */`${OUTILS}
  vec3 couleur(vec2 p){
    float e = ech(); vec2 q = p / e; vec3 toile = fondu(p, 1), raie = fondu(p, 2);
    vec2 pli = vec2(nuage(q / 210. + 3.), nuage(q / 210. + 17.)); q += (pli - .5) * 16.;
    vec2 t = q / 2.5; vec2 i = floor(t); float fx = .72 + .56 * hasard(vec2(i.x, 1.)) , fy = .72 + .56 * hasard(vec2(2., i.y));   // chaque fil a son épaisseur
    float dessus = mod(i.x + i.y, 2.); vec2 b = abs(fract(t) - .5); float fil = dessus > .5 ? (1. - b.x * 1.25) * fx : (1. - b.y * 1.25) * fy;
    float x = abs(q.x - uTaille.x / e * .5); float R = 0.; R += smoothstep(1.5, 0., abs(x - 158.) - 9.) + smoothstep(1.5, 0., abs(x - 139.) - 2.) + smoothstep(1.5, 0., abs(x - 177.) - 2.);
    vec3 c = mix(toile, raie, min(R, 1.) * .92) * (.66 + .46 * fil); c *= .94 + .12 * nuage(q / vec2(3., 60.));
    float s = nuage(q / 150. + 5.), sx = nuage((q + vec2(9., 0.)) / 150. + 5.) - s, sy = nuage((q + vec2(0., 9.)) / 150. + 5.) - s; c *= 1. + 3.4 * (-sx - sy);   // les plis de la nappe
    c *= 1. - .46 * ombres(p, 1.47) - .30 * ombres(p, 1.16) * 0.; return c * (1.08 - .26 * length(p / uTaille - vec2(.2, .12)));
  }`;
const TRICOT = /* glsl */`${OUTILS}
  vec3 couleur(vec2 p){
    float e = ech(); vec2 q = p / e; float s0 = nuage(q / 190. + 2.); q += vec2(sin(q.y / 74. + 2. * s0) * 5., (s0 - .5) * 34.);   // le tricot n'est jamais tendu
    vec2 m = q / vec2(9.2, 7.6); float cx = fract(m.x) - .5; float y = m.y + abs(cx) * 1.25; float rang = floor(y), fy = fract(y);
    float bras = abs(cx); float brin = 1. - pow(abs(bras - .25) / .25, 2.2) * .95; float bout = smoothstep(0., .22, fy) * smoothstep(1., .72, fy);
    float torsion = .5 + .5 * sin((fy * 2.2 + bras * 5.) * 6.2831); float r = mod(rang, 17.);
    float raye = step(r, 5.5); vec3 laine = mix(fondu(p, 1), fondu(p, 2), raye);
    float v = hasard(vec2(floor(m.x), rang)); vec3 c = laine * (.30 + .78 * brin * (.55 + .45 * bout)) * (.90 + .13 * torsion) * (.95 + .10 * v);
    c += laine * .10 * brin * bout * step(0., cx);                                                      // le brin de droite prend la lumière
    float s = nuage(q / 120. + 8.), k = nuage((q + vec2(8., 8.)) / 120. + 8.) - s; c *= 1. - 3.6 * k; c *= 1. - .58 * ombres(p, 1.13);
    return c * (1.10 - .30 * length(p / uTaille - vec2(.2, .1)));
  }`;
const PLAGE = /* glsl */`${OUTILS}
  vec3 couleur(vec2 p){
    float e = ech(); vec2 q = p / e; vec3 sable = fondu(p, 1), mer = fondu(p, 2); float L = uTaille.x / e;
    float g = nuage(q / 1.6), rides = sin(q.y / 6.4 + 5. * nuage(q / 62. + 2.) + q.x / 70.); float s = nuage(q / 88. + 3.), sx = nuage((q + 7.) / 88. + 3.) - s;
    vec3 c = sable * (.90 + .20 * g + .035 * rides) * (1. - 2.6 * sx); c += step(.985, hasard(floor(p / 1.4))) * .16;
    float rive = 150. + 26. * sin(q.x / 74. + 1.2) + 44. * (nuage(vec2(q.x / 66., 3.)) - .5) - q.y;       // > 0 : dans l'eau, qui vient du haut de l'écran
    float mouille = smoothstep(-46., -4., rive + 14. * (nuage(q / 24.) - .5)); c = mix(c, sable * vec3(.62, .55, .47), mouille * .85);
    vec2 w = q / 23. + vec2(nuage(q / 40.), nuage(q / 40. + 7.)) * 2.6; float caus = pow(1. - abs(2. * nuage(w) - 1.), 7.);
    vec3 eau = mix(mix(sable * .8, mer, .62), mer * .78, smoothstep(6., 128., rive)) + caus * .20; float eauLa = smoothstep(0., 9., rive); c = mix(c, eau, eauLa);
    float mousse = nuage(q / 7.5 + 4.), bord = exp(-pow((rive - 5.) / 7., 2.)) + .62 * exp(-pow((rive - 34. - 12. * sin(q.x / 31.)) / 5.5, 2.)) + .40 * exp(-pow((rive - 66. - 9. * sin(q.x / 43. + 2.)) / 5., 2.));
    c = mix(c, vec3(.97, .98, .97), clamp(bord * smoothstep(.30, .58, mousse + bord * .22), 0., 1.)); c *= 1. - .40 * ombres(p, 1.52); return c * (1.06 - .16 * length(p / uTaille - vec2(.2, .3)));
  }`;
const PONT = /* glsl */`${OUTILS}
  vec3 couleur(vec2 p){
    float e = ech(); vec2 q = p / e; float l = 64., n = floor(q.x / l + .5), x = q.x - n * l, bx = abs(x) / (l * .5); float y0 = hasard(vec2(n, 7.)) * 420., m = floor((q.y + y0) / 430.), fy = mod(q.y + y0, 430.); vec2 id = vec2(n, m);
    float a = hasard(id), veine = nuage(vec2(x / 5. + a * 40., (q.y + a * 900.) / 88.)), fin = nuage(vec2(x / 1.5 + a * 90., q.y / 34.)); float noeud = 0.;
    vec3 bois = mix(vec3(.17, .098, .050), vec3(.47, .325, .200), smoothstep(.25, .78, veine)) * (.78 + .44 * fin);
    vec3 peint = fondu(p, 1) * (.84 + .30 * a) * (.90 + .20 * veine);
    float usure = nuage(q / vec2(17., 46.) + a * 30.) + .34 * nuage(q / 5.) + .16 * smoothstep(.72, 1., bx); float ecaille = smoothstep(.735, .765, usure), leve = smoothstep(.70, .737, usure) - ecaille;
    vec3 c = mix(peint, bois, ecaille); c *= 1. - .28 * leve * (1. - ecaille); c += .05 * smoothstep(.69, .71, usure) * (1. - smoothstep(.71, .735, usure));
    float joint = smoothstep(.955, .985, bx) + smoothstep(3., 1., min(fy, 430. - fy)); c *= 1. - .88 * clamp(joint, 0., 1.); c *= 1. + .10 * smoothstep(.955, .90, bx) * smoothstep(.82, .92, bx);
    vec2 clou = vec2(abs(x) - 20., min(fy, 430. - fy) - 13.); float R = length(clou); c = mix(c, vec3(.20, .13, .09) * (1.2 - .5 * clou.y / 3.), 1. - smoothstep(2.4, 3.2, R)); c *= 1. - .30 * exp(-pow(max(R - 3., 0.) / 4., 2.)) * step(3., R);
    float eau = smoothstep(.56, .63, nuage(q / 120. + 11.)); c *= 1. - .34 * eau; c += eau * .10 * smoothstep(.52, .70, nuage(q / vec2(30., 80.) + 2.));     // des flaques sur le pont
    c *= 1. - .60 * ombres(p, 1.50); return c * (1.10 - .34 * length(p / uTaille - vec2(.2, .1)));
  }`;
const DRAPEAU = /* glsl */`${OUTILS}
  float losange(vec2 p, vec2 c, vec2 r, float a){ p -= c; float s = sin(a), k = cos(a); p = vec2(k * p.x + s * p.y, -s * p.x + k * p.y); vec2 d = abs(p) / r; return d.x + d.y; }
  float hermine(vec2 p){ // 1 : dedans. Environ 26 de haut
    float o = min(losange(p, vec2(0., -8.), vec2(3.4, 5.8), 0.), min(losange(p, vec2(-5.4, -2.), vec2(4.4, 3.2), .45), losange(p, vec2(5.4, -2.), vec2(4.4, 3.2), -.45)));
    float queue = 0.; if (p.y > 0. && p.y < 15.) { float t = p.y / 15.; float l = 1.1 + 6.8 * t * t; queue = 1. - smoothstep(.0, 1.1, abs(p.x) - l + 4.4 * smoothstep(.45, 1., t) * smoothstep(0., 1., 1. - abs(abs(p.x) / max(l, .1) - .62) * 2.6)); }
    return max(1. - smoothstep(.90, 1.10, o), queue); }
  vec3 couleur(vec2 p){
    float e = ech(); vec2 q = p / e; float L = uTaille.x / e;
    float o1 = sin(q.x / 47. + q.y / 210. + 1.4 * nuage(q / 160.)), pente = cos(q.x / 47. + q.y / 210. + 1.4 * nuage(q / 160.)); q.y += o1 * 7.;                       // le drapeau flotte
    float b = q.y / 92., n = floor(b), f = fract(b); float noir = mod(n, 2.); float bord = smoothstep(0., .012, f) * smoothstep(1., .988, f); vec3 blanc = fondu(p, 2), encre = fondu(p, 1);
    vec3 c = mix(blanc, encre, noir); vec2 t = q / 1.9; float trame = .5 + .5 * sin(t.x * 3.1416) * sin(t.y * 3.1416); c *= .90 + .16 * trame; c *= mix(.80, 1., bord);
    if (noir < .5) { vec2 g = vec2(mod(q.x + mod(n * .5, 2.) * 36., 72.) - 36., (f - .5) * 92. - 1.); c = mix(c, encre * 1.2, hermine(g * 1.05) * .96); }
    c *= 1. + .26 * pente; c += .10 * pow(max(0., pente), 5.) * mix(1., .55, noir); c *= 1. - .62 * ombres(p, 1.13); return c * (1.08 - .24 * length(p / uTaille - vec2(.2, .1)));
  }`;

const hex = (L, k) => (id) => L[id][k];
const NUITS = tons([['#ffd98a', '#04182e', '#1f6f98'], ['#ffd98a', '#031f2b', '#1f8b98'], ['#ffd98a', '#0a1630', '#3b5fa6'], ['#ffd98a', '#0d1a36', '#5a5fae'], ['#ffd98a', '#04182e', '#2b7aa8'], ['#ffd98a', '#071c33', '#2f6f8f'], ['#ffd98a', '#061a30', '#2e6fa0'], ['#ffd98a', '#0b1530', '#4a5aa0'], ['#ffd98a', '#101430', '#6a5aa6'], ['#ffd98a', '#0a1228', '#4f5c98'], ['#ffd98a', '#061c2e', '#2a7f94']]);
const LINS = tons([['#1f4fa3', '#e9dfc8', '#1f4fa3'], ['#1b6f8c', '#e4e3d2', '#1b6f8c'], ['#7a4a24', '#e6dabf', '#8a5327'], ['#3f7a3f', '#e8e2c6', '#4d8a45'], ['#a8651a', '#ecdfc2', '#c17c1c'], ['#8c3b2a', '#eadcc4', '#b0452e'], ['#b07a10', '#ece2c4', '#d39a1c'], ['#5c3f6e', '#e6dccd', '#6d4a82'], ['#a8541a', '#ecdcc0', '#c8691f'], ['#5a2f1c', '#e8d9c0', '#6f3a22'], ['#b07a10', '#efe3c0', '#dba521']]);
const LAINES = tons([['#c9362b', '#f0ead8', '#1f4a78'], ['#c9362b', '#eef0ea', '#0f5a6e'], ['#c9362b', '#f1eadb', '#152c52'], ['#c9362b', '#f2ecd8', '#2f6243'], ['#c9362b', '#f3e9d3', '#b06a16'], ['#152c52', '#f1e8da', '#a3291f'], ['#c9362b', '#f3ebd6', '#a57413'], ['#c9362b', '#eee8e2', '#4c3a63'], ['#152c52', '#f3e8d5', '#b9561c'], ['#c9362b', '#efe6d8', '#43271a'], ['#152c52', '#f5ecd0', '#c08a12']]);
const PLAGES = tons([['#1d5fa8', '#e9cfa0', '#2f9fbe'], ['#0f8f9c', '#ecd6ab', '#37b0b8'], ['#9b5a2c', '#e4c896', '#3a94a8'], ['#4d8a3a', '#ebd3a2', '#3fae9e'], ['#d9432f', '#ebd0a0', '#2f9fbe'], ['#b63a2a', '#e8cd9e', '#3796ac'], ['#e0941a', '#ecd3a4', '#33a5bd'], ['#6b4a8c', '#e6cfa8', '#4a93b8'], ['#dd6b20', '#ecd2a2', '#2fa3b8'], ['#6b3a22', '#e7cda0', '#3b95aa'], ['#e3b019', '#efd8a8', '#35abbf']]);
const PONTS = tons([['#ffd257', '#3f7350', '#a92d22'], ['#ffd257', '#1b5f86', '#a92d22'], ['#ffd257', '#5c4a34', '#a92d22'], ['#ffd257', '#1d6d74', '#a92d22'], ['#ffd257', '#a65a1f', '#1b4a5c'], ['#ffd257', '#9c3527', '#1b4a5c'], ['#ffd257', '#b08327', '#1b4a5c'], ['#ffd257', '#56486e', '#a92d22'], ['#ffd257', '#b2602a', '#1b4a5c'], ['#ffd257', '#54372a', '#a92d22'], ['#ffd257', '#a98f2f', '#1b4a5c']]);
const NOIRS = tons([['#111113', '#141416', '#f1ede4']]);

export const GALETTE = [
  { id: 'phare', vitrine: 'complete', nom: 'Phare', police: "400 40px 'Poiret One'", haut: hex(NUITS, 1), teintes: { '--nuit': hex(NUITS, 1), '--eau': hex(NUITS, 2) }, lumiere: { env: 0.5, cle: 2.9, teinte: '#fff0d2', rebond: 0.3 },
    lettres: { nom: [GESTES.ombre, 0, 0.9, 0.42], ing: [GESTES.monte, 0.08, 0.95, 0.45], prix: [GESTES.ombre, 0.16, 1, 0.5] }, composer: composer({ nom: [70, 0.48] }), tons: NUITS, glsl: MER },
  { id: 'faience', vitrine: 'oceane', nom: 'Faïence', police: '700 40px Merienda', haut: hex(LINS, 1), teintes: { '--encre': hex(LINS, 0), '--toile': hex(LINS, 1), '--raie': hex(LINS, 2) }, lumiere: { env: 0.7, cle: 2.8, teinte: '#fff6e6', rebond: 0.45 },
    lettres: { nom: [GESTES.sombre, 0, 0.9, 0.42], ing: [GESTES.monte, 0.08, 0.95, 0.45], prix: [GESTES.sombre, 0.16, 1, 0.5] }, composer: composer({ nom: [56, 0.42], prix: [34, 0.8] }), tons: LINS, glsl: LIN },
  { id: 'mariniere', vitrine: 'forestiere', nom: 'Marinière', police: '400 40px Gloock', haut: hex(LAINES, 2), teintes: { '--laine': hex(LAINES, 2), '--ecru': hex(LAINES, 1), '--fil': hex(LAINES, 0) }, lumiere: { env: 0.68, cle: 2.9, teinte: '#fff6ea', rebond: 0.4 },
    lettres: { nom: [GESTES.lamelle, 0, 0.9, 0.42], ing: [GESTES.lamelle, 0.06, 0.95, 0.5], prix: [GESTES.lamelle, 0.14, 1, 0.55] }, composer: composer({ carte: true, nom: [62, 0.44], prix: [36, 0.82] }), tons: LAINES, glsl: TRICOT },
  { id: 'dinard', vitrine: 'savoyarde', nom: 'Dinard', police: '400 40px Shrikhand', haut: hex(PLAGES, 2), teintes: { '--encre': () => '#0c3563', '--toile': hex(PLAGES, 0), '--sable': hex(PLAGES, 1) }, lumiere: { env: 0.72, cle: 3.1, teinte: '#fffaf0', rebond: 0.5 },
    lettres: { nom: [GESTES.plie, 0, 0.9, 0.4], ing: [GESTES.monte, 0.08, 0.95, 0.45], prix: [GESTES.plie, 0.16, 1, 0.5] }, composer: composer({ carte: true, nom: [60, 0.42], prix: [34, 0.8], prixL: 4.1 }), tons: PLAGES, glsl: PLAGE },
  { id: 'port', vitrine: 'chevre_miel', nom: 'Le Port', police: "700 40px 'Stardos Stencil'", haut: hex(PONTS, 1), teintes: { '--coque': hex(PONTS, 1), '--rouge': hex(PONTS, 2) }, lumiere: { env: 0.6, cle: 3, teinte: '#fff2dc', rebond: 0.4 },
    lettres: { nom: [GESTES.saute, 0, 0.9, 0.4], ing: [GESTES.monte, 0.08, 0.95, 0.45], prix: [GESTES.saute, 0.16, 1, 0.5] }, composer: composer({ nom: [62, 0.46], prix: [38, 0.86] }), tons: PONTS, glsl: PONT },
  { id: 'gwenn', vitrine: 'guemene', nom: 'Gwenn ha Du', police: "400 40px 'Rubik Mono One'", haut: () => '#141416', teintes: { '--encre': () => '#141416', '--blanc': () => '#f4f1ea' }, lumiere: { env: 0.72, cle: 2.9, teinte: '#ffffff', rebond: 0.4 },
    lettres: { nom: [GESTES.bascule, 0, 0.9, 0.42], ing: [GESTES.monte, 0.08, 0.95, 0.45], prix: [GESTES.bascule, 0.16, 1, 0.5] }, composer: composer({ nom: [44, 0.36], prix: [30, 0.7], prixL: 4.3 }), tons: NOIRS, glsl: DRAPEAU },
].map((s) => ({ bord: 1.15, vaisselle: true, rond: () => null, ...s }));
