// Comment on change de burger, dans chaque style, quand c'est la photo qu'on voit. sort, entre : les deux burgers, chacun dans un calque de la taille de l'écran ; d : 1 vers le suivant, -1 vers le précédent ;
// page : le style, pour son décor ; voile : un calque vide au-dessus ; m : { S, cx, cy }, où est le burger (monde.js). t : la ligne de temps gsap à remplir. En 3D, « toupie » se joue dans scene3d.js.
import { gsap } from 'gsap';
const fuite = (m) => `${m.cx}px ${m.cy - 0.18 * m.S}px`; // le point de fuite de la route, sur l'horizon du décor
const PASSAGES = {
  toupie(t, { sort, entre, d, m }) { // Flipper : il tourne sur lui-même et c'est le suivant qui apparaît ; l'assiette ne bouge pas
    const o = `${m.cx}px ${m.cy}px`; gsap.set([sort, entre], { transformOrigin: o }); t.to(sort, { scaleX: 0.02, skewY: -3 * d, duration: 0.26, ease: 'power2.in' }, 0).set(sort, { opacity: 0 }, 0.26).set(entre, { opacity: 0 }, 0).set(entre, { opacity: 1 }, 0.26).fromTo(entre, { scaleX: 0.02, skewY: 3 * d }, { scaleX: 1, skewY: 0, duration: 0.42, ease: 'back.out(1.400)' }, 0.26);
  },
  explose(t, { sort, entre, voile, page, d, m }) { // Ketchup : écrasé, éclaboussé, remplacé
    voile.innerHTML = '<svg viewBox="-100 -100 200 200" aria-hidden="true"><path fill="#d6211b" stroke="#2b0503" stroke-width="4" d="M0-92 18-52 56-78 50-34 94-30 60 0 92 34 48 34 52 80 16 54 0 94-18 54-56 78-50 34-94 30-60 0-90-36-46-34-52-80-16-52z"/></svg>'; const s = voile.firstChild, c = 1.35 * m.S; Object.assign(s.style, { position: 'absolute', left: `${m.cx - c / 2}px`, top: `${m.cy - c / 2}px`, width: `${c}px`, height: `${c}px` }); gsap.set([sort, entre], { transformOrigin: `${m.cx}px ${m.cy + 0.2 * m.S}px` });
    t.to(sort, { scaleY: 0.12, scaleX: 1.35, duration: 0.16, ease: 'power3.in' }, 0).fromTo(s, { scale: 0, rotation: -30 }, { scale: 1.12, rotation: 6, duration: 0.24, ease: 'back.out(2)' }, 0.1).set(sort, { opacity: 0 }, 0.26).set(entre, { opacity: 0 }, 0)
      .to(s, { scale: 0, rotation: 40, duration: 0.26, ease: 'power2.in' }, 0.44).fromTo(entre, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'elastic.out(1, .55)' }, 0.5).to(page.querySelector('.rayons__t'), { rotation: `+=${d * 22.5}`, duration: 0.7, ease: 'power2.out', svgOrigin: '0 0' }, 0.3);
  },
  route(t, { sort, entre, d, m }) { // Motel : l'un s'éloigne sur la route jusqu'à l'horizon, l'autre arrive de derrière nous
    gsap.set([sort, entre], { transformOrigin: fuite(m) }); const loin = { scale: 0.03, opacity: 0 }, pres = { scale: 3.4, opacity: 0 };
    t.to(sort, { ...(d > 0 ? loin : pres), duration: 0.62, ease: d > 0 ? 'power2.in' : 'power2.in' }, 0).fromTo(entre, d > 0 ? pres : loin, { scale: 1, opacity: 1, duration: 0.78, ease: 'power3.out' }, 0.4);
  },
  penombre(t, { sort, entre, page }) { // Fumoir : la lampe baisse, on ne voit plus que les braises ; elle se rallume sur le suivant
    const l = page.querySelector('.lieu'); t.to(sort, { filter: 'brightness(0)', duration: 0.34, ease: 'power2.in' }, 0).to(l, { filter: 'brightness(.42)', duration: 0.34, ease: 'power2.in' }, 0).set(entre, { opacity: 0, filter: 'brightness(0)' }, 0).to(entre, { opacity: 1, duration: 0.16 }, 0.32).to(sort, { opacity: 0, duration: 0.16 }, 0.34).to(entre, { filter: 'brightness(1)', duration: 0.62, ease: 'power2.out' }, 0.5).to(l, { filter: 'brightness(1)', duration: 0.62, ease: 'power2.out' }, 0.5);
  },
};
export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Rend la ligne de temps ; fini() quand le nouveau burger est seul en place. */
export function passer(nom, o, fini) {
  const t = gsap.timeline({ onComplete: () => { o.voile.replaceChildren(); gsap.set(o.entre, { clearProps: 'transform,opacity,filter,transformOrigin' }); const l = o.page.querySelector('.lieu'); if (l) l.style.filter = ''; fini(); } }); if (calme()) t.to({}, { duration: 0.01 }); else PASSAGES[nom](t, o); return t;
}
export { gsap };
