// Un plat ne disparaît jamais entre deux écrans : de l'accueil au style, du menu à la scène, sa photo grandit et glisse jusqu'à sa place, puis la 3D la remplace.
import { assiette } from './assiettes.js';
import { IMG } from './sommaire.js';
const image = (src, classe) => { const im = new Image(); im.alt = ''; im.className = classe; im.draggable = false; im.src = src; return im; };
/** La photo d'un plat dans l'assiette de son style. leger : sans ce qui est posé dessous, pour une petite vignette. */
export function garnir(plat, style, id, leger = false) { plat.replaceChildren(...(leger && style.vaisselle ? [] : [image(assiette(style, id), 'assiette')]), ...(style.vaisselle ? [image(`${IMG}vaisselle-${style.id}.webp`, 'vaisselle')] : []), image(`${IMG}ronde-${id}.webp`, 'pizza')); return plat; }
/** de : le rectangle du plat au départ ; vers : { cx, cy, rayon }, en px. allure : durée et courbe, si besoin. Rend { fini, retirer }. */
export function envoler(hote, de, vers, style, id, allure = {}) {
  const e = garnir(document.createElement('div'), style, id); e.className = 'plat envol'; e.style.setProperty('--d', `${2 * vers.rayon}px`); Object.assign(e.style, { left: `${vers.cx - vers.rayon}px`, top: `${vers.cy - vers.rayon}px` }); hote.append(e);
  const a = e.animate([{ transform: `translate(${de.left + de.width / 2 - vers.cx}px, ${de.top + de.height / 2 - vers.cy}px) scale(${de.width / 2 / vers.rayon})` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.22, .9, .24, 1)', fill: 'both', ...allure });
  return { fini: a.finished.catch(() => {}), async retirer(doux = true) { if (doux) await e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }).finished.catch(() => {}); e.remove(); } };
}
