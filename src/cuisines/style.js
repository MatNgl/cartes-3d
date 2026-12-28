// Un style : la carte (un plat à la fois, en grand) et la commande (la liste, puis le plat ouvert avec ses ingrédients). Les deux partagent la même scène : le plat passe de l'une à l'autre sans disparaître.
import { SAC } from '../commun/accueil.js';
import { ajuster, nomDe } from '../commun/resto.js';
import { MAX } from '../commun/prix.js';
import { fileUrl } from '../data/files.js';
import { ajouts, CARTES, livre, MAX_PLUS, PIECES, prix, PRIX_PLUS, prixDe, retirables, texte, trouver } from './donnees.js';
import { dessiner, retirer } from './croquis.js';
import { creerPanier, nombre } from './panier.js';
import { calme, gsap, passer } from './passages.js';

const el = (nom, cls = '', dedans = '') => { const e = document.createElement(nom); if (cls) e.className = cls; e.innerHTML = dedans; return e; }, trait = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, bouton = (cls, dedans, fait, dit) => { const b = el('button', cls, dedans); b.type = 'button'; b.onclick = fait; if (dit) b.setAttribute('aria-label', dit); return b; };
export const vignette = (p, sans) => (livre(p) ? `<img src="${fileUrl(`img/${p.type === 'burger' || p.type === 'simple' ? 'face' : 'dessus'}/${p.id}.webp`)}" alt="" loading="lazy">` : dessiner(p, sans));
const G = trait('M15 5l-7 7 7 7'), D = trait('M9 5l7 7-7 7');

/** La photo qui attend la 3D : prise sous le même angle qu'elle. */
const photo = (p) => `<img class="photo" src="${fileUrl(`img/${p.type === 'burger' || p.type === 'simple' ? 'face/' : ''}${p.id}.webp`)}" alt="">`;

export function creerStyle(c, t) {
  const carte = CARTES[c], page = el('div', `theme t-${t.id}`, `<span class="decor">${t.decor()}</span>`), panier = creerPanier(c, vignette); let f = 0, k = 0, mode = '', ouvert = false, sans = [], plus = [], enPlus = false, n = 1, ligne = null, vivant = true, moteur = null, sansModele = false;
  const ici = () => carte[f].produits[k], aller = (h) => { location.hash = h; }, adresse = (...x) => `#${[c, t.id, ...x].join('/')}`;
  /* ---------- l'en-tête ---------- */
  const tete = el('header'), retour = el('a', 'rond', trait('M20 12H4.500M11 5l-7 7 7 7')), enseigne = el('h1', 'enseigne'), inter = bouton('inter', `<i>${SAC}</i>`, () => aller(mode === 'carte' ? adresse('commande') : adresse(ici().id)), 'Commander'); inter.setAttribute('role', 'switch'); enseigne.textContent = nomDe(t.nom); tete.append(retour, enseigne, inter); ajuster(enseigne, () => Math.min(innerWidth, 900) - 166, { mini: 10 });
  const nav = el('nav', 'familles'); nav.setAttribute('aria-label', 'Familles'); carte.forEach((x, i) => { const b = bouton('', x.nom, () => { if (mode === 'liste') { const s = liste.children[i]; liste.scrollTo({ top: s.offsetTop - 8, behavior: calme() ? 'auto' : 'smooth' }); } else if (i !== f) changer(i, 0, 1); }); nav.append(b); });
  const marquer = (i) => [...nav.children].forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  /* ---------- la scène ---------- */
  const scene = el('div', 'scene'), voile = el('div', `voile v-${t.passage}`), note = el('span', 'croquis-note', 'Croquis'), couches = bouton('couches', '', () => { ouvert = !ouvert; ouvrir(); }); let plat = null; scene.append(voile, note, couches);
  const fiche = el('section', 'fiche', '<div class="fiche__t"><h2></h2><b class="prix"></b></div><p class="fiche__p"></p><div class="onglets" role="tablist" aria-label="Personnaliser"></div><div class="ingredients" role="group"></div><div class="pas"></div><div class="achat"></div>'), [h2, cout, dit, onglets, ing, pas, achat] = ['h2', '.prix', '.fiche__p', '.onglets', '.ingredients', '.pas', '.achat'].map((s) => fiche.querySelector(s));
  const compteur = el('span'); pas.append(bouton('', G, () => suivre(-1), 'Précédent'), compteur, bouton('', D, () => suivre(1), 'Suivant'));
  const combien = el('output'), moins = bouton('', '−', () => { n = Math.max(1, n - 1); acheter(); }, 'Un de moins'), encore = bouton('', '+', () => { n = Math.min(MAX, n + 1); acheter(); }, 'Un de plus'), quantite = el('div', 'quantite'), ajout = bouton('fort', '', () => { panier.ajouter(ici().id, sans, n, plus); ajout.textContent = 'Ajouté au panier'; ajout.classList.add('fait'); setTimeout(() => { ajout.classList.remove('fait'); if (vivant) acheter(); }, 1300); }); quantite.append(moins, combien, encore); achat.append(quantite, ajout);
  const acheter = () => { combien.textContent = n; moins.disabled = n < 2; encore.disabled = n >= MAX; cout.textContent = prix(prixDe(ici(), plus)); if (!ajout.classList.contains('fait')) ajout.textContent = `Ajouter, ${prix(prixDe(ici(), plus) * n)}`; };
  function ouvrir() { const x = ici(), P = x.type === 'burger'; plat?.classList.toggle('ouvert', ouvert); if (moteur && plat?.contains(moteur.canvas)) moteur.ecarter(ouvert && P); couches.textContent = P ? (ouvert ? 'Refermer' : 'Voir les couches') : ouvert ? 'Replier' : 'Ouvrir'; }
  /** Retirer, ajouter : un onglet pour chacun s'il y a les deux. Le plat change aussitôt. */
  function personnaliser() {
    const x = ici(), R = retirables(x), A = ajouts(x), choisi = (i) => (enPlus ? plus.includes(i) : !sans.includes(i)), nom = (i) => PIECES[i][0].toUpperCase() + PIECES[i].slice(1);
    onglets.hidden = !A.length; onglets.replaceChildren(...(A.length ? [[false, 'Retirer', sans.length], [true, 'Ajouter', plus.length]] : []).map(([o, mot, k]) => { const b = bouton('', k ? `${mot} <i>${k}</i>` : mot, () => { enPlus = o; personnaliser(); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(o === enPlus)); return b; })); ing.setAttribute('aria-label', enPlus ? 'Ajouter un ingrédient' : 'Retirer un ingrédient');
    ing.replaceChildren(...(enPlus ? A.map((s) => s.id) : R).map((i) => { const b = bouton('', enPlus ? `${nom(i)} <span>${prix(PRIX_PLUS[i])}</span>` : nom(i), () => {
      if (enPlus) plus = plus.includes(i) ? plus.filter((y) => y !== i) : [...plus, i]; else sans = sans.includes(i) ? sans.filter((y) => y !== i) : [...sans, i]; const f = [...ing.children].indexOf(b);
      if (x.type !== 'burger' && !ouvert) { ouvert = true; ouvrir(); } const s = plat.querySelector('svg.croquis'); if (s) retirer(s, x, sans); if (moteur && plat.contains(moteur.canvas)) moteur.composer(sans, plus); personnaliser(); acheter(); ing.children[f].focus({ preventScroll: true });
    }); b.setAttribute('aria-pressed', String(choisi(i))); b.classList.toggle('en-plus', enPlus); b.disabled = enPlus && !choisi(i) && plus.length >= MAX_PLUS; return b; }));
  }
  function ecrire() {
    const x = ici(); h2.textContent = x.nom; dit.textContent = texte(x); compteur.textContent = `${k + 1} sur ${carte[f].produits.length}`; const en3d = livre(x) && !sansModele; note.hidden = en3d; couches.hidden = x.type === 'simple' || (en3d && x.type !== 'burger'); if (mode === 'carte') marquer(f);
personnaliser(); acheter(); ouvrir();
  }
  function garnir(boite, x) { // le croquis tout de suite ; la 3D prend sa place si la banque a livré le plat
    if (!livre(x) || sansModele) { boite.innerHTML = dessiner(x, sans); return; } boite.innerHTML = photo(x);
    (async () => { try { moteur ??= await (await import('./scene3d.js')).creerScene3D({ perdu: () => { moteur = null; if (vivant && plat) { plat.innerHTML = photo(ici()); plat.classList.remove('a3d'); } } }); if (!vivant) { moteur?.jeter(); return; } await moteur.lire(x.id); while (ligne) await new Promise((f) => { setTimeout(f, 50); }); /* rien de lourd pendant un passage */ if (!vivant || boite !== plat) return; boite.append(moteur.canvas); if (!await moteur.montrer(x, sans, boite.querySelector('.photo')) || boite !== plat) return; moteur.composer(sans, plus); boite.classList.add('a3d'); if (ouvert) moteur.ecarter(true); } catch (e) { console.warn('3D indisponible :', e.message); } })();
  }
  function changer(nf, nk, d) {
    ligne?.progress(1); const sort = plat; if (sort && moteur && sort.contains(moteur.canvas)) { const im = moteur.figer(); sort.replaceChildren(im); } f = nf; k = nk; ouvert = false; sans = []; plus = []; enPlus = false; n = 1; plat = el('div', 'plat'); garnir(plat, ici()); scene.insertBefore(plat, voile); ecrire(); if (mode === 'carte' || mode === 'fiche') history.replaceState(null, '', mode === 'carte' ? adresse(ici().id) : adresse('commande', ici().id));
    if (!sort) return; if (!d) { sort.remove(); return; } ligne = passer(t.passage, { page, sort, entre: plat, voile, d }, () => { sort.remove(); ligne = null; }); if (!calme()) gsap.fromTo([h2, cout, dit], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, stagger: 0.05, delay: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
  }
  const suivre = (d) => { const L = carte[f].produits.length; if (L > 1) changer(f, (k + d + L) % L, d); };
  let x0 = null; page.addEventListener('pointerdown', (e) => { x0 = mode === 'liste' || e.target.closest('button, a, dialog, canvas') ? null : [e.clientX, e.clientY]; }); page.addEventListener('pointerup', (e) => { if (x0 && Math.abs(e.clientX - x0[0]) > 45 && Math.abs(e.clientX - x0[0]) > Math.abs(e.clientY - x0[1])) suivre(e.clientX < x0[0] ? 1 : -1); x0 = null; }); page.addEventListener('pointercancel', () => { x0 = null; });
  /* ---------- la commande ---------- */
  const liste = el('main', 'liste'); carte.forEach((x) => { const s = el('section', '', `<h2>${x.nom}</h2>`), u = el('ul'); for (const p of x.produits) { const li = el('li'), a = el('a', 'ligne', `<span class="mini">${vignette(p)}</span><span><b></b><small></small><i>${prix(p.prix)}</i></span>`); li.dataset.id = p.id; a.href = adresse('commande', p.id); a.querySelector('b').textContent = p.nom; a.querySelector('small').textContent = texte(p); li.append(a, bouton('plus', '+', (e) => { panier.ajouter(p.id); if (!calme()) gsap.fromTo(e.currentTarget, { scale: 0.8 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' }); }, `Ajouter ${p.nom}`)); u.append(li); } s.append(u); liste.append(s); });
  liste.addEventListener('scroll', () => { const S = [...liste.children]; let i = S.findLastIndex((s) => s.offsetTop <= liste.scrollTop + 90); if (liste.scrollTop + liste.clientHeight >= liste.scrollHeight - 4) i = S.length - 1; marquer(Math.max(0, i)); }, { passive: true });
  const caddie = bouton('caddie', `${SAC}<b></b><span></span>`, () => panier.ouvrir()); let dernier = panier.compte();
  const compter = () => { const m = panier.compte(); caddie.hidden = !m; page.classList.toggle('a-panier', m > 0); caddie.querySelector('b').textContent = m; caddie.querySelector('span').textContent = prix(panier.sous()); caddie.setAttribute('aria-label', `Voir le panier, ${nombre(m)}, ${prix(panier.sous())}`); if (m > dernier && !calme()) gsap.fromTo(caddie, { scale: 1.1 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' }); dernier = m; }; const oublier = panier.suivre(compter);
  page.append(tete, nav, scene, fiche, liste, caddie, panier.el); compter();

  /** Un plat glisse de sa ligne jusqu'à la scène, et retour : on ne le perd jamais de vue. */
  const miniDe = (id) => liste.querySelector(`[data-id="${id}"] .mini`), cadre = (e) => (e?.querySelector('svg.croquis, img, canvas') ?? e)?.getBoundingClientRect();
  function voler(de, a, quoi, fin) { gsap.fromTo(quoi, { x: de.left + de.width / 2 - a.left - a.width / 2, y: de.top + de.height / 2 - a.top - a.height / 2, scale: de.height / a.height }, { x: 0, y: 0, scale: 1, duration: 0.52, ease: 'power3.out', clearProps: 'transform', onComplete: fin }); }
  return {
    el: page,
    /** m : carte, liste ou fiche ; id : le produit. */
    aller(m, id) {
      const avant = mode, p = id && trouver(c, id); if (m === 'fiche' && !p) m = 'liste'; const de = m === 'fiche' && avant === 'liste' ? cadre(miniDe(id)) : m === 'liste' && avant === 'fiche' ? cadre(plat) : null, partant = m === 'liste' && avant === 'fiche' ? ici().id : null; ligne?.progress(1);
      mode = m; page.classList.remove('m-carte', 'm-liste', 'm-fiche'); page.classList.add(`m-${m}`); inter.setAttribute('aria-checked', String(m !== 'carte')); retour.href = m === 'fiche' ? adresse('commande') : m === 'liste' ? `#${c}/commande` : `#${c}`; retour.setAttribute('aria-label', m === 'fiche' ? 'Revenir à la liste' : 'Tous les styles'); document.title = `${nomDe(t.nom)} | Cartes 3D`;
      if (p) { const nf = carte.findIndex((x) => x.produits.includes(p)), nk = carte[nf].produits.indexOf(p); if (!plat || nf !== f || nk !== k || m === 'fiche') changer(nf, nk, 0); else ecrire(); } else if (!plat) changer(0, 0, 0); else ecrire(); if (m === 'liste') marquer(0);
      if (!de || calme()) return;
      if (m === 'fiche') { voler(de, cadre(plat), plat); gsap.fromTo(fiche, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform,opacity' }); }
      else { const li = miniDe(partant); li.scrollIntoView({ block: 'nearest' }); const a = cadre(li), copie = li.firstElementChild.cloneNode(true); copie.classList.add('vole'); Object.assign(copie.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` }); page.append(copie); li.style.visibility = 'hidden'; voler(de, a, copie, () => { copie.remove(); li.style.visibility = ''; }); gsap.fromTo(liste, { opacity: 0 }, { opacity: 1, duration: 0.3, clearProps: 'opacity' }); }
    },
    touche(e) { if (panier.el.open || e.target.closest?.('input')) return; if (e.key === 'Escape') aller(retour.getAttribute('href')); else if (mode !== 'liste') { if (e.key === 'ArrowRight') suivre(1); if (e.key === 'ArrowLeft') suivre(-1); } },
    jeter() { vivant = false; ligne?.kill(); oublier(); moteur?.jeter(); moteur = null; if (panier.el.open) panier.el.close(); },
  };
}
