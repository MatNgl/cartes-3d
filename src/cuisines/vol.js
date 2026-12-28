// Le burger qu'on ajoute s'envole vers le sac : il part de l'endroit où on le voit, décrit un arc et rétrécit ; le sac rebondit quand il arrive.
import { calme, gsap } from './passages.js';
const image = (src) => { const i = new Image(); i.src = src; i.alt = ''; return i; };
export const rebondir = (sac) => { if (!calme()) gsap.fromTo(sac, { scale: 1.22 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' }); };
/** quoi : une image (son adresse) ou un canvas ; de : { left, top, width, height } à l'écran ; sac : l'élément visé. */
export function envoler(hote, quoi, de, sac) {
  if (calme() || !de.width) return; const v = sac.getBoundingClientRect(), h = hote.getBoundingClientRect(); if (!v.width) return; const e = document.createElement('div'), n = typeof quoi === 'string' ? image(quoi) : quoi; e.className = 'volant'; e.setAttribute('aria-hidden', 'true'); e.append(n); Object.assign(e.style, { left: `${de.left - h.left}px`, top: `${de.top - h.top}px`, width: `${de.width}px`, height: `${de.height}px` }); hote.append(e);
  const x = v.left + v.width / 2 - de.left - de.width / 2, y = v.top + v.height / 2 - de.top - de.height / 2, t = gsap.timeline({ onComplete: () => { e.remove(); rebondir(sac); } });
  const grand = de.width > 200, d = grand ? 0.24 : 0, f = Math.max(0.05, 30 / de.width); if (grand) t.to(e, { scale: 0.46, x: -0.16 * x - 26, y: 0.12 * y, rotation: -9, duration: d, ease: 'power3.out' }, 0); // en grand, il se détache d'abord de celui qu'on regarde
  t.to(e, { x, duration: 0.56, ease: 'power1.in' }, d).to(e, { y, duration: 0.56, ease: y < 0 ? 'back.in(1.200)' : 'power2.in' }, d).to(e, { scale: f, rotation: 14, duration: 0.56, ease: 'power2.in' }, d).to(n, { opacity: 0, duration: 0.1 }, d + 0.48);
}
