import { Fragment } from "react";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { profile } from "@/data/portfolio-data";
import { cvAvailability, cvCertifications, cvEducation, cvExperience, cvMore, cvProjects, cvRole, cvRubriques, cvSkills } from "@/data/cv-data";
import { PrintButton } from "@/components/cv/print-button";
import { BASE_URL } from "@/lib/site";
import styles from "./cv.module.css";
import { modif } from "@/lib/contenus/reperes";

export const metadata: Metadata = {
  title: "CV",
  description: `CV de ${profile.name} — ${cvRole} à Bordeaux. ${cvAvailability}`,
  alternates: { canonical: `${BASE_URL}/cv` },
  openGraph: {
    title: "CV — Lucas Troteseil",
    description: "Chef de projet Data / IA & Développeur Web · Bordeaux",
    url: `${BASE_URL}/cv`,
  },
};

function Row({ rubrique, tight, children }: { rubrique: "experience" | "projets" | "etudes" | "competences" | "certifications" | "plus"; tight?: boolean; children: React.ReactNode }) {
  return (
    <section className={tight ? `${styles.row} ${styles.tight}` : styles.row}>
      <h2 {...modif("cv", "rubriques", rubrique)} className={styles.label}>{cvRubriques[rubrique]}</h2>
      <div>{children}</div>
    </section>
  );
}

function Entries({ liste, items }: { liste: string; items: typeof cvExperience }) {
  return items.map((e, i) => (
    <div key={`${e.title}-${e.detail}`} {...modif("cv", [liste, e.title, i])} className={styles.entry}>
      <div className={styles.head}>
        <h3>
          {e.title}
          <span>, {e.detail}</span>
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

function Pairs({ liste, items }: { liste: string; items: typeof cvSkills }) {
  return (
    <dl {...modif("cv", liste)} className={styles.pairs}>
      {items.map((i) => (
        <Fragment key={i.label}>
          <dt>{i.label}</dt>
          <dd>{i.text}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

export default function CvPage() {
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
          <h1 className="titre text-3xl leading-tight text-zinc-900 dark:text-zinc-100">{cvRubriques.titre}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            {...modif("cv", "rubriques", "bouton")}
            href="/cv.pdf"
            download="CV_Lucas_Troteseil.pdf"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Download size={15} aria-hidden="true" />
            {cvRubriques.bouton}
          </a>
          <PrintButton />
        </div>
      </div>

      {/* Feuille A4 — toujours en clair, y compris en thème sombre */}
      <div className="overflow-x-auto px-4 print:overflow-visible print:px-0">
        <article
          id="cv-sheet"
          aria-label="CV de Lucas Troteseil"
          className={`${styles.sheet} shadow-xl ring-1 ring-zinc-200 print:shadow-none print:ring-0`}
        >
          <header className={styles.row}>
            <svg viewBox="0 0 130 130" className={styles.seal} aria-hidden="true">
              <path fill="#047857" d="M9 3 Q34 0.5 66 1 Q98 0 121 3.5 Q127.5 4 128 11 Q130.5 38 129.5 66 Q130 98 127 120 Q126.5 127 119 127.5 Q92 130 63 129 Q33 130.5 10 127.5 Q3.5 127 3 120 Q0 95 1 64 Q0 32 2.5 10 Q3 3.5 9 3 Z" />
              <path fill="#F6F7F6" d="M19 20 L32 18.5 L31.5 98.5 L111 98 L112 111 L18.5 111.5 Z M42.5 19 L111.5 18.5 L111 52.5 L98.5 51 L98.5 31.5 L83 31.5 L83.5 87 L70 88.5 L70.5 31.5 L55 32 L55 51.5 L42 52.5 Z" />
            </svg>
            <div>
              <p {...modif("profil", "profil", "name")} className={styles.name}>{profile.name}</p>
              <p {...modif("cv", "role")} className={styles.role}>{cvRole}</p>
              <p {...modif("cv", "disponibilite")} className={styles.available}>{cvAvailability}</p>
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
          <Row rubrique="experience">
            <Entries liste="experience" items={cvExperience} />
          </Row>
          <Row rubrique="projets">
            <Entries liste="projets" items={cvProjects} />
          </Row>
          <Row rubrique="etudes" tight>
            <Entries liste="etudes" items={cvEducation} />
          </Row>
          <Row rubrique="competences">
            <Pairs liste="competences" items={cvSkills} />
          </Row>
          <Row rubrique="certifications">
            <p {...modif("cv", "certifications")}>{cvCertifications}</p>
          </Row>
          <Row rubrique="plus">
            <Pairs liste="plus" items={cvMore} />
          </Row>
        </article>
      </div>
    </main>
  );
}
