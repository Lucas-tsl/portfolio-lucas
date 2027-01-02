"use client";


import { useState, useEffect } from "react";
import Link from "@/i18n/lien";
import { ArrowRight, Bot, Download, GraduationCap, Languages, Mail, MapPin, Presentation, Puzzle, Waves, type LucideIcon } from "lucide-react";
import { profile as profil, homeSkills, homeSkillsExtra } from "@/data/portfolio-data";
import { NOVI_SINCE, noviRoles, otherExperiences, education, certifications } from "@/data/career-data";
import { LigneVerte } from "@/components/ui/ligne-verte";
import { TechIcon, hasTechIcon } from "@/components/ui/tech-icon";
import { modif } from "@/lib/contenus/reperes";
import { LIEN_DISCRET, Paragraphes, Riche, remplir } from "@/components/ui/texte-riche";
import { ACTIVITES, APROPOS, PASSIONS, PHOTOS_LOISIRS } from "@/data/apropos-data";
import { useLangue } from "@/i18n/contexte";
import type { Langue } from "@/i18n/langues";
import type { IconeApropos } from "@/lib/contenus/icones";

/* ─── Données ─────────────────────────────────────────────── */

const ICONES: Record<IconeApropos, LucideIcon> = { etudes: GraduationCap, extension: Puzzle, robot: Bot, presentation: Presentation, vagues: Waves, langues: Languages };
function Icone({ nom, className }: { nom: IconeApropos; className: string }) {
  const Dessin = ICONES[nom];
  return <Dessin size={22} className={className} aria-hidden="true" />;
}
const STYLES = { gras: "text-zinc-900 dark:text-zinc-100", italique: "text-zinc-700 dark:text-zinc-300", lien: LIEN_DISCRET };

/* ─── Durées dynamiques ───────────────────────────────────── */
/* Calculées à l'affichage plutôt qu'en dur, pour ne pas se désynchroniser au fil du temps. */

function monthsSince(isoStart: string, until: Date): number {
  const start = new Date(isoStart);
  let months = (until.getFullYear() - start.getFullYear()) * 12 + (until.getMonth() - start.getMonth());
  if (until.getDate() < start.getDate()) months -= 1;
  return Math.max(months, 0);
}

const DUREES: Record<Langue, { an: (n: number) => string; mois: (n: number) => string; entre: string }> = {
  fr: { an: (n) => `${n} an${n > 1 ? "s" : ""}`, mois: (n) => `${n} mois`, entre: " " },
  en: { an: (n) => `${n} year${n > 1 ? "s" : ""}`, mois: (n) => `${n} month${n === 1 ? "" : "s"}`, entre: " " },
  ja: { an: (n) => `${n}年`, mois: (n) => `${n}か月`, entre: "" },
  es: { an: (n) => `${n} año${n > 1 ? "s" : ""}`, mois: (n) => `${n} mes${n === 1 ? "" : "es"}`, entre: " " },
};

function formatDuration(months: number, langue: Langue): string {
  const { an, mois, entre } = DUREES[langue];
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(an(years));
  if (rem > 0 || years === 0) parts.push(mois(rem));
  return parts.join(entre);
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
  const { t: traduire } = useLangue();
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <span
          key={t}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
        >
          {hasTechIcon(t) && <TechIcon name={t} size={11} />}
          {traduire(t)}
        </span>
      ))}
    </div>
  );
}

/* ─── Contenu des onglets ─────────────────────────────────── */

function ExperiencePanel() {
  const { langue, t } = useLangue();
  const { rubriques } = t(APROPOS);
  const now = useNow();
  const noviTotalDuration = now ? formatDuration(monthsSince(NOVI_SINCE, now), langue) : formatDuration(23, langue);

  return (
    <>
      {/* NOVI */}
      <div className="mt-6 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b border-zinc-100 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center justify-between gap-4">
            <div {...modif("apropos", "rubriques")}>
              <p className="text-base font-bold text-zinc-900 dark:text-zinc-100">{rubriques.entreprise}</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {rubriques.contrat}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {noviTotalDuration}
            </span>
          </div>
        </div>
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {t(noviRoles).map((role) => {
            const duration = role.current && now ? formatDuration(monthsSince(role.since, now), langue) : role.duration;
            return (
            <div key={role.role} {...modif("parcours", ["novi", role.role])} className="px-6 py-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{role.role}</h3>
                    {role.current && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                        {t("Poste actuel")}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{role.type} · {duration}</p>
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{role.period}</span>
              </div>
              <p className="mt-2.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                <Riche texte={role.description} styles={STYLES} />
              </p>
              <ul className="mt-2 space-y-1">
                {role.missions.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-xs text-zinc-500 dark:text-zinc-400">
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
        {t(otherExperiences).map((exp, i) => (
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
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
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
  const { t } = useLangue();
  return (
    <div className="mt-6 space-y-6">
      {t(education).map((edu) => (
        <div key={edu.degree} {...modif("parcours", ["etudes", edu.degree])} className="relative border-l-2 border-zinc-200 pl-6 dark:border-zinc-800">
          <TimelineDot color={edu.current ? "amber" : "zinc"} />
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{edu.degree}</h3>
                {edu.current && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                    {t("En cours")}
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{edu.school}</p>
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
  const { t } = useLangue();
  const { intro, bref, enCeMoment, rubriques, loisirs, suite } = t(APROPOS);
  const profile = t(profil);
  return (
    <div className="overflow-x-clip">
    <main className="mx-auto w-full container-site px-6 py-16">

      {/* En-tête */}
      <h1 {...modif("apropos", "intro", "titre")} className="titre titre-page text-zinc-950 dark:text-zinc-50">
        {intro.titre}
      </h1>

      {/* Intro (colonne de lecture) + carte « En bref » sur grand écran */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12 2xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
        <div {...modif("apropos", "intro")} className="space-y-4">
          <Paragraphes texte={remplir(intro.texte, { metier: profile.title })} styles={STYLES} />
        </div>
        {/* Comble la hauteur laissée par la carte « En bref ». Sur mobile, le portrait suffit. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- même raison que le portrait */}
        <img
          {...modif("apropos", "intro", "photo")}
          src={intro.photo.src}
          alt={intro.photo.alt}
          width={intro.photo.width}
          height={intro.photo.height}
          loading="lazy"
          className="hidden aspect-[12/5] w-full rounded-2xl object-cover lg:mt-8 lg:block"
        />
      </div>

      <aside aria-label={bref.titre} className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
        {/* eslint-disable-next-line @next/next/no-img-element -- WebP déjà redimensionnée, l'optimiseur ne convertit rien sur Workers */}
        <img
          {...modif("apropos", "bref", "photo")}
          src={bref.photo.src}
          alt={bref.photo.alt}
          width={bref.photo.width}
          height={bref.photo.height}
          className="-mx-6 -mt-6 mb-6 aspect-square w-[calc(100%+3rem)] max-w-none object-cover sm:aspect-[2/1] sm:object-[50%_35%] lg:aspect-square"
        />
        <p {...modif("apropos", "bref")} className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{bref.titre}</p>
        <ul className="mt-4 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
          <li {...modif("profil", "profil", "location")} className="flex items-start gap-2.5">
            <MapPin size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            {profile.location} · {bref.mode}
          </li>
          <li {...modif("apropos", "bref", "etudes")} className="flex items-start gap-2.5">
            <GraduationCap size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            {bref.etudes}
          </li>
          {profile.available && (
            <li {...modif("profil", "profil", "availabilityNote")} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{bref.disponible}</span>
                {profile.availabilityNote && (
                  <span className="mt-0.5 block text-xs leading-5 text-zinc-500 dark:text-zinc-400">{profile.availabilityNote}</span>
                )}
              </span>
            </li>
          )}
        </ul>
        <div {...modif("apropos", "bref", "contact")} className="mt-5 flex flex-wrap gap-2">
          <Link
            href="/#contact"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Mail size={14} aria-hidden="true" />
            {bref.contact}
          </Link>
          <Link
            href="/cv"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download size={14} aria-hidden="true" />
            {bref.cv}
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
        <div {...modif("apropos", "enCeMoment")}>
        <h2 id="activities-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {enCeMoment.titre}
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{enCeMoment.intro}</p>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {t(ACTIVITES).map(({ icone, titre, texte, lien }) => (
            <div
              key={titre}
              {...modif("apropos", "enCeMoment", ["activites", titre])}
              className="relative rounded-2xl border border-zinc-200 bg-white p-5 transition dark:border-zinc-800 dark:bg-zinc-900 has-[a:hover]:border-emerald-300 dark:has-[a:hover]:border-emerald-800"
            >
              <div className="flex items-start gap-3">
                <Icone nom={icone} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {lien ? (
                      <Link href={lien} className="after:absolute after:inset-0 hover:text-emerald-700 dark:hover:text-emerald-400">
                        {titre}
                      </Link>
                    ) : (
                      titre
                    )}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{texte}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Section à onglets ─────────────────────────────── */}
      <div className="mt-14 grid gap-14 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:gap-12">
      <section aria-labelledby="experience-heading">
        <h2 {...modif("apropos", "rubriques", "experience")} id="experience-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {rubriques.experience}
        </h2>
        <ExperiencePanel />
      </section>

      <section aria-labelledby="formation-heading">
        <h2 {...modif("apropos", "rubriques", "formation")} id="formation-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {rubriques.formation}
        </h2>
        <FormationPanel />
      </section>
      </div>

      {/* Certifications */}
      <section className="mt-14" aria-labelledby="certs-heading">
        <h2 {...modif("apropos", "rubriques", "certifications")} id="certs-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {rubriques.certifications}
        </h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {t(certifications).map((cert) => (
            <div
              key={cert.label}
              {...modif("parcours", ["certifications", cert.label])}
              className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{cert.label}</p>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{cert.issuer}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{cert.year}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Compétences : mêmes 3 groupes que l'accueil (données homeSkills) */}
      <section className="mt-14" aria-labelledby="skills-heading">
        <h2 {...modif("apropos", "rubriques", "competences")} id="skills-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {rubriques.competences}
        </h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {t(homeSkills).map((group) => (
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
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">{t("Côté pilotage\u00a0:")}</span> {t(homeSkillsExtra)}
        </p>
        <Link
          {...modif("apropos", "rubriques", "outils")}
          href="/outils"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          {rubriques.outils}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>

      {/* Perso */}
      <section className="mt-14" aria-labelledby="personal-heading">
        <h2 {...modif("apropos", "loisirs")} id="personal-heading" className="titre titre-section text-zinc-900 dark:text-zinc-100">
          {loisirs.titre}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {t(PHOTOS_LOISIRS).map(({ src, alt, titre, texte, width, height, large }) => (
            <figure
              key={src}
              {...modif("apropos", "loisirs", ["photos", titre])}
              className={`flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 ${large ? "lg:col-span-2" : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- même raison que le portrait */}
              <img src={src} alt={alt} width={width} height={height} loading="lazy" className="h-72 w-full object-cover object-[50%_85%] lg:h-80" />
              <figcaption className="p-5">
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{titre}</p>
                <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{texte}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {t(PASSIONS).map(({ icone, titre, texte }) => (
            <div key={titre} {...modif("apropos", "loisirs", ["passions", titre])} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <Icone nom={icone} className="text-emerald-600 dark:text-emerald-400" />
              <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{titre}</p>
              <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{texte}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Suite logique de la lecture */}
      <section {...modif("apropos", "suite")} className="mt-14 flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-10 dark:border-zinc-800" aria-label={t("Pour aller plus loin")}>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          {suite.projets}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
        <Link
          href="/#contact"
          className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          {suite.contact}
        </Link>
      </section>
    </main>
    </div>
  );
}
