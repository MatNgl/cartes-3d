// Un plat, un dessert ou une boisson : un seul modèle, déjà dressé. Il répond aux mêmes demandes qu'une pizza (pizza.js), sans rien à composer.
// Une assiette ou une planche remplit le cercle. Un verre, non : un rond de la couleur du style se glisse dessous.
// À plat, il est montré de face ; quand la vue se penche, il se redresse et tient debout sur son assiette (debout.js). Il tourne sur lui-même au lieu de rouler.
import * as THREE from 'three';
import { matiere } from './pizza.js';
import { DESCEND, debout } from '../debout.js';
import { recettes } from '../../aliments.json';

const FACE = 0.2; // on regarde un verre de face, d'un rien plus haut (radians)
const rond = new THREE.CircleGeometry(1.02, 96);
/** Le verre se voit par ses bords : sans eux, le pied disparaît et la boisson a l'air de flotter. */
const border = (m) => { const avant = m.onBeforeCompile; m.onBeforeCompile = (s) => { avant(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float b = pow( 1. - abs( dot( normalize( normal ), normalize( vViewPosition ) ) ), 2.2 ); outgoingLight = mix( outgoingLight, vec3( .30, .28, .27 ), b * .7 ); diffuseColor.a = max( diffuseColor.a, b * .72 ); }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'verre'; return m; };
/** L'ombre douce juste sous le pied. */
let douce = null; const contact = () => { if (douce) return douce; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createRadialGradient(64, 64, 18, 64, 64, 64); d.addColorStop(0, 'rgba(20,14,10,.42)'); d.addColorStop(0.62, 'rgba(20,14,10,.3)'); d.addColorStop(1, 'rgba(20,14,10,0)'); x.fillStyle = d; x.fillRect(0, 0, 128, 128); return (douce = new THREE.CanvasTexture(c)); };

export async function creerPlat(modeles, recette, vaisselle) {
  const pieces = await modeles.modele('plats', recette.plat); const verre = recette.forme === 'verre';
  const groupe = new THREE.Group(), corps = new THREE.Group(), jour = { value: 1 }, matieres = new Map(), vitres = []; groupe.add(corps);
  const boite = new THREE.Box3(), v = new THREE.Vector3(); let portee = 0;
  for (const { geometry, matrix } of pieces.values()) { const p = geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(matrix); boite.expandByPoint(v); portee = Math.max(portee, Math.hypot(v.x, v.z)); } }
  const haut = boite.max.y, k = verre ? 1.74 / haut : 1 / portee, demi = 0.87, large = portee * k; corps.scale.setScalar(k);
  for (const [nom, { geometry, material, matrix }] of pieces) {
    if (!matieres.has(material)) { const m = matiere(material, `plat_${nom}`, null, jour); if (m.transparent) { m.depthWrite = false; if (verre) border(m); } matieres.set(material, m); }
    const m = new THREE.Mesh(geometry, matieres.get(material)); m.matrixAutoUpdate = false; m.matrix.copy(matrix); if (verre) m.matrix.premultiply(new THREE.Matrix4().makeTranslation(0, -haut / 2, 0));
    m.castShadow = true; m.name = nom; if (verre && material.transparent) vitres.push(m); m.receiveShadow = !verre; /* sinon le verre assombrit sa propre boisson */ m.frustumCulled = false; if (material.transparent) m.renderOrder = 1; corps.add(m);
  }
  let fond = null, ombre = null, sous = null;
  if (verre) { // le rond est dessiné avant tout le reste ; l'ombre, elle, passe derrière le verre
    fond = new THREE.Mesh(rond, new THREE.MeshBasicMaterial({ toneMapped: false, depthTest: false, depthWrite: false })); fond.renderOrder = -50;
    ombre = new THREE.Mesh(rond, new THREE.ShadowMaterial({ opacity: 0.3, transparent: true, depthWrite: false })); ombre.renderOrder = -49; ombre.receiveShadow = true; ombre.position.y = -0.3;
    let pied = 0, bas = 0; for (const { geometry, matrix } of pieces.values()) { const p = geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(matrix); const r = Math.hypot(v.x, v.z); if (v.y < haut * 0.04) pied = Math.max(pied, r); else if (v.y > haut * 0.14 && v.y < haut * 0.24) bas = Math.max(bas, r); } }
    if (bas > pied * 0.5) vitres.length = 0; // une bouteille n'a pas de tige : elle fait de l'ombre tout entière
    sous = new THREE.Mesh(rond, new THREE.MeshBasicMaterial({ map: contact(), transparent: true, depthWrite: false, toneMapped: false })); sous.rotation.x = -Math.PI / 2; sous.scale.setScalar(pied * k * 1.35); sous.renderOrder = 0; sous.position.y = -0.006; groupe.add(sous);
    for (const m of [fond, ombre]) { m.rotation.x = -Math.PI / 2; m.visible = false; groupe.add(m); }
  }
  const teinte = new THREE.Color(), assiette = recette.forme === 'galette' ? vaisselle.porter(groupe) : null;
  // Une galette se compose : chaque ingrédient est une couche de la recette, qu'on peut retirer. Il s'envole un peu et disparaît ; ce qui est au-dessus descend de son épaisseur (souvent rien : la garniture est mélangée).
  const couches = (recettes[recette.id]?.etages ?? []).map((e) => ({ id: e.id, h: e.epaisseur, la: 1, voulu: 1, pieces: corps.children.filter((m) => m.name === e.noeud || m.name.startsWith(`${e.noeud}_`)).map((m) => ({ m, y: m.matrix.elements[13] })) }));
  const ranger = () => { let baisse = 0; for (const c of couches) { for (const { m, y } of c.pieces) { m.visible = c.la > 0.01; m.matrix.elements[13] = y - baisse + (1 - c.la) * 0.34; m.matrixWorldNeedsUpdate = true; } baisse += c.h * (1 - c.la); } };
  return {
    id: recette.id, groupe, matieres, jour, assiette, pieces: [], cles: [`plats/${recette.plat}`],
    /** couleur : celle du rond ; sans couleur, pas de rond. pente : l'inclinaison de la caméra. */
    placer({ x, angle, jour: j = 1, couleur }, pente) {
      const t = verre ? debout(pente) : 0; groupe.position.set(x, -DESCEND * t, 0); jour.value = j;
      if (verre) { // a : de couché (vu de face) à debout ; il remonte de quoi toucher l'assiette sans jamais la traverser
        const a = (pente + FACE - Math.PI / 2) * (1 - t); corps.rotation.set(a, 0, 0); corps.rotateY(angle); corps.position.y = (demi * Math.cos(a) + large * Math.abs(Math.sin(a))) * Math.min(1, t * 4); ombre.position.y = -0.3 * (1 - t); sous.material.opacity = t; sous.visible = t > 0.02; for (const m of vitres) m.castShadow = t < 0.3; // debout, un pied de verre laisse passer la lumière
      } else { corps.rotation.y = angle; if (assiette) assiette.rotation.y = angle; }
      if (fond) { fond.visible = ombre.visible = !!couleur; if (couleur) fond.material.color.copy(teinte.set(couleur)).multiplyScalar(j); }
    },
    jeter() { if (assiette) vaisselle.rendre(assiette); groupe.removeFromParent(); for (const m of matieres.values()) m.dispose(); fond?.material.dispose(); ombre?.material.dispose(); sous?.material.dispose(); },
    async composer({ sans }) { for (const c of couches) c.voulu = sans.has(c.id) ? 0 : 1; }, finir() { for (const c of couches) c.la = c.voulu; ranger(); }, herbes: () => false,
    bouger(dt) { let vif = false; for (const c of couches) if (c.la !== c.voulu) { const pas = dt / 0.32; c.la = c.voulu > c.la ? Math.min(1, c.la + pas) : Math.max(0, c.la - pas); vif = true; } if (vif) ranger(); return vif; },
  };
}
