// La carte des galettes et des crêpes. Comme pour carte.js : la recette vient de la banque (aliments.json), les prix de src/commun/prix.js. noms : les ingrédients qu'on peut retirer.
const NOMS = { ham: 'jambon blanc', emmental: 'emmental', egg: 'œuf miroir', potato: 'pommes de terre', mushroom: 'champignons', lardons: 'lardons', raclette: 'raclette', chicken: 'poulet effiloché', cream: 'crème fraîche', onion_confit: 'oignons confits', spinach: 'épinards', goat_cheese: 'chèvre', walnut: 'noix', honey: 'miel', smoked_salmon: 'saumon fumé', lemon: 'citron', andouille: 'andouille de Guémené', chocolate: 'chocolat noisette', banana: 'banane', caramel: 'caramel au beurre salé', butter: 'beurre demi-sel', sugar: 'sucre' };
export const nomDe = (id) => NOMS[id] ?? id;
const g = (id, nom, gout, allergenes) => ({ id, nom, famille: 'galettes', details: { 'Goût': gout, 'Pâte': 'Blé noir', 'Cuisson': 'Minute, sur le bilig', 'Allergènes': allergenes } });
const c = (id, nom, gout, allergenes) => ({ id, nom, famille: 'crepes', details: { 'Goût': gout, 'Pâte': 'Froment', 'Cuisson': 'Minute, sur le bilig', 'Allergènes': allergenes } });
export const GALETTES = [
  g('complete', 'La Complète', 'Franc et doux', 'Lait, œufs'), g('oceane', 'L’Océane', 'Iodé et frais', 'Poisson, lait'), g('forestiere', 'La Forestière', 'Boisé et fondant', 'Lait'), g('chevre_miel', 'Chèvre et miel', 'Doux et corsé', 'Lait, noix'),
  g('savoyarde', 'La Savoyarde', 'Riche et fondant', 'Lait'), g('paysanne', 'La Paysanne', 'Doux et fumé', 'Lait, œufs'), g('poulet_champignons', 'Poulet champignons', 'Rond et doré', 'Lait'), g('guemene', 'La Guémené', 'Fumé et corsé', 'Lait'),
  c('caramel', 'Caramel salé', 'Doux et salé', 'Gluten, lait, œufs'), c('choco_noisette', 'Chocolat noisette', 'Rond et chocolaté', 'Gluten, lait, œufs, noisettes'), c('choco_banane', 'Chocolat banane', 'Doux et fruité', 'Gluten, lait, œufs, noisettes'), c('beurre_sucre', 'Beurre sucre', 'Simple et doré', 'Gluten, lait, œufs'),
  { id: 'cidre', nom: 'Bolée de cidre', famille: 'boire', ingredients: ['Cidre brut fermier', '25 cl'], details: { 'Goût': 'Sec et fruité', 'Portion': '25 cl', 'Servi': 'Bien frais', 'Allergènes': 'Sulfites, alcool' } },
];
export const ORDRE_GALETTES = [['galettes', 'Galettes'], ['crepes', 'Crêpes'], ['boire', 'À boire']];
