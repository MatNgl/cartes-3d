// L'accueil, commun aux deux pages : la barre des collections, puis les sept styles qu'on fait défiler.
import { ajuster, nomDe, RESTO } from '../../src/commun/resto.js';
import { creerBarre, creerNom } from '../../src/commun/accueil.js';
import { STYLES } from './styles/index.js';
import { fondre } from './couleur.js';

import { CUISINE } from './cuisine.js';
const GAL = CUISINE === 'galette';
const PAGES = GAL ? [
  { id: 'roue', fichier: './galettes.html', nom: 'La roue', titre: 'La roue des galettes, six styles' },
  { id: 'catalogue', fichier: './galettes-haut.html', nom: 'Vue de haut', titre: 'Les galettes vues de haut, six styles' },
] : [
  { id: 'roue', fichier: './', nom: 'La roue', titre: 'La roue, sept styles' },
  { id: 'catalogue', fichier: './catalogue.html', nom: 'Vue de haut', titre: 'La carte vue de haut, sept styles' },
];
export const PAGE = PAGES.find((p) => p.id === (document.documentElement.dataset.page ?? 'roue'));
export const IMG = `${import.meta.env.BASE_URL}img/`;

/** Pose sur un élément les couleurs d'un style pour une pizza, ou entre deux pizzas : t = 0 pour la première, 1 pour l'autre. */
export function teindre(el, style, id, autre = id, t = 0) {
  if (GAL && PAGE.id === 'catalogue') id = autre = style.vitrine; // Vue de haut : un seul décor par style, donc une seule couleur
  for (const k in style.teintes) el.style.setProperty(k, fondre(style.teintes[k](id), style.teintes[k](autre), t));
  style.tons[id].forEach((c, i) => { const d = style.tons[autre][i]; el.style.setProperty(`--ton${i}`, t && c[0] === '#' && d?.[0] === '#' ? `rgb(${fondre(c, d, t)})` : c); });
  if (style.vaisselle) el.style.setProperty('--fond-photo', `url("${new URL(`${IMG}fond-${style.id}.webp`, document.baseURI)}")`);
  el.style.setProperty('--ciel', fondre(style.haut(id), style.haut(autre), t));
}

/** commander(oui) : allume ou éteint le mode commande. Rend peindre(oui), à appeler quand l'accueil s'affiche : l'interrupteur suit le mode. */
export function creerSommaire(racine, { vignette = null, commander }) {
  racine.className = 'defile';
  const barre = creerBarre({ page: PAGE.id, base: '../', cuisine: CUISINE, changer: (oui) => { commander(oui); history.replaceState(null, '', oui ? '#commande' : '#carte'); peindre(oui); } });
  const peindre = (oui) => { racine.dataset.usage = oui ? 'commande' : 'carte'; barre.peindre(oui); };
  const choix = document.createElement('div'), noms = []; choix.className = 'choix';
  for (const s of STYLES) {
    const a = document.createElement('a'); a.href = `#${s.id}`; a.dataset.style = s.id; teindre(a, s, s.vitrine);
    const n = document.createElement('span'), m = document.createElement('small'), tenir = ajuster(n, () => a.clientWidth * (innerWidth / innerHeight > 1.15 ? 0.86 : 0.45), { haut: () => a.clientHeight * (innerWidth / innerHeight > 1.15 ? 0.4 : 0.84), mini: 14 });
    noms.push(() => { m.textContent = RESTO ? s.nom : 'Commander en ligne'; n.replaceChildren(nomDe(s.nom), m); tenir(); }); noms.at(-1)();
    if (vignette) a.append(vignette(s)); else for (const f of ['bande', 'colonne']) a.style.setProperty(`--${f}`, `url("${new URL(`${IMG}${f}-${s.id}.webp`, document.baseURI)}")`);
    a.append(n); choix.append(a);
  }
  racine.replaceChildren(barre.el, choix, creerNom(() => noms.forEach((f) => f()))); return peindre;
}
