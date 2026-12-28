// L'assiette en relief : un fond, une aile qui remonte, un talon. La galette repose dans le fond, ses coins sur l'aile. Une seule forme et une seule matière pour toutes les galettes du style.
import * as THREE from 'three';
import { BORD, VAISSELLE, peinture } from '../vaisselle.js';
const PROFIL = [[0, -0.022], [0.55, -0.022], [0.84, -0.022], [0.9, -0.018], [0.96, -0.004], [1.04, 0.014], [1.1, 0.026], [1.135, 0.031], [BORD, 0.026], [BORD - 0.002, 0.016], [1.08, -0.004], [0.96, -0.034], [0.78, -0.062], [0.62, -0.062], [0.6, -0.05], [0, -0.05]];
export function creerVaisselle(renderer) {
  let forme = null, matiere = null, ici = null, tour = 0; const portees = new Set();
  const batir = () => { const c = new THREE.SplineCurve(PROFIL.slice(0, 9).map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40), g = new THREE.LatheGeometry([...c, ...PROFIL.slice(9).map(([x, y]) => new THREE.Vector2(x, y))].reverse(), 144); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 2.4 + 0.5, 0.5 - p.getZ(i) / 2.4); return g; };
  return {
    /** La vaisselle d'un style ; null : pas d'assiette. Rend une promesse, tenue quand elle est peinte. */
    async dresser(id) {
      if (id === ici) return; ici = id; const moi = ++tour; if (!id) { for (const m of portees) m.visible = false; return; }
      const im = new Image(); im.src = peinture(id); await im.decode(); if (moi !== tour) return; const c = document.createElement('canvas'); c.width = c.height = innerWidth < 900 ? 1536 : 2048; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; renderer.initTexture(t); const { rugosite, vernis } = VAISSELLE[id].matiere; matiere ??= new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide }); matiere.map?.dispose(); Object.assign(matiere, { map: t, roughness: rugosite, clearcoat: vernis, clearcoatRoughness: 0.12 }); matiere.needsUpdate = true;
      for (const m of portees) { m.material = matiere; m.visible = true; }
    },
    /** Pose une assiette sous un plat. */
    porter(groupe) { forme ??= batir(); const m = new THREE.Mesh(forme, matiere ?? new THREE.MeshPhysicalMaterial()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = !!ici && !!matiere; m.name = 'assiette'; groupe.add(m); portees.add(m); return m; },
    rendre(m) { portees.delete(m); m.removeFromParent(); },
    /** Panne graphique : la peinture est à refaire. */
    oublier() { portees.clear(); matiere = null; forme = null; const id = ici; ici = null; return id; },
  };
}
