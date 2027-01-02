import { MARQUES_NOVI, pageMarque } from "@/data/marques-novi";
import { projects } from "@/data/projets-data";
import { saitoPlugins } from "@/data/saito-data";
import { NOMS_LANGUES, pageTraduite } from "@/i18n/langues";

const NOMS = new Map<string, string>([
  ["/", "Accueil"],
  ["/about", "À propos"],
  ["/projects", "Projets"],
  ["/blog", "Blog"],
  ["/blog/forum", "Forum"],
  ["/blog/forum/discussion", "Forum : discussions"],
  ["/cv", "CV"],
  ["/formations", "Formations"],
  ["/outils", "Boîte à outils"],
  ["/outils/simulateur-logement", "Simulateur logement"],
  ["/outils/toeic", "Entraînement TOEIC"],
  ["/saito", "Extensions Saito"],
  ["/saito/veille", "Saito : compatibilité et veille"],
  ["/projects/ville-groupe-novi/boutiques", "Ville : les quatre boutiques"],
  ...projects.map((p) => [`/projects/${p.id}`, p.title] as const),
  ...saitoPlugins.map((p) => [`/saito/${p.slug}`, p.name] as const),
  ...MARQUES_NOVI.map((m) => [pageMarque(m), `Ville : ${m.nom}`] as const),
]);

/** Nom lisible d'une page mesurée ; à défaut, son adresse */
export function nomPage(adresse: string): string {
  const traduite = pageTraduite(adresse);
  return traduite ? `${NOMS.get(traduite.page) ?? traduite.page} (${NOMS_LANGUES[traduite.langue]})` : NOMS.get(adresse) ?? adresse;
}
export const lienPage = (adresse: string) => (adresse === "/blog/forum/discussion" ? "/blog/forum" : adresse);
