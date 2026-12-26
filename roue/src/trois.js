// Le bouton « 3D », le même dans La roue et dans Vue de haut : la pizza se penche et se tourne, ou reste à plat. En 3D par défaut ; le choix est retenu.
const CLE = 'pizza-carte/3d';
export const trois = { actif: lire() !== '0' };
function lire() { try { return localStorage.getItem(CLE); } catch { return null; } }
export function regler3D(oui) { trois.actif = oui; try { localStorage.setItem(CLE, oui ? '1' : '0'); } catch { /* navigation privée */ } }

/** Rend le bouton. peindre({ ouvre }) : « ouvre » quand il mène à la vue détaillée ; sinon c'est un interrupteur. */
export function creerBouton3D(agir) {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'trois'; el.onclick = agir;
  el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/></svg><b>3D</b>';
  return { el, peindre({ ouvre = false } = {}) {
    el.classList.toggle('ouvre', ouvre); if (ouvre) { el.removeAttribute('aria-pressed'); el.setAttribute('aria-label', 'Voir en 3D'); } else { el.setAttribute('aria-pressed', String(trois.actif)); el.setAttribute('aria-label', 'Vue 3D'); }
  } };
}
