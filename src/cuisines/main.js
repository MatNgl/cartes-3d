// Les cuisines hors Italie. #burger, #galette : leurs styles ; #burger/commande : les mêmes, pour commander ; #burger/motel : un style (style.js) ; #burger/motel/commande : sa commande ; #poke : pour plus tard.
import '@fontsource-variable/hanken-grotesk/wght.css';
import '../commun/accueil.css';
import './cuisine.css';
import './themes.css';
import { creerCuisines } from '../commun/cuisines.js';
import { creerCommande, creerNom } from '../commun/accueil.js';
import { ajuster, nomDe } from '../commun/resto.js';
import { CUISINES, produits } from './donnees.js';
import { dessiner } from './croquis.js';
import { creerStyle, vignette } from './style.js';
import { THEMES } from './themes.js';

const app = document.getElementById('app'); let style = null, ou = '', redire = () => {}; const champ = creerNom(() => redire());
const el = (n, cls = '', dedans = '') => { const e = document.createElement(n); if (cls) e.className = cls; e.innerHTML = dedans; return e; };
const VEDETTES = { burger: ['classic_cheese', 'bacon_bbq', 'double_smash', 'montagnard'], galette: ['complete', 'oceane', 'savoyarde', 'caramel', 'chevre_miel', 'choco_banane'] };
function barre(c, changer) { const b = el('header', 'barre barre--seule'); b.append(creerCuisines({ base: './', ici: c })); if (!changer) return b; const i = creerCommande(changer); b.append(i.el); b.peindre = i.peindre; return b; }
function accueil(c, commander) {
  const noms = [], titre = CUISINES.find((x) => x.id === c).nom, page = el('div', 'page'), b = barre(c, (oui) => { location.hash = oui ? `#${c}/commande` : `#${c}`; }), corps = el('main', 'bandes', `<h1 class="vh">${titre}, choisir un style</h1>`); b.peindre(commander); document.title = `${titre} | Cartes 3D`;
  THEMES[c].forEach((t, i) => { const a = el('a', `bande t-${t.id}`, `<span class="decor">${t.decor()}</span>`), n = el('span', 'enseigne'); a.href = `#${c}/${t.id}${commander ? '/commande' : ''}`; a.append(n); a.insertAdjacentHTML('beforeend', vignette(produits(c).find((p) => p.id === VEDETTES[c][i]))); const refaire = ajuster(n, () => a.clientWidth * 0.52, { haut: () => a.clientHeight * 0.72, mini: 14 }); noms.push(() => { n.textContent = nomDe(t.nom); refaire(); }); n.textContent = nomDe(t.nom); corps.append(a); t.police().catch(() => {}); });
  redire = () => noms.forEach((f) => f()); corps.append(champ); page.append(b, corps); app.replaceChildren(page);
}
function poke() { const page = el('div', 'page'); document.title = 'Poké | Cartes 3D'; page.append(barre('poke'), el('main', 'bientot', `${dessiner({ type: 'simple', dessin: 'bol' })}<h1>Le poké arrive</h1><p>Un bol à composer soi-même, ingrédient par ingrédient. Il vient après les burgers et les galettes.</p>`)); app.replaceChildren(page); }
function router() {
  if (location.hash.startsWith('#galette')) return location.replace(`roue/galettes.html${location.search}`); // les galettes ont leurs propres pages
  const [c, t, x, y] = location.hash.slice(1).split('/'), th = THEMES[c]?.find((s) => s.id === t);
  if (th) { if (ou !== `${c}/${t}`) { style?.jeter(); style = creerStyle(c, th); app.replaceChildren(style.el); th.police().catch(() => {}); ou = `${c}/${t}`; } if (x === 'commande') style.aller(y ? 'fiche' : 'liste', y); else style.aller('carte', x); return; }
  style?.jeter(); style = null; ou = ''; if (c === 'poke') return poke(); accueil(THEMES[c] ? c : 'burger', t === 'commande');
}
addEventListener('keydown', (e) => style?.touche(e)); addEventListener('hashchange', router); router();
