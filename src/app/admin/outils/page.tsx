import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { OUTILS_PERSO } from "@/lib/outils-perso/outils";
import { datesOutils } from "@/lib/outils-perso/stockage";
import { AdminShell } from "../admin-shell";
import { carte } from "../graphiques";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mes outils",
  robots: { index: false, follow: false },
};

const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

export default async function OutilsPersoPage() {
  if (!(await isAdmin())) redirect("/admin");
  const dates = await datesOutils().catch((error) => {
    console.error("[outils]", error);
    return null;
  });

  return (
    <AdminShell current="/admin/outils" titre="Mes outils" intro="Des outils personnels, avec leurs données. Elles restent dans la base privée du site : rien n'est publié ni envoyé sur GitHub.">
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {OUTILS_PERSO.map((o) => (
          <li key={o.id}>
            <Link href={`/admin/outils/${o.id}`} className={`${carte} block h-full p-5 transition hover:border-emerald-600`}>
              <span className="titre text-base text-zinc-900 dark:text-zinc-100">{o.titre}</span>
              <span className="mt-1 block text-sm leading-6 text-zinc-600 dark:text-zinc-400">{o.description}</span>
              <span className="mt-3 block text-xs text-zinc-600 dark:text-zinc-400">
                {!dates ? "Données indisponibles pour le moment" : dates[o.id] ? `Modifié le ${jour.format(new Date(dates[o.id]))}` : "Rien d'enregistré"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
