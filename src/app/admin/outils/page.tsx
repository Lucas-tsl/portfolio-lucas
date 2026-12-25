import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { IDS, OUTILS_PERSO, titreDe } from "@/lib/outils-perso/outils";
import { HORIZON_JOURS, rappels } from "@/lib/outils-perso/rappels";
import { lireOutils } from "@/lib/outils-perso/stockage";
import { AdminShell } from "../admin-shell";
import { carte } from "../graphiques";
import { Sauvegarde } from "./sauvegarde";
import { discret, h2, nomDate } from "./textes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mes outils",
  robots: { index: false, follow: false },
};

const quand = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });
const jourParis = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }); // AAAA-MM-JJ

export default async function OutilsPersoPage() {
  if (!(await isAdmin())) redirect("/admin");
  const lu = await lireOutils().catch((error) => {
    console.error("[outils]", error);
    return null;
  });
  const aujourdhui = jourParis.format(new Date());
  const aFaire = lu ? rappels(lu.donnees, aujourdhui) : [];

  return (
    <AdminShell current="/admin/outils" titre="Mes outils" intro="Des outils personnels, avec leurs données. Elles restent dans la base privée du site : rien n'est publié ni envoyé sur GitHub.">
      {(!lu || lu.illisibles.length > 0) && (
        <p role="alert" className="mt-6 rounded-lg border border-red-600 bg-red-50 px-4 py-3 text-sm leading-6 text-red-950 dark:bg-red-950/40 dark:text-red-100">
          {lu ? `Données illisibles pour : ${lu.illisibles.map(titreDe).join(", ")}. Rien n'a été modifié.` : "Les données n'ont pas pu être lues. Recharger la page dans un instant."}
        </p>
      )}
      <section className="mt-6">
        <h2 className={h2}>À faire</h2>
        {aFaire.length === 0 ? (
          <p className={`${discret} mt-1`}>Rien de prévu dans les {HORIZON_JOURS} prochains jours.</p>
        ) : (
          <ul className={`${carte} mt-3 divide-y divide-zinc-200 dark:divide-zinc-800`}>
            {aFaire.map((r) => (
              <li key={`${r.page}-${r.date}-${r.titre}`}>
                <Link href={`/admin/outils/${r.page}`} className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-3 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800/60">
                  <span className="min-w-0 break-words font-medium text-zinc-900 dark:text-zinc-100">{r.titre}</span>
                  <span className={r.date < aujourdhui ? "font-semibold text-amber-800 dark:text-amber-300" : "text-zinc-600 dark:text-zinc-400"}>
                    {r.date < aujourdhui ? `En retard, ${nomDate(r.date)}` : r.date === aujourdhui ? "Aujourd'hui" : nomDate(r.date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {OUTILS_PERSO.map((o) => {
          const date = lu?.infos[o.donnees]?.date;
          return (
            <li key={o.page}>
              <Link href={`/admin/outils/${o.page}`} className={`${carte} block h-full p-5 transition hover:border-emerald-600`}>
                <span className="titre text-base text-zinc-900 dark:text-zinc-100">{o.titre}</span>
                <span className="mt-1 block text-sm leading-6 text-zinc-600 dark:text-zinc-400">{o.description}</span>
                <span className="mt-3 block text-xs text-zinc-600 dark:text-zinc-400">{date ? `Modifié le ${quand.format(new Date(date))}` : "Rien d'enregistré"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {lu && <Sauvegarde donnees={lu.donnees} versions={Object.fromEntries(IDS.map((id) => [id, lu.infos[id]?.version]))} />}
    </AdminShell>
  );
}
