/** Les quatre marques du Groupe Novi : adresse officielle et présentation, une seule source pour tout le site. */
export type MarqueNovi = {
  id: "senteurs" | "physiomins" | "jozz" | "pureden";
  nom: string;
  url: string;
  domaine: string;
  /** Une phrase factuelle, reprise dans les pages, les données structurées et llms.txt */
  resume: string;
  /** Ce que la ville 3D permet de faire dans cette boutique */
  dansLaVille: string;
  /** Produits vedettes, présentés à part dans le jeu (hors catalogue synchronisé) */
  vedettes: { nom: string; type: string; url: string }[];
};

export const MARQUES_NOVI: MarqueNovi[] = [
  {
    id: "senteurs", nom: "Les Senteurs Gourmandes", url: "https://lessenteursgourmandes.fr", domaine: "Parfums",
    resume: "Les Senteurs Gourmandes est la marque de parfums du Groupe Novi : eaux de parfum, brumes parfumées et coffrets.",
    dansLaVille: "On prend un flacon en main, on retire son bouchon et on le vaporise. Les eaux de parfum changent de taille selon la contenance choisie (15, 30 ou 100 ml), et le conseiller propose un quiz pour trouver son parfum.",
    vedettes: [
      { nom: "Vanille Patchouli", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-patchouli/" },
      { nom: "Vanille Monoï", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-monoi/" },
      { nom: "Vanille Noire", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-noire/" },
    ],
  },
  {
    id: "physiomins", nom: "Physiomins", url: "https://www.physiomins.com", domaine: "Compléments alimentaires et nutrition",
    resume: "Physiomins est la marque de nutrition du Groupe Novi : compléments alimentaires, cures, repas et snacks protéinés, soins du corps.",
    dansLaVille: "Les barres, boissons et plats sortent de leur paquet et sont servis à côté. Les cures montrent les produits qui les composent, et chaque complément se présente avec ses gélules, sa cuillère de sirop ou sa dose de poudre.",
    vedettes: [
      { nom: "Coffret Mon Duo Anti-Cellulite", type: "Coffret", url: "https://www.physiomins.com/minceur/416-kit-mon-duo-anti-cellulite-3663395454789.html" },
      { nom: "Microbiote Équilibré", type: "Complément alimentaire", url: "https://www.physiomins.com/digestion-microbiote/435-soin-physiomins-microbiote-equilibre-reequilibre-la-flore-intestinale-mixte-phs0a01505-3663395790900.html" },
      { nom: "Modération", type: "Draineur", url: "https://www.physiomins.com/nos-produits/437-soin-physiomins-moderation-maintient-une-glycemie-normale-augmente-la-satiete-limite-les-grignotages-mixte-phs0d20910-3663395862881.html" },
    ],
  },
  {
    id: "jozz", nom: "Jozz Beauty", url: "https://jozzbeauty.com", domaine: "Maquillage",
    resume: "Jozz Beauty est la marque de maquillage du Groupe Novi : lèvres, teint, yeux, ongles, coffrets et accessoires.",
    dansLaVille: "Les coffrets s'ouvrent sur leur calage et leurs produits. Un miroir d'essayage pose les teintes sur le visage en direct, avec 36 looks par occasion ; l'image de la caméra n'est ni envoyée ni enregistrée.",
    vedettes: [
      { nom: "Coffret Pinceaux Time To Shine", type: "Pinceaux", url: "https://jozzbeauty.com/produit/coffret-pinceaux-time-to-shine/" },
      { nom: "Coffret 5 Vernis The Nail Edit", type: "Coffret vernis", url: "https://jozzbeauty.com/produit/coffret-5-vernis-the-nail-edit/" },
    ],
  },
  {
    id: "pureden", nom: "Pur Eden", url: "https://pureden.fr", domaine: "Soins du visage et du corps",
    resume: "Pur Eden est la marque de soins du Groupe Novi : soins du visage et du corps, produits solaires et aromathérapie.",
    dansLaVille: "On ouvre les tubes, on presse la pipette des sérums, on fait rouler la bille des roll-on. Le coffret Ma routine aroma-hydratante montre ses trois soins.",
    vedettes: [
      { nom: "Concentré Anti-rides Nuit", type: "Sérum", url: "https://pureden.fr/produits/concentre-anti-rides-nuit/" },
      { nom: "Déodorant Fraîcheur Fabuleux", type: "Soin corps", url: "https://pureden.fr/produits/deodorant-fraicheur-fabuleux/" },
      { nom: "SOS Peau Nette", type: "Soin visage", url: "https://pureden.fr/produits/sos-peau-nette/" },
    ],
  },
];

export const urlMarque = (nom: string) => MARQUES_NOVI.find((m) => m.nom === nom)?.url;
