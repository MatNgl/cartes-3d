// Ce qu'il y a dans chaque plat, pour les filtres de la carte. Tout vient des ingrédients et des allergènes écrits sur la carte : rien n'est deviné au moment de filtrer.
// Restaurants fictifs : un vrai restaurant doit vérifier chaque ligne avant de s'en servir.
const PORC = ['jambon', 'prosciutto', 'spianata', 'ham', 'lardons', 'bacon', 'andouille'], VIANDE = ['beef_patty', 'smash_patty', 'fried_chicken', 'chicken'], POISSON = ['thon', 'smoked_salmon'];
/** Les plats déjà dressés, dont la recette ne nomme pas les pièces. Une panna cotta se fait d'ordinaire à la gélatine : on ne la dit ni végétarienne, ni sans porc. */
const DRESSES = { tagliere: ['porc'], lasagne: ['viande'], panna_cotta: ['porc'] };
const ALLERGENES = [['gluten', /gluten/i], ['lait', /lait/i], ['oeuf', /œuf/i], ['coque', /noix|noisette|amande|pistache/i], ['sesame', /sésame/i], ['poisson', /poisson/i]];
/** L'ensemble de ce que contient un plat. pieces : les identifiants de ses ingrédients ; allergenes : le texte de la carte. */
export function regime(id, pieces, allergenes) {
  const S = new Set(DRESSES[id] ?? []); for (const p of pieces) { if (PORC.includes(p)) S.add('porc'); if (VIANDE.includes(p)) S.add('viande'); if (POISSON.includes(p)) S.add('poisson'); } for (const [n, mot] of ALLERGENES) if (mot.test(allergenes)) S.add(n); return S;
}
const sans = (...L) => (S) => !L.some((x) => S.has(x));
export const FILTRES = [
  { id: 'vege', nom: 'Végétarien', garde: sans('porc', 'viande', 'poisson') }, { id: 'porc', nom: 'Sans porc', garde: sans('porc') }, { id: 'gluten', nom: 'Sans gluten', garde: sans('gluten') }, { id: 'lait', nom: 'Sans lait', garde: sans('lait') },
  { id: 'oeuf', nom: 'Sans œuf', garde: sans('oeuf') }, { id: 'coque', nom: 'Sans fruits à coque', garde: sans('coque') }, { id: 'sesame', nom: 'Sans sésame', garde: sans('sesame') },
];
