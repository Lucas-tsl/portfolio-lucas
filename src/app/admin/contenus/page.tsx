import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { DOCUMENTS } from "@/lib/contenus/documents";
import { listerBrouillons } from "@/lib/contenus/brouillons";
import { historique, miseEnLigne, publicationActive, type MiseEnLigne, type Version } from "@/lib/contenus/github";
import { AdminShell } from "../admin-shell";
import { carte } from "../graphiques";
import { EtatPublication } from "./etat";
import { Historique } from "./historique";
import { ListeArticles } from "./liste-articles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contenus",
  robots: { index: false, follow: false },
};

const jour = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

export default async function ContenusPage() {
  if (!(await isAdmin())) redirect("/admin");

  const active = publicationActive();
  let versions: Version[] | null = null;
  let derniere: MiseEnLigne | null = null;
  if (active) {
    try {
      [versions, derniere] = await Promise.all([historique("content"), miseEnLigne()]);
    } catch (error) {
      console.error("[contenus]", error);
    }
  }

  const brouillons = await listerBrouillons().catch((error) => {
    console.error("[contenus]", error);
    return [];
  });

  return (
    <AdminShell current="/admin/contenus" titre="Contenus" intro="Tout ce qui se publie d'ici est gardé dans l'historique et arrive en ligne en deux à trois minutes.">
      {!active ? <EtatPublication probleme="cle" /> : !versions && <EtatPublication probleme="github" />}
      {derniere?.etat === "echec" && (
        <p role="alert" className="mt-6 rounded-lg border border-red-600 bg-red-50 px-4 py-3 text-sm leading-6 text-red-950 dark:bg-red-950/40 dark:text-red-100">
          La dernière publication n&apos;est pas arrivée en ligne : « {derniere.message} ». Le site reste dans sa version précédente. Ouvrir le contenu concerné et reprendre une ancienne version, ou{" "}
          <a href={derniere.url} target="_blank" rel="noopener noreferrer" className="font-medium underline">voir l&apos;erreur sur GitHub</a>.
        </p>
      )}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {DOCUMENTS.map((d) => (
          <li key={d.id}>
            <Link href={`/admin/contenus/${d.id}`} className={`${carte} block h-full p-5 transition hover:border-emerald-600`}>
              <span className="titre text-base text-zinc-900 dark:text-zinc-100">{d.titre}</span>
              <span className="mt-1 block text-sm leading-6 text-zinc-600 dark:text-zinc-400">{d.description}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className={`${carte} mt-6 p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="titre text-base text-zinc-900 dark:text-zinc-100">Articles du blog</h2>
          {active && (
            <Link href="/admin/contenus/articles/nouveau" className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-800">
              Écrire un article
            </Link>
          )}
        </div>
        {brouillons.length > 0 && (
          <div className="mt-4 rounded-lg bg-zinc-100 p-4 dark:bg-zinc-800/60">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Brouillons, pas encore publiés</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {brouillons.map((b) => (
                <li key={b.slug} className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <Link href={`/admin/contenus/articles/${b.slug}`} className="min-w-0 font-medium text-zinc-900 hover:underline dark:text-zinc-100">{b.titre}</Link>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">{jour.format(new Date(b.date))}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <ListeArticles />
      </section>
      {versions && <Historique versions={versions} />}
    </AdminShell>
  );
}
