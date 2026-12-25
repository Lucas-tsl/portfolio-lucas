import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { DOCUMENTS } from "@/lib/contenus/documents";
import { historique, publicationActive, type Version } from "@/lib/contenus/github";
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

export default async function ContenusPage() {
  if (!(await isAdmin())) redirect("/admin");

  const active = publicationActive();
  let versions: Version[] | null = null;
  if (active) {
    try {
      versions = await historique("content");
    } catch (error) {
      console.error("[contenus]", error);
    }
  }

  return (
    <AdminShell current="/admin/contenus" titre="Contenus" intro="Tout ce qui se publie d'ici est gardé dans l'historique et arrive en ligne en deux à trois minutes.">
      {!active ? <EtatPublication probleme="cle" /> : !versions && <EtatPublication probleme="github" />}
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
        <ListeArticles />
      </section>
      {versions && <Historique versions={versions} />}
    </AdminShell>
  );
}
