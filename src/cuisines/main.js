// Les cuisines qui ont leur page ici. #burger : les styles ; #burger/commande : les mêmes, pour commander ; #burger/motel/<id> : un style (style.js) ; #burger/motel/commande/<id> : sa commande ; #poke : pour plus tard.
import '@fontsource-variable/hanken-grotesk/wght.css';
import '../commun/accueil.css';
import './cuisine.css';
import './themes.css';
import { creerCuisines } from '../commun/cuisines.js';
import { creerCommande, creerNom } from '../commun/accueil.js';
import { ajuster, nomDe } from '../commun/resto.js';
import { CUISINES } from './donnees.js';
import { bol } from './croquis.js';
import { creerLieu, creerPlat, creerStyle } from './style.js';
import { THEMES } from './themes.js';
import { adresser, ecouter, entrer } from '../commun/apercus.js';

const app = document.getElementById('app'), el = (n, cls = '', dedans = '') => { const e = document.createElement(n); if (cls) e.className = cls; e.innerHTML = dedans; return e; };
let style = null, ou = '', redire = () => {}, bandes = new Map(), depuis = null, defile = 0; const champ = creerNom(() => redire());
function barre(c, changer) { const b = el('header', 'barre barre--seule'); b.append(creerCuisines({ base: './', ici: c })); if (!changer) return b; const i = creerCommande(changer); b.append(i.el); b.peindre = i.peindre; return b; }
/** Le burger dans sa bande : à droite, le décor couvre toute la bande. */
const placeBande = (w, h) => { const S = Math.max(h * 1.52, w / 1.74); return { S, cx: w - 0.45 * S, cy: h * 0.5 - 0.03 * S + Math.max(0, 0.58 * S - h) * 0.4 }; };
function accueil(c, commander) {
  const noms = [], titre = CUISINES.find((x) => x.id === c).nom, page = el('div', 'page'), b = barre(c, (oui) => { location.replace(oui ? `#${c}/commande` : `#${c}`); }), corps = el('main', 'bandes defile', `<h1 class="vh">${titre}, choisir un style</h1>`); b.peindre(commander); document.title = `${titre} | Cartes 3D`; bandes = new Map();
  for (const t of THEMES[c]) {
    const a = el('a', 'bande'), n = el('span', 'enseigne'), lieu = creerLieu(t), plat = creerPlat(t, t.vitrine), B = { a, m: null, placer() { B.m = placeBande(a.clientWidth, a.clientHeight); lieu.placer(B.m); plat.placer(B.m); } }; a.dataset.style = t.id; a.href = `#${c}/${t.id}${commander ? '/commande' : ''}`; a.append(lieu.el, plat.el, n); bandes.set(t.id, B);
    const refaire = ajuster(n, () => a.clientWidth * 0.46, { haut: () => a.clientHeight * 0.7, mini: 14 }); noms.push(() => { n.textContent = nomDe(t.nom); refaire(); }); n.textContent = nomDe(t.nom); a.onclick = () => { const r = a.getBoundingClientRect(); depuis = { rect: r, m: { ...B.m, cx: B.m.cx + r.left, cy: B.m.cy + r.top } }; }; corps.append(a); t.police().catch(() => {});
  }
  redire = () => noms.forEach((f) => f()); corps.append(champ); page.append(b, corps); app.prepend(page); corps.scrollTop = defile; corps.onscroll = () => { defile = corps.scrollTop; }; ranger(); return page;
}
const ranger = () => { for (const b of bandes.values()) if (b.a.isConnected) b.placer(); }; addEventListener('resize', ranger);
function poke() { const page = el('div', 'page'); document.title = 'Poké | Cartes 3D'; page.append(barre('poke'), el('main', 'bientot', `${bol}<h1>Le poké arrive</h1><p>Un bol à composer soi-même, ingrédient par ingrédient. Il vient après les burgers et les galettes.</p>`)); app.append(page); }
async function router() {
  if (location.hash.startsWith('#galette')) return location.replace(`roue/galettes.html${location.search}`); // les galettes ont leurs propres pages
  const [c, t, x, y] = location.hash.slice(1).split('/'), th = THEMES[c]?.find((s) => s.id === t), vente = x === 'commande', d = depuis; depuis = null; adresser('burger', th?.id, import.meta.env.PROD);
  if (th) {
    if (ou !== `${c}/${t}`) { style?.jeter(); const accueils = app.querySelectorAll('.page'); style = creerStyle(c, th); app.append(style.el); ou = `${c}/${t}`; await th.police().catch(() => {}); if (ou !== `${c}/${t}`) return; style.aller({ vente, id: vente ? y : x, depuis: d }); setTimeout(() => accueils.forEach((p) => p.remove()), d ? 800 : 0); } else style.aller({ vente, id: vente ? y : x });
    return;
  }
  const s = style, v = ou.split('/')[1]; style = null; ou = ''; app.querySelectorAll('.page').forEach((p) => p.remove()); if (c === 'poke') { s?.jeter(); return poke(); } accueil(THEMES[c] ? c : 'burger', t === 'commande');
  if (s) { const b = bandes.get(v), r = b?.a.getBoundingClientRect(); if (r && s.burger === THEMES.burger.find((q) => q.id === v).vitrine) await s.sortir(r, { ...b.m, cx: b.m.cx + r.left, cy: b.m.cy + r.top }); else await s.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 }).finished.catch(() => {}); s.jeter(); }
}
addEventListener('keydown', (e) => style?.touche(e)); document.addEventListener('gesturestart', (e) => e.preventDefault()); // deux doigts : on approche le burger, pas la page
 ecouter(router); entrer(); window.__burger = { get style() { return style; }, THEMES,
  /** Pour les images d'aperçu (scripts/apercus.cjs) : un burger à la place m, dans le décor d'un style, avec son nom ou sans. */
  composer(id, m, burger, nom) { const t = THEMES.burger.find((x) => x.id === id), e = el('div', 'compo'), l = creerLieu(t), p = creerPlat(t, burger ?? t.vitrine); e.dataset.style = id; Object.assign(e.style, { position: 'fixed', inset: 0, zIndex: 99 }); e.append(l.el, p.el); if (nom) { const n = el('span', 'enseigne'); n.textContent = t.nom; e.append(n); } l.placer(m, true); p.placer(m); document.body.append(e); return Promise.all([p.pret, ...[...e.querySelectorAll('img')].map((i) => i.decode())]).then(() => {}); } }; router();
