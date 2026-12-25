import boutiques from "../../content/site/boutiques.json";

/**
 * Les quatre marques du Groupe Novi : adresse officielle et présentation, une seule source pour tout le site.
 * Textes : content/site/boutiques.json, modifiables dans /admin/contenus. Adresses et produits vedettes, dont le jeu dépend : ici.
 */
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
  questions: { question: string; answer: string }[];
  /** Produits vedettes, présentés à part dans le jeu (hors catalogue synchronisé) */
  vedettes: { nom: string; type: string; url: string }[];
};

const MARQUES: Pick<MarqueNovi, "id" | "slug" | "nom" | "url" | "vedettes">[] = [
  {
    id: "senteurs", slug: "les-senteurs-gourmandes", nom: "Les Senteurs Gourmandes", url: "https://lessenteursgourmandes.fr",
    vedettes: [
      { nom: "Vanille Patchouli", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-patchouli/" },
      { nom: "Vanille Monoï", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-monoi/" },
      { nom: "Vanille Noire", type: "Eau de parfum", url: "https://lessenteursgourmandes.fr/produit/vanille-noire/" },
    ],
  },
  {
    id: "physiomins", slug: "physiomins", nom: "Physiomins", url: "https://www.physiomins.com",
    vedettes: [
      { nom: "Coffret Mon Duo Anti-Cellulite", type: "Coffret", url: "https://www.physiomins.com/minceur/416-kit-mon-duo-anti-cellulite-3663395454789.html" },
      { nom: "Microbiote Équilibré", type: "Complément alimentaire", url: "https://www.physiomins.com/digestion-microbiote/435-soin-physiomins-microbiote-equilibre-reequilibre-la-flore-intestinale-mixte-phs0a01505-3663395790900.html" },
      { nom: "Modération", type: "Draineur", url: "https://www.physiomins.com/nos-produits/437-soin-physiomins-moderation-maintient-une-glycemie-normale-augmente-la-satiete-limite-les-grignotages-mixte-phs0d20910-3663395862881.html" },
    ],
  },
  {
    id: "jozz", slug: "jozz-beauty", nom: "Jozz Beauty", url: "https://jozzbeauty.com",
    vedettes: [
      { nom: "Coffret Pinceaux Time To Shine", type: "Pinceaux", url: "https://jozzbeauty.com/produit/coffret-pinceaux-time-to-shine/" },
      { nom: "Coffret 5 Vernis The Nail Edit", type: "Coffret vernis", url: "https://jozzbeauty.com/produit/coffret-5-vernis-the-nail-edit/" },
    ],
  },
  {
    id: "pureden", slug: "pur-eden", nom: "Pur Eden", url: "https://pureden.fr",
    vedettes: [
      { nom: "Concentré Anti-rides Nuit", type: "Sérum", url: "https://pureden.fr/produits/concentre-anti-rides-nuit/" },
      { nom: "Déodorant Fraîcheur Fabuleux", type: "Soin corps", url: "https://pureden.fr/produits/deodorant-fraicheur-fabuleux/" },
      { nom: "SOS Peau Nette", type: "Soin visage", url: "https://pureden.fr/produits/sos-peau-nette/" },
    ],
  },
];

export const MARQUES_NOVI: MarqueNovi[] = MARQUES.map((m) => ({ ...m, ...boutiques.marques[m.id] }));

export const pageMarque = (m: { slug: string }) => `/projects/ville-groupe-novi/boutiques/${m.slug}`;

export const urlMarque = (nom: string) => MARQUES_NOVI.find((m) => m.nom === nom)?.url;

export const BOUTIQUES_PAGE = boutiques.page;
export const BOUTIQUES_FICHE = boutiques.fiche;
export const BOUTIQUES_QUESTIONS = boutiques.questions;
