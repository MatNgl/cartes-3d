// Les quatre styles des burgers. lieu : le décor, une vraie scène rendue dans Blender (scripts/lieux) avec la même caméra que la 3D ; Ketchup garde son affiche dessinée.
// pente : la hauteur du regard, en degrés, la même que dans scripts/lieux ; look : la lumière de la 3D (stage/light.js) ; support : ce sur quoi le burger est posé (support.js) ; passage : comme on change de burger (passages.js).
// Les couleurs et les lettres sont dans themes.css, sous [data-style].
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const THEMES = {
  burger: [
    { id: 'diner', nom: 'Flipper', vitrine: 'classic_cheese', police: () => import('@fontsource/yellowtail/latin-400.css'), lieu: true, pente: 9.5, support: 'diner', passage: 'glisse', look: { key: 3, keyColor: '#fff4e6', env: 0.55, rim: 1.1, rimColor: '#ff9aa6', bounce: 0.8 }, ombre: 0.5 },
    { id: 'ketchup', nom: 'Ketchup', vitrine: 'bacon_bbq', police: () => import('@fontsource/bangers/latin-400.css'), pente: 11.5, passage: 'explose', look: {}, ombre: 0.32,
      decor: () => `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="rayons" fill="#ffd21f" transform="translate(200 200)"><g class="rayons__t">${rep(16, (i) => `<path transform="rotate(${i * 22.5})" d="M0 0-34-420H34z"/>`)}</g></g></svg><i class="trame"></i>` },
    { id: 'motel', nom: 'Motel', vitrine: 'double_smash', police: () => import('@fontsource/fontdiner-swanky/latin-400.css'), lieu: true, pente: 5, support: 'motel', passage: 'route', look: { key: 2.7, keyColor: '#ffd9b0', env: 0.42, rim: 2.6, rimColor: '#ff7a4a', bounce: 0.7 }, ombre: 0.55 },
    { id: 'fumoir', nom: 'Fumoir', vitrine: 'montagnard', police: () => import('@fontsource/rye/latin-400.css'), lieu: true, pente: 7, support: 'fumoir', passage: 'penombre', look: { key: 2.8, keyColor: '#ffe3c0', env: 0.34, rim: 3, rimColor: '#ff5a1e', bounce: 0.6 }, ombre: 0.6 },
  ],
};
