"use client";

import { m as motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { projects } from "@/data/portfolio-data";
import { TechIcon, hasTechIcon } from "@/components/ui/tech-icon";
import { modif } from "@/lib/contenus/reperes";
import { ACCUEIL } from "@/data/accueil-data";

// Projets mis en avant sur l'accueil : leur version courte est dans le champ `featured` de portfolio-data.ts
const FEATURED_PROJECT_IDS = ["kaizen-formations", "ville-groupe-novi"];

type FeaturedProject = (typeof projects)[number] & {
  featured: NonNullable<(typeof projects)[number]["featured"]>;
};

const featuredProjects = FEATURED_PROJECT_IDS
  .map((id) => projects.find((p) => p.id === id))
  .filter((p): p is FeaturedProject => Boolean(p?.featured));

const COVER_SIZES = "(min-width: 1280px) 600px, (min-width: 768px) 46vw, calc(100vw - 3rem)";
/** L'image d'un projet en deux largeurs : 640 px pour les cartes sur téléphone et petit écran, l'original pour les écrans Retina */
const coverSrcSet = (cover: { src: string; width: number }, format: "avif" | "webp") => {
  const base = cover.src.replace(/\.webp$/, "");
  return `${base}-640.${format} 640w, ${base}.${format} ${cover.width}w`;
};

const ease = [0.22, 1, 0.36, 1] as const;

export function ProjectsSection() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="mx-auto w-full container-site px-6 py-14">
      <motion.div
        {...modif("accueil", "projets")}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45, ease }}
      >
        <h2 id="projects-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {ACCUEIL.projets.titre}
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          {ACCUEIL.projets.intro}
        </p>
      </motion.div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {featuredProjects.map((project, idx) => {
          const { featured } = project;
          // Liens vers les sites en ligne, nommés en toutes lettres
          const liveLinks = project.variants?.length
            ? project.variants
                .filter((v) => v.liveUrl)
                .map((v) => ({ label: `Site ${v.label}`, url: v.liveUrl as string }))
            : project.liveUrl
              ? [{ label: project.liveLabel ?? "Site en ligne", url: project.liveUrl }]
              : [];

          return (
            <motion.article
              {...modif("projets", ["projets", project.id])}
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, ease, delay: idx * 0.08 }}
              aria-labelledby={`project-${project.id}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
            >
              {/* Couverture décorative (le titre et le bouton portent le lien accessible).
                  AVIF avec repli WebP : fichiers statiques, voir project-gallery.tsx */}
              <Link
                href={`/projects/${project.id}`}
                tabIndex={-1}
                aria-hidden="true"
                className="block overflow-hidden border-b border-zinc-200 dark:border-zinc-800"
              >
                <picture>
                  <source srcSet={coverSrcSet(featured.cover, "avif")} sizes={COVER_SIZES} type="image/avif" />
                  <img
                    src={featured.cover.src}
                    srcSet={coverSrcSet(featured.cover, "webp")}
                    sizes={COVER_SIZES}
                    alt=""
                    width={featured.cover.width}
                    height={featured.cover.height}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover 2xl:aspect-[2/1] transition duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
                  />
                </picture>
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {project.year} · {project.role}
                </p>
                <h3 id={`project-${project.id}`} className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {project.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{featured.pitch}</p>

                {/* Chiffre clé */}
                <p className="mt-5 flex items-baseline gap-2">
                  <span className="shrink-0 whitespace-nowrap text-2xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
                    {featured.metric.value}
                  </span>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{featured.metric.label}</span>
                </p>

                <ul className="mt-4 space-y-2" aria-label="Points clés">
                  {featured.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="flex-1" />

                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies principales">
                  {featured.stack.map((tech) => (
                    <li
                      key={tech}
                      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
                    >
                      {hasTechIcon(tech) && <TechIcon name={tech} size={12} />}
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
                  <Link
                    href={`/projects/${project.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                  >
                    Voir le projet
                    <span className="sr-only"> {project.title}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  {liveLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 underline-offset-4 transition hover:text-emerald-700 hover:underline dark:text-zinc-400 dark:hover:text-emerald-400"
                    >
                      <ExternalLink size={14} aria-hidden="true" />
                      {link.label}
                      <span className="sr-only"> (nouvel onglet)</span>
                    </a>
                  ))}
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          {...modif("accueil", "projets", "bouton")}
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition hover:text-emerald-700 dark:text-zinc-400 dark:hover:text-emerald-400"
        >
          {ACCUEIL.projets.bouton}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
