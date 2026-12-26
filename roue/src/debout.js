// Un verre ou une bouteille. À plat, il est montré de face, comme sur une affiche : vu de haut, on ne le reconnaît pas. Dès que la vue se penche, il se redresse
// et se tient debout sur son assiette ; on le regarde alors plus de côté qu'une pizza. Partagé par la scène (plat.js), la roue et la vue de haut.
export const DESCEND = 0.6; // debout, l'assiette et lui descendent d'autant (en rayons), pour rester centrés
const DEBUT = 0.13, FIN = 0.5; // inclinaisons où il commence et finit de se redresser
/** 0 : à plat ; 1 : debout. */
export const debout = (pente) => { const t = Math.min(1, Math.max(0, (pente - DEBUT) / (FIN - DEBUT))); return t * t * (3 - 2 * t); };
export const estVerre = (r) => r?.forme === 'verre';
/** Les inclinaisons d'un produit : { repos, min, max }. En dessous de min, un verre se coucherait. */
export const pentes = (r, repos, max) => (estVerre(r) ? { repos: 1.2, min: 0.62, max: 1.36 } : { repos, min: 0, max });
