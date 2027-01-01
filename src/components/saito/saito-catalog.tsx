"use client";

// Catalogue Saito groupé par usage, avec filtre par plateforme.
// Toutes les cartes sont rendues côté serveur (lisibles sans JavaScript) ; le filtre ne fait que masquer.
import { useState } from "react";
import Link from "next/link";
import { BookOpen, FlaskConical } from "lucide-react";
import { SaitoBadges, SaitoMark } from "@/components/saito/saito-ui";
import type { SaitoGroup, SaitoPlatform, SaitoPlugin } from "@/data/saito-data";
import { versionEnRetard } from "@/lib/saito-version";
import { modif } from "@/lib/contenus/reperes";

type Filter = "Toutes" | SaitoPlatform;
const FILTERS: Filter[] = ["Toutes", "WordPress", "PrestaShop"];

export function SaitoCatalog({
  groups,
  plugins,
}: {
  groups: { value: SaitoGroup; label: string; description: string }[];
  plugins: (SaitoPlugin & { demoUrl: string | null })[];
}) {
  const [filter, setFilter] = useState<Filter>("Toutes");
  const matches = (p: SaitoPlugin) => filter === "Toutes" || p.platforms.includes(filter);
  const count = (f: Filter) => (f === "Toutes" ? plugins.length : plugins.filter((p) => p.platforms.includes(f)).length);

  return (
    <div id="extensions" className="scroll-mt-24">
      <div className="mt-12 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer par plateforme">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
              filter === f
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-zinc-300 text-zinc-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-emerald-400"
            }`}
          >
            {f} <span className={filter === f ? "text-emerald-100" : "text-zinc-500 dark:text-zinc-400"}>({count(f)})</span>
          </button>
        ))}
      </div>

      {groups.map((group) => {
        const items = plugins.filter((p) => p.group === group.value);
        if (items.length === 0) return null;
        const anyVisible = items.some(matches);
        return (
          <section key={group.value} className="mt-12" aria-labelledby={`group-${group.value}`} hidden={!anyVisible}>
            <div {...modif("saito", "familles", group.value)} className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id={`group-${group.value}`} className="titre text-2xl text-zinc-900 dark:text-zinc-100">
                {group.label}
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">{group.description}</p>
            </div>
            <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {items.map((p) => (
                <li
                  key={p.slug}
                  {...modif("saito", ["extensions", p.slug])}
                  hidden={!matches(p)}
                  className="relative flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition hover:border-emerald-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800"
                >
                  <div className="flex items-start gap-4">
                    <SaitoMark slug={p.slug} size={56} />
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        {/* Lien étendu à toute la carte ; « Essayer en ligne » passe au-dessus (z-10) */}
                        <Link
                          href={`/saito/${p.slug}`}
                          className="rounded after:absolute after:inset-0 after:rounded-2xl hover:text-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:hover:text-emerald-400"
                        >
                          {p.name}
                        </Link>
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {p.platforms.join(" & ")} · v{p.version}{versionEnRetard(p) && " sur GitHub"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{p.tagline}</p>
                  <div className="mt-4">
                    <SaitoBadges plugin={p} showVersion={false} />
                  </div>
                  <div className="flex-1" />
                  <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true">
                      <BookOpen size={15} />
                      Documentation
                    </span>
                    {p.demoUrl && (
                      <a
                        href={p.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 inline-flex items-center gap-1.5 text-zinc-600 underline-offset-4 hover:text-emerald-700 hover:underline dark:text-zinc-400 dark:hover:text-emerald-400"
                      >
                        <FlaskConical size={15} aria-hidden="true" />
                        Essayer en ligne
                        <span className="sr-only"> {p.name} dans WordPress Playground (nouvel onglet)</span>
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <p className="sr-only" aria-live="polite">
        {filter === "Toutes" ? `${plugins.length} extensions affichées` : `${count(filter)} extensions ${filter} affichées`}
      </p>
    </div>
  );
}
