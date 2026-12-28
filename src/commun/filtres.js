// Les filtres de la carte : des pastilles qu'on allume et qui s'additionnent. On ne propose que ceux qui changent quelque chose sur cette carte.
import './filtres.css';
import { FILTRES } from './regimes.js';
const actifs = new Set(); // le choix tient d'un style à l'autre, le temps de la visite
/** produits : tous ceux de la carte ; regimeDe(p) : l'ensemble de ce qu'il contient ; change() : le choix vient de changer. Rend { el, garde(p), compte(), vider() }. */
export function creerFiltres({ produits, regimeDe, change }) {
  const R = new Map(produits.map((p) => [p, regimeDe(p)])), utiles = FILTRES.filter((f) => { const n = produits.filter((p) => f.garde(R.get(p))).length; return n > 0 && n < produits.length; });
  const el = document.createElement('div'), note = document.createElement('p'); el.className = 'filtres'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Filtrer la carte'); el.hidden = !utiles.length; note.className = 'filtres__note'; note.setAttribute('aria-live', 'polite');
  const garde = (p) => utiles.every((f) => !actifs.has(f.id) || f.garde(R.get(p))), compte = () => utiles.filter((f) => actifs.has(f.id)).length;
  const peindre = () => { for (const b of el.querySelectorAll('button')) b.setAttribute('aria-pressed', String(actifs.has(b.dataset.filtre))); const n = produits.filter(garde).length; note.hidden = !compte(); note.textContent = n ? `${n} plat${n > 1 ? 's' : ''} sur ${produits.length}. En cas d’allergie, demandez au restaurant.` : 'Aucun plat ne réunit tous ces choix : retirez-en un.'; };
  for (const f of utiles) { const b = document.createElement('button'); b.type = 'button'; b.className = 'filtre'; b.dataset.filtre = f.id; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg><span>${f.nom}</span>`; b.onclick = () => { if (!actifs.delete(f.id)) actifs.add(f.id); peindre(); change(); }; el.append(b); }
  peindre(); return { el, note, garde, compte, peindre, utile: utiles.length > 0, vider() { actifs.clear(); peindre(); change(); } };
}
