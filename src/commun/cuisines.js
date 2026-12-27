// Le choix de la cuisine, en haut des accueils : un seul bouton qui dit où l'on est, et une feuille avec les autres. Il ne s'ajoute pas aux onglets des collections.
import './cuisines.css';
import { CUISINES } from '../cuisines/donnees.js';
const ICONES = { italien: '<path d="M12 3a9 9 0 1 0 .01 0zM12 6.500a5.500 5.500 0 1 0 .01 0z"/><path d="M9.500 10.500h.01M14 11h.01M11.500 14.500h.01"/>', burger: '<path d="M4 10.500C4 6.500 7.500 4.500 12 4.500s8 2 8 6zM3.500 14c2-1.800 3.500 1 5.700 0s3.600-1 5.600 0 3.700-1.800 5.700 0M4.500 17h15c0 2-1 3-3 3h-9c-2 0-3-1-3-3z"/>', galette: '<path d="M5 5h14v14H5zM5 5l5 4.500M19 5l-5 4.500M5 19l5-4.500M19 19l-5-4.500"/><circle cx="12" cy="12" r="2.300"/>', poke: '<path d="M3 11h18c0 5-3.500 9-9 9s-9-4-9-9zM6 11c0-3 2-4 4-3.500M10 7.500c1-3 5-3 6 0 2-.5 3 1.500 2.500 3.500"/>' };
/** base : le chemin de la racine du site ; ici : la cuisine ouverte. */
export function creerCuisines({ base, ici }) {
  const c = CUISINES.find((x) => x.id === ici) ?? CUISINES[0], svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, boite = document.createElement('div'); boite.className = 'cuisines';
  boite.innerHTML = `<button type="button" class="cuisines__ici" aria-haspopup="dialog">${svg(ICONES[c.id])}<span>${c.nom}</span>${svg('<path d="M6 9.500l6 6 6-6"/>')}</button><dialog aria-label="Choisir une cuisine"><h2>Quelle cuisine ?</h2><nav>${CUISINES.map((x) => `<a href="${base}${x.href}"${x.id === c.id ? ' aria-current="page"' : ''}>${svg(ICONES[x.id])}<b>${x.nom}<small>${x.etat}</small></b></a>`).join('')}</nav></dialog>`;
  const d = boite.querySelector('dialog'); boite.querySelector('button').onclick = () => d.showModal(); d.onclick = (e) => { if (e.target === d || e.target.closest('a')) d.close(); }; return boite;
}
