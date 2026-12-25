// Questions fréquentes de l'accueil : content/site/faq.json, modifiable dans /admin/contenus.
import faq from "../../content/site/faq.json";

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = faq.questions;
