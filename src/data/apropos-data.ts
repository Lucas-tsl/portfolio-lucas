// Textes : content/site/apropos.json, modifiables dans /admin/contenus
import textes from "../../content/site/apropos.json";
import type { IconeApropos } from "@/lib/contenus/icones";

type Activite = { titre: string; texte: string; icone: IconeApropos; lien?: string };
type PhotoLoisir = { titre: string; texte: string; src: string; alt: string; width: number; height: number; large?: boolean };

export const APROPOS = textes;
export const ACTIVITES = textes.enCeMoment.activites as Activite[];
export const PHOTOS_LOISIRS = textes.loisirs.photos as PhotoLoisir[];
export const PASSIONS = textes.loisirs.passions as Activite[];
