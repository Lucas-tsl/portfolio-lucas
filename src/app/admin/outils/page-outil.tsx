import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import type { IdOutil, ToutesDonnees } from "@/lib/outils-perso/outils";
import { lireOutils } from "@/lib/outils-perso/stockage";
import { AdminShell } from "../admin-shell";
import { lienVert } from "../graphiques";

const jourParis = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }); // AAAA-MM-JJ

type Contexte = { donnees: Partial<ToutesDonnees>; version: number; aujourdhui: string };

/** Page d'un outil personnel : session vérifiée, données lues, et erreur affichée si elles sont illisibles (jamais un outil vide à la place) */
export async function PageOutil({ outil, titre, intro, children }: { outil: IdOutil; titre: string; intro: string; children: (c: Contexte) => React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin");
  const lu = await lireOutils().catch((error) => {
    console.error("[outils]", error);
    return null;
  });
  return (
    <AdminShell current="/admin/outils" titre={titre} intro={intro} actions={<Link href="/admin/outils" className={lienVert}>Tous mes outils</Link>}>
      {!lu || lu.illisibles.includes(outil) ? (
        <p role="alert" className="mt-6 rounded-lg border border-red-600 bg-red-50 px-4 py-3 text-sm leading-6 text-red-950 dark:bg-red-950/40 dark:text-red-100">
          Les données enregistrées n&apos;ont pas pu être lues. Rien n&apos;a été modifié : recharger la page dans un instant.
        </p>
      ) : (
        children({ donnees: lu.donnees, version: lu.infos[outil]?.version ?? 0, aujourdhui: jourParis.format(new Date()) })
      )}
    </AdminShell>
  );
}
