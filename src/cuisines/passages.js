// Comment on change de plat, dans chaque style. sort : le plat qui part ; entre : celui qui arrive ; d : 1 vers le suivant, -1 vers le précédent ; page : le style, pour son décor ;
// voile : une couche vide entre le plat et la fiche. t : la ligne de temps gsap à remplir.
import { gsap } from 'gsap';
const morceaux = (voile, n, cls) => Array.from({ length: n }, () => { const e = document.createElement('i'); e.className = cls; voile.append(e); return e; });
const large = () => Math.max(420, innerWidth * 0.62);
const PASSAGES = {
  roule(t, { sort, entre, d, page }) { // Flipper : le plat file comme une bille, l'assiette encaisse
    t.to(sort, { x: -d * large(), rotation: -d * 260, duration: 0.55, ease: 'power2.in' }, 0).fromTo(entre, { x: d * large(), rotation: d * 260 }, { x: 0, rotation: 0, duration: 0.8, ease: 'back.out(1.200)' }, 0.32)
      .fromTo(page.querySelector('.assiette'), { scale: 1 }, { scale: 0.93, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 0.78).fromTo(page.querySelector('.enseigne'), { opacity: 1 }, { opacity: 0.35, duration: 0.05, yoyo: true, repeat: 5 }, 0.76);
  },
  explose(t, { sort, entre, voile, page, d }) { // Ketchup : écrasé, éclaboussé, remplacé
    voile.innerHTML = '<svg viewBox="-100 -100 200 200" aria-hidden="true"><path fill="#d6211b" stroke="#2b0503" stroke-width="4" d="M0-92 18-52 56-78 50-34 94-30 60 0 92 34 48 34 52 80 16 54 0 94-18 54-56 78-50 34-94 30-60 0-90-36-46-34-52-80-16-52z"/></svg>'; const s = voile.firstChild;
    t.to(sort, { scaleY: 0.12, scaleX: 1.35, duration: 0.16, ease: 'power3.in' }, 0).fromTo(s, { scale: 0, rotation: -30 }, { scale: 1.25, rotation: 6, duration: 0.24, ease: 'back.out(2)' }, 0.1).set(sort, { opacity: 0 }, 0.26)
      .to(s, { scale: 0, rotation: 40, duration: 0.26, ease: 'power2.in' }, 0.44).fromTo(entre, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'elastic.out(1, .55)' }, 0.5).to(page.querySelector('.rayons__t'), { rotation: `+=${d * 22.5}`, duration: 0.7, ease: 'power2.out', svgOrigin: '0 0' }, 0.3);
  },
  route(t, { sort, entre, d, page }) { // Motel : l'un s'éloigne sur la route, l'autre arrive
    const loin = { scale: 0.04, y: '12%', opacity: 0 }, pres = { scale: 2.6, y: '55%', opacity: 0 };
    t.to(sort, { ...(d > 0 ? loin : pres), duration: 0.55, ease: d > 0 ? 'power3.in' : 'power2.in' }, 0).fromTo(entre, d > 0 ? pres : loin, { scale: 1, y: '0%', opacity: 1, duration: 0.75, ease: 'power3.out' }, 0.4)
      .to(page.querySelector('.soleil'), { attr: { cy: 420 }, duration: 0.45, ease: 'power2.in' }, 0).to(page.querySelector('.soleil'), { attr: { cy: 300 }, duration: 0.85, ease: 'power3.out' }, 0.46);
  },
  fumee(t, { sort, entre, voile, page }) { // Fumoir : la fumée le prend, puis le rend
    const P = morceaux(voile, 6, 'bouffee'); P.forEach((e, i) => { e.style.left = `${8 + (i * 29) % 78}%`; e.style.top = `${70 - (i * 17) % 52}%`; });
    t.fromTo(P, { scale: 0.2, opacity: 0, y: 60 }, { scale: 1.25, opacity: 1, y: 0, duration: 0.5, stagger: 0.035, ease: 'power2.out' }, 0).to(sort, { opacity: 0, scale: 0.94, duration: 0.3 }, 0.26).fromTo(entre, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.6 }, 0.56)
      .to(P, { opacity: 0, y: -130, scale: 1.8, duration: 0.85, stagger: 0.03, ease: 'power1.in' }, 0.58).fromTo(page.querySelector('.braise'), { opacity: 1 }, { opacity: 0.4, duration: 0.3, yoyo: true, repeat: 1 }, 0.1);
  },
  faisceau(t, { sort, entre, voile }) { // Phare : tout s'éteint, le faisceau repasse et montre le suivant
    voile.innerHTML = '<i class="nuit"></i><i class="balaye"></i>'; const [nuit, b] = voile.children;
    t.fromTo(nuit, { opacity: 0 }, { opacity: 0.93, duration: 0.3 }, 0).set(sort, { opacity: 0 }, 0.32).fromTo(entre, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.5).fromTo(b, { rotation: 132, opacity: 0 }, { rotation: 226, duration: 0.85, ease: 'power1.inOut' }, 0.24).to(b, { opacity: 1, duration: 0.18 }, 0.26).to(b, { opacity: 0, duration: 0.25 }, 0.86).to(nuit, { opacity: 0, duration: 0.45 }, 0.55);
  },
  tourne(t, { sort, entre, d, page }) { // Faïence : l'assiette tourne sur la table, comme au tour du peintre
    t.to(sort, { rotation: -d * 110, scale: 0.55, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0).fromTo(entre, { rotation: d * 110, scale: 0.55, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, duration: 0.85, ease: 'power3.out' }, 0.36).to(page.querySelector('.assiette-f'), { rotation: `-=${d * 60}`, duration: 1.15, ease: 'power2.inOut', svgOrigin: '0 0' }, 0);
  },
  store(t, { sort, entre, voile }) { // Marinière : les rayures se referment, puis se rouvrent
    const B = morceaux(voile, 9, 'raie'); t.fromTo(B, { scaleY: 0 }, { scaleY: 1.03, duration: 0.34, stagger: 0.028, ease: 'power2.inOut', transformOrigin: '50% 0%' }, 0).set(sort, { opacity: 0 }, 0.58).fromTo(entre, { scale: 0.9 }, { scale: 1, duration: 0.6, ease: 'power2.out' }, 0.6).to(B, { scaleY: 0, duration: 0.4, stagger: 0.028, ease: 'power2.inOut', transformOrigin: '50% 100%' }, 0.62);
  },
  vague(t, { sort, entre, voile, d }) { // Dinard : une vague emporte le plat et laisse le suivant sur le sable
    voile.innerHTML = '<svg class="lame" viewBox="0 0 600 500" preserveAspectRatio="none" aria-hidden="true"><path fill="#fffaf0" d="M60 0c50 60-40 90 10 150s-50 110 0 170-40 100 0 180h470c-50-70 40-110-6-170s50-110 0-170 40-100-4-160z"/><path fill="#3f8fb0" d="M96 0c50 60-40 90 10 150s-50 110 0 170-40 100 0 180h400c-50-70 40-110-6-170s50-110 0-170 40-100-4-160z"/></svg>'; const l = voile.firstChild;
    gsap.set(l, { scaleX: d }); t.fromTo(l, { xPercent: d * 105 }, { xPercent: 0, duration: 0.52, ease: 'power2.in' }, 0).to(sort, { x: -d * 90, rotation: -d * 14, duration: 0.42, ease: 'power1.in' }, 0.12).set(sort, { opacity: 0 }, 0.52).to(l, { xPercent: -d * 105, duration: 0.62, ease: 'power2.out' }, 0.54).fromTo(entre, { x: d * 60, rotation: d * 10 }, { x: 0, rotation: 0, duration: 0.8, ease: 'power3.out' }, 0.54);
  },
  treuil(t, { sort, entre }) { // Le Port : le treuil monte l'un et descend l'autre au bout de sa corde
    for (const e of [sort, entre]) { e.classList.add('hisse'); } t.to(sort, { y: '-150%', duration: 0.6, ease: 'power2.in' }, 0).to(sort, { rotation: 5, duration: 0.3, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
      .fromTo(entre, { y: '-150%' }, { y: '0%', duration: 0.75, ease: 'power2.out' }, 0.5).fromTo(entre, { rotation: -7 }, { rotation: 0, duration: 1.05, ease: 'elastic.out(1, .4)' }, 0.72).add(() => entre.classList.remove('hisse'), 1.5);
  },
  bandes(t, { sort, entre, voile, page }) { // Gwenn ha Du : cinq bandes se croisent
    const B = morceaux(voile, 6, 'bande-n'), pair = (i) => (i % 2 ? 101 : -101);
    t.fromTo(B, { xPercent: pair }, { xPercent: 0, duration: 0.36, stagger: 0.03, ease: 'power3.inOut' }, 0).set(sort, { opacity: 0 }, 0.52).fromTo(entre, { scale: 1.12 }, { scale: 1, duration: 0.6, ease: 'power3.out' }, 0.56).to(B, { xPercent: (i) => -pair(i), duration: 0.42, stagger: 0.03, ease: 'power3.inOut' }, 0.56);
  },
};
export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Rend la ligne de temps ; fini() quand le nouveau plat est seul en place. */
export function passer(nom, o, fini) {
  const t = gsap.timeline({ onComplete: () => { o.voile.replaceChildren(); gsap.set(o.entre, { clearProps: 'transform,opacity' }); fini(); } }); if (calme()) t.to({}, { duration: 0.01 }); else PASSAGES[nom](t, o); return t;
}
export { gsap };
