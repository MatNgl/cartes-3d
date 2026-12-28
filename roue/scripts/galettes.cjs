// Les images des galettes, prises dans le vrai moteur. Le serveur de développement doit être ouvert (npm run dev:roue -- --port 5190).
// node scripts/galettes.cjs plats [id...]     ronde-<id>.webp (vue de haut, sans assiette) et <id>.webp (secours de la roue)
// node scripts/galettes.cjs styles [style...]  vaisselle-<style>.webp (l'assiette seule) et fond-<style>.webp (le décor seul)
const { chromium } = require('playwright'); const sharp = require('sharp'); const { join } = require('node:path');
const IMG = join(__dirname, '../public/img'), [quoi, ...liste] = process.argv.slice(2), T = 1200;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ouvrir = async (style, W, H) => { const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', (e) => console.log('ERREUR', e.message)); await p.goto(`http://localhost:${process.env.PORT || 5190}/galettes.html?essai&version=1#${style}`); await p.waitForFunction('window.__toutPret && window.__carte.etat.pret', null, { timeout: 60000 }); await p.addStyleTag({ content: 'html,body,#site{background:none!important} #site>*:not(#ciel){display:none!important}' }); return p; };
  const garder = async (p, nom, cote, q = 84) => { await sharp(await p.screenshot({ omitBackground: true })).resize(cote).webp({ quality: q, alphaQuality: 90, effort: 6 }).toFile(`${IMG}/${nom}.webp`); console.log(nom); };
  if (quoi === 'plats') {
    const p = await ouvrir('faience', T, T); const ids = liste.length ? liste : await p.evaluate(() => __carte.CARTE.map((r) => r.id));
    for (const id of ids) for (const [nom, rayon, pente, cote] of [[`ronde-${id}`, T * 780 / 1680, 0, 800], [id, T / 2.1, undefined, 1000]]) { await p.evaluate(async ([id, rayon, pente, T]) => { const m = __carte.moteur, r = __carte.CARTE.find((x) => x.id === id), d = await m.charger(r); __carte.rienDessous?.(); m.habiller(null, { env: 0.68, cle: 2.8, teinte: '#fff8ec', rebond: 0.45 }); m.taille(T, T, 1); m.cadrer({ rayon, cx: T / 2, cy: T / 2, pente }); d.assiette.visible = false; m.dessiner([{ id, x: 0, angle: 0 }]); }, [id, rayon, pente, T]); await garder(p, nom, cote); }
  } else for (const s of liste.length ? liste : ['phare', 'faience', 'mariniere', 'dinard', 'port', 'gwenn']) {
    let p = await ouvrir(s, T, T); await p.evaluate(async (T) => { const c = __carte, m = c.moteur, r = c.CARTE[0], d = await m.charger(r); c.rienDessous(); const st = c.STYLES.find((x) => x.id === c.etat.style); m.habiller(null, st.lumiere); m.taille(T, T, 1); m.cadrer({ rayon: T / 2.4, cx: T / 2, cy: T / 2, pente: 0 }); for (const o of d.groupe.children) o.visible = o === d.assiette; m.dessiner([{ id: r.id, x: 0, angle: 0 }]); }, T); await garder(p, `vaisselle-${s}`, 900, 86); await p.close();
    p = await ouvrir(s, 780, 1240); await p.evaluate(() => { const c = __carte, m = c.moteur; c.rienDessous(); const st = c.STYLES.find((x) => x.id === c.etat.style); c.fond.poser([{ id: st.vitrine, x: 390, y: 620, loin: 0, angle: 0 }]); c.fond.u.uPlat.value = 0.01; m.dessiner([]); }); await garder(p, `fond-${s}`, 780, 76); await p.close();
  }
  await b.close();
})();
