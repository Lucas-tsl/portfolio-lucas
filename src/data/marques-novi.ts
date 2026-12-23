/** Les quatre marques du Groupe Novi : adresse officielle et présentation, une seule source pour tout le site. */
export type MarqueNovi = {
  id: "senteurs" | "physiomins" | "jozz" | "pureden";
  /** Adresse de la page de la boutique : /projects/ville-groupe-novi/boutiques/<slug> */
  slug: string;
  nom: string;
  url: string;
  domaine: string;
  /** Titre et description de la page de la boutique (résultats de recherche) */
  titre: string;
  description: string;
  /** Une phrase factuelle, reprise dans les pages, les données structurées et llms.txt */
  resume: string;
  /** Ce que la ville 3D permet de faire dans cette boutique */
  dansLaVille: string;
  /** Ce qu'on trouve dans les rayons : faits tirés du catalogue, sans effet promis */
  rayons: string;
  questions: { q: string; r: string }[];
  /** Produits vedettes, présentés à part dans le jeu (hors catalogue synchronisé) */
  vedettes: { nom: string; type: string; url: string }[];
};

export const MARQUES_NOVI: MarqueNovi[] = [
  {
    id: "senteurs", slug: "les-senteurs-gourmandes", nom: "Les Senteurs Gourmandes", url: "https://lessenteursgourmandes.fr", domaine: "Parfums",
    titre: "Les Senteurs Gourmandes : la boutique de parfums en 3D",
    description: "Visitez en 3D la boutique Les Senteurs Gourmandes : eaux de parfum, brumes et coffrets, avec leurs contenances et le lien vers chaque fiche officielle.",
    resume: "Les Senteurs Gourmandes est la marque de parfums du Groupe Novi : eaux de parfum, brumes parfumées et coffrets.",
    dansLaVille: "On prend un flacon en main, on retire son bouchon et on le vaporise. Les eaux de parfum changent de taille selon la contenance choisie (15, 30 ou 100 ml), et le conseiller propose un quiz pour trouver son parfum.",
    rayons: "Les étagères suivent les familles de parfums : vanille et gourmands, fleurs et fruits, bois et oud. Les coffrets cadeaux sont au centre de la boutique, les petits formats sur la tour près de l'entrée.",
    questions: [
      { q: "Quelles contenances existent pour les parfums Les Senteurs Gourmandes ?", r: "Selon le parfum, l'eau de parfum existe en 15, 30 ou 100 ml. La liste ci-dessus donne les contenances de chaque parfum quand elles sont connues ; la disponibilité est à vérifier sur le site officiel." },
      { q: "Comment choisir son parfum dans la boutique 3D ?", r: "Le conseiller de la boutique propose un quiz de quelques questions, puis indique un parfum. On peut aussi parcourir les étagères par famille : vanille et gourmands, fleurs et fruits, bois et oud." },
    ],
    vedettes: [
      { nom: "Vanille Patchouli", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-patchouli/" },
      { nom: "Vanille Monoï", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-monoi/" },
      { nom: "Vanille Noire", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-noire/" },
    ],
  },
  {
    id: "physiomins", slug: "physiomins", nom: "Physiomins", url: "https://www.physiomins.com", domaine: "Compléments alimentaires et nutrition",
    titre: "Physiomins : la boutique nutrition et compléments en 3D",
    description: "Visitez en 3D la boutique Physiomins : compléments alimentaires, cures, barres et repas protéinés, avec le lien vers chaque fiche officielle.",
    resume: "Physiomins est la marque de nutrition du Groupe Novi : compléments alimentaires, cures, repas et snacks protéinés, soins du corps.",
    dansLaVille: "Les barres, boissons et plats sortent de leur paquet et sont servis à côté. Les cures montrent les produits qui les composent, et chaque complément se présente avec ses gélules, sa cuillère de sirop ou sa dose de poudre.",
    rayons: "Quatre rayons se partagent les murs : minceur, bien-être et beauté, snacks, repas. Les cures et les routines sont au centre, les barres protéinées dans des caisses en bois près de l'entrée.",
    questions: [
      { q: "Que contiennent les cures Physiomins ?", r: "Chaque cure réunit plusieurs produits de la marque. La liste ci-dessus indique lesquels, et la boutique 3D les montre côte à côte." },
      { q: "Les compléments alimentaires remplacent-ils une alimentation variée ?", r: "Non. Un complément alimentaire ne remplace pas une alimentation variée et équilibrée ni un mode de vie sain. Pour la composition, la dose et les précautions, il faut lire la fiche officielle et demander conseil à un professionnel de santé en cas de doute." },
    ],
    vedettes: [
      { nom: "Coffret Mon Duo Anti-Cellulite", type: "Coffret", url: "https://www.physiomins.com/minceur/416-kit-mon-duo-anti-cellulite-3663395454789.html" },
      { nom: "Microbiote Équilibré", type: "Complément alimentaire", url: "https://www.physiomins.com/digestion-microbiote/435-soin-physiomins-microbiote-equilibre-reequilibre-la-flore-intestinale-mixte-phs0a01505-3663395790900.html" },
      { nom: "Modération", type: "Draineur", url: "https://www.physiomins.com/nos-produits/437-soin-physiomins-moderation-maintient-une-glycemie-normale-augmente-la-satiete-limite-les-grignotages-mixte-phs0d20910-3663395862881.html" },
    ],
  },
  {
    id: "jozz", slug: "jozz-beauty", nom: "Jozz Beauty", url: "https://jozzbeauty.com", domaine: "Maquillage",
    titre: "Jozz Beauty : la boutique de maquillage en 3D",
    description: "Visitez en 3D la boutique Jozz Beauty : lèvres, teint, yeux, palettes et coffrets, avec un miroir pour essayer les teintes sur son visage.",
    resume: "Jozz Beauty est la marque de maquillage du Groupe Novi : lèvres, teint, yeux, ongles, coffrets et accessoires.",
    dansLaVille: "Les coffrets s'ouvrent sur leur calage et leurs produits. Un miroir d'essayage pose les teintes sur le visage en direct, avec 36 looks par occasion ; l'image de la caméra n'est ni envoyée ni enregistrée.",
    rayons: "Les lèvres, le teint et les yeux ont chacun leur étagère, à côté des coffrets de Noël. Les palettes sont présentées au centre de la boutique, les trousses et les sacs dans des niches.",
    questions: [
      { q: "Peut-on essayer le maquillage Jozz Beauty en ligne ?", r: "Oui. Le miroir d'essayage de la boutique pose les teintes sur le visage avec la caméra ou une photo. L'image reste dans le navigateur : elle n'est ni envoyée ni enregistrée." },
      { q: "Quelle différence entre Satin Silk et Velvet Divine ?", r: "Les deux sont des rouges à lèvres Jozz Beauty. Satin Silk Lipwear a un fini satiné et une couleur modulable ; Velvet Divine Lipstick a un fini mat velouté et une couleur intense." },
    ],
    vedettes: [
      { nom: "Coffret Pinceaux Time To Shine", type: "Pinceaux", url: "https://jozzbeauty.com/produit/coffret-pinceaux-time-to-shine/" },
      { nom: "Coffret 5 Vernis The Nail Edit", type: "Coffret vernis", url: "https://jozzbeauty.com/produit/coffret-5-vernis-the-nail-edit/" },
    ],
  },
  {
    id: "pureden", slug: "pur-eden", nom: "Pur Eden", url: "https://pureden.fr", domaine: "Soins du visage et du corps",
    titre: "Pur Eden : la boutique de soins visage et corps en 3D",
    description: "Visitez en 3D la boutique Pur Eden : soins du visage, nettoyants, corps, solaires et aromathérapie, avec le lien vers chaque fiche officielle.",
    resume: "Pur Eden est la marque de soins du Groupe Novi : soins du visage et du corps, produits solaires et aromathérapie.",
    dansLaVille: "On ouvre les tubes, on presse la pipette des sérums, on fait rouler la bille des roll-on. Le coffret Ma routine aroma-hydratante montre ses trois soins.",
    rayons: "On passe des soins du visage aux nettoyants, puis au corps, aux solaires et à l'aromathérapie. Les roll-on et les petits soins sont sur la tour, le coffret et les routines au centre.",
    questions: [
      { q: "Quelle crème Pur Eden pour quel type de peau ?", r: "D'après la marque, le Soin Matifiant Purifiant s'adresse aux peaux grasses ou à imperfections et la Crème Riche Hydratante aux peaux sèches. Le Fluide Hydratant Intense a une texture légère." },
      { q: "Que contient le coffret Ma routine aroma-hydratante ?", r: "Il réunit trois soins Pur Eden, indiqués dans la liste ci-dessus. Dans la boutique 3D, le coffret s'ouvre et montre les trois." },
    ],
    vedettes: [
      { nom: "Concentré Anti-rides Nuit", type: "Sérum", url: "https://pureden.fr/produits/concentre-anti-rides-nuit/" },
      { nom: "Déodorant Fraîcheur Fabuleux", type: "Soin corps", url: "https://pureden.fr/produits/deodorant-fraicheur-fabuleux/" },
      { nom: "SOS Peau Nette", type: "Soin visage", url: "https://pureden.fr/produits/sos-peau-nette/" },
    ],
  },
];

export const pageMarque = (m: { slug: string }) => `/projects/ville-groupe-novi/boutiques/${m.slug}`;

export const urlMarque = (nom: string) => MARQUES_NOVI.find((m) => m.nom === nom)?.url;
