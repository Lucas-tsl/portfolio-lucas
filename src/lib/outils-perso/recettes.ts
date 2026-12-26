// Repas et articles de l'outil Courses. Quantités pour une personne. Prix : ordres de grandeur du 26 décembre 2026,
// à corriger dans l'outil avec ceux du drive (gardés dans la base, jamais ici).
export const RAYONS = ["Fruits et légumes", "Viandes et poissons", "Frais", "Épicerie", "Petit-déjeuner", "Surgelés", "Chat", "Maison", "Autre"] as const;
export type Rayon = (typeof RAYONS)[number];
export type Unite = "g" | "ml" | "pièce" | "gousse" | "cuillère";
/** `paquet` : quantité contenue dans un article du drive ; `prix` : prix estimé d'un paquet */
export type Article = { nom: string; rayon: Rayon; unite: Unite; paquet: number; prix: number };

const a = (nom: string, rayon: Rayon, paquet: number, unite: Unite, prix: number): Article => ({ nom, rayon, unite, paquet, prix });
export const ARTICLES = {
  oignons: a("Oignons jaunes 1 kg", "Fruits et légumes", 8, "pièce", 1.6),
  ail: a("Ail, 3 têtes", "Fruits et légumes", 30, "gousse", 1.5),
  carottes: a("Carottes 1 kg", "Fruits et légumes", 1000, "g", 1.5),
  pommesDeTerre: a("Pommes de terre 2,5 kg", "Fruits et légumes", 2500, "g", 3.2),
  courgettes: a("Courgettes 1 kg", "Fruits et légumes", 1000, "g", 2.9),
  poivrons: a("Poivrons, lot de 3", "Fruits et légumes", 3, "pièce", 2.5),
  brocoli: a("Brocoli 500 g", "Fruits et légumes", 500, "g", 1.8),
  poireaux: a("Poireaux 1 kg", "Fruits et légumes", 1000, "g", 2.7),
  champignons: a("Champignons de Paris 250 g", "Fruits et légumes", 250, "g", 1.6),
  salade: a("Salade en sachet 200 g", "Fruits et légumes", 200, "g", 1.6),
  bananes: a("Bananes, environ 1 kg", "Fruits et légumes", 6, "pièce", 1.8),
  pommes: a("Pommes 1,5 kg", "Fruits et légumes", 9, "pièce", 3),
  citrons: a("Citrons, filet de 4", "Fruits et légumes", 4, "pièce", 1.7),
  poulet: a("Filets de poulet 500 g", "Viandes et poissons", 500, "g", 6),
  dinde: a("Escalopes de dinde 360 g", "Viandes et poissons", 360, "g", 4.6),
  boeufHache: a("Bœuf haché 15 % 500 g", "Viandes et poissons", 500, "g", 6.5),
  saucisses: a("Saucisses de Toulouse 4 x 125 g", "Viandes et poissons", 4, "pièce", 4),
  lardons: a("Lardons 200 g", "Viandes et poissons", 200, "g", 1.8),
  jambon: a("Jambon blanc 6 tranches", "Frais", 6, "pièce", 3),
  oeufs: a("Œufs, boîte de 12", "Frais", 12, "pièce", 3.2),
  creme: a("Crème fraîche 20 cl", "Frais", 200, "ml", 1),
  emmental: a("Emmental râpé 200 g", "Frais", 200, "g", 1.8),
  feta: a("Feta 200 g", "Frais", 200, "g", 2.4),
  yaourts: a("Yaourts nature, lot de 8", "Frais", 8, "pièce", 1.6),
  beurre: a("Beurre doux 250 g", "Frais", 250, "g", 2.4),
  lait: a("Lait demi-écrémé 1 L", "Frais", 1000, "ml", 1.1),
  pates: a("Pâtes 1 kg", "Épicerie", 1000, "g", 1.4),
  riz: a("Riz 1 kg", "Épicerie", 1000, "g", 2),
  semoule: a("Semoule 1 kg", "Épicerie", 1000, "g", 1.8),
  lentilles: a("Lentilles vertes 500 g", "Épicerie", 500, "g", 1.6),
  poisChiches: a("Pois chiches, boîte 265 g égoutté", "Épicerie", 265, "g", 0.9),
  haricotsRouges: a("Haricots rouges, boîte 250 g égoutté", "Épicerie", 250, "g", 0.9),
  mais: a("Maïs, boîte 285 g", "Épicerie", 285, "g", 1),
  thon: a("Thon, lot de 2 boîtes", "Épicerie", 2, "pièce", 3),
  tomates: a("Tomates concassées 400 g", "Épicerie", 400, "g", 0.9),
  laitCoco: a("Lait de coco 40 cl", "Épicerie", 400, "ml", 1.7),
  curry: a("Curry en poudre", "Épicerie", 20, "cuillère", 1.5),
  tortillas: a("Tortillas de blé, 8", "Épicerie", 8, "pièce", 1.9),
  huile: a("Huile d'olive 75 cl", "Épicerie", 750, "ml", 6.5),
  avoine: a("Flocons d'avoine 500 g", "Petit-déjeuner", 500, "g", 1.3),
  pain: a("Pain de mie complet 500 g", "Petit-déjeuner", 14, "pièce", 1.5),
  confiture: a("Confiture 370 g", "Petit-déjeuner", 370, "g", 1.9),
  epinards: a("Épinards surgelés 1 kg", "Surgelés", 1000, "g", 2.3),
  poisson: a("Filets de colin surgelés 400 g", "Surgelés", 4, "pièce", 5),
  haricotsVerts: a("Haricots verts surgelés 1 kg", "Surgelés", 1000, "g", 2.2),
} satisfies Record<string, Article>;
export type IdArticle = keyof typeof ARTICLES;

export type Recette = { nom: string; moment: "matin" | "plat"; ingredients: Partial<Record<IdArticle, number>>; preparation: string };
const matin = (nom: string, ingredients: Recette["ingredients"], preparation: string): Recette => ({ nom, moment: "matin", ingredients, preparation });
const plat = (nom: string, ingredients: Recette["ingredients"], preparation: string): Recette => ({ nom, moment: "plat", ingredients, preparation });

/** Tous les plats se gardent au frais un jour et se mangent en boîte le lendemain midi. L'ordre alterne viandes, poissons et plats sans viande. */
export const RECETTES = {
  porridge: matin("Porridge à la banane", { avoine: 50, lait: 200, bananes: 0.5 }, "Chauffer les flocons dans le lait 5 minutes, ajouter la banane."),
  tartines: matin("Tartines et yaourt", { pain: 2, beurre: 10, confiture: 20, yaourts: 1 }, "Griller le pain, tartiner."),
  yaourtAvoine: matin("Yaourt, flocons et pomme", { yaourts: 1, avoine: 40, pommes: 1 }, "Couper la pomme dans le yaourt, ajouter les flocons."),
  oeufsPain: matin("Œufs brouillés et pain grillé", { oeufs: 2, pain: 2, beurre: 5 }, "Cuire les œufs à feu doux en remuant."),

  curryPoulet: plat("Curry de poulet au lait de coco, riz", { poulet: 125, laitCoco: 100, riz: 75, oignons: 0.5, carottes: 100, curry: 1, huile: 5 }, "Dorer le poulet et l'oignon, ajouter curry, carottes et lait de coco, 20 minutes."),
  dahl: plat("Lentilles au curry et riz", { lentilles: 70, riz: 60, tomates: 150, oignons: 0.5, carottes: 80, curry: 1, huile: 5 }, "Cuire les lentilles 25 minutes avec les tomates, les carottes et le curry."),
  bolognaise: plat("Pâtes à la bolognaise", { boeufHache: 125, pates: 100, tomates: 200, oignons: 0.5, carottes: 60, huile: 5 }, "Faire revenir la viande et les légumes, mijoter 20 minutes avec les tomates."),
  poissonRiz: plat("Colin au citron, riz et haricots verts", { poisson: 1, riz: 75, haricotsVerts: 150, citrons: 0.5, huile: 10 }, "Poisson 15 minutes au four à 200 °C. Dans la boîte du lendemain, réchauffer doucement."),
  chili: plat("Chili aux haricots rouges", { boeufHache: 125, haricotsRouges: 125, mais: 70, tomates: 200, riz: 60, oignons: 0.5, huile: 5 }, "Dorer la viande, ajouter le reste, mijoter 25 minutes. Servir avec le riz."),
  couscousLegumes: plat("Semoule aux légumes et pois chiches", { semoule: 80, poisChiches: 130, courgettes: 150, carottes: 100, tomates: 100, huile: 10 }, "Cuire les légumes 20 minutes dans la tomate, ajouter les pois chiches."),
  dindeCreme: plat("Dinde à la crème et aux champignons, pâtes", { dinde: 120, champignons: 125, creme: 50, pates: 90, ail: 1, huile: 5 }, "Dorer la dinde, cuire les champignons, ajouter la crème 5 minutes."),
  frittata: plat("Omelette au four, courgettes et feta", { oeufs: 3, courgettes: 200, feta: 50, pommesDeTerre: 150, huile: 5 }, "Cuire les légumes à la poêle, verser les œufs battus et la feta, 20 minutes à 180 °C."),
  saucisseLentilles: plat("Saucisse aux lentilles", { saucisses: 1, lentilles: 80, carottes: 100, oignons: 0.5 }, "Dorer les saucisses, ajouter lentilles, légumes et eau, 30 minutes."),
  thonPates: plat("Salade de pâtes au thon", { thon: 0.5, pates: 90, mais: 70, poivrons: 0.5, huile: 10 }, "Refroidir les pâtes, mélanger. Se mange froid."),
  pouletPotatoes: plat("Poulet rôti, pommes de terre et brocoli", { poulet: 125, pommesDeTerre: 250, brocoli: 200, ail: 1, huile: 10 }, "Tout sur une plaque : pommes de terre 25 minutes à 200 °C, puis poulet et brocoli 20 minutes de plus."),
  gratinEpinards: plat("Gratin de pâtes aux épinards", { pates: 90, epinards: 200, creme: 50, emmental: 40, ail: 1 }, "Mélanger pâtes cuites, épinards et crème, gratiner 15 minutes avec le fromage."),
  wraps: plat("Wraps au poulet et crudités", { tortillas: 2, poulet: 100, salade: 40, carottes: 60, feta: 30 }, "Garnir et rouler serré. Pour le lendemain, garder la salade à part."),
  rizSaute: plat("Riz sauté aux œufs et légumes", { riz: 80, oeufs: 2, carottes: 80, poivrons: 0.5, oignons: 0.5, huile: 10 }, "Sauter les légumes, ajouter le riz cuit froid, puis les œufs."),
  hachis: plat("Hachis parmentier", { boeufHache: 100, pommesDeTerre: 300, lait: 50, beurre: 10, emmental: 25, oignons: 0.5 }, "Purée sur la viande revenue à l'oignon, 20 minutes à 200 °C."),
  poireauxLardons: plat("Pâtes aux poireaux et lardons", { pates: 90, poireaux: 200, lardons: 50, creme: 50 }, "Fondre les poireaux 15 minutes avec les lardons, ajouter la crème et les pâtes."),
} satisfies Record<string, Recette>;
export type IdRecette = keyof typeof RECETTES;
