// Le burger en 3D, posé sur son support, dans le décor du style. Même caméra que le décor et que la photo (monde.js) : la 3D prend la place de la photo sans que rien ne bouge.
// Le décor reste fixe ; seuls le burger et son support tournent et se penchent. Il ne dessine que si quelque chose bouge.
// La recette de la banque dit les étages, de bas en haut : { noeud, id, epaisseur }. On peut les écarter, ou en retirer un : ceux du dessus descendent alors de son épaisseur.
// Un supplément se glisse sous le pain du dessus, qui monte de son épaisseur ; le suivant se pose au-dessus de lui.
// Ne pas mesurer ces hauteurs sur le modèle : la sauce et le fromage coulent bien plus bas que leur place.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { recettes, supplements } from '../../aliments.json';
import { Lighting } from '../stage/light.js';
import { fileUrl } from '../data/files.js';
import { CHAMP, DISTANCE, POSE, VISE } from './monde.js';
import { creerSupport } from './support.js';
const GARDES = 3 /* burgers en mémoire : celui qu'on voit et ses voisins */, LOIN = 1.1 /* d'où arrive et où part une pièce */, HAUT = 0.74 /* au-delà, on recule pour tout voir */, ECART = 0.13, TOURS = 1.5, TOUPIE = 1.05 /* s */;

export async function creerScene3D({ canvas, style, perdu }) {
  const deg = Math.PI / 180, vers = (a, b, dt, v = 9) => a + (b - a) * (1 - Math.exp(-v * dt)), r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.9; r.shadowMap.enabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, 0.1, 40), lum = new Lighting(r, scene, { shadowSize: innerWidth < 900 ? 1024 : 2048, look: style.look }), sol = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: style.ombre })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol); lum.setSide(0, 1.25);
  const [support] = await Promise.all([style.support ? creerSupport(r, style.support, POSE) : null, lum.load(fileUrl('hdri/apartment.webp'))]), tourne = new THREE.Group(); scene.add(tourne); if (support) tourne.add(support); const pose = support ? POSE : 0, repos = style.pente * deg;
  const lecteur = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), modeles = new Map(), pieces = new Map(), faits = new Set(), ajoutes = []; // les burgers et les suppléments chargés ; les suppléments posés, de bas en haut
  let ici = null, mort = false, demande = 0, avant = 0, L = 0, H = 0, tour = 0, tourVoulu = 0, pente = repos, penteVoulue = repos, elan = 0, ouvert = 0, ouvertVoulu = 0, tenu = null, demandes = 0, voulus = [], recul = 1, toupie = null, place = { S: 300, cx: 0, cy: 0 };
  const image = () => new Promise((f) => { requestAnimationFrame(f); setTimeout(f, 60); });
  /** Envoie les textures et prépare les matières d'avance, une texture par image, pour ne pas saccader. Faux si ce n'est plus la peine. */
  async function chauffer(objet, perime) { const T = new Set(); objet.traverse((o) => { if (o.isMesh) for (const v of Object.values(o.material)) if (v?.isTexture) T.add(v); }); for (const x of T) { r.initTexture(x); await image(); if (perime()) return false; } await r.compileAsync(objet, cam, scene).catch(() => {}); return !perime(); }
  const habiller = (g) => g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = 4; } });
  const lire = (id) => { if (!modeles.has(id)) modeles.set(id, lecteur.loadAsync(fileUrl(`models/plats/${id}.glb`)).then(async ({ scene: g }) => {
    const groupe = new THREE.Group(), etages = []; groupe.add(g); groupe.position.y = pose; g.updateMatrixWorld(true); habiller(g);
    for (const e of recettes[id]?.etages ?? []) { const o = g.getObjectByName(e.noeud); if (o) etages.push({ o, ing: e.id, y: o.position.y, h: e.epaisseur, la: 1, laVoulu: 1 }); else console.warn(`${id} : pas de nœud ${e.noeud}`); }
    await chauffer(groupe, () => mort); faits.add(id); return { id, groupe, etages, haut: new THREE.Box3().setFromObject(g).max.y };
  }).catch((e) => { modeles.delete(id); throw e; })); return modeles.get(id); };
  const piece = (nom) => { if (!pieces.has(nom)) pieces.set(nom, lecteur.loadAsync(fileUrl(`models/supplements/${nom}.glb`)).then(async ({ scene: g }) => { const groupe = new THREE.Group(); groupe.add(g); habiller(g); await chauffer(groupe, () => mort); return { groupe }; }).catch((e) => { pieces.delete(nom); throw e; })); return pieces.get(nom); };
  const rendre = ({ groupe }) => groupe.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const v of Object.values(o.material)) if (v?.isTexture) v.dispose(); o.material.dispose(); } });
  /** Garde les plus récents ; la mémoire des autres est rendue. */
  function trier(id) { const x = modeles.get(id); modeles.delete(id); modeles.set(id, x); for (const [k, m] of modeles) { if (modeles.size <= GARDES) break; if (k === ici?.id) continue; modeles.delete(k); faits.delete(k); m.then((v) => { v.groupe.removeFromParent(); rendre(v); }).catch(() => {}); } for (const [k, p] of pieces) { if (pieces.size <= 8) break; if (ici && !k.startsWith(ici.id)) { pieces.delete(k); p.then(rendre).catch(() => {}); } } }
  function installer(m) { for (const e of ajoutes.splice(0)) e.o.removeFromParent(); voulus = []; if (ici && ici !== m) ici.groupe.removeFromParent(); ici = m; tourne.add(m.groupe); m.groupe.rotation.y = 0; for (const e of m.etages) e.la = e.laVoulu = 1; ouvert = ouvertVoulu = 0; trier(m.id); }

  function dessiner(t) {
    demande = 0; if (mort || !ici || !L) return; const dt = Math.min(0.05, (t - avant) / 1000 || 0.016); avant = t; let bouge = false; const tendre = (a, b, v) => { const n = vers(a, b, dt, v); if (Math.abs(b - n) > 0.0004) { bouge = true; return n; } return b; };
    if (toupie) { // il tourne sur lui-même ; au plus vite, le suivant a pris sa place
      toupie.t = Math.min(1, toupie.t + dt / TOUPIE); const { t: q, d, m } = toupie, a = (q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2) * TOURS * 2 * Math.PI; if (q >= 0.5 && ici !== m) { installer(m); toupie.milieu(); } ici.groupe.rotation.y = -d * (q >= 0.5 ? a - TOURS * 2 * Math.PI : a); bouge = true; if (q === 1) { const { fini } = toupie; toupie = null; ici.groupe.rotation.y = 0; fini(); }
    }
    if (!tenu && Math.abs(elan) > 0.02) { tourVoulu += elan * dt; elan *= Math.exp(-3.2 * dt); bouge = true; } tour = tendre(tour, tourVoulu, 14); pente = tendre(pente, penteVoulue, 10); ouvert = tendre(ouvert, ouvertVoulu, 7);
    let baisse = 0, k = 0; const E = ajoutes.length ? [...ici.etages.slice(0, -1), ...ajoutes, ici.etages.at(-1)] : ici.etages, n = E.filter((e) => e.laVoulu).length; // baisse : de combien ce qui est au-dessus descend (ou monte, si elle est négative)
    for (const e of E) { e.la = tendre(e.la, e.laVoulu, 8); e.o.visible = e.la > 0.02; e.o.position.y = e.y - baisse + ouvert * k * ECART; e.o.position.x = (1 - e.la) * (e.plus ? -LOIN : LOIN); baisse += e.plus ? -e.h * e.la : e.h * (1 - e.la); if (e.laVoulu) k++; }
    for (let i = ajoutes.length - 1; i >= 0; i--) if (!ajoutes[i].laVoulu && !ajoutes[i].la) ajoutes.splice(i, 1)[0].o.removeFromParent();
    tourne.rotation.y = tour; recul = tendre(recul, Math.max(1, (ici.haut + pose - baisse + ouvertVoulu * Math.max(0, n - 1) * ECART) / HAUT), 7); // trop haut : on recule, sans que son pied bouge à l'écran
    const { S, cx, cy } = place, F = S / 2 / Math.tan(CHAMP / 2), d = DISTANCE * recul, vise = VISE * recul; cam.fov = 2 * Math.atan(H / 2 / F) / deg; cam.aspect = L / H; cam.near = 0.1; cam.far = d + 14; cam.position.set(0, vise + d * Math.sin(pente), d * Math.cos(pente)); cam.lookAt(0, vise, 0); cam.setViewOffset(L, H, L / 2 - cx, H / 2 - cy, L, H); cam.updateProjectionMatrix(); r.render(scene, cam); if (bouge || tenu) reveiller(); else avant = 0;
  }
  function reveiller() { if (!demande && !mort) demande = requestAnimationFrame(dessiner); }
  const toutDeSuite = () => { cancelAnimationFrame(demande); demande = 0; dessiner(performance.now()); };
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!mort) { jeter(); perdu(); } });
  canvas.addEventListener('pointerdown', (e) => { if (e.button > 0) return; tenu = { x: e.clientX, y: e.clientY, t: e.timeStamp }; elan = 0; try { canvas.setPointerCapture(e.pointerId); } catch { /* déjà parti */ } reveiller(); });
  canvas.addEventListener('pointermove', (e) => { if (!tenu) return; const dx = e.clientX - tenu.x, dy = e.clientY - tenu.y, dt = Math.max(1, e.timeStamp - tenu.t); tourVoulu += dx * 0.011; elan = dx * 0.011 / dt * 1000 * 0.6; penteVoulue = Math.min(1.2, Math.max(0.02, penteVoulue + dy * 0.006)); tenu = { x: e.clientX, y: e.clientY, t: e.timeStamp }; reveiller(); });
  for (const f of ['pointerup', 'pointercancel']) canvas.addEventListener(f, () => { tenu = null; reveiller(); });
  function jeter() { mort = true; cancelAnimationFrame(demande); lum.dispose(); for (const p of [...modeles.values(), ...pieces.values()]) p.then(rendre).catch(() => {}); modeles.clear(); pieces.clear(); r.dispose(); }
  return {
    jeter, lire, reveiller, get ici() { return ici?.id ?? null; }, get mort() { return mort; }, get occupee() { return !!toupie; }, charge: (id) => faits.has(id),
    taille(l, h) { if (l === L && h === H) return; L = l; H = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(L, H, false); },
    /** Où est le burger à l'écran. */
    placer(p) { place = p; if (ici) toutDeSuite(); },
    /** Une image fixe de ce qui est affiché, pour le burger qui s'en va. */
    figer() { const c = document.createElement('canvas'); if (ici) r.render(scene, cam); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); return c; },
    /** Pose un burger, vu comme sur sa photo ; vrai quand il est dessiné, faux si un autre a été demandé entre-temps. */
    async montrer(id) { const moi = ++demandes, m = await lire(id); if (mort || moi !== demandes) return false; toupie = null; installer(m); elan = tour = tourVoulu = 0; pente = penteVoulue = repos; recul = 1; toutDeSuite(); return true; },
    /** Le burger affiché tourne sur lui-même et devient le suivant. milieu() : c'est lui qu'on voit ; fini() : il s'est arrêté. Il doit être chargé. */
    async devenir(id, d, milieu, fini) { const moi = ++demandes, m = await lire(id); if (mort || moi !== demandes) return; if (toupie) { installer(toupie.m); toupie.milieu(); toupie.fini(); } ouvertVoulu = 0; elan = 0; tourVoulu = Math.round(tour / (2 * Math.PI)) * 2 * Math.PI; penteVoulue = repos; toupie = { t: 0, d, m, milieu, fini }; reveiller(); },
    ecarter(oui) { ouvertVoulu = oui ? 1 : 0; reveiller(); },
    /** Ce qu'on a retiré et ajouté. Un supplément se charge à la première demande, puis se glisse à sa place. */
    async composer(sans, plus) {
      const m = ici; if (!m) return; for (const e of m.etages) e.laVoulu = sans.includes(e.ing) ? 0 : 1; voulus = plus; for (const e of ajoutes) e.laVoulu = plus.includes(e.ing) ? 1 : 0; reveiller(); const haut = recettes[m.id].etages?.at(-1);
      for (const id of plus) { const s = supplements[m.id]?.find((x) => x.id === id); if (!s || !haut || ajoutes.some((e) => e.ing === id)) continue; let p; try { p = await piece(s.model); } catch (e) { console.warn('supplément indisponible :', e.message); continue; } if (mort || ici !== m || !voulus.includes(id) || ajoutes.some((e) => e.ing === id)) continue; m.groupe.add(p.groupe); ajoutes.push({ o: p.groupe, ing: id, y: haut.bas + s.bas, h: s.epaisseur, la: 0, laVoulu: 1, plus: true }); reveiller(); }
    },
    /** Pour fabriquer les images (scripts/burgers.cjs) : le support seul avec l'ombre du burger, ou le burger seul. */
    seul(quoi) { if (support) support.visible = quoi !== 'burger'; sol.visible = quoi !== 'burger' || !support; ici.groupe.traverse((o) => { if (o.isMesh) { o.material.colorWrite = quoi !== 'support'; o.material.depthWrite = quoi !== 'support'; } }); toutDeSuite(); },
  };
}
