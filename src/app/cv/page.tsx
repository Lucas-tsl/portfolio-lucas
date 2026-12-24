import { Fragment } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Download } from "lucide-react";
import { profile } from "@/data/portfolio-data";
import { cvCertifications, cvEducation, cvExperience, cvMore, cvProjects, cvSkills } from "@/data/cv-data";
import { PrintButton } from "@/components/cv/print-button";
import { BASE_URL } from "@/lib/site";
import styles from "./cv.module.css";

export const metadata: Metadata = {
  title: "CV",
  description:
    "CV de Lucas Troteseil — Chef de projet Data / IA & Développeur Web à Bordeaux. Disponible pour des projets, poste recherché à partir de septembre 2027.",
  alternates: { canonical: `${BASE_URL}/cv` },
  openGraph: {
    title: "CV — Lucas Troteseil",
    description: "Chef de projet Data / IA & Développeur Web · Bordeaux",
    url: `${BASE_URL}/cv`,
  },
};

const zenKaku = localFont({
  src: [
    { path: "./fonts/zen-kaku-gothic-new-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/zen-kaku-gothic-new-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/zen-kaku-gothic-new-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-cv",
});
const delaGothic = localFont({
  src: "./fonts/dela-gothic-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-cv-title",
});

function Row({ title, tight, children }: { title: string; tight?: boolean; children: React.ReactNode }) {
  return (
    <section className={tight ? `${styles.row} ${styles.tight}` : styles.row}>
      <h2 className={styles.label}>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function Entries({ items }: { items: typeof cvExperience }) {
  return items.map((e) => (
    <div key={`${e.title}-${e.detail}`} className={styles.entry}>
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

function Pairs({ items }: { items: typeof cvSkills }) {
  return (
    <dl className={styles.pairs}>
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
    <div className="bg-zinc-100 py-10 dark:bg-zinc-900 print:bg-white print:py-0">
      {/* Barre d'actions — masquée à l'impression */}
      <div className="mx-auto mb-6 flex max-w-[210mm] flex-wrap items-end justify-between gap-3 px-4 print:hidden">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">Curriculum vitæ</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Mon CV</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/cv.pdf"
            download="CV_Lucas_Troteseil.pdf"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Download size={15} aria-hidden="true" />
            Télécharger le PDF
          </a>
          <PrintButton />
        </div>
      </div>

      {/* Feuille A4 — toujours en clair, y compris en thème sombre */}
      <div className="overflow-x-auto px-4 print:overflow-visible print:px-0">
        <article
          id="cv-sheet"
          aria-label="CV de Lucas Troteseil"
          className={`${styles.sheet} ${zenKaku.variable} ${delaGothic.variable} shadow-xl ring-1 ring-zinc-200 print:shadow-none print:ring-0`}
        >
          <header className={styles.row}>
            <svg viewBox="0 0 130 130" className={styles.seal} aria-hidden="true">
              <path fill="#047857" d="M9 3 Q34 0.5 66 1 Q98 0 121 3.5 Q127.5 4 128 11 Q130.5 38 129.5 66 Q130 98 127 120 Q126.5 127 119 127.5 Q92 130 63 129 Q33 130.5 10 127.5 Q3.5 127 3 120 Q0 95 1 64 Q0 32 2.5 10 Q3 3.5 9 3 Z" />
              <path fill="#F6F7F6" d="M19 20 L32 18.5 L31.5 98.5 L111 98 L112 111 L18.5 111.5 Z M42.5 19 L111.5 18.5 L111 52.5 L98.5 51 L98.5 31.5 L83 31.5 L83.5 87 L70 88.5 L70.5 31.5 L55 32 L55 51.5 L42 52.5 Z" />
            </svg>
            <div>
              <p className={styles.name}>{profile.name}</p>
              <p className={styles.role}>Chef de projet Data / IA et développeur web</p>
              <p className={styles.available}>
                Disponible dès maintenant pour des projets. Je cherche un poste à partir de septembre 2027.
              </p>
              <p className={styles.contact}>
                {contactLines.map(({ label, href }) => (
                  <a key={label} href={href}>
                    {label}
                  </a>
                ))}
              </p>
            </div>
          </header>
          <Row title="Expérience">
            <Entries items={cvExperience} />
          </Row>
          <Row title="Projets">
            <Entries items={cvProjects} />
          </Row>
          <Row title="Formation" tight>
            <Entries items={cvEducation} />
          </Row>
          <Row title="Compétences">
            <Pairs items={cvSkills} />
          </Row>
          <Row title="Certifications">
            <p>{cvCertifications}</p>
          </Row>
          <Row title="En plus">
            <Pairs items={cvMore} />
          </Row>
        </article>
      </div>
    </div>
  );
}
