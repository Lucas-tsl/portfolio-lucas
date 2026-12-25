"use client";

import { urlMarque } from "@/data/marques-novi";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Bot, Download, GraduationCap, Languages, Mail, MapPin, Presentation, Puzzle, Waves, type LucideIcon } from "lucide-react";
import { profile, homeSkills, homeSkillsExtra } from "@/data/portfolio-data";
import { NOVI_SINCE, noviRoles, otherExperiences, education, certifications } from "@/data/career-data";
import { LigneVerte } from "@/components/ui/ligne-verte";
import { TechIcon, hasTechIcon } from "@/components/ui/tech-icon";
import { modif } from "@/lib/contenus/reperes";

/* ─── Données ─────────────────────────────────────────────── */

const currentActivities: { icon: LucideIcon; title: string; description: string; href?: string }[] = [
  {
    icon: GraduationCap,
    title: "Master Data & IA — Nexa",
    description:
      "En alternance depuis octobre 2025 : formation en Data Science et IA appliquée à Nexa Digital School, en parallèle de mon poste chez Groupe NOVI.",
  },
  {
    icon: Puzzle,
    title: "Navi — Hub WordPress & PrestaShop",
    href: "/projects/navi",
    description:
      "Plugin/module qui regroupe cookies, accessibilité, panier sticky et bulles vidéo Stories derrière un seul bouton flottant, décliné sur WordPress et PrestaShop.",
  },
  {
    icon: Bot,
    title: "Automatisation interne Groupe NOVI",
    description:
      "Bots et outils internes (publication d'avis clients, monitoring du tunnel de commande, extension de gestion produits) pour fiabiliser des tâches répétitives côté marques.",
  },
  {
    icon: Presentation,
    title: "Formations gratuites",
    description:
      "WordPress & WooCommerce, SEO et IA appliquée : des formations bénévoles pour indépendants, associations et TPE, à distance ou à Bordeaux.",
    href: "/formations",
  },
];

const personalPhotos = [
  {
    src: "/images/about/slackline.webp",
    alt: "Lucas en équilibre sur une slackline, devant un lac de montagne",
    title: "Montagne et slackline",
    desc: "Marcher, camper, puis tendre une sangle entre deux rochers.",
    wide: true,
  },
  {
    src: "/images/about/escalade.webp",
    alt: "Lucas de dos, en train de grimper un bloc jaune en salle",
    title: "Escalade",
    desc: "Bloc en salle et en extérieur. Un bon exutoire après une semaine chargée.",
  },
  {
    src: "/images/about/photo-vache.webp",
    alt: "Vache rousse dans une prairie de montagne, photographiée derrière des herbes floues",
    title: "Photographie",
    desc: "Animaux, sommets et architecture, au fil des voyages.",
  },
];

function BrandLink({ name }: { name: string }) {
  const href = urlMarque(name);
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="underline decoration-dotted decoration-zinc-300 underline-offset-2 transition-colors hover:decoration-zinc-500 dark:decoration-zinc-600 dark:hover:decoration-zinc-400"
    >
      {name}
    </a>
  );
}

/* ─── Durées dynamiques ───────────────────────────────────── */
/* Calculées à l'affichage plutôt qu'en dur, pour ne pas se désynchroniser au fil du temps. */

function monthsSince(isoStart: string, until: Date): number {
  const start = new Date(isoStart);
  let months = (until.getFullYear() - start.getFullYear()) * 12 + (until.getMonth() - start.getMonth());
  if (until.getDate() < start.getDate()) months -= 1;
  return Math.max(months, 0);
}

function formatDuration(months: number): string {
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} an${years > 1 ? "s" : ""}`);
  if (rem > 0 || years === 0) parts.push(`${rem} mois`);
  return parts.join(" ");
}

/** null tant que le composant n'est pas monté côté client — évite tout écart d'hydratation avec le HTML pré-rendu */
function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  return now;
}

/* ─── Composants partagés ─────────────────────────────────── */

function TimelineDot({ color }: { color: "amber" | "zinc" | "emerald" }) {
  const cls = {
    amber: "bg-amber-400 dark:bg-amber-500",
    zinc: "bg-zinc-400 dark:bg-zinc-500",
    emerald: "bg-emerald-400 dark:bg-emerald-500",
  }[color];
  return <div className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${cls}`} />;
}

function TagList({ tags }: { tags: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <span
          key={t}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
        >
          {hasTechIcon(t) && <TechIcon name={t} size={11} />}
          {t}
        </span>
      ))}
    </div>
  );
}

/* ─── Contenu des onglets ─────────────────────────────────── */

function ExperiencePanel() {
  const now = useNow();
  const noviTotalDuration = now ? formatDuration(monthsSince(NOVI_SINCE, now)) : "1 an 11 mois";

  return (
    <>
      {/* NOVI */}
      <div className="mt-6 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b border-zinc-100 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-base font-bold text-zinc-900 dark:text-zinc-100">Groupe NOVI</p>
              <p className="text-sm text-zinc-500">
                Contrat en alternance · Bordeaux, Nouvelle-Aquitaine · Hybride
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {noviTotalDuration}
            </span>
          </div>
        </div>
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {noviRoles.map((role) => {
            const duration = role.current && now ? formatDuration(monthsSince(role.since, now)) : role.duration;
            return (
            <div key={role.role} {...modif("parcours", ["novi", role.role])} className="px-6 py-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{role.role}</h3>
                    {role.current && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                        Poste actuel
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">{role.type} · {duration}</p>
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{role.period}</span>
              </div>
              <p className="mt-2.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {role.current ? (
                  <>
                    Je soutiens des marques comme{" "}
                    <BrandLink name="Les Senteurs Gourmandes" />,{" "}
                    <BrandLink name="Jozz Beauty" />,{" "}
                    <BrandLink name="Physiomins" /> et{" "}
                    <BrandLink name="Pur Eden" />{" "}
                    dans le développement, l&apos;optimisation et le positionnement stratégique de leurs plateformes digitales.
                  </>
                ) : (
                  role.description
                )}
              </p>
              <ul className="mt-2 space-y-1">
                {role.missions.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-xs text-zinc-500">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" aria-hidden="true" />
                    {m}
                  </li>
                ))}
              </ul>
              <TagList tags={role.tags} />
            </div>
            );
          })}
        </div>
      </div>

      {/* Autres expériences */}
      <div className="mt-6 space-y-6">
        {otherExperiences.map((exp, i) => (
          <div key={`${exp.company}-${exp.role}`} {...modif("parcours", ["autres", exp.role, i])} className="relative border-l-2 border-zinc-200 pl-6 dark:border-zinc-800">
            <TimelineDot color="zinc" />
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{exp.role}</h3>
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  {exp.company} · {exp.location}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{exp.period}</span>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-500">
                  {exp.type} · {exp.duration}
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{exp.description}</p>
            <TagList tags={exp.tags} />
          </div>
        ))}
      </div>
    </>
  );
}

function FormationPanel() {
  return (
    <div className="mt-6 space-y-6">
      {education.map((edu) => (
        <div key={edu.degree} {...modif("parcours", ["etudes", edu.degree])} className="relative border-l-2 border-zinc-200 pl-6 dark:border-zinc-800">
          <TimelineDot color={edu.current ? "amber" : "zinc"} />
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{edu.degree}</h3>
                {edu.current && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                    En cours
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-500">{edu.school}</p>
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{edu.period}</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{edu.description}</p>
          <TagList tags={edu.tags} />
        </div>
      ))}
    </div>
  );
}

/* ─── Page principale ─────────────────────────────────────── */

export function AboutContent() {
  return (
    <div className="overflow-x-clip">
    <main className="mx-auto w-full container-site px-6 py-16">

      {/* En-tête */}
      <h1 className="titre titre-page text-zinc-950 dark:text-zinc-50">
        À propos de moi
      </h1>

      {/* Intro (colonne de lecture) + carte « En bref » sur grand écran */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12 2xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
        <p>
          Je m&apos;appelle{" "}
          <strong className="text-zinc-900 dark:text-zinc-100">Lucas Troteseil</strong>, je suis{" "}
          <strong className="text-zinc-900 dark:text-zinc-100">{profile.title}</strong> en alternance chez{" "}
          <strong className="text-zinc-900 dark:text-zinc-100">Groupe NOVI</strong> à Bordeaux.
        </p>
        <p>
          Je soutiens des marques comme{" "}
          <em className="text-zinc-700 dark:text-zinc-300">
            <BrandLink name="Les Senteurs Gourmandes" />, <BrandLink name="Jozz Beauty" />, <BrandLink name="Physiomins" />
          </em>{" "}
          et{" "}
          <em className="text-zinc-700 dark:text-zinc-300">
            <BrandLink name="Pur Eden" />
          </em>{" "}
          dans le développement et le positionnement stratégique de leurs plateformes digitales — SEO technique, Core Web Vitals, écosystème Google et intégration IA.
        </p>
        <p>
          En parallèle, je poursuis un{" "}
          <strong className="text-zinc-900 dark:text-zinc-100">Master Data & IA à Nexa Digital School</strong> et je
          développe des projets internes et open-source, comme le hub d&apos;engagement{" "}
          <strong className="text-zinc-900 dark:text-zinc-100">Navi</strong> (WordPress &amp; PrestaShop).
        </p>
        {/* Comble la hauteur laissée par la carte « En bref ». Sur mobile, le portrait suffit. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- même raison que le portrait */}
        <img
          src="/images/about/randonnee.webp"
          alt="Lucas en randonnée sur un sentier de montagne, au-dessus d'une vallée"
          width={1536}
          height={640}
          loading="lazy"
          className="hidden aspect-[12/5] w-full rounded-2xl object-cover lg:mt-8 lg:block"
        />
      </div>

      <aside aria-label="En bref" className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
        {/* eslint-disable-next-line @next/next/no-img-element -- WebP déjà redimensionnée, l'optimiseur ne convertit rien sur Workers */}
        <img
          src="/images/about/portrait.webp"
          alt="Lucas Troteseil, de profil, souriant"
          width={800}
          height={800}
          className="-mx-6 -mt-6 mb-6 aspect-square w-[calc(100%+3rem)] max-w-none object-cover sm:aspect-[2/1] sm:object-[50%_35%] lg:aspect-square"
        />
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">En bref</p>
        <ul className="mt-4 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
          <li {...modif("profil", "profil", "location")} className="flex items-start gap-2.5">
            <MapPin size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            {profile.location} · hybride ou à distance
          </li>
          <li className="flex items-start gap-2.5">
            <GraduationCap size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Master Data &amp; IA en alternance
          </li>
          {profile.available && (
            <li {...modif("profil", "profil", "availabilityNote")} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">Disponible pour des projets</span>
                {profile.availabilityNote && (
                  <span className="mt-0.5 block text-xs leading-5 text-zinc-500 dark:text-zinc-400">{profile.availabilityNote}</span>
                )}
              </span>
            </li>
          )}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            href="/#contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Mail size={14} aria-hidden="true" />
            Me contacter
          </Link>
          <Link
            href="/cv"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download size={14} aria-hidden="true" />
            Mon CV
          </Link>
        </div>
      </aside>
      </div>

      {/* La sangle verte traverse la page et plie sous la carte « En bref » */}
      <div className="relative mt-14 h-11">
        <LigneVerte
          depuis="gauche"
          hauteur={44}
          className="left-1/2 h-full max-w-none -translate-x-1/2 !w-screen"
          d="M-5 4 L1110 31 Q1176 38 1242 29 L1445 15"
        />
      </div>

      {/* Activités actuelles */}
      <section className="mt-14" aria-labelledby="activities-heading">
        <h2 id="activities-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          En ce moment
        </h2>
        <p className="mt-2 text-sm text-zinc-500">Ce sur quoi je travaille actuellement</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {currentActivities.map(({ icon: Icon, title, description, href }) => (
            <div
              key={title}
              className="relative rounded-2xl border border-zinc-200 bg-white p-5 transition dark:border-zinc-800 dark:bg-zinc-900 has-[a:hover]:border-emerald-300 dark:has-[a:hover]:border-emerald-800"
            >
              <div className="flex items-start gap-3">
                <Icon size={22} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {href ? (
                      <Link href={href} className="after:absolute after:inset-0 hover:text-emerald-700 dark:hover:text-emerald-400">
                        {title}
                      </Link>
                    ) : (
                      title
                    )}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Section à onglets ─────────────────────────────── */}
      <div className="mt-14 grid gap-14 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:gap-12">
      <section aria-labelledby="experience-heading">
        <h2 id="experience-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          Expérience professionnelle
        </h2>
        <ExperiencePanel />
      </section>

      <section aria-labelledby="formation-heading">
        <h2 id="formation-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          Formation
        </h2>
        <FormationPanel />
      </section>
      </div>

      {/* Certifications */}
      <section className="mt-14" aria-labelledby="certs-heading">
        <h2 id="certs-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          Certifications & veille
        </h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {certifications.map((cert) => (
            <div
              key={cert.label}
              {...modif("parcours", ["certifications", cert.label])}
              className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{cert.label}</p>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-xs text-zinc-500">{cert.issuer}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{cert.year}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Compétences : mêmes 3 groupes que l'accueil (données homeSkills) */}
      <section className="mt-14" aria-labelledby="skills-heading">
        <h2 id="skills-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          Compétences clés
        </h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {homeSkills.map((group) => (
            <div
              key={group.id}
              {...modif("competences", ["accueil", group.id])}
              className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{group.label}</p>
              <h3 className="mt-1 text-base font-semibold text-zinc-900 dark:text-zinc-100">{group.title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{group.proof}</p>
              <TagList tags={group.items} />
            </div>
          ))}
        </div>
        <p {...modif("competences", "complement")} className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">Côté pilotage&nbsp;:</span> {homeSkillsExtra}
        </p>
        <Link
          href="/outils"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Voir tous les outils que j&apos;utilise, et comment
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>

      {/* Perso */}
      <section className="mt-14" aria-labelledby="personal-heading">
        <h2 id="personal-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          En dehors du travail
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {personalPhotos.map(({ src, alt, title, desc, wide }) => (
            <figure
              key={src}
              className={`flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 ${wide ? "lg:col-span-2" : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- même raison que le portrait */}
              <img src={src} alt={alt} loading="lazy" className="h-72 w-full object-cover object-[50%_85%] lg:h-80" />
              <figcaption className="p-5">
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
                <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{desc}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { icon: Waves, title: "Surf", desc: "Dans l'océan dès que possible. La côte atlantique est juste là." },
            { icon: Languages, title: "Japonais", desc: "Apprentissage autodidacte en cours. Hiragana, katakana et premiers kanji." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <Icon size={22} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
              <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Suite logique de la lecture */}
      <section className="mt-14 flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-10 dark:border-zinc-800" aria-label="Pour aller plus loin">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          Voir mes projets
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
        <Link
          href="/#contact"
          className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          Me contacter
        </Link>
      </section>
    </main>
    </div>
  );
}
