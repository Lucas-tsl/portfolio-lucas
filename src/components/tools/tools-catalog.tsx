"use client";

// Boîte à outils groupée par catégorie, avec filtre.
// Toutes les cartes sont rendues côté serveur (lisibles sans JavaScript) ; le filtre ne fait que masquer.
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { Tool, ToolCategory } from "@/data/tools-data";

type Filter = "all" | ToolCategory;

export function ToolsCatalog({
  categories,
  tools,
}: {
  categories: { value: ToolCategory; label: string; description: string }[];
  tools: Tool[];
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = (c: ToolCategory) => filter === "all" || filter === c;
  const shown = filter === "all" ? tools.length : tools.filter((t) => t.category === filter).length;
  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "Tous", count: tools.length },
    ...categories.map((c) => ({ value: c.value, label: c.label, count: tools.filter((t) => t.category === c.value).length })),
  ];

  return (
    <div id="outils" className="scroll-mt-24">
      <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
              filter === f.value
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-zinc-300 text-zinc-700 hover:border-emerald-500 hover:text-emerald-800 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-emerald-400"
            }`}
          >
            {f.label} <span className={filter === f.value ? "text-emerald-100" : "text-zinc-500 dark:text-zinc-400"}>({f.count})</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown} outil{shown > 1 ? "s" : ""} affiché{shown > 1 ? "s" : ""}
      </p>

      {categories.map((cat) => {
        const items = tools.filter((t) => t.category === cat.value);
        if (items.length === 0) return null;
        return (
          <section key={cat.value} className="mt-12" aria-labelledby={`cat-${cat.value}`} hidden={!visible(cat.value)}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h2 id={`cat-${cat.value}`} className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                {cat.label}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{cat.description}</p>
            </div>
            <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {items.map((t) => (
                <li
                  key={t.name}
                  className="flex min-w-0 flex-col rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:hover:text-emerald-400"
                    >
                      {t.name}
                      <ExternalLink size={14} aria-hidden="true" className="shrink-0 text-zinc-400" />
                      <span className="sr-only"> (site officiel, nouvel onglet)</span>
                    </a>
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t.what}</p>
                  <dl className="mt-4 space-y-3 text-sm leading-6">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400">Quand</dt>
                      <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">{t.when}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400">Comment</dt>
                      <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">{t.how}</dd>
                    </div>
                  </dl>
                  {t.related && (
                    <Link
                      href={t.related.href}
                      className="mt-auto inline-flex items-center gap-1.5 self-start pt-4 text-sm font-medium text-emerald-800 hover:underline dark:text-emerald-400"
                    >
                      {t.related.label}
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
