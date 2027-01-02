import { LignePage } from "@/components/ui/ligne-page";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link, { MentionFrancais } from "@/i18n/lien";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Github,
  Lightbulb,
  Lock,
  Tag,
  TrendingUp,
} from "lucide-react";
import { projects as projetsFrancais } from "@/data/projets-data";
import { saitoPlugins } from "@/data/saito-data";
import { PROJECT_CONTEXT_LABELS, PROJECT_CONTEXT_STYLES, type Project, type ProjectStatus } from "@/types/portfolio.types";
import { TechIcon, hasTechIcon } from "@/components/ui/tech-icon";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { ProjectGallery } from "@/components/sections/project-gallery";
import { ProjectPreview } from "@/components/sections/project-preview";
import { ProjectWorkTimeCounter } from "@/components/sections/project-work-time";
import { BASE_URL } from "@/lib/site";
import { toDateTime } from "@/lib/utils";
import { getLinkedArticles } from "@/lib/internal-links";
import { modif } from "@/lib/contenus/reperes";
import { apercu, adresse, alternatives, type Langue, type Traduire } from "@/i18n/langues";
import { traduireEn } from "@/i18n/serveur";
import { PAGES_PROJETS } from "@/data/pages-projets-data";
import { remplir } from "@/components/ui/texte-riche";

const STATUS_COLORS: Record<ProjectStatus, string> = {
  Actif:           "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  Disponible:      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Déployé:         "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  "En production": "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Archivé:         "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

export const parametresProjets = () => projetsFrancais.map((p) => ({ slug: p.id }));

export function metaProjet(slug: string, langue: Langue): Metadata {
  const project = traduireEn(langue)(projetsFrancais).find((p) => p.id === slug);
  if (!project) return {};
  const alternates = alternatives(`/projects/${slug}`, langue);
  return {
    title: project.title,
    // Résumé court (140 caractères au plus) : non tronqué dans les résultats de recherche
    description: project.summary,
    alternates,
    openGraph: {
      ...apercu(langue),
      title: `${project.title} | Lucas Troteseil`,
      description: project.summary,
      url: alternates.canonical,
    },
  };
}

export function PageProjet({ slug, langue }: { slug: string; langue: Langue }) {
  const t = traduireEn(langue);
  const { fiche, saito } = t(PAGES_PROJETS);
  const projects = t(projetsFrancais);
  const idx = projects.findIndex((p) => p.id === slug);
  if (idx === -1) notFound();

  const project = projects[idx] as Project;
  const prev = idx > 0 ? projects[idx - 1] : null;
  const next = idx < projects.length - 1 ? projects[idx + 1] : null;
  const otherProjects = projects.filter((_, i) => i !== idx).slice(0, 3);
  const articles = getLinkedArticles(project.articles);
  
  // Projets hors code (ex. rénovation) : libellés adaptés et pas de balisage « application »
  const isSoftware = project.category !== "Rénovation";
  // Extension de la gamme Saito : documentation, démo et téléchargement sur /saito/[slug]
  const saitoPlugin = saitoPlugins.find((p) => p.projectId === project.id);

  const softwareAppLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.description,
    url: `${BASE_URL}${adresse(`/projects/${slug}`, langue)}`,
    applicationCategory: "WebApplication",
    operatingSystem: "Web",
    author: {
      "@type": "Person",
      name: "Lucas Troteseil",
      url: BASE_URL,
    },
    ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
  };

  const ici = (champ: string) => modif("projets", ["projets", project.id], champ);
  return (
    <main className="mx-auto max-w-4xl px-6 py-16" id="main">
      {isSoftware && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppLd) }}
        />
      )}
      <Breadcrumb nom={t("Fil d'Ariane")} items={[
        { label: t("Accueil"), href: adresse("/", langue) },
        { label: t("Projets"), href: adresse("/projects", langue) },
        { label: project.title },
      ]} />

      {/* Header */}
      <header className="mb-12">
        <div {...modif("projets", ["projets", project.id])} className="mb-4 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              PROJECT_CONTEXT_STYLES[project.context]
            }`}
          >
            {t(PROJECT_CONTEXT_LABELS[project.context])}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            <Tag size={11} aria-hidden="true" />
            {t(project.category)}
          </span>
          {project.internal && (
            <span
              title={t("Outil interne, dépôt privé")}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
            >
              <Lock size={11} aria-hidden="true" />
              {t("Interne")}
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              STATUS_COLORS[project.status] ?? "bg-zinc-100 text-zinc-700"
            }`}
          >
            {t(project.status)}
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">{project.year}</span>
        </div>

        <h1 {...ici("title")} className="titre leading-tight mb-3 text-3xl text-zinc-900 sm:text-4xl dark:text-zinc-100">
          {project.title}
        </h1>
        <p {...ici("role")} className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{project.role}</p>

        <p {...ici("description")} className="mt-5 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          {project.description}
        </p>
        <ProjectActions t={t} code={fiche.code} project={project} liveLabel={project.liveLabel ?? (isSoftware ? fiche.enLigne : fiche.annonce)} />
        {saitoPlugin && (
          <Link
            {...modif("pages-projets", "saito")}
            href={`/saito/${saitoPlugin.slug}`}
            className="group mt-6 flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-5 py-4 transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:hover:border-emerald-800"
          >
            <span>
              <span className="block text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                {remplir(saito.titre, { nom: saitoPlugin.name })}
              </span>
              <span className="mt-0.5 block text-sm text-emerald-800/80 dark:text-emerald-300/80">
                {saito.texte}
              </span>
            </span>
            <ArrowRight size={16} className="shrink-0 text-emerald-600 transition group-hover:translate-x-0.5 dark:text-emerald-400" aria-hidden="true" />
          </Link>
        )}
      </header>

      {project.workTime && <ProjectWorkTimeCounter workTime={project.workTime} titre={fiche.heures} repere={ici("workTime")} />}

      {project.preview && <ProjectPreview preview={project.preview} repere={ici("preview")} />}

      {/* Gallery */}
      {project.images && project.images.length > 0 ? (
        <section className="mb-12" {...ici("images")} aria-labelledby="gallery-heading">
          <h2
            id="gallery-heading"
            className="mb-5 titre text-xl text-zinc-900 dark:text-zinc-100"
          >
            {isSoftware ? fiche.captures : fiche.photos}
          </h2>
          <ProjectGallery images={project.images} />
        </section>
      ) : project.featured ? (
        <figure {...ici("featured")} className="mb-12 overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <picture>
            <source srcSet={project.featured.cover.src.replace(/\.webp$/, ".avif")} type="image/avif" />
            <img
              src={project.featured.cover.src}
              alt={project.featured.cover.alt}
              width={project.featured.cover.width}
              height={project.featured.cover.height}
              className="w-full"
            />
          </picture>
        </figure>
      ) : null}

      <LignePage className="mb-12" />

      {/* Le défi → le résultat */}
      {(project.challenge || project.result) && (
        <div className="mb-12 grid gap-4 md:grid-cols-2">
      {/* Challenge */}
        {project.challenge && (
          <section aria-labelledby="challenge-heading" className="h-full">
            <div {...ici("challenge")} className="h-full rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
              <h2
                id="challenge-heading"
                className="mb-3 flex items-center gap-2 titre text-xl text-zinc-900 dark:text-zinc-100"
              >
                <Lightbulb size={18} aria-hidden="true" />
                {fiche.defi}
              </h2>
              <p className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">{project.challenge}</p>
            </div>
          </section>
        )}
      {/* Result */}
        {project.result && (
          <section aria-labelledby="result-heading" className="h-full">
            <div {...ici("result")} className="h-full rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900/40 dark:bg-emerald-900/10">
              <h2
                id="result-heading"
                className="mb-3 flex items-center gap-2 titre text-xl text-emerald-800 dark:text-emerald-300"
              >
                <TrendingUp size={18} aria-hidden="true" />
                {fiche.resultat}
              </h2>
              <p className="text-sm leading-6 text-emerald-900 dark:text-emerald-200">{project.result}</p>
            </div>
          </section>
        )}
        </div>
      )}

      {/* Highlights */}
      {project.highlights.length > 0 && (
        <section className="mb-12" {...ici("highlights")} aria-labelledby="highlights-heading">
          <h2
            id="highlights-heading"
            className="mb-5 titre text-xl text-zinc-900 dark:text-zinc-100"
          >
            {fiche.points}
          </h2>
          <ul className="space-y-4">
            {project.highlights.map((h) => (
              <li key={h} className="flex items-start gap-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-500 dark:text-emerald-400"
                  aria-hidden="true"
                />
                {h}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Timeline */}
      {project.timeline && project.timeline.length > 0 && (
        <section className="mb-12" {...ici("timeline")} aria-labelledby="timeline-heading">
          <h2
            id="timeline-heading"
            className="mb-6 titre text-xl text-zinc-900 dark:text-zinc-100"
          >
            {fiche.etapes}
          </h2>
          <ol className="relative border-l border-zinc-200 dark:border-zinc-800 space-y-0">
            {project.timeline.map((phase, i) => {
              // La date affichée est traduite : sa valeur pour les machines se lit sur l'original
              const jour = toDateTime(projetsFrancais[idx].timeline?.[i]?.date ?? "");
              return (
              <li key={i} className="mb-8 ml-6 last:mb-0">
                <span className="absolute -left-[9px] flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-950 dark:bg-emerald-600" aria-hidden="true" />
                {jour ? (
                  <time dateTime={jour} className="mb-1 block text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {phase.date}
                  </time>
                ) : (
                  <p className="mb-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">{phase.date}</p>
                )}
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{phase.label}</p>
                {phase.description && (
                  <p className="mt-1 text-sm leading-6 text-zinc-500 dark:text-zinc-400">{phase.description}</p>
                )}
              </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Stack */}
      <section className="mb-12" {...ici("technologies")} aria-labelledby="stack-heading">
        <h2
          id="stack-heading"
          className="mb-5 titre text-xl text-zinc-900 dark:text-zinc-100"
        >
          {isSoftware ? t(fiche.stack) : fiche.metiers}
        </h2>
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
            >
              {hasTechIcon(tech) && <TechIcon name={tech} size={14} />}
              {t(tech)}
            </span>
          ))}
        </div>
      </section>


      {/* Documentation & téléchargements */}
      {project.resources && project.resources.length > 0 && (
        <section className="mb-12" {...ici("resources")} aria-labelledby="resources-heading">
          <h2
            id="resources-heading"
            className="mb-5 titre text-xl text-zinc-900 dark:text-zinc-100"
          >
            {fiche.documentation}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {project.resources.map((r) => {
              const Icon = r.kind === "pdf" ? FileText : r.kind === "download" ? Download : ArrowRight;
              const external = r.kind === "download";
              return (
                <li key={r.href}>
                  <a
                    href={adresse(r.href, langue)}
                    {...(r.kind === "pdf" ? { download: true } : {})}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex h-full items-start gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition hover:border-emerald-300 hover:bg-emerald-50/50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800"
                  >
                    <Icon size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">{r.label}</span>
                      {r.description && (
                        <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">{r.description}</span>
                      )}
                    </span>
                    {external && <span className="sr-only"> {t("(nouvel onglet)")}</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Articles liés (maillage interne projet ↔ blog) */}
      {articles.length > 0 && (
        <section className="mb-12" {...ici("articles")} aria-labelledby="articles-heading">
          <h2
            id="articles-heading"
            className="mb-5 titre text-xl text-zinc-900 dark:text-zinc-100"
          >
            {articles.length > 1 ? fiche.articles : fiche.article}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {articles.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/blog/${a.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-zinc-200 bg-white px-4 py-3 transition hover:border-emerald-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-800"
                >
                  {/* Les articles ne sont pas traduits */}
                  {a.category && (
                    <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-amber-700 dark:text-amber-300">{a.category}</span>
                  )}
                  <span lang="fr" className="mt-1 text-sm font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                    {a.title}
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {t("Lire l'article")}
                    <MentionFrancais href="/blog" />
                    <ArrowRight size={12} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Projets liés */}
      {project.related && project.related.length > 0 && (
        <section className="mb-12" {...ici("related")} aria-labelledby="related-heading">
          <h2
            id="related-heading"
            className="mb-5 titre text-xl text-zinc-900 dark:text-zinc-100"
          >
            {fiche.lies}
          </h2>
          <ul className="space-y-3">
            {project.related.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/projects/${r.id}`}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-sm font-medium text-zinc-800 transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-emerald-900/40 dark:bg-emerald-900/10 dark:text-zinc-200"
                >
                  {r.label}
                  <ArrowRight size={14} className="shrink-0 text-emerald-600 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Prev / Next */}
      {(prev || next) && (
        <nav
          aria-label={t("Navigation entre projets")}
          className="grid grid-cols-2 gap-4 border-t border-zinc-100 pt-8 dark:border-zinc-800"
        >
          <div>
            {prev && (
              <Link
                href={`/projects/${prev.id}`}
                className="group flex flex-col gap-1 rounded-2xl border border-zinc-200 p-4 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
              >
                <span className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                  <ArrowLeft size={12} aria-hidden="true" />
                  {t("Précédent")}
                </span>
                <span className="text-sm font-semibold text-zinc-800 group-hover:text-zinc-950 dark:text-zinc-200 dark:group-hover:text-white line-clamp-2">
                  {prev.title}
                </span>
              </Link>
            )}
          </div>
          <div className="flex justify-end">
            {next && (
              <Link
                href={`/projects/${next.id}`}
                className="group flex w-full flex-col items-end gap-1 rounded-2xl border border-zinc-200 p-4 text-right transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
              >
                <span className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {t("Suivant")}
                  <ArrowRight size={12} aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-zinc-800 group-hover:text-zinc-950 dark:text-zinc-200 dark:group-hover:text-white line-clamp-2">
                  {next.title}
                </span>
              </Link>
            )}
          </div>
        </nav>
      )}

      {/* Other projects */}
      {otherProjects.length > 0 && (
        <section className="mt-16 border-t border-zinc-100 pt-10 dark:border-zinc-800" aria-labelledby="other-projects-heading">
          <h2
            {...modif("pages-projets", "fiche")}
            id="other-projects-heading"
            className="mb-6 titre text-xl text-zinc-900 dark:text-zinc-100"
          >
            {fiche.autres}
          </h2>
          <ul className="space-y-3">
            {otherProjects.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/projects/${p.id}`}
                  className="group flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  <div>
                    <span className="text-sm font-medium text-zinc-800 group-hover:text-zinc-950 dark:text-zinc-200 dark:group-hover:text-white">
                      {p.title}
                    </span>
                    <span className="ml-3 text-xs text-zinc-500 dark:text-zinc-400">{t(p.category)}</span>
                  </div>
                  <ArrowRight size={14} className="shrink-0 text-zinc-400 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

/** Liens « Voir en ligne » / « Code source », affichés sous l'en-tête (une ligne par version s'il y en a plusieurs) */
function ProjectActions({ t, project, liveLabel, code }: { t: Traduire; project: Project; liveLabel: string; code: string }) {
  const groups = project.variants?.length
    ? project.variants.map((v) => ({ label: v.label as string | null, liveUrl: v.liveUrl, githubUrl: v.githubUrl }))
    : [{ label: null, liveUrl: project.liveUrl, githubUrl: project.githubUrl }];
  const visible = groups.filter((g) => g.liveUrl || g.githubUrl);
  if (project.internal || visible.length === 0) return null;

  return (
    <div {...modif("projets", ["projets", project.id], project.variants?.length ? "variants" : project.liveUrl ? "liveUrl" : "githubUrl")} className="mt-6 space-y-3">
      {visible.map((g) => {
        const suffix = g.label ? `, ${t("version {nom}", { nom: g.label })}` : "";
        return (
          <div key={g.label ?? "main"} className="flex flex-wrap items-center gap-2">
            {g.label && (
              <span className="inline-flex w-full items-center gap-1.5 text-sm font-medium text-zinc-700 sm:w-28 dark:text-zinc-300">
                <TechIcon name={g.label} size={14} />
                {g.label}
              </span>
            )}
            {g.liveUrl && (
              <a
                href={g.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${liveLabel} : ${project.title}${suffix} ${t("(nouvel onglet)")}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800"
              >
                <ExternalLink size={14} aria-hidden="true" />
                {liveLabel}
              </a>
            )}
            {g.githubUrl && (
              <a
                href={g.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${code} : ${project.title}${suffix}, GitHub ${t("(nouvel onglet)")}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Github size={14} aria-hidden="true" />
                {code}
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}
