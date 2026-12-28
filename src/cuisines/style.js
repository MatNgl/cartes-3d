// Un style de burger. La même scène du début à la fin : le décor, le burger et son support, la fiche. En mode commande, la fiche gagne « Personnaliser » et « Ajouter ».
// Glisser sur la fiche change de burger ; glisser vers le haut fait monter toute la carte ; en 3D, le doigt sur le burger le tourne, même s'il s'est posé avant qu'elle soit prête.
import { SAC } from '../commun/accueil.js';
import { creerMenu } from '../commun/menu.js';
import { ajuster, nomDe } from '../commun/resto.js';
import { fileUrl } from '../data/files.js';
import { regler3D, trois } from '../../roue/src/trois.js';
import { ajouts, CARTES, MAX_PLUS, PIECES, prix, PRIX_PLUS, prixDe, regimeDe, retirables, texte, trouver } from './donnees.js';
import { cadrer, cadrerCouches, entre, poserDecor, poserPhoto } from './monde.js';
import { creerPanier, nombre } from './panier.js';
import { calme, gsap, passer } from './passages.js';
import { envoler, rebondir } from './vol.js';

const el = (nom, cls = '', dedans = '') => { const e = document.createElement(nom); if (cls) e.className = cls; e.innerHTML = dedans; return e; }, trait = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, bouton = (cls, dedans, fait, dit) => { const b = el('button', cls, dedans); b.type = 'button'; b.onclick = fait; if (dit) b.setAttribute('aria-label', dit); return b; };
const image = (src, cls) => { const i = new Image(); i.src = src; i.alt = ''; i.className = cls; i.draggable = false; i.decoding = 'async'; return i; }, majuscule = (t) => t[0].toUpperCase() + t.slice(1);
const TROUVES = new Map(Object.values(CARTES).flat().flatMap((f) => f.produits).map((p) => [p.id, p])); // sous un accompagnement, le support porte son ombre à lui
export const photoDe = (t, id) => fileUrl(`img/scene/${t.id}-${id}.webp`), vignette = (p) => `<img src="${fileUrl(`img/face/${p.id}.webp`)}" alt="" loading="lazy">`;
/** Le décor d'un style, à poser dans une boîte : { el, placer(m) }. */
export function creerLieu(t) { const e = el('span', 'decor', t.decor?.() ?? ''), l = t.lieu ? image(fileUrl(`img/lieux/${t.id}.webp`), 'lieu') : null; if (l) e.append(l); return { el: e, placer(m, plein) { if (l) poserDecor(l, m, plein); } }; }
/** Un burger en photo, sur son support. */
export function creerPlat(t, id) { const e = el('div', 'plat'), I = [...(t.support ? [image(photoDe(t, TROUVES.get(id)?.type === 'simple' ? `support-${id}` : 'support'), 'photo')] : []), image(photoDe(t, id), 'photo')]; e.append(...I); return { el: e, placer(m) { for (const i of I) poserPhoto(i, m); }, pret: Promise.all(I.map((i) => i.decode().catch(() => {}))) }; }
const G = trait('<path d="M15 5l-7 7 7 7"/>'), D = trait('<path d="M9 5l7 7-7 7"/>'), OUI = trait('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), PLUS = trait('<path d="M6 12h12M12 6v12"/>'), CUBE = trait('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>');

export function creerStyle(c, t) {
  const TOUS = CARTES[c].flatMap((f) => f.produits), N = TOUS.length;
  const page = el('div', 'theme'), panier = creerPanier(c, vignette); page.dataset.style = t.id; let k = 0, vente = false, compose = false, ouvert = false, sans = [], plus = [], ligne = null, moteur = null, attente = null, vivant = true, place = { S: 300, cx: 195, cy: 260 }, vol = null, enVol = false, prise = null, retard = 0, volent = false; // prise : le doigt qui tourne le burger ; retard : ce qu'il a glissé avant que la 3D soit là
 
  const ici = () => TOUS[k], adresse = (id = ici().id) => `#${[c, t.id, ...(vente ? ['commande'] : []), id].join('/')}`;
  /* ---------- les calques ---------- */
  const lieu = creerLieu(t), plats = el('div', 'plats'), canvas = el('canvas', 'en3d'), voile = el('div', `voile v-${t.passage}`); let plat = null; canvas.setAttribute('aria-label', 'Burger en 3D : glisser dessus le fait tourner');
  const poser = (m) => { place = m; lieu.placer(m, !enVol); plat?.placer(m); moteur?.placer(m); page.style.setProperty('--cy', `${m.cy}px`); };
  /* ---------- l'en-tête et les outils ---------- */
  const tete = el('header'), retour = el('a', 'rond', trait('<path d="M20 12H4.500M11 5l-7 7 7 7"/>')), enseigne = el('h1', 'enseigne'), inter = bouton('inter', `<i>${SAC}</i>`, () => { vente = !vente; if (!vente) finir(); location.replace(adresse()); }, 'Commander'); inter.setAttribute('role', 'switch'); retour.setAttribute('aria-label', 'Tous les styles'); enseigne.textContent = nomDe(t.nom); tete.append(retour, enseigne, inter); ajuster(enseigne, () => Math.min(innerWidth, 900) - 166, { mini: 10 });
  const outils = el('div', 'outils'), en3D = bouton('trois', `${CUBE}<b>3D</b>`, () => { regler3D(!trois.actif); basculer(); }, 'Vue 3D'), caddie = bouton('caddie', `${SAC}<b></b><span></span>`, () => panier.ouvrir());
  const couches = bouton('couches', '', () => { ouvert = !ouvert; if (ouvert && !trois.actif) { regler3D(true); basculer(); } etager(); }), prec = bouton('cote prec', G, () => suivre(-1), 'Burger précédent'), suiv = bouton('cote suiv', D, () => suivre(1), 'Burger suivant');
  /* ---------- la fiche ---------- */
  const fiche = el('section', 'fiche', '<h2 class="titre"></h2><p class="cout chiffre"></p><p class="avec"></p><div class="points" aria-hidden="true"></div><div class="duo"></div>'), [titre, cout, avec, points, duo] = [...fiche.children], poignee = bouton('poignee', '', () => menu.ouvrir(t.id), 'Voir toute la carte'); fiche.prepend(poignee); points.append(...TOUS.map(() => el('i')));
  const dire = el('p', 'vh'); dire.setAttribute('aria-live', 'polite'); const ajoutes = new Map(), ajouter = () => bouton('bouton', '', (e) => { volent = true; panier.ajouter(ici().id, sans, 1, plus); volent = false; const b = e.currentTarget, c = place.S * 1.08, de = { left: place.cx - c / 2, top: place.cy - c / 2, width: c, height: c }; envoler(page, (visible() && moteur.photo(c)) || fileUrl(`img/face/${ici().id}.webp`), de, caddie); b.textContent = 'Ajouté'; clearTimeout(ajoutes.get(b)); ajoutes.set(b, setTimeout(() => { ajoutes.delete(b); chiffrer(); }, 1300)); }), ajout1 = ajouter(), ajout2 = ajouter();
  duo.append(bouton('bouton vide', 'Personnaliser', () => composer(true)), ajout1);
  /* ---------- « Personnaliser » : un panneau à part, le burger reste sous les yeux ---------- */
  const perso = el('section', 'perso', '<header><h2 class="titre"></h2><p class="cout chiffre" aria-live="polite"></p></header><div class="defile"></div><div class="duo"></div>'), choix = perso.children[1], annuler = bouton('bouton vide', 'Annuler', () => composer(false)); perso.lastChild.append(annuler, ajout2); perso.inert = true; perso.setAttribute('aria-label', 'Personnaliser');
  function chiffrer() { const p = prix(prixDe(ici(), plus)); cout.textContent = perso.querySelector('.cout').textContent = p; for (const b of [ajout1, ajout2]) if (!ajoutes.has(b)) b.textContent = b === ajout1 ? `Ajouter` : `Ajouter, ${p}`; annuler.textContent = sans.length || plus.length ? 'Annuler' : 'Fermer'; }
  function garnirPerso() {
    const x = ici(), puce = (i, ajoute) => { const b = bouton('puce', `${PLUS}${OUI}<span>${majuscule(PIECES[i])}</span>${ajoute ? `<small>${prix(PRIX_PLUS[i])}</small>` : ''}`, () => { if (ajoute) plus = plus.includes(i) ? plus.filter((y) => y !== i) : [...plus, i]; else sans = sans.includes(i) ? sans.filter((y) => y !== i) : [...sans, i]; cocher(); chiffrer(); if (visible()) moteur.composer(sans, plus); }); b.dataset.ing = i; if (ajoute) b.dataset.plus = ''; return b; };
    const groupe = (mot, L, a) => { const f = el('fieldset', '', `<legend>${mot}</legend><div class="puces"></div>`); f.lastChild.append(...L.map((i) => puce(i, a))); return f; }, A = ajouts(x).map((s) => s.id), R = retirables(x); perso.querySelector('.titre').textContent = x.nom; choix.replaceChildren(...(R.length ? [groupe('Dans votre burger', R, false)] : []), ...(A.length ? [groupe(`Ajouter, ${MAX_PLUS} au maximum`, A, true)] : [])); choix.scrollTop = 0; cocher();
  }
  function cocher() { for (const b of choix.querySelectorAll('.puce')) { const i = b.dataset.ing, a = 'plus' in b.dataset, la = a ? plus.includes(i) : !sans.includes(i); b.setAttribute('aria-pressed', String(la)); b.classList.toggle('retiree', !a && !la); b.disabled = a && !la && plus.length >= MAX_PLUS; } }
  function composer(oui) { if (oui === compose || enVol) return; compose = oui; ligne?.progress(1); if (oui) { if (!trois.actif) { regler3D(true); basculer(); } garnirPerso(); ouvert = false; etager(); } else { sans = []; plus = []; if (visible()) moteur.composer(sans, plus); chiffrer(); } page.classList.toggle('compose', oui); perso.inert = !oui; fiche.inert = oui; mesurer(); if (oui) annuler.focus({ preventScroll: true }); }
  const finir = () => composer(false);
  /* ---------- la place du burger ---------- */
  const large = () => page.clientWidth >= 900;
  function cible() { const L = page.clientWidth, H = page.clientHeight, g = large();
    if (ouvert && visible()) { const { h, n } = moteur.couches(), reste = titre.offsetTop + titre.offsetHeight + 12, bas = g ? H - 20 : H - reste; if (!g) { page.style.setProperty('--bas', `${reste}px`); page.style.setProperty('--descend', `${fiche.offsetHeight - reste}px`); } const m = cadrerCouches(g ? L * 0.6 : L, g ? 112 : 100, bas - 6, h, n, 700); moteur.ecarter(true, m.ecart); return m; }
    if (g) return cadrer(L * 0.6, 84, H - 18, 700); const bas = H - (compose ? perso : fiche).offsetHeight, haut = compose ? 58 : t.id === 'motel' ? 92 : 76; page.style.setProperty('--bas', `${H - bas}px`); return cadrer(L, haut, bas); }
  /** La même hauteur de description pour tous : rien ne saute d'un burger à l'autre. */
  let egale = ''; function egaliser() { const cle = `${page.clientWidth}/${document.fonts.status}`; if (cle === egale) return; egale = cle; const ici = avec.textContent; avec.style.minHeight = '0'; let h = 0; for (const x of TOUS) { avec.textContent = texte(x); h = Math.max(h, avec.offsetHeight); } avec.textContent = ici; avec.style.minHeight = `${h}px`; }
  function mesurer(duree = 0.5) { if (!page.isConnected) return; egaliser(); tenirNom(); moteur?.taille(page.clientWidth, page.clientHeight); vol?.kill(); vol = null; const a = place, b = cible(); if (!duree || calme()) return poser(b); const q = { t: 0 }; vol = gsap.to(q, { t: 1, duration: duree, ease: 'power3.out', onUpdate: () => poser(entre(a, b, q.t)), onComplete: () => { vol = null; } }); }
  /* ---------- le texte ---------- */
  /** Un nom long tient sur sa ligne. */
  function tenirNom() { titre.style.fontSize = ''; if (titre.scrollWidth > titre.clientWidth + 1 && getComputedStyle(titre).whiteSpace === 'nowrap') titre.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(titre).fontSize) * titre.clientWidth / titre.scrollWidth * 0.98)}px`; }
  function ecrire(d = 0) { const x = ici(); titre.textContent = x.nom; if (page.isConnected) tenirNom(); avec.textContent = texte(x); [...points.children].forEach((i, n) => i.classList.toggle('ici', n === k)); chiffrer(); etager(); dire.textContent = `${x.nom}, ${prix(x.prix)}`; if (d && !calme()) gsap.fromTo([titre, cout, avec], { x: 34 * d, opacity: 0 }, { x: 0, opacity: 1, duration: 0.42, stagger: 0.05, delay: 0.16, ease: 'power3.out', clearProps: 'transform,opacity' }); history.replaceState(null, '', adresse()); if (page.isConnected) cible(); }
  function etager() { couches.hidden = ici().type !== 'burger'; duo.firstChild.hidden = !retirables(ici()).length && !ajouts(ici()).length; couches.textContent = ouvert ? 'Refermer' : 'Voir les couches'; const change = page.classList.contains('eclate') !== ouvert; page.classList.toggle('eclate', ouvert); if (visible()) moteur.ecarter(ouvert); if (change && page.isConnected && plat) mesurer(); }
  /* ---------- la 3D : elle prend la place de la photo, au pixel près ---------- */
  const visible = () => page.classList.contains('en-3d') && !!moteur && !moteur.mort, montrerPhoto = () => page.classList.remove('en-3d');
  async function basculer() {
    en3D.setAttribute('aria-pressed', String(trois.actif)); if (!trois.actif) { ouvert = false; etager(); if (compose) finir(); ligne?.progress(1); page.classList.remove('charge'); return montrerPhoto(); } const x = ici(); page.classList.add('charge');
    try { attente ??= import('./scene3d.js').then((m) => m.creerScene3D({ canvas, style: t, perdu: () => { moteur = attente = null; montrerPhoto(); const n = canvas.cloneNode(); canvas.replaceWith(n); page.classList.add('sans-3d'); } })); const m = await attente; if (!vivant) return m.jeter(); moteur = m; moteur.taille(page.clientWidth, page.clientHeight); await moteur.lire(x.id); while (ligne || vol || enVol) await new Promise((f) => { setTimeout(f, 40); }); /* rien de lourd pendant un passage */ if (!vivant || ici() !== x || !trois.actif || visible()) return; moteur.placer(place); if (!await moteur.montrer(x.id) || ici() !== x) return; moteur.composer(sans, plus); page.classList.add('en-3d'); page.classList.remove('charge'); if (retard) { moteur.prendre(); moteur.tourner(Math.max(-220, Math.min(220, retard)), 0); if (!prise) moteur.lacher(false); retard = 0; } if (ouvert) mesurer(); voisins(); } catch (e) { console.warn('3D indisponible :', e.message); page.classList.add('sans-3d'); }
  }
  async function voisins() { const x = ici(); for (const d of [1, -1]) { await new Promise((f) => { setTimeout(f, 500); }); if (!vivant || !moteur || ici() !== x) return; const v = TOUS[(k + d + N) % N]; new Image().src = photoDe(t, v.id); await moteur.lire(v.id).catch(() => {}); } }
  /* ---------- d'un burger à l'autre ---------- */
  function changer(n, d, photoEnVol = false) {
    if (n === k && plat) return; ligne?.progress(1); if (compose) finir(); vol?.progress(1); const avant = plat, vu3D = visible(); k = n; ouvert = false; sans = []; plus = []; const x = ici(), suivant = creerPlat(t, x.id); suivant.placer(place);
    if (vu3D && avant) { const im = moteur.figer(); im.className = 'fige'; avant.el.replaceChildren(im); } montrerPhoto(); plats.append(suivant.el); plat = suivant; ecrire(d); if (!avant) return basculer();
    if (photoEnVol) { avant.el.remove(); return; } ligne = passer(t.passage, { page, sort: avant.el, entre: suivant.el, voile, d: d || 1, m: place }, () => { avant.el.remove(); ligne = null; mesurer(); basculer(); });
  }
  const suivre = (d) => { if (enVol || compose) return; changer((k + d + N) % N, d); };
  /** Depuis la carte : la photo touchée grandit jusqu'à la scène. */
  function venir(x, rect) { const n = TOUS.indexOf(x); if (n === k || enVol) return; if (calme()) return changer(n, 1); changer(n, 0, true); enVol = true; const b = cible(), S0 = rect.width / 0.8, a = { S: S0, cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2 + 0.03 * S0 }; plat.el.classList.add('devant'); lieu.placer(b); const q = { t: 0 }; plat.placer(a); page.style.setProperty('--cy', `${b.cy}px`);
    gsap.to(q, { t: 1, duration: 0.62, ease: 'power3.inOut', onUpdate: () => plat.placer(entre(a, b, q.t)), onComplete: () => { plat.el.classList.remove('devant'); enVol = false; poser(b); basculer(); } }); }
  const menu = creerMenu({ hote: page, reduit: calme(), familles: CARTES[c], regimeDe, vignette: (e, r) => { e.innerHTML = vignette(r); }, texte, prix: (r) => prix(r.prix), choisir: venir, brancher: (rangee, r) => { rangee.append(bouton('bouton', '', (e) => { volent = true; panier.ajouter(r.id); volent = false; if (!calme()) gsap.fromTo(e.currentTarget, { scale: 0.8 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' }); envoler(page, fileUrl(`img/face/${r.id}.webp`), rangee.parentElement.querySelector('.plat').getBoundingClientRect(), caddie2); }, `Ajouter ${r.nom}`)); },
    socle: () => (large() || compose || ouvert ? null : { haut: fiche.getBoundingClientRect().top - page.getBoundingClientRect().top, marge: 0, bouger(dy, p) { fiche.style.translate = p ? `0 ${dy.toFixed(1)}px` : ''; fiche.style.opacity = p > 0.06 ? 0 : ''; } }) }); menu.bouton.onclick = () => menu.ouvrir(t.id); const caddie2 = bouton('caddie', caddie.innerHTML, () => panier.ouvrir()); menu.tete.lastChild.before(caddie2); outils.append(en3D, caddie, menu.bouton);
  /* ---------- le panier ---------- */
  let dernier = panier.compte(); const compter = () => { const m = panier.compte(); for (const s of [caddie, caddie2]) { s.hidden = !m; s.querySelector('b').textContent = m; s.querySelector('span').textContent = prix(panier.sous()); s.setAttribute('aria-label', `Voir le panier, ${nombre(m)}, ${prix(panier.sous())}`); if (m > dernier && !volent) rebondir(s); } dernier = m; }, oublier = panier.suivre(compter);
  page.append(lieu.el, plats, canvas, voile, tete, outils, prec, suiv, couches, fiche, perso, menu.el, dire, panier.el); compter(); en3D.setAttribute('aria-pressed', String(trois.actif));
  /* ---------- les gestes ---------- */
  // En 3D, tout ce qui est au-dessus de la fiche fait tourner le burger. S'il n'est pas encore prêt, le geste est retenu et lui est donné dès qu'il l'est : il ne passe jamais au suivant par erreur.
  const manipulable = () => trois.actif && !page.classList.contains('sans-3d'), surScene = (e) => { const r = (compose ? perso : fiche).getBoundingClientRect(); return large() ? e.clientX < r.left : e.clientY < r.top; };
  let geste = null; const tenir = (e) => { try { page.setPointerCapture(e.pointerId); } catch { /* déjà parti */ } }, doigts = new Map(), ecartes = () => { const [a, b] = [...doigts.values()]; return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); };
  page.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || enVol || geste || doigts.size > 1 || e.target.closest('button:not(.poignee), a, dialog, .menu, .perso')) return;
    if (surScene(e) && manipulable()) { doigts.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); prise = { pince: doigts.size > 1 || !!prise?.pince, ecart: doigts.size > 1 ? ecartes() : 0, zoom: moteur?.zoom ?? 1 }; retard = 0; tenir(e); if (visible()) moteur.prendre(); return; } // un doigt le tourne, deux doigts l'approchent
    if (!compose && !doigts.size) geste = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  page.addEventListener('pointermove', (e) => {
    const q = doigts.get(e.pointerId); if (q) { const dx = e.clientX - q.x, dy = e.clientY - q.y, dt = Math.max(1, e.timeStamp - q.t); Object.assign(q, { x: e.clientX, y: e.clientY, t: e.timeStamp }); if (doigts.size > 1) { if (visible()) moteur.zoomer(prise.zoom * ecartes() / prise.ecart); } else if (visible()) moteur.tourner(dx, dy, dt); else retard += dx; return; }
    if (!geste || e.pointerId !== geste.id) return; if (geste.menu) return menu.suivre(e); const dx = e.clientX - geste.x, dy = e.clientY - geste.y; if (dy < -9 && -dy > Math.abs(dx) && !ouvert) { geste.menu = true; tenir(e); menu.saisir(e, t.id); }
  });
  for (const f of ['pointerup', 'pointercancel']) page.addEventListener(f, (e) => {
    const q = doigts.get(e.pointerId); if (q) { doigts.delete(e.pointerId); if (doigts.size) return; const vif = e.timeStamp - q.t < 80 && !prise.pince; prise = null; if (visible()) moteur.lacher(vif); return; }
    if (!geste || e.pointerId !== geste.id) return; const g = geste; geste = null; if (g.menu) return menu.lacher(e); const dx = e.clientX - g.x; if (f === 'pointerup' && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(e.clientY - g.y)) suivre(dx < 0 ? 1 : -1);
  });
  page.addEventListener('wheel', (e) => { if (visible() && surScene(e) && !e.target.closest('.menu, .perso, dialog')) return moteur.zoomer(Math.max(1, moteur.zoom * Math.exp(-e.deltaY * 0.0015))); if (!menu.ouvert && !compose && !panier.el.open && !e.target.closest('.menu, .defile') && e.deltaY > 24) menu.ouvrir(t.id); }, { passive: true }); const surTaille = () => mesurer(0); addEventListener('resize', surTaille);

  return {
    el: page,
    /** vente : le mode commande ; id : le burger ; depuis : { rect, m }, la bande de l'accueil et la place du burger dedans, d'où tout s'ouvre. */
    aller({ vente: v, id, carte, depuis }) {
      const premier = !plat, change = v !== page.classList.contains('vente'); vente = v; page.classList.toggle('vente', v); inter.setAttribute('aria-checked', String(v)); retour.href = v ? `#${c}/commande` : `#${c}`; document.title = `${nomDe(t.nom)} | Cartes 3D`; const p = trouver(c, id ?? t.vitrine) ?? TOUS[0], n = TOUS.indexOf(p); if (premier || n !== k) changer(n, 0); else ecrire(); if (!premier) { if (change) mesurer(); return; }
      if (!depuis || calme()) { mesurer(0); } else { enVol = true; const { rect: r, m } = depuis, L = page.clientWidth, H = page.clientHeight, b = cible(), q = { t: 0 }, bord = (u) => `inset(${r.top * (1 - u)}px ${(L - r.right) * (1 - u)}px ${(H - r.bottom) * (1 - u)}px ${r.left * (1 - u)}px)`; poser(m); page.style.clipPath = bord(0); page.classList.add('entre'); requestAnimationFrame(() => page.classList.remove('entre'));
        gsap.to(q, { t: 1, duration: 0.72, ease: 'power3.inOut', onUpdate: () => { page.style.clipPath = bord(q.t); poser(entre(m, b, q.t)); }, onComplete: () => { page.style.clipPath = ''; enVol = false; mesurer(0); } }); }
      if (carte) menu.ouvrir(t.id);
    },
    /** Tout se replie dans la bande de l'accueil. */
    sortir(rect, m) { if (calme() || !rect) return Promise.resolve(); enVol = true; menu.fermer(false); ligne?.progress(1); vol?.kill(); ouvert = false; montrerPhoto(); page.classList.add('sort'); const a = place, L = page.clientWidth, H = page.clientHeight, q = { t: 0 }; return new Promise((f) => { gsap.to(q, { t: 1, duration: 0.5, ease: 'power3.inOut', onUpdate: () => { const u = q.t; page.style.clipPath = `inset(${rect.top * u}px ${(L - rect.right) * u}px ${(H - rect.bottom) * u}px ${rect.left * u}px)`; poser(entre(a, m, u)); }, onComplete: f }); }); },
    get burger() { return ici().id; },
    touche(e) { if (panier.el.open || e.target.closest?.('input')) return; if (menu.ouvert) { if (e.key === 'Escape') menu.fermer(); return; } if (e.key === 'Escape') { if (compose) finir(); else location.hash = retour.getAttribute('href'); } else if (e.key === 'ArrowRight') suivre(1); else if (e.key === 'ArrowLeft') suivre(-1); },
    jeter() { vivant = false; ligne?.kill(); vol?.kill(); oublier(); removeEventListener('resize', surTaille); moteur?.jeter(); moteur = null; if (panier.el.open) panier.el.close(); page.remove(); },
    get moteur() { return moteur; }, poser,
  };
}
