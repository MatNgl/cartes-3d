import './style.css';
import { CARTE, FAMILLES, N, modulo, regimeDe } from './carte.js';
import { creerFamilles } from './familles.js';
import { STYLES } from './styles/index.js';
import { doux, entiere, estLarge, rangee } from './styles/commun.js';
import { creerRoue } from './roue.js';
import { creerTexte, listeEcrite, prixEcrit } from './texte.js';
import { fondre } from './couleur.js';
import { peindreHaut } from './haut.js';
import { creerSommaire, teindre, PAGE } from './sommaire.js';
import { creerPanier, RANGEE } from './panier.js';
import { creerAtelier } from './atelier.js';
import { tirer } from './versions.js';
import { ajuster, nomDe } from '../../src/commun/resto.js';
import { placeEnseigne } from './familles.js';
import { creerBouton3D, regler3D, trois } from './trois.js';
import { DESCEND, debout, estVerre, pentes } from './debout.js';
import { assiette } from './assiettes.js';
import { envoler, garnir } from './envol.js';
import { creerMenu } from '../../src/commun/menu.js';
import { CUISINE } from './cuisine.js';
import { adresser, ecouter, entrer } from '../../src/commun/apercus.js';
import './galettes.css';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const essai = params.has('essai'); // horloge à la main, pour les contrôles automatiques
const reduit = params.has('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const tactile = matchMedia('(pointer: coarse)').matches;
const rad = Math.PI / 180;
tirer(params);

const site = $('#site'), sommaire = $('#sommaire'), canvas = $('#ciel'), mer = $('#mer'), eclats = $('.eclats'), poignee = $('.poignee'), fixes = $('#fixes'), enseigne = $('.enseigne');
const roue = creerRoue(0);
let style = null, texte = null, fond = null, extra = null, decor = null; // l'univers ouvert
let moteur = null, creerFond = null, g = null, plateau = null; // plateau : ce qui est posé sous l'assiette, pour les styles qui en ont une
let maree = 0;       // 0 : le verre est sous l'écran ; 1 : en place (à l'ouverture seulement)
let entree = false;  // la première pizza est en train d'arriver
let pret = false, finesse = 1;
let dprMax = 2;      // au-delà, l'œil ne voit rien de plus et la mémoire du téléphone double
let secours = false, pannes = 0; // après trois pannes, on n'insiste plus.  carte graphique réinitialisée : les images fixes prennent le relais, le temps de tout relire

/* ---------- mesures ---------- */
function mesurer() {
  const W = innerWidth, H = document.documentElement.clientHeight;
  rangee.haut = !panier.actif ? 0 : estLarge(W, H) || H < 620 ? RANGEE.large : RANGEE.haute;
  const place = mer.style.transform; mer.style.transform = 'none'; if (texte) texte.degager(0); g = style.composer(W, H); g.pas ??= 2.1 * g.rayon; // écart entre deux centres, en px
  const s = document.documentElement.style; const px = (k, v) => s.setProperty(k, `${v}px`);
  px('--horizon', g.horizon); px('--marge', g.marge); px('--haut', g.haut); px('--bas', g.bas);
  px('--cote', g.carte ? (W - g.carte[0]) / 2 : 0); px('--sous', g.carte ? g.carte[1] : 0);
  g.mesure = texte.mesurer(g.texte);
  mer.style.transform = place;
  const e = enseigne.getBoundingClientRect(); g.enseigne = { x: e.left + e.width / 2, y: e.top + e.height / 2, z: e.width / 2, w: e.height / 2 };
  g.repos = { rayon: g.rayon, cx: g.cx, cy: g.cy, pas: g.pas }; poignee.hidden = false;
  g.plein = entiere(g, { corps: g.mesure.corps, haut: poignee.offsetHeight, sol: parseFloat(getComputedStyle(poignee).scrollMarginBottom) || 0 }); poignee.hidden = g.large && !zoom.cible; px('--reste', g.H - g.horizon - g.plein.chute);
  mesurerFiche();
  if (moteur) { g.dpr = Math.min(devicePixelRatio || 1, dprMax) * finesse; moteur.taille(W, H, g.dpr); }
  cadrer();
}
/** Place la vue entre la fiche (zoom 0) et la pizza entière (zoom 1). */
const zoom = { z: 0, v: 0, cible: 0, tenu: false };
function cadrer() {
  const z = zoom.z, c = compo.z; g.z = Math.max(z, c); g.rayon = g.repos.rayon; g.cx = g.repos.cx; g.cy = g.repos.cy; g.pas = g.repos.pas;
  if (g.plein) { g.rayon = g.repos.rayon + (g.plein.rayon - g.repos.rayon) * z; g.cy = g.repos.cy + (g.plein.cy - g.repos.cy) * z; g.pas = g.repos.pas * g.rayon / g.repos.rayon; }
  if (c) { // « Personnaliser » : la pizza se range tout entière au-dessus de la fiche (à côté, sur grand écran), les voisines s'écartent
    const m = (a, b) => a + (b - a) * c, { rayon, cx, cy } = compo.g; g.rayon = m(g.rayon, rayon); g.cx = m(g.cx, cx); g.cy = m(g.cy, cy); g.pas = m(g.pas, g.W + 2.4 * rayon);
    fiche.style.translate = c >= 1 ? '' : g.large ? `${(1 - c) * 104}% 0` : `0 ${(1 - c) * 104}%`;
  }
  const seul = Math.max(0, 1 - Math.max(z, c) * 1.6); enseigne.style.opacity = z || c ? seul.toFixed(3) : ''; enseigne.style.visibility = seul ? '' : 'hidden';
  const chute = g.plein?.chute ?? 0; site.classList.toggle('zoom', z !== 0); site.classList.toggle('entiere', z > 0.62);
  site.style.setProperty('--z', z.toFixed(4)); site.style.setProperty('--seul', seul.toFixed(3)); // les menus suivent le mouvement : ils n'attendent pas qu'il soit fini
  bouton3D.el.classList.toggle('bas', z > 0.5); bouton3D.el.style.translate = z > 0.5 && z < 1 ? `0 ${((z - 1) * (g.plein?.chute ?? 0)).toFixed(1)}px` : ''; bouton3D.el.style.opacity = c ? '' : Math.max(0, 1 - z / 0.16, (z - 0.84) / 0.16).toFixed(3); bouton3D.el.style.pointerEvents = z > 0.1 && z < 0.9 ? 'none' : ''; // il s'efface pour changer de place
  texte.degager(z, chute, g.plein ? g.horizon + chute + poignee.offsetHeight - g.mesure.nomHaut : 0); $('.verre').style.transform = eclats.style.transform = poignee.style.transform = z ? `translateY(${(z * chute).toFixed(2)}px)` : '';
  eclats.style.opacity = z ? seul.toFixed(3) : '';
  if (moteur) { // le décor reste en place ; le plat, son support et leur ombre se penchent et s'approchent
    const rayon = g.rayon * vue.zoom, k = Math.floor(roue.p), f = roue.p - k, part = (estVerre(CARTE[modulo(k)]) ? 1 - f : 0) + (estVerre(CARTE[modulo(k + 1)]) ? f : 0); // sous un verre debout, le support descend avec lui
    moteur.cadrer({ ...g, rayon, pente: vue.pente }); extra?.cadrer(g);
    fond.cadrer(g, { rayon, sol: Math.cos(vue.pente) / Math.cos(A_PLAT), bas: part * DESCEND * debout(vue.pente) * Math.sin(vue.pente) * rayon });
  }
  if (style.vaisselle && !fixes.hidden) { const d = 2.4 * g.rayon; fixes.style.background = `url("${IMG}vaisselle-${style.id}.webp") ${g.cx - d / 2}px ${g.cy - d / 2}px / ${d}px no-repeat, url("${IMG}fond-${style.id}.webp") 50% 30% / cover`; } else fixes.style.background = '';
  for (const im of fixes.children) Object.assign(im.style, { left: `${g.cx}px`, top: `${g.cy}px`, width: `${g.rayon * 2.2}px`, height: `${g.rayon * 2.2}px` });
}

/* ---------- une image ---------- */
let derniers = [], absent = null; // absent : le plat dont la photo est encore en vol
function peindre() {
  if (!style || !g) return; if (roue.cible) entree = false; // on est parti ailleurs avant la fin de l'arrivée
  const { p } = roue; const k0 = Math.floor(p + 1e-6); const f = Math.max(0, p - k0);
  const A = CARTE[modulo(k0)], B = CARTE[modulo(k0 + 1)];
  const vus = []; const pasR = g.pas / g.rayon; const portee = Math.max(g.cx, g.W - g.cx) / g.rayon + 1.15;
  for (let k = Math.ceil(p - portee / pasR); k <= p + portee / pasR; k++) {
    if (entree && k !== 0) continue;
    const r = CARTE[modulo(k)]; const x = (k - p) * pasR; // en rayons
    vus.push({ id: r.id, k, x, dx: x * g.rayon, angle: r.angle * rad - x / (style.bord ?? 1) + (tours.get(k) ?? 0), loin: Math.abs(k - p), couleur: style.rond(r.id) }); // sans patinage : angle = distance / rayon
  }
  let liste = absent === null ? vus : vus.filter((v) => v.k !== absent);
  if (reduit) { const n = Math.round(p); const r = CARTE[modulo(n)]; liste = [{ id: r.id, k: n, x: 0, dx: 0, angle: r.angle * rad + (tours.get(n) ?? 0), loin: 0, couleur: style.rond(r.id) }]; }
  const proches = [...liste].sort((a, b) => a.loin - b.loin).slice(0, 3);
  derniers = liste;
  const nuit = style.penombre ?? 0.1; for (const v of liste) v.jour = 1 - nuit * doux(v.loin);
  if (moteur && !secours) {
    const voile = reduit ? doux(Math.abs(1 - 2 * f)) : 1; canvas.style.opacity = voile === 1 ? '' : voile;
    const places = proches.map((v) => ({ id: v.id, x: g.cx + v.dx * vue.zoom, y: g.cy, loin: v.loin, angle: v.angle }));
    if (vue.pente > 0.13 && liste.some((v) => estVerre(CARTE[modulo(v.k)]))) cadrer(); // le sol suit pendant qu'on passe d'un verre à une pizza
    fond.poser(places); extra?.poser(places); if (style.vaisselle) plateau?.poser([...liste].sort((a, b) => b.loin - a.loin).slice(-4).map((v) => ({ adresse: assiette(style, v.id), x: v.x, angle: v.angle }))); moteur.dessiner(liste);
  } else [...fixes.children].forEach((im, i) => { const o = i === modulo(k0) ? 1 - f : i === modulo(k0 + 1) ? f : 0; if (o && !im.src) im.src = im.dataset.src; im.style.opacity = o; });
  decor?.(proches, g);
  const a = entree ? CARTE[0] : A, b = entree ? CARTE[0] : B;
  for (const k in style.teintes) site.style.setProperty(k, fondre(style.teintes[k](a.id), style.teintes[k](b.id), f));
  const plonge = Math.max(1 - maree, compo.z); mer.style.transform = maree >= 1 && !compo.z ? '' : `translateY(${(plonge * (g.H - g.horizon + 20)).toFixed(1)}px)`;
  texte.poser(entree ? 0 : p, leve); texte.reperer(entree ? 0 : p, doux(leve * 1.4 - 0.4));
  const ici = CARTE[entree ? 0 : modulo(Math.round(p))]; peindreHaut(style.haut(ici.id)); if (secours) site.style.background = style.haut(ici.id); panier.brancher($('#mer .rangee'), ici, auCentre); perso.hidden = !panier.actif || !(ici.supplements.length || ici.retirables.length); familles.montrer(ici.famille);
}

/* ---------- horloge : elle s'arrête dès que rien ne bouge ---------- */
let leve = 0, vMaree = 0, tourne = false, dernier = 0, vp = 0, avantP = 0, lents = 0;
function avancer(dt) {
  let vif = roue.avancer(dt);
  const v = (roue.p - avantP) / dt; avantP = roue.p; const acc = (v - vp) / dt; vp = v;
  if (moteur && !reduit) for (const z of moteur.pretes.values()) if (z.herbes(Math.max(-90, Math.min(90, acc * g.pas / g.rayon)), dt)) vif = true;
  if (entree && !roue.tenue && roue.p > -0.12) entree = roue.p < 0 || roue.v !== 0;
  if (pret && roue.p > -0.2 && (maree < 1 || leve < 1)) {
    if (reduit) { maree = 1; leve = Math.min(1, leve + dt * 2.5); } else {
      vMaree += (-60 * (maree - 1) - 11 * vMaree) * dt; maree += vMaree * dt; if (Math.abs(maree - 1) < 0.0008 && Math.abs(vMaree) < 0.01) { maree = 1; vMaree = 0; }
      if (maree > 0.55) leve = Math.min(1, leve + dt / 1.05);
    }
    vif = true;
  }
  if (compo.z !== compo.cible || compo.v) {
    if (reduit) { compo.z = compo.cible; compo.v = 0; } else for (let i = 0; i < 4; i++) { compo.v += (-170 * (compo.z - compo.cible) - 26 * compo.v) * dt / 4; compo.z += compo.v * dt / 4; }
    if (Math.abs(compo.z - compo.cible) < 0.0008 && Math.abs(compo.v) < 0.01) { compo.z = compo.cible; compo.v = 0; if (!compo.z) ranger(); }
    cadrer(); vif = true;
  }
  if (moteur) for (const x of moteur.pretes.values()) if (x.bouger(dt)) vif = true; // des ingrédients tombent ou s'en vont
  if (!zoom.tenu && (zoom.z !== zoom.cible || zoom.v)) {
    if (reduit) { zoom.z = zoom.cible; zoom.v = 0; } else for (let i = 0; i < 4; i++) { zoom.v += (-190 * (zoom.z - zoom.cible) - 24 * zoom.v) * dt / 4; zoom.z += zoom.v * dt / 4; }
    if (Math.abs(zoom.z - zoom.cible) < 0.0006 && Math.abs(zoom.v) < 0.01) { zoom.z = zoom.cible; zoom.v = 0; }
    cadrer(); vif = true;
  }
  if (tournerVue(dt)) { cadrer(); vif = true; }
  peindre();
  return vif;
}
function boucle(t) {
  if (!tourne || !style) { tourne = false; return; }
  const brut = dernier ? t - dernier : 16.7; dernier = t;
  // téléphone à la peine : on baisse la finesse d'un cran plutôt que de saccader
  if (brut < 250) { lents = brut > 24 ? lents + 1 : Math.max(0, lents - 0.5); if (lents > 24 && finesse > 0.6) { finesse *= 0.82; lents = 0; mesurer(); } }
  if (avancer(Math.min(brut, 50) / 1000)) requestAnimationFrame(boucle); else { tourne = false; dire(); approcher(); }
}
function reveiller() { if (tourne || essai || !g || !pret) return; tourne = true; dernier = 0; requestAnimationFrame(boucle); }
let dit = '';
function dire() {
  const r = CARTE[modulo(roue.cible)]; if (dit === r.id) return; dit = r.id;
  $('#annonce').textContent = `${r.nom}, ${prixEcrit(r.prix)}. ${listeEcrite(r)}.`;
}

/* ---------- gestes ---------- */
const disponible = (k) => !moteur || secours || moteur.pretes.has(CARTE[modulo(k)].id);
// Le mode commande : la même roue, avec un bouton dans la fiche et un panier. La fiche se remesure, la pizza ne bouge pas.
const servir = (oui) => { site.classList.toggle('vente', oui); atelier.activer(oui); if (style && g) { mesurer(); peindre(); } };
const auCentre = () => g && { x: g.cx, y: g.cy, r: g.rayon };

/* ---------- « Personnaliser » : la fiche laisse la place aux ingrédients, la pizza se montre en entier et change sous les yeux ---------- */
const detail = $('#detail'), fiche = $('#detail .fiche'), perso = $('#perso');
const compo = { z: 0, v: 0, cible: 0, g: null }; // z : 0, la roue ; 1, l'atelier est ouvert
const courante = () => CARTE[modulo(roue.cible)];
/** La place de la pizza quand l'atelier est ouvert : ce que la fiche laisse libre. */
function mesurerFiche() {
  if (detail.hidden) return; detail.classList.toggle('long', fiche.scrollHeight > fiche.clientHeight + 1); const { W, H } = g, l = fiche.offsetWidth, h = fiche.offsetHeight;
  compo.g = g.large ? { rayon: Math.min((W - l) * 0.41, H * 0.41), cx: (W - l) / 2, cy: H / 2 } : { rayon: Math.min(W * 0.41, (H - h) * 0.45), cx: W / 2, cy: (H - h) / 2 };
}
const atelier = creerAtelier({ detail,
  changer: async (choix) => { panier.repeindre($('#detail .rangee')); await recomposer(choix); },
  ouvrirFermer: (oui) => { if (!oui) fermerAtelier(); } });
async function recomposer(choix, dUnCoup = false) {
  const p = moteur?.pretes.get(courante().id); if (!p) return;
  try { await p.composer(choix); } catch (e) { console.warn('à la carte', e); return; }
  if (reduit || dUnCoup) { p.finir(); peindre(); } else reveiller();
}
const composee = { cle: () => atelier.cle(), compte: (n) => atelier.compte(n), photo() { // la vraie photo de la pizza telle qu'on l'a composée
  const { id } = courante(), p = !secours && moteur?.pretes.get(id); if (!p) return null; p.finir(); const image = moteur.photo(id, 176); cadrer(); peindre(); return image; } };
function ouvrirAtelier() {
  if (!pret || !style || compo.cible) return; const r = courante(); if (roue.p !== roue.cible) { roue.p = roue.cible; roue.v = 0; } entree = false; zoom.z = zoom.v = zoom.cible = 0; Object.assign(vue, { pente: A_PLAT, vp: 0, zoom: 1, vz: 0, va: 0 }); bouton3D.peindre({ ouvre: true }); poignee.setAttribute('aria-expanded', true);
  detail.dataset.style = style.id; teindre(detail, style, r.id); $('#detail .titre').textContent = r.nom; detail.hidden = false; fiche.scrollTop = 0;
  atelier.recevoir(r); atelier.activer(true); panier.brancher($('#detail .rangee'), r, auCentre, composee); $('#composer').click(); panier.repeindre($('#detail .rangee'));
  compo.cible = 1; mer.inert = true; site.classList.add('atelier'); mesurer(); $('#detail .titre').focus({ preventScroll: true }); peindre(); reveiller();
}
/** La pizza redevient celle de la carte, et la roue reprend sa place. */
function fermerAtelier() { if (!compo.cible) return; compo.cible = 0; mer.inert = false; site.classList.remove('atelier'); reveiller(); perso.focus({ preventScroll: true }); }
function ranger() { detail.hidden = true; fiche.style.translate = ''; }
perso.onclick = ouvrirAtelier;

const panier = creerPanier({ hote: site, reduit, changer: servir }); servir(panier.actif);

/* ---------- la 3D : en plein écran, la pizza du centre se penche et se tourne au doigt ---------- */
const A_PLAT = 7 * rad, PENCHEE = 0.5, PENTE_MAX = 1.05, ZOOM_MAX = 2; // A_PLAT : l'inclinaison de la roue (scene/moteur.js)
const vue = { pente: A_PLAT, vp: 0, versPente: PENCHEE, zoom: 1, vz: 0, versZoom: 1, va: 0 }, bornes = () => pentes(CARTE[modulo(roue.cible)], PENCHEE, PENTE_MAX), tours = new Map(); // tours : de combien chaque pizza a été tournée à la main
const en3D = () => zoom.cible === 1 && trois.actif && !!moteur && !secours;
const bouton3D = creerBouton3D(() => { if (!pret || !style || compo.cible) return; if (!zoom.cible) { regler3D(true); return agrandir(true); } regler3D(!trois.actif); presenter(); }); site.append(bouton3D.el);
/** Au moment où la 3D s'allume, elle se penche et tourne un peu : on comprend qu'on peut la prendre. */
function presenter() { bouton3D.peindre({ ouvre: !zoom.cible }); prises.clear(); prise = null; vue.versZoom = 1; vue.versPente = bornes().repos; vue.va = en3D() && !reduit ? -1.1 : 0; reveiller(); }
let sur = 0;
function tournerVue(dt) {
  if (prises.size) return true; let bouge = false; const oui = en3D(), k = roue.cible, b = bornes(); if (k !== sur) { sur = k; vue.versPente = b.repos; } // une pizza et un verre ne se regardent pas du même côté
  if (oui && vue.va) { vue.va *= Math.exp(-2.6 * dt); tours.set(k, (tours.get(k) ?? 0) + vue.va * dt); if (Math.abs(vue.va) < 0.02) vue.va = 0; bouge = true; } else vue.va = 0;
  for (const [n, v, vers, f] of [['pente', 'vp', oui ? vue.versPente : A_PLAT, zoom.cible ? 46 : 120], ['zoom', 'vz', oui ? vue.versZoom : 1, 120]]) {
    if (vue[n] === vers && !vue[v]) continue; bouge = true; if (reduit) { vue[n] = vers; vue[v] = 0; continue; }
    for (let i = 0; i < 4; i++) { vue[v] += (-f * (vue[n] - vers) - 1.7 * Math.sqrt(f) * vue[v]) * dt / 4; vue[n] += vue[v] * dt / 4; } if (Math.abs(vue[n] - vers) < 0.0006 && Math.abs(vue[v]) < 0.006) { vue[n] = vers; vue[v] = 0; }
  }
  return bouge;
}
// Comme dans Vue de haut : le doigt posé sur la pizza la tourne et la penche toujours, deux doigts l'approchent. On passe à la suivante en glissant sur son nom, en bas.
const prises = new Map(); let prise = null;
const ecartDoigts = () => { const [a, b] = [...prises.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
/** Rend vrai si la 3D prend ce doigt pour elle. */
function prendre(e) {
  if (!en3D() || lancee || doigt !== null || prises.size > 1 || (!prises.size && e.clientY > g.horizon + g.plein.chute - 26)) return false;
  prises.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); vue.va = vue.vp = vue.vz = 0; vue.versPente = vue.pente; vue.versZoom = vue.zoom;
  if (prises.size === 1) prise = { id: e.pointerId, x: e.clientX, y: e.clientY, tourne: false }; else { parcouru = 99; prise = { tourne: true, ecart: ecartDoigts(), zoom: vue.zoom }; }
  try { site.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ } return true;
}
/** Rend vrai si ce mouvement lui appartient. */
function suivrePrise(e) {
  const d = prises.get(e.pointerId); if (!d) return false;
  if (!prise.tourne) {
    if (Math.hypot(e.clientX - prise.x, e.clientY - prise.y) < 8) return true; parcouru = 99;
    prise.tourne = true; Object.assign(d, { x: e.clientX, y: e.clientY, t: e.timeStamp }); return true;
  }
  const dx = e.clientX - d.x, dy = e.clientY - d.y, dt = Math.max(4, e.timeStamp - d.t) / 1000; Object.assign(d, { x: e.clientX, y: e.clientY, t: e.timeStamp });
  if (prises.size === 2) vue.zoom = vue.versZoom = Math.min(ZOOM_MAX, Math.max(0.9, prise.zoom * ecartDoigts() / prise.ecart));
  else { const a = dx / (g.rayon * vue.zoom), k = roue.cible; tours.set(k, (tours.get(k) ?? 0) + a); vue.va = vue.va * 0.5 + (a / dt) * 0.5; vue.pente = vue.versPente = Math.min(bornes().max, Math.max(bornes().min || 0.02, vue.pente - dy / g.rayon * 0.75)); }
  cadrer(); if (essai) peindre(); reveiller(); return true;
}
function lacherPrise(e) {
  const d = prises.get(e.pointerId); if (!d) return; prises.delete(e.pointerId); if (e.timeStamp - d.t > 80 || prises.size) vue.va = 0; vue.va = reduit ? 0 : Math.max(-9, Math.min(9, vue.va)); if (vue.versZoom < 1) vue.versZoom = 1; if (!prises.size) prise = null; reveiller();
}
site.addEventListener('wheel', (e) => { if (menu.ouvert || e.target.closest('.defile')) return; if (!en3D()) { if (e.deltaY > 24 && pret && style && !compo.cible && !zoom.cible) menu.ouvrir(style); return; } e.preventDefault(); vue.versZoom = Math.min(ZOOM_MAX, Math.max(1, vue.versZoom * Math.exp(-e.deltaY * 0.0015))); reveiller(); }, { passive: false });

let doigt = null, x0 = 0, parcouru = 0;
let tirage = null; // un geste vers le haut ou le bas : la fiche descend et laisse la place à la pizza, ou remonte. { x, y } au départ ; puis { y, de, traces } quand elle suit le doigt
const BORD = 24; // laissé au geste « retour » de l'iPhone
let lancee = false; // elle roulait quand on l'a touchée : le doigt l'attrape, il ne l'agrandit pas
site.addEventListener('pointerdown', (e) => {
  if (doigt === null && !prises.size) { parcouru = 0; lancee = Math.abs(roue.p - roue.cible) > 0.02; }
  if (!pret || !style || compo.cible || doigt !== null || e.button > 0 || e.target.closest('a, button:not(.poignee), #comptoir') || (e.pointerType === 'touch' && e.clientX < BORD)) return;
  if (prendre(e) || prises.size) return;
  doigt = e.pointerId; x0 = e.clientX; entree = false; roue.saisir(e.timeStamp); tirage = g.plein && !lancee ? { x: e.clientX, y: e.clientY, traces: null } : null; document.body.classList.add('tenue');
  try { site.setPointerCapture(doigt); } catch { /* pointeur déjà parti */ }
});
addEventListener('pointermove', (e) => {
  if (suivrePrise(e) || e.pointerId !== doigt) return;
  if (tirage?.menu) return menu.suivre(e);
  if (tirage?.traces) {
    zoom.z = Math.min(1, Math.max(0, zoom.z + (e.clientY - tirage.y) / g.plein.chute)); tirage.y = e.clientY; const T = tirage.traces; T.push([e.timeStamp, zoom.z]); while (T.length > 2 && e.timeStamp - T[0][0] > 90) T.shift();
    cadrer(); if (essai) peindre(); return reveiller();
  }
  if (tirage) {
    const dx = Math.abs(e.clientX - tirage.x), dy = e.clientY - tirage.y;
    if (Math.abs(dy) > 7 && Math.abs(dy) > dx * 1.2) {
      parcouru = 99; if (dy > 0 === !zoom.cible) { roue.lacher(e.timeStamp + 999); zoom.tenu = true; zoom.v = 0; tirage = { y: e.clientY, de: zoom.cible, traces: [[e.timeStamp, zoom.z]] }; return reveiller(); }
      if (dy < 0 && !zoom.cible && !zoom.z) { roue.lacher(e.timeStamp + 999); tirage = { menu: true }; menu.saisir(e, style); return reveiller(); } // vers le haut : toute la carte
      tirage = null; // déjà en bas : rien
    } else if (dx > 9) tirage = null;
  }
  parcouru += Math.abs(e.clientX - x0); let dp = -(e.clientX - x0) / g.pas; x0 = e.clientX;
  const vers = dp > 0 ? Math.floor(roue.p + 1e-6) + 1 : Math.ceil(roue.p - 1e-6) - 1;
  if (!disponible(vers)) dp *= 0.12; // la voisine n'est pas encore là : la roue résiste
  roue.suivre(dp, e.timeStamp); reveiller();
});
const lacher = (e) => {
  lacherPrise(e); if (e.pointerId !== doigt) return;
  doigt = null; document.body.classList.remove('tenue'); if (tirage?.menu) { tirage = null; return menu.lacher(e); } const t = tirage?.traces; const { de } = tirage ?? {}; tirage = null;
  if (t) {
    const [t0, a] = t[0], [t1, b] = t[t.length - 1]; zoom.tenu = false; zoom.v = e.timeStamp - t1 > 80 || t1 - t0 < 8 ? 0 : (b - a) / (t1 - t0) * 1000; const vise = zoom.z + zoom.v * 0.15; return agrandir(de ? vise > 0.72 : vise > 0.28);
  }
  roue.lacher(e.timeStamp);
  if (!disponible(roue.cible)) roue.cible = Math.round(roue.p);
  reveiller(); approcher();
};
addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
/** Va au premier produit d'une famille : la roue saute au plus près, puis il arrive en roulant, du côté où il est. */
const familles = creerFamilles(async (f) => {
  if (!pret || !style || compo.cible || roue.tenue || CARTE[modulo(roue.cible)].famille === f.id) return; const k = CARTE.indexOf(f.produits[0]), d = modulo(k - roue.cible), sens = d <= N / 2 ? 1 : -1, but = roue.cible + (sens > 0 ? d : d - N); entree = false; const moi = ++saut;
  if (moteur && !secours) { try { await moteur.charger(CARTE[k]); } catch { return; } if (moi !== saut || !style) return; }
  vue.versZoom = 1; if (reduit) { roue.p = roue.cible = but; } else { roue.p = avantP = but - sens; vp = 0; roue.cible = but; } reveiller(); if (essai) peindre(); approcher();
}); let saut = 0; site.append(familles.el);
const pas = (n) => { if (!pret || !style || compo.cible || roue.tenue || !disponible(roue.cible + n)) return; entree = false; vue.versZoom = 1; vue.va = 0; roue.pas(n); reveiller(); approcher(); };
const agrandir = (oui) => { if (!pret || !style || !g.plein) return; const change = zoom.cible !== +oui; zoom.cible = oui ? 1 : 0; poignee.setAttribute('aria-expanded', !oui); poignee.hidden = g.large && !oui; if (change) presenter(); reveiller(); };
/** Quelle pizza est sous le doigt ? */
const surVerre = (x, y) => { const r = $('.verre').getBoundingClientRect(); return !zoom.cible && x >= r.left && x <= r.right && y >= r.top; };
const touchee = (x, y) => surVerre(x, y) ? undefined : derniers.filter((v) => Math.hypot(x - g.cx - v.dx, y - g.cy) < g.rayon * 1.05).sort((a, b) => a.loin - b.loin)[0];
// Un toucher sans glisser : une voisine arrive en roulant ; celle du centre s'agrandit (téléphone), un second toucher la range.
site.addEventListener('click', (e) => {
  if (!pret || !style || compo.cible || e.target.closest('a, button, #comptoir') || parcouru > 8) return;
  const v = touchee(e.clientX, e.clientY);
  if (v && v.k !== roue.cible) pas(v.k - roue.cible); else if (lancee) return; else if (zoom.cible) agrandir(false); else if (v) agrandir(true);
});
site.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || doigt !== null || !g || !style || compo.cible) return; const v = touchee(e.clientX, e.clientY); site.classList.toggle('voisine', !!v && v.k !== roue.cible); });
addEventListener('keydown', (e) => { if (panier.ouvert) return; if (menu.ouvert) { if (e.key === 'Escape') menu.fermer(); return; } if (e.key === 'Escape' && compo.cible) atelier.fermer(); else if (e.key === 'ArrowRight') pas(1); else if (e.key === 'ArrowLeft') pas(-1); else if (e.key === 'Escape' && zoom.cible) agrandir(false); else if (e.key === 'Escape' && style) location.hash = ''; });
$('#avant').onclick = () => pas(-1); $('#apres').onclick = () => pas(1); poignee.onclick = () => { if (parcouru < 9) agrandir(!zoom.cible); };
// la page ne défile ni ne rebondit ; le bord gauche reste au système
let bord = false;
addEventListener('touchstart', (e) => { bord = e.touches[0].clientX < BORD; }, { passive: true });
document.addEventListener('touchmove', (e) => { if (!bord && e.cancelable && !e.target.closest?.('.defile')) e.preventDefault(); }, { passive: false });
addEventListener('contextmenu', (e) => tactile && e.preventDefault());
addEventListener('dragstart', (e) => e.preventDefault());

/* ---------- ouvrir un style, revenir au choix ---------- */
const IMG = `${import.meta.env.BASE_URL}img/`;
const accueillir = () => {
  if (location.hash === '#commande' || location.hash === '#carte') panier.regler(location.hash === '#commande'); // l'accueil d'une autre collection a déjà choisi
  peindreAccueil(panier.actif);
};
const peindreAccueil = creerSommaire(sommaire, { vignette: CUISINE === 'galette' ? (s) => { const v = document.createElement('div'); v.className = 'plat'; return garnir(v, s, s.vitrine); } : null, commander: (oui) => panier.regler(oui) });
/** Un plat de la carte vient se poser au centre : sa photo grandit depuis le menu, la 3D prend le relais quand elle est prête. */
async function venir(r, rect) {
  if (!pret || !style || compo.cible) return; if (zoom.cible) agrandir(false); const d = modulo(CARTE.indexOf(r) - roue.cible), k = roue.cible + (d <= N / 2 ? d : d - N); if (!d) return; const moi = ++saut; entree = false;
  roue.p = roue.cible = avantP = k; roue.v = vp = 0; vue.versZoom = 1; vue.va = 0; absent = moteur && !secours ? k : null; peindre(); reveiller(); approcher(); if (reduit) { absent = null; return peindre(); }
  const { rayon, cx, cy } = g.repos, vol = envoler(site, rect, { rayon, cx, cy }, style, r.id); await Promise.all([vol.fini, moteur && !secours ? moteur.charger(r).catch(() => {}) : null]); if (moi === saut) { absent = null; if (style && g) peindre(); } vol.retirer();
}
const menu = creerMenu({ hote: site, reduit, familles: FAMILLES, regimeDe, vignette: (plat, r, s) => garnir(plat, s, r.id, true), texte: listeEcrite, prix: (r) => prixEcrit(r.prix), choisir: venir,
  socle: () => g && !g.large && !zoom.z ? { haut: poignee.getBoundingClientRect().top, marge: g.carte ? (g.W - g.carte[0]) / 2 : 0, bouger(dy, p) { mer.style.translate = p ? `0 ${dy.toFixed(1)}px` : ''; mer.style.opacity = p > 0.06 ? Math.max(0, 1 - (p - 0.06) / 0.1) : ''; } } : null, brancher: (rangee, r, depart) => panier.brancher(rangee, r, depart) }); menu.bouton.onclick = () => { if (pret && style && !compo.cible) menu.ouvrir(style); };
/** Le plat de l'accueil qu'on vient de toucher : il ne quitte pas l'écran, le décor du style s'ouvre autour de lui. */
let depuis = null; sommaire.addEventListener('click', (e) => { const a = e.target.closest('.choix a'), plat = a?.querySelector('.plat'); depuis = plat && !reduit ? { plat: plat.getBoundingClientRect(), bande: a.getBoundingClientRect() } : null; });
function ouvrirRideau(s, o) {
  const e = document.createElement('div'), W = innerWidth, H = document.documentElement.clientHeight, { bande: b } = o; e.className = 'rideau'; e.dataset.style = s.id; teindre(e, s, s.vitrine); document.body.append(e); rangee.haut = !panier.actif ? 0 : estLarge(W, H) || H < 620 ? RANGEE.large : RANGEE.haute; const { rayon, cx, cy } = s.composer(W, H);
  e.animate([{ clipPath: `inset(${b.top}px ${W - b.right}px ${H - b.bottom}px ${b.left}px)` }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: 520, easing: 'cubic-bezier(.22, .9, .24, 1)' }); const vol = envoler(e, o.plat, { rayon, cx, cy }, s, s.vitrine);
  return { fini: vol.fini, async retirer() { await e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'both' }).finished.catch(() => {}); e.remove(); } };
}
let tour = 0;
async function router() {
  const voulu = STYLES.find((s) => s.id === location.hash.slice(1)); const moi = ++tour; adresser(CUISINE === 'galette' ? 'galettes' : 'roue', voulu?.id, import.meta.env.PROD);
  panier.fermer(); atelier.fermer(); compo.z = compo.v = 0; ranger(); menu.oublier(); absent = null; document.querySelector('.rideau')?.remove(); const o = depuis; depuis = null; const rideau = voulu && o ? ouvrirRideau(voulu, o) : null, k0 = rideau ? CARTE.findIndex((r) => r.id === voulu.vitrine) : 0;
  if (!voulu) { style = null; pret = false; site.hidden = true; sommaire.hidden = false; document.title = PAGE.titre; peindreHaut('#0b0a09'); accueillir(); return; }
  pret = false; style = null; sommaire.hidden = true; site.hidden = false; document.body.classList.toggle('attend', true);
  site.dataset.style = voulu.id; document.title = enseigne.textContent = nomDe(voulu.nom); ajuster(enseigne, placeEnseigne); peindreHaut(voulu.haut(CARTE[0].id));
  site.style.background = voulu.haut(CARTE[0].id); mer.style.transform = 'translateY(200%)'; canvas.style.visibility = 'hidden';
  await Promise.all([document.fonts.load(voulu.police).catch(() => {}), document.fonts.ready.catch(() => {}), moteurPret]);
  if (moteur) await moteur.charger(CARTE[k0]).catch(() => {});
  if (moi !== tour) return;
  const lettres = creerTexte($('.texte'), voulu, { reduit }); // toutes les polices du style avant de mesurer, sinon les largeurs sont fausses
  const polices = ['.noms', '.garnitures', '.prix', '.enseigne'].map((s) => { const c = getComputedStyle($(s)); return document.fonts.load(`${c.fontStyle} ${c.fontWeight} 20px ${c.fontFamily}`, 'Aé€').catch(() => {}); });
  await Promise.race([Promise.all(polices), new Promise((f) => setTimeout(f, 2500))]);
  if (moi !== tour) return;
  style = voulu; texte = lettres; eclats.textContent = ''; decor = style.decor?.(eclats) ?? null; dit = '';
  if (moteur) { fond = creerFond(style); extra = style.monter?.(fond) ?? null; moteur.habiller(fond, style.lumiere); await vetir(voulu); if (moi !== tour) return; }
  zoom.z = zoom.v = zoom.cible = 0; zoom.tenu = false; tours.clear(); prises.clear(); prise = null; Object.assign(vue, { pente: A_PLAT, vp: 0, zoom: 1, vz: 0, va: 0 }); bouton3D.el.hidden = !moteur; bouton3D.peindre({ ouvre: true }); tirage = null; poignee.setAttribute('aria-expanded', true); roue.tenue = false; roue.v = 0; roue.cible = 0; doigt = null; entree = !!moteur && !reduit && !rideau; roue.cible = k0; roue.p = avantP = entree ? -1 : k0; vp = 0; maree = moteur && !reduit ? 0 : 1; leve = vMaree = 0;
  mesurer(); peindre(); canvas.style.visibility = ''; if (rideau) { await rideau.fini; if (moi !== tour) return; peindre(); rideau.retirer(); } pret = true; if (!essai) reveiller(); approcher();
}
/** L'assiette du style, et ce qui est dessous : peints avant qu'on les voie. */
async function vetir(s) {
  await moteur.dresser(s.vaisselle ? s.id : null); plateau?.montrer(!!s.vaisselle); if (!s.vaisselle) return;
  plateau ??= (await import('./scene/plateau.js')).creerPlateau(moteur.scene, moteur.renderer, { places: 4, bas: 0.052, gardes: 12 }); plateau.montrer(true); for (const a of new Set(CARTE.map((r) => assiette(s, r.id)))) await plateau.preparer(a);
}
async function preparer() {
  let ok = !params.has('fixe') && !!document.createElement('canvas').getContext('webgl2');
  if (ok) {
    try {
      const [m, f] = await Promise.all([import('./scene/moteur.js'), import('./scene/fond.js')]);
      creerFond = f.creerFond; moteur = m.creerMoteur(canvas, { transparent: true, ombre: tactile ? 1536 : 2048, plafond: tactile ? 1024 : undefined, surPerte: enPanne, surRetour: async () => { if (style?.vaisselle) { plateau?.oublier(); for (const a of new Set(CARTE.map((r) => assiette(style, r.id)))) await plateau?.preparer(a); } approcher(); } });
      await moteur.charger(CARTE[0]);
    } catch (e) { console.warn('3D indisponible', e); moteur = null; ok = false; }
  }
  if (!ok) {
    moteur = null; montrerImages(); await Promise.all([...fixes.children].map((im) => { im.src = im.dataset.src; return im.decode().catch(() => {}); }));
    window.__toutPret = true; return;
  }
  approcher();
}
const montrerImages = () => {
  if (!fixes.children.length) for (const r of CARTE) { const im = new Image(); im.alt = ''; im.dataset.src = `${IMG}${r.id}.webp`; fixes.append(im); }
  canvas.hidden = true; fixes.hidden = false; if (g) cadrer();
};

/* ---------- ce qui reste en mémoire : la pizza courante et ses voisines ---------- */
const PORTEE = tactile ? 2 : Math.min(4, N); // sur téléphone, deux de chaque côté ; sur ordinateur, quatre
const ecart = (i) => { const d = modulo(i - roue.cible); return Math.min(d, N - d); };
let charge = false, encore = false;
/** Charge les voisines, la plus proche d'abord, puis rend la mémoire des plus lointaines. */
async function approcher() {
  if (!moteur || moteur.perdu || pannes > 2) return; if (charge) { encore = true; return; } charge = true;
  do {
    encore = false; let rate = false;
    for (const i of [...Array(N).keys()].filter((i) => ecart(i) <= PORTEE).sort((a, b) => ecart(a) - ecart(b))) {
      if (moteur.pretes.has(CARTE[i].id)) continue;
      try { await moteur.charger(CARTE[i]); if (compo.cible && CARTE[i] === courante()) await recomposer(atelier.choix, true); } catch { if (moteur.perdu) break; rate = true; }
      if (secours && [-1, 0, 1].every((d) => moteur.pretes.has(CARTE[modulo(roue.cible + d)].id))) { secours = false; canvas.hidden = false; fixes.hidden = true; mesurer(); }
      if (style) { peindre(); reveiller(); } if (encore) break;
    }
    if (rate && !encore) { await new Promise((f) => setTimeout(f, 3000)); encore = true; } // le réseau hoquette
  } while (encore && !moteur.perdu);
  charge = false; if (moteur.perdu) return; if (encore) return approcher();
  window.__toutPret = true; if (!tourne) moteur.garder(CARTE.filter((_, i) => ecart(i) <= PORTEE).map((r) => r.id));
}
function enPanne() { pannes++; secours = true; dprMax = 1.5; window.__toutPret = false; montrerImages(); if (style && g) { mesurer(); peindre(); } }
const moteurPret = preparer();
let attente = 0;
addEventListener('resize', () => { cancelAnimationFrame(attente); attente = requestAnimationFrame(() => { if (!style || !g) return; mesurer(); peindre(); }); });
ecouter(router);
window.__carte = { get fond() { return fond; }, rienDessous: () => plateau?.montrer(false), vue, tours, trois, approcher, compo, atelier, STYLES, roue, zoom, cadrer, avancer, peindre, get g() { return g; }, get moteur() { return moteur; }, get etat() { return { maree, leve, entree, pret, tourne, style: style?.id }; }, CARTE };
entrer(); router();
