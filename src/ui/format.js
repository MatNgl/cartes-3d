import { EMPORTER } from '../commun/prix.js';
import { ajuster, nomDe } from '../commun/resto.js';
import { SAC } from '../commun/accueil.js';
let holes = 0; // sur la carte, le sac est découpé dans le bouton : il se voit sur la couleur de chaque plat
const cutBag = () => { const id = `sac-${++holes}`; return `<svg class="creux" viewBox="0 0 24 24" aria-hidden="true"><mask id="${id}"><rect width="24" height="24" fill="#fff"/><path transform="translate(3.600 3.300) scale(.7)" d="M5 8.500h14l-1 12H6zM8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500" fill="none" stroke="#000" stroke-width="2.300"/></mask><circle cx="12" cy="12" r="12" fill="currentColor" stroke="none" mask="url(#${id})"/></svg>`; };

export const NB = '\u00a0';
export const priceOf = (pizza, mode) => pizza.price - (mode === 'box' && !pizza.dish ? EMPORTER.remise : 0);
export const euros = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + NB + '€';
const lower = (s) => s[0].toLowerCase() + s.slice(1);
export const ingredientLabels = (pizza) => pizza.ing.map((i, n) => (n ? lower(i.label) : i.label).replace(/(\d) /g, '$1\u00a0'));
export const ingredientLine = (pizza) => ingredientLabels(pizza).join(', ');

export const h = (tag, props = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.filter((x) => x != null));
  return el;
};
/** l’en-tête d’un style : une flèche et le nom, qui ramènent tous deux à l’accueil, puis l’interrupteur entre la carte et la commande du même style. what : ce qu’est la page, pour les lecteurs d’écran */
export const heading = (style, what, { usage = 'carte', tag = 'h1', cls = 'brand__name' } = {}) => {
  const name = nomDe(style), home = h('a', { class: 'home', href: `./index.html#${usage}`, title: 'Tous les styles' }, name); ajuster(home, () => innerWidth - (innerWidth < 1000 ? 168 : innerWidth * 0.72));
  const href = `./index.html#${usage}`, back = h('a', { class: 'back', href, 'aria-label': 'Tous les styles' });
  back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4.5M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const on = usage === 'commande', id = on ? document.documentElement.dataset.shop : /([\w-]+?)(?:\.html)?$/.exec(location.pathname)?.[1], // la page, pas le nom : en démo, c’est celui du restaurant
     swap = h('a', { class: 'inter', role: 'switch', 'aria-checked': String(on), 'aria-label': 'Commander', title: on ? 'Revenir à la carte' : 'Commander', href: on ? `./${id}.html` : `./commande.html#${id}`,
    onclick: (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || matchMedia('(prefers-reduced-motion: reduce)').matches) return; e.preventDefault(); swap.setAttribute('aria-checked', String(!on)); setTimeout(() => { location.href = swap.href; }, 210); } }); // le bouton glisse, puis la page change
  swap.innerHTML = `<i>${on ? SAC : cutBag()}</i>`; addEventListener('pageshow', () => swap.setAttribute('aria-checked', String(on)));
  return [back, h(tag, { class: cls }, home, h('span', { class: 'vh' }, `, ${what}`)), swap];
};
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
