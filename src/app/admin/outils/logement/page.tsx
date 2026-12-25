import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { lireDonneesLogement } from "@/lib/outils-perso/logement";
import { lireOutil } from "@/lib/outils-perso/stockage";
import { AdminShell } from "../../admin-shell";
import { lienVert } from "../../graphiques";
import { SimulateurPrive } from "./simulateur";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Simulateur logement privé",
  robots: { index: false, follow: false },
};

export default async function LogementPersoPage() {
  if (!(await isAdmin())) redirect("/admin");
  // Une base injoignable affiche l'erreur : ouvrir l'exemple ferait croire que les données sont perdues
  const garde = await lireOutil("logement").catch((error) => {
    console.error("[outils]", error);
    return "erreur" as const;
  });
  const donnees = garde && garde !== "erreur" ? lireDonneesLogement(garde.donnees) : null;

  return (
    <AdminShell
      current="/admin/outils"
      titre="Simulateur logement"
      intro="Mes chiffres, mois par mois. Le simulateur public garde ses propres données dans le navigateur."
      actions={<Link href="/admin/outils" className={lienVert}>Tous mes outils</Link>}
    >
      {garde === "erreur" || (garde && !donnees) ? (
        <p role="alert" className="mt-6 rounded-lg border border-red-600 bg-red-50 px-4 py-3 text-sm leading-6 text-red-950 dark:bg-red-950/40 dark:text-red-100">
          Les données enregistrées n&apos;ont pas pu être lues. Rien n&apos;a été modifié : recharger la page dans un instant.
        </p>
      ) : (
        <SimulateurPrive initial={donnees} version={garde?.version ?? 0} annee={new Date().getFullYear()} />
      )}
    </AdminShell>
  );
}
