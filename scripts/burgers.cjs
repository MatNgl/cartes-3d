// Les photos des burgers dans chaque style, prises par la vraie 3D du site, avec la même caméra que le décor : public/img/scene/<style>-<id>.webp, et <style>-support.webp pour ce qui est dessous.
// node scripts/burgers.cjs <port de vite> [style...]. À refaire quand un burger, un support ou la lumière d'un style change.
const { chromium } = require('playwright'); const sharp = require('sharp'); const { join } = require('node:path'); const { mkdirSync } = require('node:fs');
(async () => {
  const [port, ...styles] = process.argv.slice(2), T = 1100, S = T / 1.3, O = join(__dirname, '../public/img/scene'); mkdirSync(O, { recursive: true }); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const s of styles.length ? styles : ['diner', 'ketchup', 'motel', 'fumoir']) {
    const p = await b.newPage({ viewport: { width: T, height: T } }); p.on('pageerror', (e) => console.log('ERREUR', e.message)); await p.goto(`http://localhost:${port}/cuisine.html#poke`); await p.waitForFunction('window.__burger'); await p.addStyleTag({ content: 'html,body,#app{background:none!important} #app{display:none} canvas{position:fixed;inset:0;width:100%;height:100%}' });
    const ids = await p.evaluate(async ([s, T, S]) => { const [{ creerScene3D }, { CARTES }] = await Promise.all([import('/src/cuisines/scene3d.js'), import('/src/cuisines/donnees.js')]); const c = document.createElement('canvas'); document.body.append(c); const t = __burger.THEMES.burger.find((x) => x.id === s); window.m = await creerScene3D({ canvas: c, style: t, perdu() {} }); m.taille(T, T); m.placer({ S, cx: T / 2, cy: T / 2 }); window.avecSupport = !!t.support; return CARTES.burger.flatMap((f) => f.produits).map((x) => x.id); }, [s, T, S]);
    const garder = async (nom) => { await p.waitForTimeout(150); await sharp(await p.screenshot({ omitBackground: true })).resize(1000).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(join(O, `${s}-${nom}.webp`)); };
    for (const id of ids) { await p.evaluate((id) => m.montrer(id), id); await p.evaluate(() => m.seul('burger')); await garder(id); await p.evaluate(() => m.seul(null)); }
    if (await p.evaluate(() => avecSupport)) { await p.evaluate(() => m.montrer('classic_cheese')); await p.evaluate(() => m.seul('support')); await garder('support'); } console.log(s, ids.length); await p.close();
  }
  await b.close();
})();
