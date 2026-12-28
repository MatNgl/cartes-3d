// Une seule caméra pour tout : le décor rendu dans Blender (scripts/lieux/commun.py), la photo du burger et la 3D. On ne règle que trois nombres :
// S, le côté du carré de la photo, en px ; cx, cy, où tombe à l'écran le point visé (0 ; VISE ; 0). Le décor, la photo et la 3D s'en déduisent, et restent collés quand ils bougent.
export const CHAMP = 27 * Math.PI / 180, DISTANCE = 2.5, VISE = 0.3, POSE = 0.045; // 1 = 16 cm ; POSE : l'épaisseur du support
/** Le décor couvre 2,6 S sur 2,3 S, le point visé à (1,3 ; 0,95) ; il ne descend jamais plus bas que le haut de l'écran. La photo, 1,3 S de côté, centrée sur lui. */
export function poserDecor(img, { S, cx, cy }, plein = false) { if (plein) cy = Math.min(cy, 0.95 * S); Object.assign(img.style, { transform: `translate(${cx - 1.3 * S}px, ${cy - 0.95 * S}px) scale(${S * 2.6 / 1000})` }); }
export const poserPhoto = (img, { S, cx, cy }) => { img.style.transform = `translate(${cx - 0.65 * S}px, ${cy - 0.65 * S}px) scale(${S * 1.3 / 1000})`; };
/** La place du burger dans un espace libre : de `haut` à `bas`, large de L. Du sommet du pain au bord de l'assiette, il occupe 0,34 S au-dessus du point visé et 0,42 S dessous. */
export function cadrer(L, haut, bas, max = 760) { const S = Math.min(L * 1.02, (bas - haut) / 0.8, max); return { S, cx: L / 2, cy: (haut + bas) / 2 - 0.04 * S }; }
/** Les couches écartées : à la même taille que le burger, tout l'espace libre en hauteur. n : les intervalles ; h : la hauteur du burger fermé. Rend aussi l'écart entre deux couches ; on ne rapetisse que s'il devient trop faible. */
export function cadrerCouches(L, haut, bas, h, n, max = 760) {
  const K = 2 * DISTANCE * Math.tan(CHAMP / 2), libre = bas - haut; let S = Math.min(L * 1.02, max), e = ((libre / S - 0.4) * K + VISE - h) / n; if (e < 0.085) { e = 0.085; S = libre / (0.4 + (h + n * e - VISE) / K); } e = Math.min(e, 0.17);
  const total = S * (0.4 + (h + n * e - VISE) / K); return { S, cx: L / 2, cy: bas - 0.4 * S - (libre - total) / 2, ecart: e };
}
export const entre = (a, b, t) => ({ S: a.S + (b.S - a.S) * t, cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t });
