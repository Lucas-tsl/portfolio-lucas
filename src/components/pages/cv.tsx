import { Fragment } from "react";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { profile } from "@/data/portfolio-data";
import { cvAvailability, cvCertifications, cvEducation, cvExperience, cvMore, cvProjects, cvRole, cvRubriques, cvSkills } from "@/data/cv-data";
import { PrintButton } from "@/components/cv/print-button";
import { BASE_URL } from "@/lib/site";
import styles from "@/app/cv/cv.module.css";
import { apercu, alternatives, type Langue, type Traduire } from "@/i18n/langues";
import { traduireEn } from "@/i18n/serveur";
import { modif } from "@/lib/contenus/reperes";

export function metaCv(langue: Langue): Metadata {
  const t = traduireEn(langue);
  const alternates = alternatives("/cv", langue);
  return {
    title: t("CV"),
    description: t("CV de {nom} — {role} à Bordeaux. {disponibilite}", { nom: profile.name, role: t(cvRole), disponibilite: t(cvAvailability) }),
    alternates,
    openGraph: {
      ...apercu(langue),
      title: `${t("CV")} — Lucas Troteseil`,
      description: t("Chef de projet Data / IA & Développeur Web · Bordeaux"),
      url: alternates.canonical,
    },
  };
}

function Row({ t, rubrique, tight, children }: { t: Traduire; rubrique: "experience" | "projets" | "etudes" | "competences" | "certifications" | "plus"; tight?: boolean; children: React.ReactNode }) {
  return (
    <section className={tight ? `${styles.row} ${styles.tight}` : styles.row}>
      <h2 {...modif("cv", "rubriques", rubrique)} className={styles.label}>{t(cvRubriques[rubrique])}</h2>
      <div>{children}</div>
    </section>
  );
}

function Entries({ t, liste, items, virgule }: { t: Traduire; virgule: string; liste: string; items: typeof cvExperience }) {
  return t(items).map((e, i) => (
    <div key={`${e.title}-${e.detail}`} {...modif("cv", [liste, e.title, i])} className={styles.entry}>
      <div className={styles.head}>
        <h3>
          {e.title}
          <span>{virgule}{e.detail}</span>
        </h3>
        {e.period && <p className={styles.period}>{e.period}</p>}
      </div>
      {e.text && <p>{e.text}</p>}
      {e.points && (
        <ul className={styles.points}>
          {e.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
    </div>
  ));
}

function Pairs({ t, liste, items }: { t: Traduire; liste: string; items: typeof cvSkills }) {
  return (
    <dl {...modif("cv", liste)} className={styles.pairs}>
      {t(items).map((i) => (
        <Fragment key={i.label}>
          <dt>{i.label}</dt>
          <dd>{i.text}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

export function PageCv({ langue }: { langue: Langue }) {
  const t = traduireEn(langue);
  const virgule = langue === "ja" ? "、" : ", ";
  const contactLines = [
    { label: profile.email, href: `mailto:${profile.email}` },
    { label: BASE_URL.replace("https://", ""), href: BASE_URL },
    { label: "linkedin.com/in/lucas-tsl", href: profile.linkedin },
    { label: "github.com/Lucas-tsl", href: profile.github },
  ];

  return (
    <main id="main" className="bg-zinc-100 py-10 dark:bg-zinc-900 print:bg-white print:py-0">
      {/* Barre d'actions — masquée à l'impression */}
      <div className="mx-auto mb-6 flex max-w-[210mm] flex-wrap items-end justify-between gap-3 px-4 print:hidden">
        <div {...modif("cv", "rubriques", "titre")}>
          <h1 className="titre text-3xl leading-tight text-zinc-900 dark:text-zinc-100">{t(cvRubriques.titre)}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            {...modif("cv", "rubriques", "bouton")}
            href={langue === "fr" ? "/cv.pdf" : `/cv-${langue}.pdf`}
            download={`CV_Lucas_Troteseil${langue === "fr" ? "" : `_${langue.toUpperCase()}`}.pdf`}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Download size={15} aria-hidden="true" />
            {t(cvRubriques.bouton)}
          </a>
          <PrintButton />
        </div>
      </div>

      {/* Feuille A4 — toujours en clair, y compris en thème sombre */}
      <div className="overflow-x-auto px-4 print:overflow-visible print:px-0">
        <article
          id="cv-sheet"
          aria-label={t("CV de Lucas Troteseil")}
          className={`${styles.sheet} shadow-xl ring-1 ring-zinc-200 print:shadow-none print:ring-0`}
        >
          <header className={styles.row}>
            <svg viewBox="0 0 130 130" className={styles.seal} aria-hidden="true">
              <path fill="#047857" d="M9 3 Q34 0.5 66 1 Q98 0 121 3.5 Q127.5 4 128 11 Q130.5 38 129.5 66 Q130 98 127 120 Q126.5 127 119 127.5 Q92 130 63 129 Q33 130.5 10 127.5 Q3.5 127 3 120 Q0 95 1 64 Q0 32 2.5 10 Q3 3.5 9 3 Z" />
              <path fill="#F6F7F6" d="M19 20 L32 18.5 L31.5 98.5 L111 98 L112 111 L18.5 111.5 Z M42.5 19 L111.5 18.5 L111 52.5 L98.5 51 L98.5 31.5 L83 31.5 L83.5 87 L70 88.5 L70.5 31.5 L55 32 L55 51.5 L42 52.5 Z" />
            </svg>
            <div>
              <p {...modif("profil", "profil", "name")} className={styles.name}>{profile.name}</p>
              <p {...modif("cv", "role")} className={styles.role}>{t(cvRole)}</p>
              <p {...modif("cv", "disponibilite")} className={styles.available}>{t(cvAvailability)}</p>
              <p {...modif("profil", "profil")} className={styles.contact}>
                {contactLines.map(({ label, href }) => (
                  <a key={label} href={href}>
                    {label}
                  </a>
                ))}
              </p>
            </div>
          </header>
          <div className={styles.line} aria-hidden="true" />
          <Row t={t} rubrique="experience">
            <Entries t={t} virgule={virgule} liste="experience" items={cvExperience} />
          </Row>
          <Row t={t} rubrique="projets">
            <Entries t={t} virgule={virgule} liste="projets" items={cvProjects} />
          </Row>
          <Row t={t} rubrique="etudes" tight>
            <Entries t={t} virgule={virgule} liste="etudes" items={cvEducation} />
          </Row>
          <Row t={t} rubrique="competences">
            <Pairs t={t} liste="competences" items={cvSkills} />
          </Row>
          <Row t={t} rubrique="certifications">
            <p {...modif("cv", "certifications")}>{t(cvCertifications)}</p>
          </Row>
          <Row t={t} rubrique="plus">
            <Pairs t={t} liste="plus" items={cvMore} />
          </Row>
        </article>
      </div>
    </main>
  );
}
