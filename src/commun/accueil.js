// Ce que partagent les trois accueils : la barre des collections avec l'interrupteur « Commander », et l'enseigne qui mène à la démo d'un restaurant.
import './accueil.css';
import { RESTO } from './resto.js';
export const SAC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.500h14l-1 12H6zM8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/></svg>';
const COLLECTIONS = [
  { id: 'scene', href: '', nom: 'En scène', icone: '<ellipse cx="12" cy="13.500" rx="9" ry="4.300"/><path d="M3 13.500v1.800c0 2.500 4 4.500 9 4.500s9-2 9-4.500v-1.800"/><path class="feux" d="M12 2.500v3M5.800 3.800l1.300 2.600M18.200 3.800l-1.300 2.600"/>' },
  { id: 'roue', href: 'roue/', nom: 'La roue', icone: '<g class="tourne"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/></g>' },
  { id: 'catalogue', href: 'roue/catalogue.html', nom: 'Vue de haut', icone: '<g class="quatre"><circle cx="7" cy="7" r="3.900"/><circle cx="17" cy="7" r="3.900"/><circle cx="7" cy="17" r="3.900"/><circle cx="17" cy="17" r="3.900"/></g>' },
];
const el = (nom, classe, dedans = '') => { const e = document.createElement(nom); e.className = classe; e.innerHTML = dedans; return e; };

/** page : la collection ouverte ; base : le chemin de la racine du site ; changer(oui) : l'interrupteur vient d'être touché. Rend { el, peindre(oui) }. */
export function creerBarre({ page, base, changer }) {
  const barre = el('header', 'barre'), nav = el('nav', 'barre__collections'), i = COLLECTIONS.findIndex((c) => c.id === page); nav.setAttribute('aria-label', 'Les collections'); nav.style.setProperty('--i', i); nav.append(el('span', 'barre__ici'));
  const liens = COLLECTIONS.map((c) => { const a = el('a', '', `<svg viewBox="0 0 24 24" aria-hidden="true">${c.icone}</svg><span>${c.nom}</span>`); a.href = `${base}${c.href}` || './'; if (c.id === page) a.setAttribute('aria-current', 'true'); nav.append(a); return a; });
  const b = el('button', 'barre__commande', `<i>${SAC}</i><span>Commander</span>`); b.type = 'button'; b.setAttribute('role', 'switch'); b.onclick = () => changer(b.getAttribute('aria-checked') !== 'true');
  barre.append(nav, b); return { el: barre, peindre(oui) { b.setAttribute('aria-checked', String(oui)); for (const a of liens) a.hash = oui ? '#commande' : '#carte'; } };
}

/** modeles : [{ fond, encre, style }], style étant les propriétés de lettres. Un nom de restaurant s'y écrit, puis change de lettres et de couleurs. */
export function creerEnseigne(base, modeles) {
  const noms = RESTO ? [RESTO.nom] : ['Chez Marco', 'Da Luigi', 'La Piazza', 'Bella Vita'], phrase = RESTO ? 'Modifier cette démonstration' : 'Ces styles au nom de votre restaurant';
  const a = el('a', 'demo', '<b aria-hidden="true"><span></span></b><em></em><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15.500M13 5l7 7-7 7"/></svg></i>'); a.href = `${base}demo.html`; a.querySelector('em').textContent = phrase; const [mot, lettre] = [a.querySelector('b'), a.querySelector('b span')];
  let n = 0, minuterie = 0, vue = false; const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const habiller = () => { const m = modeles[n % modeles.length]; a.style.setProperty('--fond', m.fond); a.style.color = m.encre; mot.removeAttribute('style'); Object.assign(mot.style, m.style); };
  const tenir = (nom) => { mot.style.fontSize = ''; lettre.textContent = nom; const place = a.clientWidth - 112, large = lettre.offsetWidth; if (large > place && place > 0) mot.style.fontSize = `${Math.max(18, parseFloat(getComputedStyle(mot).fontSize) * place / large)}px`; };
  const ecrire = (k = 0) => { if (!vue) return; const nom = noms[n % noms.length]; if (!k) { habiller(); tenir(nom); } lettre.textContent = nom.slice(0, k); minuterie = setTimeout(() => { if (k < nom.length) return ecrire(k + 1); n++; ecrire(); }, k < nom.length ? 75 : 2400); };
  habiller(); lettre.textContent = noms[0]; document.fonts.ready.then(() => tenir(noms[0]));
  if (!calme) new IntersectionObserver(([e]) => { if (e.isIntersecting === vue) return; vue = e.isIntersecting; clearTimeout(minuterie); if (vue) { a.classList.add('ecrit'); ecrire(); } }, { threshold: 0.3 }).observe(a);
  return a;
}
