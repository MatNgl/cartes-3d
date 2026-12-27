// Les cuisines en préparation. #burger, #galette : les ambiances proposées ; #burger/drivein : une ambiance en grand, avec ses produits ; #poke : pour plus tard.
// ?choisir ajoute de quoi retenir cinq ambiances et envoyer son choix ; sans ce mot, la page se montre telle quelle.
import '@fontsource-variable/hanken-grotesk/wght.css';
import './cuisine.css';
import './themes.css';
import { creerCuisines } from '../commun/cuisines.js';
import { ajuster, nomDe } from '../commun/resto.js';
import { CARTES, CUISINES, prix, texte } from './donnees.js';
import { dessiner } from './croquis.js';
import { THEMES } from './themes.js';

const app = document.getElementById('app'), CHOISIR = new URLSearchParams(location.search).has('choisir'), MAX = 5;
const el = (nom, cls = '', dedans = '') => { const e = document.createElement(nom); if (cls) e.className = cls; e.innerHTML = dedans; return e; }, trait = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const garder = { lire: (c) => { try { return JSON.parse(localStorage.getItem(`cartes-3d/choix/${c}`)) ?? []; } catch { return []; } }, ecrire: (c, v) => { try { localStorage.setItem(`cartes-3d/choix/${c}`, JSON.stringify(v)); } catch { /* navigation privée */ } } };
const VEDETTE = { burger: 'classic_cheese', galette: 'complete' };

function cocher(c, id, apres) { // retenir une ambiance, cinq au plus ; le numéro dit l'ordre
  const b = el('button', 'cocher'); b.type = 'button'; const peindre = () => { const k = garder.lire(c).indexOf(id); b.setAttribute('aria-pressed', String(k >= 0)); b.textContent = k >= 0 ? String(k + 1) : '+'; b.setAttribute('aria-label', k >= 0 ? `Retenue en numéro ${k + 1}, retirer` : 'Retenir cette ambiance'); }; peindre();
  b.onclick = () => { const L = garder.lire(c), k = L.indexOf(id); if (k >= 0) L.splice(k, 1); else if (L.length < MAX) L.push(id); else return; garder.ecrire(c, L); apres(); }; b.peindre = peindre; return b;
}
function liste(c) {
  const { nom } = CUISINES.find((x) => x.id === c), T = THEMES[c], page = el('div', 'page'), corps = el('main', 'defile'); document.title = `${nom} | Cartes 3D`;
  corps.append(el('header', 'intro', `<h1>${nom}, en préparation</h1><p>${CHOISIR ? `Touchez une ambiance pour l’ouvrir, « + » pour la retenir. ${MAX} au plus.` : 'Voici les ambiances à l’étude. Les croquis laisseront la place aux plats en 3D.'}</p>`));
  const boutons = [], pied = el('footer', 'pied-choix', '<p></p><button type="button">Envoyer</button>'), [mot, envoyer] = pied.children; pied.hidden = !CHOISIR;
  const suivre = () => { boutons.forEach((b) => b.peindre()); const n = garder.lire(c).length; mot.textContent = n ? `${n} sur ${MAX} retenue${n > 1 ? 's' : ''}` : 'Aucune ambiance retenue'; envoyer.disabled = !n; };
  envoyer.onclick = async () => { const t = `${nom}, mes ambiances : ${garder.lire(c).map((id, i) => `${i + 1}. ${T.find((x) => x.id === id)?.nom}`).join(', ')}`; if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(t); mot.textContent = 'Copié, collez-le dans la conversation'; } catch { mot.textContent = t; } };
  T.forEach((t) => {
    const boite = el('div', 'choix-bande'), a = el('a', `bande t-${t.id}`, `<span class="decor">${t.decor()}</span>`), n = el('span', 'nom'); a.href = `#${c}/${t.id}`; n.textContent = nomDe(t.nom); a.append(n); a.insertAdjacentHTML('beforeend', dessiner(CARTES[c][0].produits.find((p) => p.id === VEDETTE[c]))); if (t.existant) a.append(el('em', '', 'Reprend un style existant')); ajuster(n, () => a.clientWidth * 0.52, { haut: () => a.clientHeight * 0.8, mini: 14 }); boite.append(a);
    if (CHOISIR) { const b = cocher(c, t.id, suivre); boutons.push(b); boite.append(b); } corps.append(boite); t.police().catch(() => {});
  });
  page.append(creerCuisines({ base: './', ici: c }), corps, pied); app.replaceChildren(page); suivre();
}
function theme(c, t) {
  const carte = CARTES[c], page = el('div', `theme t-${t.id}`, `<span class="decor">${t.decor()}</span>`), tete = el('header'), nom = el('h1', 'nom'), retour = el('a', 'rond', trait('M20 12H4.500M11 5l-7 7 7 7')); let f = 0, k = 0, ouvert = false;
  retour.href = `#${c}`; retour.setAttribute('aria-label', 'Toutes les ambiances'); nom.textContent = nomDe(t.nom); document.title = `${nomDe(t.nom)} | Cartes 3D`; tete.append(retour, nom); if (CHOISIR) { const b = cocher(c, t.id, () => b.peindre()); b.style.position = 'static'; tete.append(b); } ajuster(nom, () => innerWidth - 140, { mini: 14 });
  const nav = el('nav', 'familles'), scene = el('div', 'scene'), fiche = el('section', 'fiche', '<div><h2></h2><b></b></div><p></p><div class="pas"><button type="button" aria-label="Précédent"></button><span></span><button type="button" aria-label="Suivant"></button></div>'), [h2, cout, p, pas] = [fiche.querySelector('h2'), fiche.querySelector('b'), fiche.querySelector('p'), fiche.querySelector('.pas')], [av, compte, ap] = pas.children; av.innerHTML = trait('M15 5l-7 7 7 7'); ap.innerHTML = trait('M9 5l7 7-7 7');
  nav.setAttribute('aria-label', 'Familles'); carte.forEach((x, i) => { const b = el('button', '', x.nom); b.type = 'button'; b.onclick = () => { f = i; k = 0; ouvert = false; montrer(1); }; nav.append(b); });
  function montrer(sens = 0) {
    const L = carte[f].produits, x = L[k], empile = x.type === 'burger'; [...nav.children].forEach((b, i) => { if (i === f) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    scene.classList.toggle('ouvert', ouvert); if (sens !== null) { scene.innerHTML = dessiner(x); const s = scene.firstElementChild; if (sens) { s.classList.add('entre'); s.style.setProperty('--de', sens > 0 ? '70%' : '-70%'); } scene.append(el('span', 'croquis-note', 'Croquis')); if (x.type !== 'simple') { const b = el('button', 'couches'); b.type = 'button'; b.onclick = () => { ouvert = !ouvert; montrer(null); }; scene.append(b); } }
    const b = scene.querySelector('.couches'); if (b) b.textContent = empile ? (ouvert ? 'Refermer' : 'Voir les couches') : ouvert ? 'Replier' : 'Ouvrir'; h2.textContent = x.nom; cout.textContent = prix(x.prix); p.textContent = texte(x); compte.textContent = `${k + 1} sur ${L.length}`;
  }
  const aller = (d) => { const L = carte[f].produits; k = (k + d + L.length) % L.length; ouvert = false; montrer(d); }; av.onclick = () => aller(-1); ap.onclick = () => aller(1);
  let x0 = null; page.addEventListener('pointerdown', (e) => { x0 = e.target.closest('button, a') ? null : e.clientX; }); page.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 45) aller(e.clientX < x0 ? 1 : -1); x0 = null; });
  page.append(tete, nav, scene, fiche); app.replaceChildren(page); t.police().catch(() => {}); montrer(); touches = (e) => { if (e.key === 'ArrowRight') aller(1); else if (e.key === 'ArrowLeft') aller(-1); else if (e.key === 'Escape') location.hash = c; };
}
function poke() { const page = el('div', 'page'); document.title = 'Poké | Cartes 3D'; page.append(creerCuisines({ base: './', ici: 'poke' }), el('main', 'bientot', `${dessiner({ type: 'simple', dessin: 'bol' })}<h1>Le poké arrive</h1><p>Un bol à composer soi-même, ingrédient par ingrédient. Il vient après les burgers et les galettes.</p>`)); app.replaceChildren(page); }

let touches = null; addEventListener('keydown', (e) => touches?.(e)); const defile = {};
function router() { const avant = app.querySelector('.defile'); if (avant) defile[ici] = avant.scrollTop; touches = null; const [c, t] = location.hash.slice(1).split('/'), th = THEMES[c]?.find((x) => x.id === t); ici = c; if (c === 'poke') return poke(); if (th) return theme(c, th); liste(THEMES[c] ? c : 'burger'); const d = app.querySelector('.defile'); if (d) d.scrollTop = defile[ici] ?? 0; }
let ici = ''; addEventListener('hashchange', router); router();
