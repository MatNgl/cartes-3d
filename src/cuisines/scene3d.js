// Le plat en 3D, quand la banque l'a livré. Un seul moteur par page : il passe d'un plat à l'autre, et laisse une image de lui sur celui qui s'en va.
// Un burger se regarde de côté, une galette de dessus. Le doigt sur le plat le tourne. Il ne dessine que si quelque chose bouge.
// La recette de la banque dit les étages d'un burger, de bas en haut : { noeud, id, epaisseur }. On peut les écarter, ou en retirer un : ceux du dessus descendent alors de son épaisseur.
// Un supplément se glisse sous le pain du dessus, qui monte de son épaisseur ; le suivant se pose au-dessus de lui.
// Ne pas mesurer cette hauteur sur le modèle : la sauce et le fromage coulent bien plus bas que leur place.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Lighting } from '../stage/light.js';
import { recettes, supplements } from '../../aliments.json';
import { fileUrl } from '../data/files.js';
// Les pentes et le cadrage sont ceux des photos de la banque (outils/photos.mjs, src/photo.js) : la photo et la 3D se confondent.
const deg = Math.PI / 180, PENTE = { burger: 11.5 * deg, simple: 19.5 * deg, galette: 50 * deg, crepe: 50 * deg }, CHAMP = 27, GARDES = 3 /* plats en mémoire */, OMBRE = 0.32, LOIN = 1.1 /* d'où arrive et où part une pièce */, CARRE = 1200, vers = (a, b, dt, v = 9) => a + (b - a) * (1 - Math.exp(-v * dt));

/** Où est le plat dans sa photo carrée, en fractions de son côté : { l, x, y }, sa largeur et son centre. */
async function mesurer(photo) {
  const N = 400, c = document.createElement('canvas'); c.width = c.height = N; await photo.decode(); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(photo, 0, 0, N, N); const a = g.getImageData(0, 0, N, N).data; let x0 = N, x1 = 0, y0 = N, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (a[(y * N + x) * 4 + 3] > 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { l: (x1 + 1 - x0) / N, x: (x0 + x1 + 1) / 2 / N - 0.5, y: (y0 + y1 + 1) / 2 / N - 0.5 };
}
/** La distance et le décalage qui posent le plat exactement sur sa photo. pts : ses points ; haut : la hauteur visée. */
function cadrerPhoto(pts, haut, pente, vu) {
  const s = Math.sin(pente), c = Math.cos(pente), F = CARRE / 2 / Math.tan(CHAMP * deg / 2), etendue = (d) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < pts.length; i += 3) { const y = pts[i + 1] - haut, p = F / (d - y * s - pts[i + 2] * c), a = pts[i] * p, b = (y * c - pts[i + 2] * s) * p; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; } return { x0, x1, y0, y1 }; };
  let bas = 1.5, loin = 60; for (let i = 0; i < 26; i++) { const d = (bas + loin) / 2, e = etendue(d); if (e.x1 - e.x0 > vu.l * CARRE) bas = d; else loin = d; } const e = etendue(loin); return { d: loin, x: (e.x0 + e.x1) / 2 / CARRE - vu.x, y: -(e.y0 + e.y1) / 2 / CARRE - vu.y };
}
export async function creerScene3D({ perdu }) {
  const canvas = document.createElement('canvas'); canvas.className = 'en3d'; const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.9; r.shadowMap.enabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CHAMP, 1, 0.1, 40), lum = new Lighting(r, scene, { shadowSize: innerWidth < 900 ? 1024 : 2048 }), sol = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: OMBRE })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  await lum.load(fileUrl('hdri/apartment.webp')); const lecteur = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), modeles = new Map();
  let ici = null, mort = false, demande = 0, avant = 0, L = 0, H = 0, tour = 0, tourVoulu = 0, pente = 0.3, penteVoulue = 0.3, elan = 0, ouvert = 0, ouvertVoulu = 0, tenu = null, demandes = 0, voulus = [];
  const pieces = new Map(), ajoutes = []; // les suppléments chargés ; ceux du plat affiché, de bas en haut
  const lire = (id) => { if (!modeles.has(id)) modeles.set(id, lecteur.loadAsync(fileUrl(`models/plats/${id}.glb`)).then(({ scene: g }) => {
    const groupe = new THREE.Group(), etages = []; groupe.add(g); g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = 4; } });
    for (const e of recettes[id]?.etages ?? []) { const o = g.getObjectByName(e.noeud); if (o) etages.push({ o, ing: e.id, y: o.position.y, h: e.epaisseur, la: 1, laVoulu: 1 }); else console.warn(`${id} : pas de nœud ${e.noeud}`); }
    const boite = new THREE.Box3().setFromObject(g), t = boite.getSize(new THREE.Vector3()); const pts = [], v = new THREE.Vector3(); g.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pts.push(v.x, v.y, v.z); } });
    return { id, groupe, etages, pts, vise: boite.max.y * 0.42, haut: t.y, rayon: Math.max(t.x, t.z) / 2 };
  }).catch((e) => { modeles.delete(id); throw e; })); return modeles.get(id); };
  const taille = () => { const b = canvas.parentElement; if (!b) return; const l = b.clientWidth, h = b.clientHeight; if (!l || !h || (l === L && h === H)) return; L = l; H = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(L, H, false); reveiller(); };
  const cote = () => Math.min(L * 0.84, H * 0.96, innerWidth < 900 ? 400 : 560); // le côté de la photo à l'écran : voir .photo dans cuisine.css
  const image = () => new Promise((f) => { requestAnimationFrame(f); setTimeout(f, 60); });
  const rendre = ({ groupe }) => groupe.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const v of Object.values(o.material)) if (v?.isTexture) v.dispose(); o.material.dispose(); } });
  function dessiner(t) {
    demande = 0; if (mort || !ici) return; const dt = Math.min(0.05, (t - avant) / 1000 || 0.016); avant = t; let bouge = false; const tendre = (a, b, v) => { const n = vers(a, b, dt, v); if (Math.abs(b - n) > 0.0004) { bouge = true; return n; } return b; };
    if (!tenu && Math.abs(elan) > 0.02) { tourVoulu += elan * dt; elan *= Math.exp(-3.2 * dt); bouge = true; } tour = tendre(tour, tourVoulu, 14); pente = tendre(pente, penteVoulue, 10); ouvert = tendre(ouvert, ouvertVoulu, 7);
    let baisse = 0, k = 0; const E = ajoutes.length ? [...ici.etages.slice(0, -1), ...ajoutes, ici.etages.at(-1)] : ici.etages, n = E.filter((e) => e.laVoulu).length; // baisse : de combien ce qui est au-dessus descend (ou monte, si elle est négative)
    for (const e of E) { e.la = tendre(e.la, e.laVoulu, 8); e.o.visible = e.la > 0.02; e.o.position.y = e.y - baisse + ouvert * k * 0.13; e.o.position.x = (1 - e.la) * (e.plus ? -LOIN : LOIN); baisse += e.plus ? -e.h * e.la : e.h * (1 - e.la); if (e.laVoulu) k++; }
    for (let i = ajoutes.length - 1; i >= 0; i--) if (!ajoutes[i].laVoulu && !ajoutes[i].la) ajoutes.splice(i, 1)[0].o.removeFromParent();
    sol.material.opacity = tendre(sol.material.opacity, OMBRE, 4); ici.groupe.rotation.y = tour; const { cadre, rayon } = ici, plus = ouvert * Math.max(0, n - 1) * 0.13, S = cote(), F = S / 2 / Math.tan(CHAMP * deg / 2), sp = Math.sin(pente), cp = Math.cos(pente), haut = ici.haut - baisse + plus;
    const demi = haut / 2 * cp + rayon * sp, d = cadre.d * Math.max(1, demi * F / cadre.d / (H * 0.45)), vise = ici.vise - baisse * 0.42 + plus / 2, k0 = Math.exp(-3 * Math.abs(pente - ici.pente)) * (1 - ouvert); // k0 : le décalage de la photo, tant qu'on la regarde comme elle
    cam.fov = 2 * Math.atan(H / 2 / F) / deg; cam.aspect = L / H; cam.position.set(0, vise + d * sp, d * cp); cam.lookAt(0, vise, 0); cam.setViewOffset(L, H, cadre.x * S * k0, cadre.y * S * k0, L, H); cam.updateProjectionMatrix(); r.render(scene, cam); if (bouge || tenu) reveiller(); else avant = 0;
  }
  function reveiller() { if (!demande && !mort) demande = requestAnimationFrame(dessiner); }
  /** Envoie les textures et prépare les matières d'avance, une texture par image, pour ne pas saccader. Faux si ce n'est plus la peine. */
  async function chauffer(objet, perime) { const T = new Set(); objet.traverse((o) => { if (o.isMesh) for (const v of Object.values(o.material)) if (v?.isTexture) T.add(v); }); for (const x of T) { r.initTexture(x); await image(); if (perime()) return false; } await r.compileAsync(objet, cam, scene).catch(() => {}); return !perime(); }
  const piece = (nom) => { if (!pieces.has(nom)) pieces.set(nom, lecteur.loadAsync(fileUrl(`models/supplements/${nom}.glb`)).then(async ({ scene: g }) => { const groupe = new THREE.Group(); groupe.add(g); g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); await chauffer(groupe, () => mort); return { groupe }; }).catch((e) => { pieces.delete(nom); throw e; })); return pieces.get(nom); };
  const vue = new ResizeObserver(taille); vue.observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!mort) { jeter(); perdu(); } });
  canvas.addEventListener('pointerdown', (e) => { tenu = { x: e.clientX, y: e.clientY, t: e.timeStamp }; elan = 0; try { canvas.setPointerCapture(e.pointerId); } catch { /* déjà parti */ } reveiller(); });
  canvas.addEventListener('pointermove', (e) => { if (!tenu) return; const dx = e.clientX - tenu.x, dy = e.clientY - tenu.y, dt = Math.max(1, e.timeStamp - tenu.t); tourVoulu += dx * 0.011; elan = dx * 0.011 / dt * 1000 * 0.6; penteVoulue = Math.min(1.35, Math.max(0.05, penteVoulue + dy * 0.006)); tenu = { x: e.clientX, y: e.clientY, t: e.timeStamp }; reveiller(); });
  for (const f of ['pointerup', 'pointercancel']) canvas.addEventListener(f, () => { tenu = null; reveiller(); });
  function jeter() { mort = true; cancelAnimationFrame(demande); vue.disconnect(); lum.dispose(); for (const p of [...modeles.values(), ...pieces.values()]) p.then(rendre).catch(() => {}); modeles.clear(); pieces.clear(); r.dispose(); canvas.remove(); }
  return {
    canvas, reveiller, jeter, get mort() { return mort; }, lire,
    /** Une image fixe de ce qui est affiché, pour le plat qui s'en va. */
    figer() { const c = document.createElement('canvas'); c.className = 'en3d'; if (ici) r.render(scene, cam); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); return c; },
    /** Met le plat en place, sur sa photo, et rend vrai quand il est dessiné ; faux si un autre a été demandé entre-temps. */
    async montrer(p, sans, photo) {
      const moi = ++demandes, m = await lire(p.id), perime = () => mort || moi !== demandes; if (perime()) return false; if (ici) scene.remove(ici.groupe); ici = null; scene.add(m.groupe); lum.setSide(0, Math.max(0.8, m.rayon * 1.7));
      for (const e of ajoutes.splice(0)) e.o.removeFromParent(); voulus = []; if (!m.pret) { if (!await chauffer(m.groupe, perime)) { scene.remove(m.groupe); return false; } m.pret = true; }
      m.pente = PENTE[p.type]; m.cadre ??= cadrerPhoto(m.pts, m.vise, m.pente, await mesurer(photo)); if (perime()) { scene.remove(m.groupe); return false; } ici = m; const garde = modeles.get(p.id); modeles.delete(p.id); modeles.set(p.id, garde); for (const [id, x] of modeles) { if (modeles.size <= GARDES) break; modeles.delete(id); x.then(rendre).catch(() => {}); }
      for (const e of m.etages) e.la = e.laVoulu = sans.includes(e.ing) ? 0 : 1; ouvert = ouvertVoulu = 0; elan = 0; tour = tourVoulu = 0; pente = penteVoulue = m.pente; sol.material.opacity = 0; L = 0; taille(); cancelAnimationFrame(demande); dessiner(performance.now()); return true;
    },
    ecarter(oui) { ouvertVoulu = oui ? 1 : 0; reveiller(); },
    /** Ce qu'on a retiré et ajouté au plat affiché. Un supplément se charge à la première demande, puis se glisse à sa place. */
    async composer(sans, plus) {
      const m = ici; if (!m) return; for (const e of m.etages) e.laVoulu = sans.includes(e.ing) ? 0 : 1; voulus = plus; for (const e of ajoutes) e.laVoulu = plus.includes(e.ing) ? 1 : 0; reveiller(); const haut = recettes[m.id].etages?.at(-1);
      for (const id of plus) { const s = supplements[m.id]?.find((x) => x.id === id); if (!s || !haut || ajoutes.some((e) => e.ing === id)) continue; let p; try { p = await piece(s.model); } catch (e) { console.warn('supplément indisponible :', e.message); continue; } if (mort || ici !== m || !voulus.includes(id) || ajoutes.some((e) => e.ing === id)) continue; m.groupe.add(p.groupe); ajoutes.push({ o: p.groupe, ing: id, y: haut.bas + s.bas, h: s.epaisseur, la: 0, laVoulu: 1, plus: true }); reveiller(); }
    },
    get etages() { return ici?.etages.length ?? 0; },
  };
}
