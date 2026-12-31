import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { AdminShell } from "../admin-shell";

// Démos des boutiques en 3D : page privée, rendue à chaque requête, jamais indexée.
// Les démos elles-mêmes (/demos) sont servies par un autre Worker, `portfolio-demos` (dépôt privé pilotage-mac), qui demande
// à /api/admin/session si la session est valable : elles ne s'ouvrent que pour Lucas connecté.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Démos 3D",
  robots: { index: false, follow: false },
};

/** Boutiques : Worker `portfolio-demos` (dépôt pilotage-mac). Alternatri : Worker `demo-alternatri` (dépôt privé alternatri, dossier demo). */
const DEMOS = [
  { dossier: "jozz", nom: "Jozz Beauty", couleur: "#a82a2f", mot: "Une page de magazine : rouge à peindre, dix teintes, palette en poudre, miroir d'essayage à la caméra." },
  { dossier: "senteurs", nom: "Les Senteurs Gourmandes", couleur: "#ee9b17", mot: "Une confiserie : flacons en 3D, trois contenances, panier en ticket dentelé." },
  { dossier: "pureden", nom: "Pûr Eden", couleur: "#1f4a3b", mot: "Le calme : soins dans l'eau, une seule colonne, champs soulignés." },
  { dossier: "physiomins", nom: "Physiomins", couleur: "#1f2a33", mot: "Des carreaux : fiches en tuiles, parcours de commande en étapes." },
  { dossier: "alternatri", nom: "Alternatri 49", couleur: "#1f5c3a", mot: "La refonte WordPress du site de l'association : onze pages, filtres, photos et témoignages." },
  { dossier: "alternatri/version-animee", nom: "Alternatri 49, version animée", couleur: "#6fb43f", mot: "La maquette Métamorphose : l'emblème en 3D et tout le site sur une seule page." },
] as const;

export default async function Page() {
  if (!(await isAdmin())) redirect("/admin");
  return (
    <AdminShell current="/admin/demos" titre="Démos 3D" intro="Quatre boutiques de concept en 3D et la refonte du site d'Alternatri, visibles par vous seul. Rien n'y est vendu ni envoyé : panier, commande et formulaire restent dans le navigateur.">
      <ul className="grid gap-4 sm:grid-cols-2">
        {DEMOS.map((d) => (
          <li key={d.dossier}>
            <a
              href={`/demos/${d.dossier}/`}
              target="_blank"
              rel="noopener"
              className="block h-full rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600"
            >
              <span className="flex items-center gap-2.5">
                <span aria-hidden className="size-3 rounded-full" style={{ background: d.couleur }} />
                <span className="titre text-lg text-zinc-900 dark:text-zinc-100">{d.nom}</span>
              </span>
              <span className="mt-2 block text-sm text-zinc-600 dark:text-zinc-400">{d.mot}</span>
              <span className="mt-3 block text-sm font-medium text-emerald-700 dark:text-emerald-400">Ouvrir la démo (nouvel onglet)</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        Ces pages ne sont pas référencées et ne s&apos;ouvrent pas sans connexion : un lien copié mène à la page de connexion.
      </p>
    </AdminShell>
  );
}
