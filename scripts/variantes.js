// Écrit une copie de chaque page de collection par style, avec son titre, son texte et son image d'aperçu (src/commun/apercus.js). La construction échoue si une image manque.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { COLLECTIONS } from '../src/commun/apercus.js';
const net = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** noms : les collections de ce site ; pub(f) : le chemin d'un fichier de public ; base : l'adresse publique. */
export const variantes = ({ noms, pub, base }) => ({ name: 'variantes', apply: 'build', enforce: 'post', generateBundle(_, bundle) {
  for (const c of noms) { const { page, prefixe, ancre, image, suite, styles } = COLLECTIONS[c], html = String(bundle[page].source);
    for (const [id, [nom, dit]] of Object.entries(styles)) {
      const f = image(id); if (!existsSync(pub(f))) this.error(`Il manque l'image d'aperçu ${f} (scripts/apercus.cjs)`); const v = createHash('sha1').update(readFileSync(pub(f))).digest('hex').slice(0, 8), titre = net(`${nom} | ${suite}`), texte = net(`${dit} Restaurant fictif, projet de démonstration.`), url = `${base}${prefixe}${id}.html`;
      const mettre = (h, re, par) => { if (!re.test(h)) this.error(`${page} : balise introuvable ${re}`); return h.replace(re, par); }; let h = html;
      h = mettre(h, /<title>[^<]*<\/title>/, `<title>${titre}</title>`); h = mettre(h, /<html /, `<html data-depart="${ancre}${id}" `); h = mettre(h, /(<meta name="description" content=")[^"]*/, `$1${texte}`);
      for (const [k, t] of [['og:title', titre], ['og:description', texte], ['og:url', url], ['og:image', `${base}${f}?v=${v}`], ['og:image:alt', net(`Un plat dans le style ${nom}.`)]]) h = mettre(h, new RegExp(`(<meta property="${k}" content=")[^"]*`), `$1${t}`);
      this.emitFile({ type: 'asset', fileName: `${prefixe}${id}.html`, source: h });
    } }
} });
