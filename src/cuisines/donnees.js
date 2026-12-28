// Les cuisines de la vitrine. L'italienne a ses propres pages ; les suivantes sont ici : leurs produits, leurs prix (en euros, inventés) et de quoi ils sont faits.
// Les identifiants sont ceux de la banque. Un produit n'apparaît sur la carte que le jour où elle l'a livré.
import { recettes, supplements } from '../../aliments.json';
import { MAX_PLUS } from '../commun/prix.js';
import { regime } from '../commun/regimes.js';
export { MAX_PLUS };
export const CUISINES = [
  { id: 'italien', nom: 'Italienne', etat: 'Onze styles', href: '' },
  { id: 'burger', nom: 'Burgers', etat: 'Quatre styles', href: 'cuisine.html#burger' },
  { id: 'galette', nom: 'Galettes et crêpes', etat: 'Six styles', href: 'roue/galettes.html' },
  { id: 'poke', nom: 'Poké', etat: 'Bientôt', href: 'cuisine.html#poke' },
];
export const PIECES = { // identifiant dans la banque : nom sur la carte
  bun_sesame: 'pain brioché au sésame', bun_potato: 'pain à la pomme de terre', beef_patty: 'steak haché', smash_patty: 'steak smashé', fried_chicken: 'poulet pané', veggie_patty: 'galette de légumes', cheddar: 'cheddar', raclette: 'raclette', bacon: 'bacon grillé', lettuce: 'salade', tomato_slice: 'tomate', pickle: 'cornichons', red_onion: 'oignon rouge', fried_onion: 'oignons frits', sauce_burger: 'sauce burger', sauce_bbq: 'sauce barbecue', sauce_mayo: 'mayonnaise',
  egg: 'œuf miroir', ham: 'jambon blanc', emmental: 'emmental', lardons: 'lardons', mushroom: 'champignons', cream: 'crème', goat_cheese: 'chèvre', honey: 'miel', walnut: 'noix', spinach: 'épinards', smoked_salmon: 'saumon fumé', andouille: 'andouille de Guémené', onion_confit: 'oignons confits', butter: 'beurre demi-sel', sugar: 'sucre', caramel: 'caramel au beurre salé', chocolate: 'chocolat noisette', potato: 'pommes de terre', chicken: 'poulet effiloché', avocado: 'avocat', jalapeno: 'piment jalapeño', banana: 'banane', lemon: 'citron',
};
/** La banque a livré ce plat : ses ingrédients viennent de sa recette. */
export const livre = (p) => recettes[p.id]?.dish === p.id;
const b = (id, nom, prix) => ({ id, nom, prix, type: 'burger', etages: recettes[id]?.ing.map((i) => i.id) ?? [] }), s = (id, nom, prix, texte, allergenes = '') => ({ id, nom, prix, type: 'simple', texte, allergenes });
const TOUTE = {
  burger: [
    { nom: 'Burgers', produits: [b('classic_cheese', 'Classic Cheese', 12.5), b('double_smash', 'Double Smash', 14), b('bacon_bbq', 'Bacon BBQ', 14.5), b('crispy_chicken', 'Crispy Chicken', 13.5), b('montagnard', 'Montagnard', 15), b('veggie', 'Veggie', 13)] },
    { nom: 'À côté', produits: [s('fries', 'Frites maison', 4.5, 'Coupées et cuites deux fois sur place'), s('onion_rings', 'Onion rings', 5, 'Six rondelles d’oignon panées', 'gluten, lait, œufs')] },
    { nom: 'Sucré', produits: [s('cookie', 'Cookie', 4, 'Pépites de chocolat, fleur de sel', 'gluten, lait, œufs'), s('milkshake', 'Milkshake vanille', 6.5, 'Glace vanille, lait entier, chantilly', 'lait')] }],
};
/** La carte telle qu'on la montre : les familles qui ont au moins un produit livré. */
export const CARTES = Object.fromEntries(Object.entries(TOUTE).map(([c, F]) => [c, F.map((f) => ({ ...f, produits: f.produits.filter(livre) })).filter((f) => f.produits.length)]));
/** Les allergènes de chaque pièce, tels qu'un restaurant les écrirait (à vérifier par lui). Pour les filtres de la carte. */
const ALLERGENES = { bun_sesame: 'gluten, sésame, lait, œufs', bun_potato: 'gluten, lait, œufs', sauce_burger: 'œufs, moutarde', sauce_mayo: 'œufs, moutarde', cheddar: 'lait', raclette: 'lait', fried_chicken: 'gluten, œufs', veggie_patty: 'gluten', fried_onion: 'gluten' };
export const regimeDe = (p) => regime(p.id, p.etages ?? [], p.allergenes ?? p.etages.map((i) => ALLERGENES[i] ?? '').join(', '));
export const texte = (p) => { const l = p.etages?.map((i) => PIECES[i]); if (!l) return p.texte; const t = [...new Set(l)].join(', '); return t[0].toUpperCase() + t.slice(1); };
export const prix = (n) => `${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}\u00a0€`;
/** Ce qu'on peut retirer d'un produit : tout, sauf le pain et ce qui fait le burger. */
const FIXES = ['bun_sesame', 'bun_potato', 'beef_patty', 'smash_patty', 'fried_chicken', 'veggie_patty'];
export const retirables = (p) => { return [...new Set(p.etages ?? [])].filter((i) => !FIXES.includes(i)); };
/** Ce qu'on peut ajouter, et à quel prix. La banque en propose d'autres : il suffit de leur donner un prix ici. */
export const PRIX_PLUS = { bacon: 2, egg: 1.5, cheddar: 1, raclette: 1.5, avocado: 2, mushroom: 1.5, onion_confit: 1, fried_onion: 1, tomato_slice: 0.5, red_onion: 0.5, pickle: 0.5, jalapeno: 1, smash_patty: 3, beef_patty: 4 };
export const ajouts = (p) => (p.type === 'burger' && livre(p) ? supplements[p.id] ?? [] : []).filter((s) => PRIX_PLUS[s.id]);
export const prixDe = (p, plus = []) => p.prix + plus.reduce((n, i) => n + (PRIX_PLUS[i] ?? 0), 0);
export const produits = (c) => CARTES[c].flatMap((f) => f.produits);
export const trouver = (c, id) => produits(c).find((p) => p.id === id);
