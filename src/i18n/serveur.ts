// Traductions complètes, fiches projet et CV compris. Réservé aux composants serveur : ces textes pèsent lourd.
import en from "../../content/traductions/en.json";
import enProjets from "../../content/traductions/projets-en.json";
import es from "../../content/traductions/es.json";
import esProjets from "../../content/traductions/projets-es.json";
import ja from "../../content/traductions/ja.json";
import jaProjets from "../../content/traductions/projets-ja.json";
import cvEn from "../../content/traductions/cv-en.json";
import cvEs from "../../content/traductions/cv-es.json";
import cvJa from "../../content/traductions/cv-ja.json";
import { traducteur, type Langue, type Traduire } from "./langues";

const TRADUCTEURS: Record<Langue, Traduire> = {
  fr: traducteur(),
  en: traducteur({ ...cvEn, ...enProjets, ...en }),
  ja: traducteur({ ...cvJa, ...jaProjets, ...ja }),
  es: traducteur({ ...cvEs, ...esProjets, ...es }),
};

export const traduireEn = (langue: Langue) => TRADUCTEURS[langue];
