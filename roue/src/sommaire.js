// L'accueil, commun aux deux pages : la barre des collections, puis les sept styles qu'on fait défiler.
import { ajuster, nomDe, RESTO } from '../../src/commun/resto.js';
import { creerBarre, creerEnseigne } from '../../src/commun/accueil.js';
import { STYLES } from './styles/index.js';
import { fondre } from './couleur.js';

const PAGES = [
  { id: 'roue', fichier: './', nom: 'La roue', titre: 'La roue, sept styles' },
  { id: 'catalogue', fichier: './catalogue.html', nom: 'Vue de haut', titre: 'La carte vue de haut, sept styles' },
];
export const PAGE = PAGES.find((p) => p.id === (document.documentElement.dataset.page ?? 'roue'));
export const IMG = `${import.meta.env.BASE_URL}img/`;

const ENCRES = {};
/** Pose sur un élément les couleurs d'un style pour une pizza, ou entre deux pizzas : t = 0 pour la première, 1 pour l'autre. */
export function teindre(el, style, id, autre = id, t = 0) {
  for (const k in style.teintes) el.style.setProperty(k, fondre(style.teintes[k](id), style.teintes[k](autre), t));
  style.tons[id].forEach((c, i) => { const d = style.tons[autre][i]; el.style.setProperty(`--ton${i}`, t && c[0] === '#' && d?.[0] === '#' ? `rgb(${fondre(c, d, t)})` : c); });
  el.style.setProperty('--ciel', fondre(style.haut(id), style.haut(autre), t));
}

/** commander(oui) : allume ou éteint le mode commande. Rend peindre(oui), à appeler quand l'accueil s'affiche : l'interrupteur suit le mode. */
export function creerSommaire(racine, { vignette = null, commander }) {
  racine.className = 'defile';
  const barre = creerBarre({ page: PAGE.id, base: '../', changer: (oui) => { commander(oui); history.replaceState(null, '', oui ? '#commande' : '#carte'); peindre(oui); } });
  const peindre = (oui) => { racine.dataset.usage = oui ? 'commande' : 'carte'; barre.peindre(oui); };
  const choix = document.createElement('div'); choix.className = 'choix';
  for (const s of STYLES) {
    const a = document.createElement('a'); a.href = `#${s.id}`; a.dataset.style = s.id; teindre(a, s, s.vitrine);
    const n = document.createElement('span'); n.textContent = nomDe(s.nom); const m = document.createElement('small'); m.textContent = RESTO ? s.nom : 'Commander en ligne'; n.append(m); if (RESTO) ajuster(n, () => a.clientWidth * (innerWidth / innerHeight > 1.15 ? 0.86 : 0.45), { haut: () => a.clientHeight * (innerWidth / innerHeight > 1.15 ? 0.4 : 0.84), mini: 14 });
    if (vignette) a.append(vignette(s)); else for (const f of ['bande', 'colonne']) a.style.setProperty(`--${f}`, `url("${new URL(`${IMG}${f}-${s.id}.webp`, document.baseURI)}")`);
    a.append(n); choix.append(a);
  }
  racine.replaceChildren(barre.el, choix); // l'enseigne reprend les lettres et les couleurs des bandes
  document.fonts.ready.then(() => racine.append(creerEnseigne('../', STYLES.map((s) => { const c = getComputedStyle(choix.querySelector(`[data-style=${s.id}] span`)); return { fond: s.haut(s.vitrine), encre: ENCRES[s.id] ?? c.color, style: { fontFamily: c.fontFamily, fontWeight: c.fontWeight, fontStyle: c.fontStyle, fontStretch: c.fontStretch, letterSpacing: '-.01em' } }; }))));
  return peindre;
}
