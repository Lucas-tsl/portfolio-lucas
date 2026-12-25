"use client";

// Boîte à outils : grille de logos par catégorie, recherche, filtre et fiche détaillée en fenêtre modale.
// Toutes les fiches (<dialog>) sont rendues dans le HTML initial (lisibles par les moteurs).
// Poids : le balisage, répété pour chaque outil, est volontairement compact (classes .tool-* de globals.css,
// icônes en sprite). C'est un composant client pour que Next.js ne transmette que les données (props),
// et non l'arbre HTML complet, dans sa charge utile RSC. L'interactivité est dans <ToolsController />.
import Link from "next/link";
import type { Tool, ToolCategory } from "@/data/tools-data";
import { toolSlug } from "@/lib/tool-slug";
import logos from "@/data/tools-logos.json";
import { ToolsController } from "@/components/tools/tools-controller";
import { modif } from "@/lib/contenus/reperes";

const LOGOS = logos as Record<string, string>;

function ToolLogo({ tool, size }: { tool: Tool; size: number }) {
  const src = LOGOS[toolSlug(tool.name)];
  if (!src) {
    const initials = tool.name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    return (
      <span aria-hidden="true" className="tool-initials" style={{ width: size, height: size }}>
        {initials}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" />;
}

const Icon = ({ id }: { id: string }) => (
  <svg aria-hidden="true" width="14" height="14">
    <use href={`#ti-${id}`} />
  </svg>
);

export function ToolsCatalog({
  categories,
  tools,
}: {
  categories: { value: ToolCategory; label: string; description: string }[];
  tools: Tool[];
}) {
  const count = (c: ToolCategory) => tools.filter((t) => t.category === c).length;

  return (
    <div id="outils" className="tools scroll-mt-24">
      {/* Icônes partagées par toutes les fiches (lucide : x, external-link, arrow-right) */}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <g id="ti-x" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" transform="scale(.5833)">
            <path d="M18 6 6 18M6 6l12 12" />
          </g>
          <g id="ti-ext" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="scale(.5833)">
            <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          </g>
          <g id="ti-arrow" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="scale(.5833)">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </g>
        </defs>
      </svg>

      <div className="mt-10 flex flex-col gap-4">
        <div className="max-w-md">
          <label htmlFor="tools-search" className="sr-only">
            Rechercher un outil
          </label>
          <input
            id="tools-search"
            type="search"
            placeholder="Rechercher : SEO, Docker, WooCommerce…"
            autoComplete="off"
            className="w-full rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-500 focus-visible:border-emerald-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-400"
          />
        </div>
        {/* Une seule ligne qui défile sur mobile, plusieurs lignes à partir de sm */}
        <div className="tool-filters" role="group" aria-label="Filtrer par catégorie">
          <button type="button" className="tool-chip" data-filter="all" aria-pressed="true">
            Tous <span>({tools.length})</span>
          </button>
          {categories.map((c) => (
            <button key={c.value} type="button" className="tool-chip" data-filter={c.value} aria-pressed="false">
              {c.label} <span>({count(c.value)})</span>
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite" data-tools-status>
        {tools.length} outils affichés
      </p>
      <p className="mt-10 text-zinc-600 dark:text-zinc-400" data-tools-empty hidden>
        Aucun outil ne correspond à cette recherche.
      </p>

      {categories.map((cat) => {
        const items = tools.filter((t) => t.category === cat.value);
        if (items.length === 0) return null;
        return (
          <section key={cat.value} className="mt-12" aria-labelledby={`cat-${cat.value}`} data-category={cat.value}>
            <div {...modif("outils", "familles", cat.value)} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h2 id={`cat-${cat.value}`} className="titre text-2xl text-zinc-900 dark:text-zinc-100">
                {cat.label}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{cat.description}</p>
            </div>
            <ul className="tool-grid">
              {items.map((t) => {
                const id = `outil-${toolSlug(t.name)}`;
                const internal = t.url.startsWith("/");
                return (
                  <li key={t.name} data-tool {...modif("outils", ["outils", t.name])}>
                    <button type="button" className="tool-tile" data-open={id} aria-haspopup="dialog" aria-controls={id}>
                      <span className="tool-logo">
                        <ToolLogo tool={t} size={40} />
                      </span>
                      <span className="tool-name">{t.name}</span>
                    </button>
                    <dialog id={id} className="tool-dlg" aria-labelledby={`${id}-t`}>
                      <div className="tool-dlg-head">
                        <span className="tool-logo tool-logo-sm">
                          <ToolLogo tool={t} size={36} />
                        </span>
                        <div>
                          <p className="tool-kicker">{cat.label}</p>
                          <h3 id={`${id}-t`}>{t.name}</h3>
                        </div>
                        <button type="button" className="tool-close" data-close aria-label="Fermer">
                          <Icon id="x" />
                        </button>
                      </div>
                      <p>{t.what}</p>
                      <dl>
                        <dt>Quand je l&apos;utilise</dt>
                        <dd>{t.when}</dd>
                        <dt>Comment</dt>
                        <dd>{t.how}</dd>
                      </dl>
                      <div className="tool-links">
                        {internal ? (
                          <Link href={t.url}>
                            Voir le projet <Icon id="arrow" />
                          </Link>
                        ) : (
                          <a href={t.url} target="_blank" rel="noopener noreferrer">
                            Site officiel <Icon id="ext" />
                            <span className="sr-only"> de {t.name} (nouvel onglet)</span>
                          </a>
                        )}
                        {t.related && (
                          <Link href={t.related.href}>
                            {t.related.label} <Icon id="arrow" />
                          </Link>
                        )}
                      </div>
                    </dialog>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <ToolsController />
    </div>
  );
}
