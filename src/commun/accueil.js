// Ce que partagent les trois accueils : la barre des collections avec l'interrupteur « Commander », et le champ où l'on tape le nom de son restaurant.
import './accueil.css';
import { creerCuisines } from './cuisines.js';
import { NOM_MAX, nommer, RESTO } from './resto.js';
export const SAC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.500h14l-1 12H6zM8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/></svg>';
const TOUTES = [
  { id: 'scene', href: '', nom: 'En scène', icone: '<ellipse cx="12" cy="13.500" rx="9" ry="4.300"/><path d="M3 13.500v1.800c0 2.500 4 4.500 9 4.500s9-2 9-4.500v-1.800"/><path class="feux" d="M12 2.500v3M5.800 3.800l1.300 2.600M18.200 3.800l-1.300 2.600"/>' },
  { id: 'roue', href: 'roue/', nom: 'La roue', icone: '<g class="tourne"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/></g>' },
  { id: 'catalogue', href: 'roue/catalogue.html', nom: 'Vue de haut', icone: '<g class="quatre"><circle cx="7" cy="7" r="3.900"/><circle cx="17" cy="7" r="3.900"/><circle cx="7" cy="17" r="3.900"/><circle cx="17" cy="17" r="3.900"/></g>' },
];
/** Les collections de chaque cuisine. Les galettes ont leurs propres pages dans les deux mêmes collections que les pizzas. */
const COLLECTIONS = { italien: TOUTES, galette: [{ ...TOUTES[1], href: 'roue/galettes.html' }, { ...TOUTES[2], href: 'roue/galettes-haut.html' }] };
const el = (nom, classe, dedans = '') => { const e = document.createElement(nom); e.className = classe; e.innerHTML = dedans; return e; };

/** L'interrupteur « Commander » des accueils. changer(oui) : il vient d'être touché. */
export function creerCommande(changer) {
  const b = el('button', 'barre__commande', `<i>${SAC}</i><span>Commander</span>`); b.type = 'button'; b.setAttribute('role', 'switch'); b.onclick = () => changer(b.getAttribute('aria-checked') !== 'true');
  return { el: b, peindre: (oui) => b.setAttribute('aria-checked', String(oui)) };
}
/** page : la collection ouverte ; base : le chemin de la racine du site ; changer(oui) : l'interrupteur vient d'être touché. Rend { el, peindre(oui) }. */
export function creerBarre({ page, base, changer, cuisine = 'italien' }) {
  const C = COLLECTIONS[cuisine];
  const barre = el('header', 'barre'), nav = el('nav', 'barre__collections'), i = C.findIndex((c) => c.id === page); nav.setAttribute('aria-label', 'Les collections'); nav.style.setProperty('--i', i); nav.style.setProperty('--n', C.length); nav.append(el('span', 'barre__ici'));
  const liens = C.map((c) => { const a = el('a', '', `<svg viewBox="0 0 24 24" aria-hidden="true">${c.icone}</svg><span>${c.nom}</span>`); a.href = `${base}${c.href}` || './'; if (c.id === page) a.setAttribute('aria-current', 'true'); nav.append(a); return a; });
  const b = creerCommande(changer);
  barre.append(creerCuisines({ base, ici: cuisine }), nav, b.el); return { el: barre, peindre(oui) { b.peindre(oui); for (const a of liens) a.hash = oui ? '#commande' : '#carte'; } };
}

/** Le champ flottant : on y tape le nom de son restaurant, et tous les styles le prennent aussitôt. peindre() : redessine les noms de la page. */
export function creerNom(peindre) {
  const f = el('form', 'nom', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 10v9.500h15V10M3 9.200 5 4.500h14l2 4.700a3 3 0 0 1-6 .3 3 3 0 0 1-6 0 3 3 0 0 1-6-.3zM10 19.500v-5h4v5"/></svg><label><span></span><input type="text" maxlength="${NOM_MAX}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><button type="button" class="nom__partage" aria-label="Partager le lien"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M7.500 7.500 12 3l4.500 4.500M7 11H5v9.500h14V11h-2"/></svg></button><button type="button" aria-label="Effacer le nom"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`);
  const [mot, champ, partage, effacer] = [f.querySelector('span'), f.querySelector('input'), ...f.querySelectorAll('button')], exemples = { galette: ['Ty Breizh', 'Chez Maëlle', 'L’Ancre Bleue', 'Au Bilig'], burger: ['Joe’s Grill', 'Le Smash', 'Chez Tony', 'Burger 64'] }[document.documentElement.dataset.cuisine] ?? ['Chez Marco', 'Da Luigi', 'La Piazza', 'Bella Vita']; champ.value = RESTO?.nom ?? '';
  const dire = () => { mot.textContent = RESTO ? 'Touchez un style' : 'Le nom de votre restaurant'; effacer.hidden = !champ.value; partage.hidden = !RESTO; f.classList.toggle('rempli', !!RESTO); };
  let attente = 0; const changer = () => { cancelAnimationFrame(attente); attente = requestAnimationFrame(() => { if (nommer(champ.value)) peindre(); dire(); }); };
  champ.oninput = changer; effacer.onclick = () => { champ.value = ''; changer(); champ.focus(); }; partage.onclick = async () => { // la feuille de partage du téléphone ; sinon, le lien est copié
    const lien = { title: RESTO.nom, text: `La carte de ${RESTO.nom}, en 3D`, url: location.href };
    if (navigator.share) { try { await navigator.share(lien); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(lien.url); mot.textContent = 'Lien copié'; } catch { mot.textContent = 'Copiez l’adresse de la page'; } setTimeout(dire, 2200);
  }; f.onsubmit = (e) => { e.preventDefault(); champ.blur(); };
  // un exemple s'écrit tout seul tant que le champ est vide
  let n = 0, k = 0; const calme = matchMedia('(prefers-reduced-motion: reduce)').matches; champ.placeholder = exemples[0];
  if (!calme) setInterval(() => { if (document.hidden || champ.value || !f.offsetParent) return; const x = exemples[n]; k++; if (k > x.length + 26) { k = 0; n = (n + 1) % exemples.length; } champ.placeholder = `${exemples[n].slice(0, k)}${k <= exemples[n].length ? '|' : ''}`; }, 85);
  // au-dessus du clavier du téléphone
  const vv = window.visualViewport, monter = () => { const d = document.activeElement === champ && vv ? Math.min(0, vv.offsetTop + vv.height - innerHeight) : 0; f.style.translate = d ? `0 ${d}px` : ''; }; vv?.addEventListener('resize', monter); vv?.addEventListener('scroll', monter); champ.addEventListener('blur', () => { monter(); champ.value = RESTO?.nom ?? ''; dire(); });
  dire(); return f;
}
