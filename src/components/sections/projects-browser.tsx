"use client";

import { useMemo, useState } from "react";
import Link from "@/i18n/lien";
import { LazyMotion, m as motion, AnimatePresence } from "framer-motion";

// Animations de layout (réorganisation de la grille au filtrage) : moteur complet chargé en différé
const loadLayoutFeatures = () => import("@/lib/motion-features-layout").then((mod) => mod.default);
import { ArrowRight, ChevronDown, ExternalLink, Github, Lock, Search, X } from "lucide-react";
import type { ProjetListe } from "@/data/projets-data";
import { PROJECT_CATEGORIES, PROJECT_CONTEXT_FILTER_LABELS, PROJECT_CONTEXT_LABELS, PROJECT_CONTEXT_STYLES, type ProjectContext, type ProjectStatus } from "@/types/portfolio.types";
import { TechIcon, hasTechIcon, TechLabel } from "@/components/ui/tech-icon";
import { modif } from "@/lib/contenus/reperes";
import { useLangue } from "@/i18n/contexte";

const STATUS_COLORS: Record<ProjectStatus, string> = {
  Actif:          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  Disponible:     "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Déployé:        "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  "En production":"bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Archivé:         "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const ALL = "Tout";

/* ── Select filter ───────────────────────────────────────────────── */
function SelectFilter({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const { t } = useLangue();
  return (
    <label className="flex items-center gap-3">
      <span className="w-24 shrink-0 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <span className="relative block min-w-0 flex-1">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none cursor-pointer rounded-xl border border-zinc-200 bg-white py-1.5 pl-3 pr-8 text-xs font-medium text-zinc-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:focus:border-emerald-600 dark:focus:ring-emerald-950"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>{t(opt)}</option>
          ))}
        </select>
        <ChevronDown
          size={13}
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400"
          aria-hidden="true"
        />
      </span>
    </label>
  );
}

/* ── Bouton d'option (liste verticale sur desktop, pastille sur mobile) ── */
function OptionButton({
  active,
  disabled,
  onClick,
  label,
  description,
  count,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
  description?: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`flex shrink-0 items-center justify-between gap-3 rounded-full border px-3 py-1.5 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-40 lg:w-full lg:rounded-lg lg:border-transparent lg:py-2 ${
        active
          ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 lg:border-transparent"
          : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 lg:bg-transparent lg:dark:bg-transparent"
      }`}
    >
      <span className="min-w-0">
        <span className="block whitespace-nowrap lg:whitespace-normal">{label}</span>
        {description && (
          <span className="hidden text-xs font-normal text-zinc-500 dark:text-zinc-400 lg:block">{description}</span>
        )}
      </span>
      <span className="shrink-0 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">{count}</span>
    </button>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={title}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{title}</p>
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
        {children}
      </div>
    </div>
  );
}

/* ── Project card ────────────────────────────────────────────────── */
// Gabarit de carte uniforme : titre sur 2 lignes, rôle sur 1, résumé sur 3, une seule ligne de technologies.
// Le détail (description complète, points clés) est sur la page du projet.
const MAX_TECH = 3;

// Boutons de carte : même hauteur, même bordure (transparente ou non) pour un alignement exact
const BTN_BASE = "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition lg:px-3";
const BTN_OUTLINE = `${BTN_BASE} border-zinc-300 text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800`;
const BTN_PRIMARY = `${BTN_BASE} border-emerald-700 bg-emerald-700 text-white hover:border-emerald-800 hover:bg-emerald-800`;
const BTN_GHOST = `${BTN_BASE} -mr-2.5 border-transparent lg:-mr-3 text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400`;

function ProjectCard({ project, index }: { project: ProjetListe; index: number }) {
  const { t } = useLangue();
  const shownTech = project.technologies.slice(0, MAX_TECH);
  const hiddenTech = project.technologies.slice(MAX_TECH);
  return (
    <motion.article
      {...modif("projets", ["projets", project.id])}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
      aria-labelledby={`project-${project.id}`}
      className="flex h-full min-w-0 flex-col rounded-2xl border border-zinc-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            PROJECT_CONTEXT_STYLES[project.context]
          }`}
        >
          {t(PROJECT_CONTEXT_LABELS[project.context])}
        </span>
        {project.internal && (
          <span
            title={t("Outil interne, dépôt privé")}
            className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
          >
            <Lock size={10} aria-hidden="true" />
            {t("Interne")}
          </span>
        )}
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            STATUS_COLORS[project.status] ?? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
          }`}
        >
          {t(project.status)}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">{t(project.category)}</span>
      </div>
      <h3
        id={`project-${project.id}`}
        className="mt-3 line-clamp-2 min-h-12 text-base font-semibold leading-6 text-zinc-900 dark:text-zinc-100"
        title={project.title}
      >
        <Link
          href={`/projects/${project.id}`}
          className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
        >
          {project.title}
        </Link>
      </h3>

      <p className="mt-1 truncate text-xs font-medium text-zinc-500 dark:text-zinc-400" title={project.role}>{project.role}</p>
      <p className="mt-3 line-clamp-3 min-h-18 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{project.summary}</p>

      <div className="flex-1" />

      {/* Une seule ligne : 3 technologies au plus, le reste en « +N » */}
      <ul className="mt-5 flex min-w-0 items-center gap-1.5" aria-label="Technologies">
        {shownTech.map((tech) => (
          <li
            key={tech}
            title={t(tech)}
            className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
          >
            {hasTechIcon(tech) && <TechIcon name={tech} size={12} />}
            <span className="truncate"><TechLabel name={t(tech)} /></span>
          </li>
        ))}
        {hiddenTech.length > 0 && (
          <li
            title={hiddenTech.map((tech) => t(tech)).join(", ")}
            className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
          >
            +{hiddenTech.length}
            <span className="sr-only"> : {hiddenTech.map((tech) => t(tech)).join(", ")}</span>
          </li>
        )}
      </ul>

      {/* Rangée d'actions : boutons à gauche, « Détails » toujours en haut à droite ; tous à la même hauteur (h-8) */}
      <div className="mt-4 flex items-start justify-between gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <div className="flex min-h-8 min-w-0 flex-wrap gap-2">
        {project.variants && project.variants.length > 0 ? (
          project.variants.map((variant) => (
            <a
              key={variant.label}
              href={variant.liveUrl || variant.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("Voir la version {version} de {projet} (nouvel onglet)", { version: variant.label, projet: project.title })}
              className={BTN_OUTLINE}
            >
              <TechIcon name={variant.label} size={14} />
              {variant.label}
            </a>
          ))
        ) : (
          <>
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("Code source de {projet} sur GitHub", { projet: project.title })}
                className={BTN_OUTLINE}
              >
                <Github size={14} aria-hidden="true" />
                <span className="lg:hidden">{t("Code")}</span>
                <span className="hidden lg:inline">{t("Code source")}</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.liveLabel ?? t(project.category === "Rénovation" ? "Voir l'annonce" : "Voir en ligne")} : ${project.title}`}
                className={BTN_PRIMARY}
              >
                <ExternalLink size={14} aria-hidden="true" />
                <span className="lg:hidden">{project.liveLabel ?? t(project.category === "Rénovation" ? "Annonce" : "En ligne")}</span>
                <span className="hidden lg:inline">{project.liveLabel ?? t(project.category === "Rénovation" ? "Voir l'annonce" : "Voir en ligne")}</span>
              </a>
            )}
          </>
        )}
        </div>
        <Link
          href={`/projects/${project.id}`}
          aria-label={`${t("Détails")} : ${project.title}`}
          className={BTN_GHOST}
        >
          <span className="hidden lg:inline">{t("Détails")}</span>
          <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </motion.article>
  );
}

/* ── Main browser ────────────────────────────────────────────────── */
export function ProjectsBrowser({ projects }: { projects: ProjetListe[] }) {
  const { t } = useLangue();
  const [search, setSearch] = useState("");
  const [activeContext, setActiveContext] = useState<ProjectContext | typeof ALL>(ALL);
  const [activeCategory, setActiveCategory] = useState<string>(ALL);
  const [activeYear, setActiveYear] = useState<string>(ALL);
  const [activeStatus, setActiveStatus] = useState<string>(ALL);
  const [activeTech, setActiveTech] = useState<string>(ALL);

  const years = useMemo(() => {
    const unique = [...new Set(projects.map((p) => p.year))].sort((a, b) => Number(b) - Number(a));
    return [ALL, ...unique];
  }, [projects]);

  const statuses = useMemo(() => {
    const unique = [...new Set(projects.map((p) => p.status))];
    return [ALL, ...unique];
  }, [projects]);

  // Technologies triées par fréquence (les plus utilisées d'abord)
  const techs = useMemo(() => {
    const freq = new Map<string, number>();
    projects.forEach((p) => p.technologies.forEach((t) => freq.set(t, (freq.get(t) ?? 0) + 1)));
    return [ALL, ...[...freq.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)];
  }, [projects]);

  // Nombre de projets par catégorie, selon le type choisi (pro / perso / éducation)
  const inContext = activeContext === ALL ? projects : projects.filter((p) => p.context === activeContext);
  const categoryCount = (value: string) => inContext.filter((p) => p.category === value).length;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return projects.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q) && !p.summary.toLowerCase().includes(q) && !p.technologies.some((t) => t.toLowerCase().includes(q))) return false;
      if (activeContext !== ALL && p.context !== activeContext) return false;
      if (activeCategory !== ALL && p.category !== activeCategory) return false;
      if (activeYear !== ALL && p.year !== activeYear) return false;
      if (activeStatus !== ALL && p.status !== activeStatus) return false;
      if (activeTech !== ALL && !p.technologies.includes(activeTech)) return false;
      return true;
    });
  }, [projects, search, activeContext, activeCategory, activeYear, activeStatus, activeTech]);

  // Ordre de la grille : les projets les plus récents d'abord, partout ;
  // à année égale, les projets en cours avant les archivés, puis l'ordre des catégories du filtre
  const sorted = useMemo(() => {
    const order = new Map(PROJECT_CATEGORIES.map((c, i) => [c.value as string, i]));
    const live = (p: ProjetListe) => (p.status === "Archivé" ? 2 : p.status === "Disponible" ? 1 : 0);
    return [...filtered].sort(
      (a, b) =>
        Number(b.year) - Number(a.year) ||
        live(a) - live(b) ||
        (order.get(a.category) ?? 99) - (order.get(b.category) ?? 99)
    );
  }, [filtered]);

  // Une section par année, de la plus récente à la plus ancienne
  const years_ = useMemo(() => [...new Set(sorted.map((p) => p.year))], [sorted]);

  const hasActiveFilters = search || activeContext !== ALL || activeCategory !== ALL || activeYear !== ALL || activeStatus !== ALL || activeTech !== ALL;

  function resetAll() {
    setSearch("");
    setActiveContext(ALL);
    setActiveCategory(ALL);
    setActiveYear(ALL);
    setActiveStatus(ALL);
    setActiveTech(ALL);
  }

  const activeCategoryLabel = PROJECT_CATEGORIES.find((c) => c.value === activeCategory)?.label;

  return (
    <LazyMotion features={loadLayoutFeatures}>
    <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
      {/* ── Colonne de filtres (en haut sur mobile) ── */}
      <aside aria-label={t("Filtrer les projets")} className="mb-8 lg:mb-0">
        <div className="space-y-6 lg:sticky lg:top-24">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder={t("Rechercher un projet, une techno…")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-600 dark:focus:ring-emerald-950 placeholder:text-zinc-400"
              aria-label={t("Rechercher un projet")}
            />
          </div>

          <FilterGroup title={t("Type")}>
            <OptionButton active={activeContext === ALL} onClick={() => setActiveContext(ALL)} label={t("Tous les projets")} count={projects.length} />
            {(["pro", "perso", "edu"] as const).map((value) => (
              <OptionButton
                key={value}
                active={activeContext === value}
                onClick={() => setActiveContext(activeContext === value ? ALL : value)}
                label={t(PROJECT_CONTEXT_FILTER_LABELS[value])}
                count={projects.filter((p) => p.context === value).length}
              />
            ))}
          </FilterGroup>

          <FilterGroup title={t("Catégorie")}>
            <OptionButton active={activeCategory === ALL} onClick={() => setActiveCategory(ALL)} label={t("Toutes")} count={inContext.length} />
            {PROJECT_CATEGORIES.map((c) => {
              const count = categoryCount(c.value);
              return (
                <OptionButton
                  key={c.value}
                  active={activeCategory === c.value}
                  disabled={count === 0 && activeCategory !== c.value}
                  onClick={() => setActiveCategory(activeCategory === c.value ? ALL : c.value)}
                  label={t(c.label)}
                  description={t(c.description)}
                  count={count}
                />
              );
            })}
          </FilterGroup>

          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <SelectFilter label={t("Technologie")} options={techs} value={activeTech} onChange={setActiveTech} />
            <SelectFilter label={t("Année")} options={years} value={activeYear} onChange={setActiveYear} />
            <SelectFilter label={t("Statut")} options={statuses} value={activeStatus} onChange={setActiveStatus} />
          </div>
        </div>
      </aside>

      {/* ── Résultats ── */}
      <div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {t(sorted.length > 1 ? "{n} projets" : "{n} projet", { n: sorted.length })}
            </span>
            {activeCategoryLabel ? ` · ${t(activeCategoryLabel)}` : ""}
            {activeContext !== ALL ? ` · ${t(PROJECT_CONTEXT_FILTER_LABELS[activeContext])}` : ""}
          </p>
          {hasActiveFilters && (
            <button
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 underline underline-offset-2 transition hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              <X size={13} aria-hidden="true" />
              {t("Réinitialiser les filtres")}
            </button>
          )}
        </div>

        {sorted.length > 0 ? (
          // Une section par année, la plus récente d'abord
          years_.map((year) => {
            const items = sorted.filter((p) => p.year === year);
            return (
              <section key={year} aria-labelledby={`annee-${year}`} className="mt-8 first:mt-4">
                <div className="mb-4 flex items-baseline gap-3 border-b border-zinc-200 pb-2 dark:border-zinc-800">
                  <h2 id={`annee-${year}`} className="text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {year}
                  </h2>
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">
                    {t(items.length > 1 ? "{n} projets" : "{n} projet", { n: items.length })}
                  </span>
                </div>
                <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {items.map((project, idx) => (
                      <ProjectCard key={project.id} project={project} index={idx} />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </section>
            );
          })
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-zinc-200 p-12 text-center dark:border-zinc-800">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{t("Aucun projet ne correspond à votre recherche.")}</p>
            <button
              onClick={resetAll}
              className="mt-3 text-xs font-medium text-zinc-600 underline underline-offset-2 dark:text-zinc-400"
            >
              {t("Voir tous les projets")}
            </button>
          </div>
        )}
      </div>
    </div>
    </LazyMotion>
  );
}
