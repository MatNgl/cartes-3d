// Le panier d'une cuisine : une pizzeria et un restaurant de burgers ne livrent pas la même commande, chacun a donc le sien, le même dans tous ses styles.
// Rien ne quitte l'appareil : c'est un prototype.
import { fraisDe, LIVRAISON, EMPORTER, MAX } from '../commun/prix.js';
import { MENTION, RESTO } from '../commun/resto.js';
import { ajouts, MAX_PLUS, prix, prixDe, retirables, trouver, PIECES } from './donnees.js';
const el = (nom, cls = '', dedans = '') => { const e = document.createElement(nom); if (cls) e.className = cls; e.innerHTML = dedans; return e; }, bouton = (cls, mot, fait) => { const b = el('button', cls); b.type = 'button'; b.textContent = mot; b.onclick = fait; return b; };
export const nombre = (n) => `${n} article${n > 1 ? 's' : ''}`;
const cle = (l) => [l.id, ...[...l.sans].sort(), ...[...l.plus].sort().map((i) => `+${i}`)].join('-');
const enMots = (L) => L.map((i) => PIECES[i]).join(', ');

export function creerPanier(c, vignette) {
  const CLE = `cartes-3d.panier.${c}`; const lire = () => { let p = null; try { p = JSON.parse(localStorage.getItem(CLE)); } catch { /* illisible : on repart de rien */ }
    return { service: p?.service === 'emporter' ? 'emporter' : 'livraison', lignes: (Array.isArray(p?.lignes) ? p.lignes : []).filter((l) => l && l.n > 0 && trouver(c, l.id)).map((l) => ({ id: l.id, n: Math.min(MAX, Math.round(l.n)), sans: retirables(trouver(c, l.id)).filter((i) => l.sans?.includes(i)), plus: (Array.isArray(l.plus) ? [...new Set(l.plus)] : []).filter((i) => ajouts(trouver(c, l.id)).some((s) => s.id === i)).slice(0, MAX_PLUS) })) }; };
  let etat = lire(), etape = 'panier', passee = null; const entendre = new Set(), prevenir = () => { entendre.forEach((f) => f()); peindre(); }, change = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* navigation privée */ } prevenir(); };
  addEventListener('storage', (e) => { if (e.key === CLE) { etat = lire(); prevenir(); } }); addEventListener('pageshow', (e) => { if (e.persisted) { etat = lire(); prevenir(); } });
  const compte = () => etat.lignes.reduce((n, l) => n + l.n, 0), sous = () => etat.lignes.reduce((n, l) => n + prixDe(trouver(c, l.id), l.plus) * l.n, 0), frais = () => fraisDe(etat.service, sous()), total = () => sous() + frais();
  const poser = (k, n) => { etat.lignes = etat.lignes.map((l) => (cle(l) === k ? { ...l, n: Math.min(MAX, n) } : l)).filter((l) => l.n > 0); change(); };
  function ajouter(id, sans = [], n = 1, plus = []) { const l = { id, sans: [...sans], plus: [...plus], n }, deja = etat.lignes.find((x) => cle(x) === cle(l)); if (deja) deja.n = Math.min(MAX, deja.n + n); else etat.lignes.push(l); if (etape === 'confirmee') etape = 'panier'; change(); }

  const d = el('dialog', 'panier'), tete = el('header', '', '<h2></h2>'), corps = el('div', 'panier__corps'), pied = el('footer'); const fermer = () => d.close(), x = bouton('rond', '', fermer); x.setAttribute('aria-label', 'Fermer'); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  tete.append(x); d.append(tete, corps, pied); d.setAttribute('aria-label', 'Votre panier'); d.onclick = (e) => { if (e.target === d) fermer(); };
  const ligne = (a, b, cls = '') => el('p', `somme ${cls}`, `<span>${a}</span><b>${b}</b>`), garde = { nom: '', tel: '', rue: '' };
  const CHAMPS = { rue: ['Adresse de livraison', 'street-address', (v) => v.length > 5, 'Indiquez le numéro, la rue et la ville.'], nom: ['Votre nom', 'name', (v) => v.length > 1, 'Indiquez votre nom.'], tel: ['Téléphone', 'tel', (v) => v.replace(/\D/g, '').length >= 10, 'Indiquez un numéro à dix chiffres.'] };
  function choix() { const s = el('div', 'service'); s.setAttribute('role', 'radiogroup'); s.setAttribute('aria-label', 'Service'); for (const [id, mot] of [['livraison', 'Livraison'], ['emporter', 'À emporter']]) { const b = bouton('', mot, () => { etat.service = id; change(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(etat.service === id)); s.append(b); } return s; }
  function peindre() {
    if (!d.open) return; const liv = etat.service === 'livraison', n = compte(); if (etape !== 'confirmee' && !n) etape = 'panier'; const h2 = tete.firstChild; pied.replaceChildren(); d.dataset.etape = etape;
    if (etape === 'confirmee') {
      h2.textContent = 'C’est noté'; const o = passee, L = el('ul', 'recap'); for (const l of o.lignes) { const li = el('li'); li.textContent = `${l.n} × ${trouver(c, l.id).nom}`; L.append(li); } const m = el('p', 'merci'), ou = el('p'); m.textContent = `Merci ${o.nom} !`; ou.textContent = o.liv ? `Livraison vers ${o.heure}, ${o.rue}` : `À retirer vers ${o.heure}${RESTO?.lieu ? `, ${RESTO.lieu}` : ''}`;
      corps.replaceChildren(m, ou, L, ligne(o.liv ? 'À régler au livreur' : 'À régler au comptoir', prix(o.total), 'total'), el('p', 'petit', 'Démonstration : aucune commande n’est vraiment en route.')); pied.append(bouton('fort', 'Revenir à la carte', () => { etape = 'panier'; fermer(); })); return;
    }
    if (!n) { h2.textContent = 'Votre panier'; corps.replaceChildren(el('p', 'vide', 'Votre panier est vide. Touchez + à côté d’un plat.')); pied.append(bouton('fort', 'Voir la carte', fermer)); return; }
    if (etape === 'panier') {
      h2.textContent = 'Votre panier'; const L = el('ul', 'lignes');
      for (const l of etat.lignes) { const p = trouver(c, l.id), k = cle(l), li = el('li', '', `<span class="mini">${vignette(p, l.sans)}</span><div><b></b><small></small><span>${prix(prixDe(p, l.plus) * l.n)}</span></div>`); li.querySelector('b').textContent = p.nom; const s = li.querySelector('small'); const dit = [l.sans.length && `sans ${enMots(l.sans)}`, l.plus.length && `avec ${enMots(l.plus)}`].filter(Boolean).join(', '); if (dit) s.textContent = dit[0].toUpperCase() + dit.slice(1); else s.remove(); const q = el('div', 'quantite'), m = bouton('', '−', () => poser(k, l.n - 1)), a = bouton('', '+', () => poser(k, l.n + 1)); m.setAttribute('aria-label', l.n > 1 ? `Un ${p.nom} de moins` : `Retirer ${p.nom}`); a.setAttribute('aria-label', `Un ${p.nom} de plus`); a.disabled = l.n >= MAX; q.append(m, el('output', '', String(l.n)), a); li.append(q); L.append(li); }
      const reste = LIVRAISON.offerteDes - sous(); corps.replaceChildren(choix(), L); pied.append(...(liv ? [ligne('Livraison', frais() ? prix(frais()) : 'Offerte')] : []), ...(liv && reste > 0 ? [el('p', 'petit', `Encore ${prix(reste)} et la livraison est offerte.`)] : []), ligne('Total', prix(total()), 'total'), bouton('fort', liv ? 'Choisir la livraison' : 'Choisir le retrait', () => { etape = 'coordonnees'; peindre(); })); return;
    }
    h2.textContent = liv ? 'Livraison' : 'À emporter'; const f = el('form'); f.noValidate = true; f.id = 'coordonnees'; const demandes = liv ? ['rue', 'nom', 'tel'] : ['nom', 'tel'];
    for (const k of demandes) { const [mot, auto, , manque] = CHAMPS[k], lab = el('label', '', `<span>${mot}</span><input name="${k}" autocomplete="${auto}" ${k === 'tel' ? 'type="tel" inputmode="tel"' : 'type="text"'} maxlength="120"><em hidden>${manque}</em>`), i = lab.querySelector('input'); i.value = garde[k]; i.oninput = () => { garde[k] = i.value; if (CHAMPS[k][2](i.value.trim())) { lab.querySelector('em').hidden = true; i.removeAttribute('aria-invalid'); } }; f.append(lab); }
    const delai = (liv ? LIVRAISON : EMPORTER).delai; f.append(el('p', 'petit', `${liv ? 'Chez vous' : 'Prête'} dans ${delai[0]} à ${delai[1]} minutes. ${MENTION}`));
    f.onsubmit = (e) => { e.preventDefault(); let premier = null; for (const k of demandes) { const i = f.elements[k], ok = CHAMPS[k][2](i.value.trim()); i.closest('label').querySelector('em').hidden = ok; if (ok) i.removeAttribute('aria-invalid'); else { i.setAttribute('aria-invalid', 'true'); premier ??= i; } } if (premier) { premier.focus(); return; }
      passee = { lignes: etat.lignes, liv, total: total(), nom: garde.nom.trim(), rue: garde.rue.trim(), heure: new Date(Date.now() + delai[1] * 6e4).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h ') }; etat.lignes = []; etape = 'confirmee'; change(); corps.scrollTop = 0; };
    corps.replaceChildren(f); const env = bouton('fort', `Commander, ${prix(total())}`, () => f.requestSubmit()); pied.append(bouton('leger', 'Retour au panier', () => { etape = 'panier'; peindre(); }), env);
  }
  return { el: d, ajouter, compte, sous, ouvrir() { if (etape === 'coordonnees') etape = 'panier'; d.showModal(); peindre(); }, suivre: (f) => { entendre.add(f); return () => entendre.delete(f); }, get lignes() { return etat.lignes; } };
}
