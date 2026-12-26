import { ajuster, RESTO } from '../commun/resto.js';
import { creerBarre, creerEnseigne } from '../commun/accueil.js';
import '@fontsource-variable/anybody/wdth.css';
import '@fontsource/forum/latin-400.css';
import '@fontsource/limelight/latin-400.css';
import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import './catalogue.css';

// en démo, chaque bande porte le nom du restaurant dans les lettres du style, et le nom du style en petit
if (RESTO) for (const b of document.querySelectorAll('.band b')) {
  const small = document.createElement('small'), style = b.innerHTML.split('<small')[0].replace('<br>', ' '); small.textContent = style; b.replaceChildren(RESTO.nom, small);
  b.classList.add('nom'); ajuster(b, () => b.parentElement.clientWidth * (innerWidth < 700 ? 0.5 : 0.6), { haut: () => b.parentElement.clientHeight * 0.84, mini: 14 });
}
if (RESTO) document.title = `La carte de ${RESTO.nom} | Pizza Carte`;

const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
const panels = ['p-carte', 'p-commande'].map((id) => document.getElementById(id));

// Une seule barre : les collections, et l’interrupteur qui passe de la carte à la commande. L’adresse le retient, et les autres collections s’ouvrent pareil.
const bar = creerBarre({ page: 'scene', base: './', changer: (on) => pick(+on) }); document.querySelector('.barre').replaceWith(bar.el);
function pick(i, write = true) {
  if (panels[i].hidden) {
    root.classList.remove('is-on');
    panels.forEach((p, k) => { p.hidden = k !== i; });
    document.querySelector('main').scrollTop = 0; panels[i].getBoundingClientRect(); // les pizzas repartent du bord, puis entrent
    requestAnimationFrame(() => root.classList.add('is-on'));
  }
  bar.peindre(!!i); if (write) history.replaceState(null, '', i ? '#commande' : '#carte');
}
const fromHash = () => pick(location.hash === '#commande' ? 1 : 0, false);
fromHash(); addEventListener('hashchange', fromHash);
document.querySelector('main').append(creerEnseigne('./', [
  { fond: '#b8321f', encre: '#f2e0c6', style: { fontFamily: "'Anybody Variable'", fontWeight: 800, fontStretch: '112%', letterSpacing: '-.02em' } }, { fond: '#17463a', encre: '#f5efe1', style: { fontFamily: 'Limelight' } },
  { fond: '#c9b6f0', encre: '#3a0b1e', style: { fontFamily: "'Bagel Fat One'" } }, { fond: '#1f1a16', encre: '#e9e3d8', style: { fontFamily: 'Forum', textTransform: 'uppercase', letterSpacing: '.09em' } }]));

// Le style choisi prend tout l’écran, puis sa page s’ouvre : on y entre plutôt qu’on n’y saute.
for (const p of panels) p.addEventListener('click', (e) => {
  const a = e.target.closest('.band');
  if (!a || calm.matches || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  a.classList.add('is-chosen'); p.classList.add('is-leaving');
  setTimeout(() => { location.href = a.href; }, 560);
});
// retour arrière : la page peut revenir telle qu’on l’a laissée
addEventListener('pageshow', () => { for (const p of panels) { p.classList.remove('is-leaving'); p.querySelector('.is-chosen')?.classList.remove('is-chosen'); } });
requestAnimationFrame(() => root.classList.add('is-on'));
