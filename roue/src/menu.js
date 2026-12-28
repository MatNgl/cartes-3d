// Toute la carte, d'un geste vers le haut : la photo, le nom, les ingrédients et le prix de chaque plat ; en mode commande, de quoi l'ajouter. Toucher un plat le fait venir en grand.
import { FAMILLES } from './carte.js';
import { garnir } from './envol.js';
import { listeEcrite, prixEcrit } from './texte.js';
const nouveau = (nom, classe, texte = '') => { const e = document.createElement(nom); e.className = classe; e.textContent = texte; return e; };
/** choisir(r, rect) : on veut voir ce plat, sa photo est là ; brancher(rangee, r, depart) : le bouton d'ajout. */
export function creerMenu({ hote, choisir, brancher, reduit, change = () => {} }) {
  const el = nouveau('div', 'menu'), voile = nouveau('div', 'menu__voile'), feuille = nouveau('section', 'menu__feuille'), tete = nouveau('header', ''), corps = nouveau('div', 'menu__corps defile'), titre = nouveau('h2', 'titre', 'La carte'), fermer = nouveau('button', 'fermer'); el.hidden = true; feuille.setAttribute('role', 'dialog'); feuille.setAttribute('aria-modal', 'true'); feuille.setAttribute('aria-label', 'Toute la carte');
  fermer.type = 'button'; fermer.setAttribute('aria-label', 'Fermer la carte'); fermer.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'; tete.append(titre, fermer); feuille.append(tete, corps); el.append(voile, feuille); hote.append(el);
  const bouton = nouveau('button', 'bouton-menu'); bouton.type = 'button'; bouton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.500h3M4 12h3M4 17.500h3M10.500 6.500H20M10.500 12H20M10.500 17.500H20"/></svg><span>Carte</span>'; bouton.setAttribute('aria-label', 'Voir toute la carte'); hote.append(bouton);
  let y = 1, v = 0, but = 1, tenu = false, tourne = false, avant = 0, style = null, ouvreur = null; const poser = () => { feuille.style.transform = `translateY(${(y * 100).toFixed(2)}%)`; voile.style.opacity = (1 - y) * 0.6; };
  function boucle(t) { if (tenu) { tourne = false; return; } const dt = Math.min(0.033, avant ? (t - avant) / 1000 : 0.016); avant = t; for (let i = 0; i < 4; i++) { v += (-210 * (y - but) - 27 * v) * dt / 4; y += v * dt / 4; } y = Math.max(0, y); if (Math.abs(y - but) < 0.001 && Math.abs(v) < 0.02) { y = but; v = 0; tourne = false; poser(); if (y === 1) { el.hidden = true; } return; } poser(); requestAnimationFrame(boucle); }
  const aller = (n, vite = 0) => { but = n; v = vite; if (n === 0 && el.hidden) { el.hidden = false; } if (reduit) { y = n; v = 0; poser(); el.hidden = n === 1; } else if (!tourne) { tourne = true; avant = 0; requestAnimationFrame(boucle); } change(n === 0); };
  function remplir(s) {
    if (style === s) return; style = s; corps.replaceChildren(...FAMILLES.map((f) => { const g = nouveau('section', ''), l = nouveau('ul', ''); if (FAMILLES.length > 1) g.append(nouveau('h3', 'titre', f.nom)); for (const r of f.produits) {
      const li = nouveau('li', ''), b = nouveau('button', 'menu__plat'), plat = garnir(nouveau('div', 'plat'), s, r.id, true), t = nouveau('span', 'menu__texte'), rangee = nouveau('div', 'rangee'); b.type = 'button'; b.dataset.id = r.id; t.append(nouveau('b', 'titre', r.nom), nouveau('small', '', listeEcrite(r)), nouveau('i', 'chiffre', prixEcrit(r.prix))); b.append(plat, t);
      b.onclick = () => { const q = plat.getBoundingClientRect(); fermerMenu(false); choisir(r, q); }; brancher?.(rangee, r, () => { const q = plat.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, r: q.width / 2 }; }); li.append(b, rangee); l.append(li); } g.append(l); return g; }));
  }
  const ouvrir = (s) => { ouvreur = document.activeElement; remplir(s); el.hidden = false; poser(); aller(0); fermer.focus({ preventScroll: true }); }, fermerMenu = (rendre = true) => { if (but === 1) return false; aller(1); if (rendre) ouvreur?.focus?.({ preventScroll: true }); return true; };
  fermer.onclick = () => fermerMenu(); voile.onclick = () => fermerMenu();
  // le doigt tire la feuille : vers le haut depuis la scène (saisir), vers le bas par son en-tête, ou par la liste quand elle est tout en haut
  let geste = null; const suivre = (e) => { const h = feuille.offsetHeight || 1; y = Math.min(1, Math.max(0, geste.de + (e.clientY - geste.y) / h)); geste.traces.push([e.timeStamp, y]); while (geste.traces.length > 2 && e.timeStamp - geste.traces[0][0] > 90) geste.traces.shift(); poser(); };
  const lacher = (e) => { if (!geste) return; const T = geste.traces, [t0, a] = T[0], [t1, b] = T.at(-1); const { de } = geste; geste = null; tenu = false; const vite = e.timeStamp - t1 > 80 || t1 - t0 < 8 ? 0 : (b - a) / (t1 - t0) * 1000; aller(y + vite * 0.16 < (de > 0.5 ? 0.84 : 0.2) ? 0 : 1, vite); }; // un petit geste suffit, dans un sens comme dans l'autre
  const prendre = (e) => { tenu = true; v = 0; geste = { y: e.clientY, de: y, traces: [[e.timeStamp, y]] }; };
  let depart = null; feuille.addEventListener('pointerdown', (e) => { depart = e.target.closest('.rangee, .fermer') ? null : { y: e.clientY, x: e.clientX, id: e.pointerId, tete: !!e.target.closest('header') }; });
  feuille.addEventListener('pointermove', (e) => { if (geste) return e.pointerType && suivre(e); if (!depart || e.pointerId !== depart.id) return; const dy = e.clientY - depart.y; if (Math.abs(dy) > 7 && dy > 0 && dy > Math.abs(e.clientX - depart.x) && (depart.tete || corps.scrollTop <= 0)) { prendre(e); try { feuille.setPointerCapture(e.pointerId); } catch { /* déjà parti */ } } });
  for (const t of ['pointerup', 'pointercancel']) feuille.addEventListener(t, (e) => { depart = null; lacher(e); });
  return { el, bouton, ouvrir, fermer: fermerMenu, get ouvert() { return but === 0; }, oublier() { style = null; aller(1); y = 1; v = 0; el.hidden = true; poser(); },
    /** Un doigt monte depuis la scène : la feuille le suit. */
    saisir(e, s) { remplir(s); el.hidden = false; y = 1; prendre(e); poser(); but = 0; }, suivre: (e) => geste && suivre(e), lacher };
}
