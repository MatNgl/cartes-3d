// Les cuisines de la vitrine. L'italienne a ses propres pages ; les suivantes sont ici : leurs produits, leurs prix (en euros, inventés) et de quoi ils sont faits.
// Les identifiants des produits et des pièces sont ceux demandés à la banque de modèles : le jour où elle les livre, la 3D prend la place des croquis (croquis.js).
import { recettes, supplements } from '../../aliments.json';
import { MAX_PLUS } from '../commun/prix.js';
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
/** La banque a livré ce plat : ses ingrédients viennent alors de sa recette. Sinon, ceux écrits plus bas, pour le croquis. */
export const livre = (p) => recettes[p.id]?.dish === p.id;
const de = (id, secours) => (livre({ id }) ? recettes[id].ing.map((i) => i.id) : secours);
const b = (id, nom, prix, etages) => ({ id, nom, prix, type: 'burger', etages: de(id, etages) }), g = (id, nom, prix, dedans) => ({ id, nom, prix, type: 'galette', dedans: de(id, dedans) }), c = (id, nom, prix, dedans) => ({ id, nom, prix, type: 'crepe', dedans: de(id, dedans) }), s = (id, nom, prix, texte, dessin) => ({ id, nom, prix, type: 'simple', texte, dessin });
export const CARTES = {
  burger: [
    { nom: 'Burgers', produits: [ // etages : de bas en haut, entre les deux moitiés du pain
      b('classic_cheese', 'Classic Cheese', 12.5, ['bun_sesame', 'sauce_burger', 'lettuce', 'beef_patty', 'cheddar', 'tomato_slice', 'red_onion', 'pickle']), b('double_smash', 'Double Smash', 14, ['bun_potato', 'sauce_burger', 'smash_patty', 'cheddar', 'smash_patty', 'cheddar', 'pickle']), b('bacon_bbq', 'Bacon BBQ', 14.5, ['bun_sesame', 'lettuce', 'beef_patty', 'cheddar', 'bacon', 'fried_onion', 'sauce_bbq']),
      b('crispy_chicken', 'Crispy Chicken', 13.5, ['bun_potato', 'sauce_mayo', 'lettuce', 'fried_chicken', 'pickle', 'tomato_slice']), b('montagnard', 'Montagnard', 15, ['bun_sesame', 'lettuce', 'beef_patty', 'raclette', 'bacon', 'fried_onion']), b('veggie', 'Veggie', 13, ['bun_potato', 'sauce_burger', 'lettuce', 'veggie_patty', 'cheddar', 'tomato_slice', 'red_onion'])] },
    { nom: 'À côté', produits: [s('fries', 'Frites maison', 4.5, 'Coupées et cuites deux fois sur place', 'frites'), s('onion_rings', 'Onion rings', 5, 'Six rondelles d’oignon panées', 'rings')] },
    { nom: 'Sucré', produits: [s('cookie', 'Cookie', 4, 'Pépites de chocolat, fleur de sel', 'cookie'), s('milkshake', 'Milkshake vanille', 6.5, 'Glace vanille, lait entier, chantilly', 'shake')] }],
  galette: [
    { nom: 'Galettes', produits: [g('complete', 'La Complète', 9.5, ['ham', 'emmental', 'egg']), g('savoyarde', 'La Savoyarde', 12.5), g('poulet_champignons', 'Poulet champignons', 12), g('forestiere', 'La Forestière', 10.5, ['mushroom', 'lardons', 'cream', 'emmental']), g('paysanne', 'La Paysanne', 11, ['lardons', 'onion_confit', 'emmental', 'egg']), g('chevre_miel', 'Chèvre et miel', 10.5, ['goat_cheese', 'honey', 'walnut', 'spinach']), g('oceane', 'L’Océane', 12.5, ['smoked_salmon', 'cream', 'spinach', 'lemon']), g('guemene', 'La Guémené', 11.5, ['andouille', 'onion_confit', 'cream'])] },
    { nom: 'Crêpes', produits: [c('caramel', 'Caramel beurre salé', 5.5, ['caramel']), c('choco_noisette', 'Chocolat noisette', 6), c('choco_banane', 'Chocolat banane', 6.5, ['chocolate', 'banana']), c('beurre_sucre', 'Beurre sucre', 4, ['butter', 'sugar'])] },
    { nom: 'À boire', produits: [s('cidre', 'Bolée de cidre', 4, 'Cidre brut fermier, 25 cl', 'bolee')] }],
};
export const texte = (p) => { const l = (p.etages ?? p.dedans)?.map((i) => PIECES[i]); if (!l) return p.texte; const t = [...new Set(l)].join(', '); return t[0].toUpperCase() + t.slice(1); };
export const prix = (n) => `${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}\u00a0€`;
/** Ce qu'on peut retirer d'un produit : tout, sauf le pain et ce qui fait le burger. */
const FIXES = ['bun_sesame', 'bun_potato', 'beef_patty', 'smash_patty', 'fried_chicken', 'veggie_patty'];
export const retirables = (p) => { const L = [...new Set(p.etages ?? p.dedans ?? [])].filter((i) => !FIXES.includes(i)); return p.type === 'crepe' && L.length < 2 ? [] : L; };
/** Ce qu'on peut ajouter, et à quel prix. La banque en propose d'autres : il suffit de leur donner un prix ici. */
export const PRIX_PLUS = { bacon: 2, egg: 1.5, cheddar: 1, raclette: 1.5, avocado: 2, mushroom: 1.5, onion_confit: 1, fried_onion: 1, tomato_slice: 0.5, red_onion: 0.5, pickle: 0.5, jalapeno: 1, smash_patty: 3, beef_patty: 4 };
export const ajouts = (p) => (p.type === 'burger' && livre(p) ? supplements[p.id] ?? [] : []).filter((s) => PRIX_PLUS[s.id]);
export const prixDe = (p, plus = []) => p.prix + plus.reduce((n, i) => n + (PRIX_PLUS[i] ?? 0), 0);
export const produits = (c) => CARTES[c].flatMap((f) => f.produits);
export const trouver = (c, id) => produits(c).find((p) => p.id === id);
