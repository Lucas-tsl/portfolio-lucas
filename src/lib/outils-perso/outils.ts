// Outils personnels de /admin/outils. Pour en ajouter un : une entrée ici (avec le contrôle de ses données) et une page
// src/app/admin/outils/<id>/page.tsx qui utilise useEnregistrement. Jamais de données réelles dans le code, le dépôt est public.
import { lireDonneesLogement } from "./logement";

export type OutilPerso = {
  id: string;
  titre: string;
  description: string;
  /** Contrôle et nettoie les données ; null si elles ne conviennent pas */
  lire: (v: unknown) => object | null;
};

export const OUTILS_PERSO: OutilPerso[] = [
  {
    id: "logement",
    titre: "Simulateur logement",
    description: "Comparer jusqu'à six solutions mois par mois : aides, reste à vivre, frais d'entrée et versions enregistrées.",
    lire: lireDonneesLogement,
  },
];

export const outilParId = (id: unknown) => OUTILS_PERSO.find((o) => o.id === id);
