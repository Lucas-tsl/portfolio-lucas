"use client";

// Boîte à outils : grille de logos par catégorie, filtre, et fiche détaillée dans une fenêtre modale.
// Les fiches (<dialog>) sont rendues côté serveur : leur contenu est dans le HTML, lisible par les moteurs.
// La modale native gère le piège du focus, la touche Échap et le retour du focus sur le logo cliqué.
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import { toolSlug, type Tool, type ToolCategory } from "@/data/tools-data";
import logos from "@/data/tools-logos.json";

type Filter = "all" | ToolCategory;
const LOGOS = logos as Record<string, string>;

function ToolLogo({ tool, size }: { tool: Tool; size: number }) {
  const src = LOGOS[toolSlug(tool.name)];
  if (!src) {
    const initials = tool.name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    return (
      <span aria-hidden="true" style={{ width: size, height: size }} className="flex items-center justify-center rounded-lg bg-emerald-700 text-sm font-bold text-white">
        {initials}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={size} height={size} loading="lazy" decoding="async" style={{ width: size, height: size }} className="object-contain" />;
}

const dialogId = (t: Tool) => `outil-${toolSlug(t.name)}`;

function openDialog(id: string) {
  const d = document.getElementById(id);
  if (d instanceof HTMLDialogElement && !d.open) d.showModal();
}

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

  // Lien direct vers une fiche : /outils#outil-docker ouvre la modale correspondante.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id.startsWith("outil-")) openDialog(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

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
            <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {items.map((t) => (
                <li key={t.name} className="min-w-0">
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-controls={dialogId(t)}
                    onClick={() => openDialog(dialogId(t))}
                    className="group flex h-full w-full flex-col items-center gap-2 rounded-2xl border border-transparent p-3 text-center transition hover:border-zinc-200 hover:bg-white hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:hover:border-zinc-800 dark:hover:bg-zinc-900"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-sm transition group-hover:scale-105 dark:border-zinc-700">
                      <ToolLogo tool={t} size={40} />
                    </span>
                    <span className="line-clamp-2 text-xs font-medium leading-4 text-zinc-700 dark:text-zinc-300">{t.name}</span>
                  </button>

                  <dialog
                    id={dialogId(t)}
                    aria-labelledby={`${dialogId(t)}-titre`}
                    onClick={(e) => {
                      if (e.target === e.currentTarget) e.currentTarget.close();
                    }}
                    className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-zinc-200 bg-white p-0 text-left text-zinc-900 shadow-2xl backdrop:bg-zinc-950/60 backdrop:backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    <div className="p-6">
                      <div className="flex items-start gap-4">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-zinc-200 bg-white dark:border-zinc-700">
                          <ToolLogo tool={t} size={36} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400">{cat.label}</p>
                          <h3 id={`${dialogId(t)}-titre`} className="mt-1 text-xl font-bold">
                            {t.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => e.currentTarget.closest("dialog")?.close()}
                          aria-label="Fermer"
                          className="-mr-2 -mt-2 rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                          <X size={18} aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-4 text-sm leading-6 text-zinc-700 dark:text-zinc-300">{t.what}</p>
                      <dl className="mt-5 space-y-4 text-sm leading-6">
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400">Quand je l&apos;utilise</dt>
                          <dd className="mt-1 text-zinc-700 dark:text-zinc-300">{t.when}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400">Comment</dt>
                          <dd className="mt-1 text-zinc-700 dark:text-zinc-300">{t.how}</dd>
                        </div>
                      </dl>
                      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-zinc-200 pt-4 text-sm font-medium dark:border-zinc-800">
                        <a
                          href={t.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-emerald-800 hover:underline dark:text-emerald-400"
                        >
                          Site officiel
                          <ExternalLink size={14} aria-hidden="true" />
                          <span className="sr-only"> de {t.name} (nouvel onglet)</span>
                        </a>
                        {t.related && (
                          <Link href={t.related.href} className="inline-flex items-center gap-1.5 text-emerald-800 hover:underline dark:text-emerald-400">
                            {t.related.label}
                            <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </dialog>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
