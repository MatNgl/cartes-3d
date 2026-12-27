// Le plat en 3D, quand la banque l'a livré. Un seul moteur par page : il passe d'un plat à l'autre, et laisse une image de lui sur celui qui s'en va.
// Un burger se regarde de côté, une galette de dessus. Le doigt sur le plat le tourne. Il ne dessine que si quelque chose bouge.
// Les nœuds d'un burger portent leur rang et leur nom (02_lettuce) : on peut écarter les étages, ou en retirer un.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Lighting } from '../stage/light.js';
import { fileUrl } from '../data/files.js';
const PENTE = { burger: 0.2, simple: 0.34, galette: 1.02, crepe: 1.02 }, CHAMP = 27, vers = (a, b, dt, v = 9) => a + (b - a) * (1 - Math.exp(-v * dt));

export async function creerScene3D({ perdu }) {
  const canvas = document.createElement('canvas'); canvas.className = 'en3d'; const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0, 0); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.9; r.shadowMap.enabled = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CHAMP, 1, 0.1, 40), lum = new Lighting(r, scene, { shadowSize: innerWidth < 900 ? 1024 : 2048 }), sol = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.32 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  await lum.load(fileUrl('hdri/apartment.webp')); const lecteur = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), modeles = new Map();
  let ici = null, mort = false, demande = 0, avant = 0, L = 0, H = 0, tour = 0, tourVoulu = 0, pente = 0.3, penteVoulue = 0.3, elan = 0, ouvert = 0, ouvertVoulu = 0, tenu = null;
  const lire = (id) => { if (!modeles.has(id)) modeles.set(id, lecteur.loadAsync(fileUrl(`models/plats/${id}.glb`)).then(({ scene: g }) => {
    const groupe = new THREE.Group(), etages = []; groupe.add(g); g.updateMatrixWorld(true); g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = 4; } const m = /^(\d\d)_(.+)$/.exec(o.name); if (m) { const b = new THREE.Box3().setFromObject(o); etages.push({ o, ing: m[2], rang: +m[1], y: o.position.y, bas: b.min.y, haut: b.max.y, la: 1, laVoulu: 1 }); } });
    etages.sort((a, b) => a.rang - b.rang); etages.forEach((e, i) => { e.h = (etages[i + 1]?.bas ?? e.haut) - e.bas; }); const boite = new THREE.Box3().setFromObject(g), t = boite.getSize(new THREE.Vector3()); return { id, groupe, etages, haut: t.y, rayon: Math.max(t.x, t.z) / 2 };
  }).catch((e) => { modeles.delete(id); throw e; })); return modeles.get(id); };
  const taille = () => { const b = canvas.parentElement; if (!b) return; const l = b.clientWidth, h = b.clientHeight; if (!l || !h || (l === L && h === H)) return; L = l; H = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(L, H, false); reveiller(); };
  function dessiner(t) {
    demande = 0; if (mort || !ici) return; const dt = Math.min(0.05, (t - avant) / 1000 || 0.016); avant = t; let bouge = false; const tendre = (a, b, v) => { const n = vers(a, b, dt, v); if (Math.abs(b - n) > 0.0004) { bouge = true; return n; } return b; };
    if (!tenu && Math.abs(elan) > 0.02) { tourVoulu += elan * dt; elan *= Math.exp(-3.2 * dt); bouge = true; } tour = tendre(tour, tourVoulu, 14); pente = tendre(pente, penteVoulue, 10); ouvert = tendre(ouvert, ouvertVoulu, 7);
    let baisse = 0, k = 0; const n = ici.etages.filter((e) => e.laVoulu).length; for (const e of ici.etages) { e.la = tendre(e.la, e.laVoulu, 8); e.o.visible = e.la > 0.02; e.o.position.y = e.y - baisse + ouvert * k * 0.13; e.o.position.x = (1 - e.la) * 1.1; baisse += e.h * (1 - e.la); if (e.laVoulu) k++; }
    ici.groupe.rotation.y = tour; const haut = ici.haut + ouvert * Math.max(0, n - 1) * 0.13, large = ici.rayon, demi = Math.max(haut / 2 * Math.cos(pente) + large * Math.sin(pente), large / (L / H)) * 1.14, d = demi / Math.tan(CHAMP * Math.PI / 360) + large * 0.6;
    cam.aspect = L / H; cam.position.set(0, haut / 2 + d * Math.sin(pente), d * Math.cos(pente)); cam.lookAt(0, haut / 2, 0); cam.updateProjectionMatrix(); r.render(scene, cam); if (bouge || tenu) reveiller(); else avant = 0;
  }
  function reveiller() { if (!demande && !mort) demande = requestAnimationFrame(dessiner); }
  const vue = new ResizeObserver(taille); vue.observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!mort) { jeter(); perdu(); } });
  canvas.addEventListener('pointerdown', (e) => { tenu = { x: e.clientX, y: e.clientY, t: e.timeStamp }; elan = 0; try { canvas.setPointerCapture(e.pointerId); } catch { /* déjà parti */ } reveiller(); });
  canvas.addEventListener('pointermove', (e) => { if (!tenu) return; const dx = e.clientX - tenu.x, dy = e.clientY - tenu.y, dt = Math.max(1, e.timeStamp - tenu.t); tourVoulu += dx * 0.011; elan = dx * 0.011 / dt * 1000 * 0.6; penteVoulue = Math.min(1.35, Math.max(0.05, penteVoulue + dy * 0.006)); tenu = { x: e.clientX, y: e.clientY, t: e.timeStamp }; reveiller(); });
  for (const f of ['pointerup', 'pointercancel']) canvas.addEventListener(f, () => { tenu = null; reveiller(); });
  function jeter() { mort = true; cancelAnimationFrame(demande); vue.disconnect(); lum.dispose(); for (const p of modeles.values()) p.then(({ groupe }) => groupe.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const v of Object.values(o.material)) if (v?.isTexture) v.dispose(); o.material.dispose(); } })).catch(() => {}); modeles.clear(); r.dispose(); canvas.remove(); }
  return {
    canvas, reveiller, jeter, get mort() { return mort; }, lire,
    /** Une image fixe de ce qui est affiché, pour le plat qui s'en va. */
    figer() { const c = document.createElement('canvas'); c.className = 'en3d'; if (ici) r.render(scene, cam); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); return c; },
    async montrer(p, sans = []) { const m = await lire(p.id); if (mort) return; if (ici) scene.remove(ici.groupe); ici = m; scene.add(m.groupe); lum.setSide(0, Math.max(0.8, m.rayon * 1.7)); for (const e of m.etages) e.la = e.laVoulu = sans.includes(e.ing) ? 0 : 1; ouvert = ouvertVoulu = 0; elan = 0; tourVoulu = 0; tour = -0.9; pente = penteVoulue = PENTE[p.type]; L = 0; taille(); reveiller(); },
    ecarter(oui) { ouvertVoulu = oui ? 1 : 0; reveiller(); }, retirer(sans) { for (const e of ici?.etages ?? []) e.laVoulu = sans.includes(e.ing) ? 0 : 1; reveiller(); }, get etages() { return ici?.etages.length ?? 0; },
  };
}
