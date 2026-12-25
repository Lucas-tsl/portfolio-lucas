// Documentation des extensions, à part de saito-data.ts pour ne pas alourdir les pages qui n'en ont pas besoin.
// Textes : content/site/saito-docs.json, modifiables dans /admin/contenus.
import docs from "../../content/site/saito-docs.json";

export const docSaito = (slug: string) => docs.documentations.find((d) => d.slug === slug)?.texte;
