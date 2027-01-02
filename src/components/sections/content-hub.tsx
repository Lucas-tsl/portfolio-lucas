"use client";

import Link, { MentionFrancais } from "@/i18n/lien";
import { ACCUEIL } from "@/data/accueil-data";
import { useLangue } from "@/i18n/contexte";
import { modif } from "@/lib/contenus/reperes";

export function ContentHubSection() {
  const { espaces } = useLangue().t(ACCUEIL);
  return (
    <section className="mx-auto w-full container-site px-6 py-14">
      <div {...modif("accueil", "espaces")} className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="titre titre-section text-zinc-900 dark:text-zinc-100">
            {espaces.titre}
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          {espaces.intro}
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {espaces.cartes.map((space) => (
          <Link
            key={space.titre}
            {...modif("accueil", "espaces", ["cartes", space.titre])}
            href={space.lien}
            className="group rounded-3xl border border-zinc-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">{space.etiquette}</p>
            <h3 className="mt-3 text-xl font-bold text-zinc-950 dark:text-zinc-50">{space.titre}<MentionFrancais href={space.lien} /></h3>
            <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{space.texte}</p>
            <span className="mt-6 inline-flex items-center text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {espaces.bouton}
              <span className="ml-2 transition group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
