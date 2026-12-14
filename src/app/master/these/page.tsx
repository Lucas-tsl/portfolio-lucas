import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Circle, CircleDot, Flag } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { THESE_PHASES, THESE_PLAN, THESE_RISQUES, THESE_SUJET, type Statut } from "@/data/these-data";

// Espace de travail personnel : volontairement hors sitemap et non indexé.
export const metadata: Metadata = {
  title: "Thèse professionnelle — prédiction de l'abandon de panier",
  description: "Sujet, problématique, plan et planning de ma thèse professionnelle de Mastère 2 Data & IA.",
  alternates: { canonical: "/master/these" },
  robots: { index: false, follow: false },
};

const DAY = 86_400_000;
const START = Date.UTC(2026, 11, 1);
const END = Date.UTC(2027, 8, 30);

function parseDay(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

const fmtShort = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const fmtMonth = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });
const pct = (t: number) => ((t - START) / (END - START)) * 100;

const STATUT_ICON: Record<Statut, React.ReactNode> = {
  Fait: <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
  "En cours": <CircleDot size={16} className="mt-0.5 shrink-0 text-amber-500" aria-hidden="true" />,
  "À faire": <Circle size={16} className="mt-0.5 shrink-0 text-zinc-400" aria-hidden="true" />,
};

const card = "rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900";
const h2 = "text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100";

export default function ThesePage() {
  const taches = THESE_PHASES.flatMap((p) => p.taches);
  const faites = taches.filter((t) => t.statut === "Fait").length;
  const months: number[] = [];
  for (let d = new Date(START); d.getTime() < END; d.setUTCMonth(d.getUTCMonth() + 1)) months.push(d.getTime());

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Mastère 2", href: "/master" }, { label: "Thèse" }]} />

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
          Thèse professionnelle · RNCP 37137 · 2026-2027
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 md:text-4xl">{THESE_SUJET.titre}</h1>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          {THESE_SUJET.entreprise} · {THESE_SUJET.mission}
        </p>
      </header>

      <div className="mt-12 space-y-14">
        <section aria-labelledby="problematique-heading" className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <h2 id="problematique-heading" className="text-xs font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-300">
            Problématique
          </h2>
          <p className="mt-3 text-lg font-medium leading-8 text-zinc-900 dark:text-zinc-100">{THESE_SUJET.problematique}</p>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="contexte-heading" className={card}>
            <h2 id="contexte-heading" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Contexte</h2>
            <div className="mt-3 space-y-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {THESE_SUJET.contexte.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
          <section aria-labelledby="questions-heading" className={card}>
            <h2 id="questions-heading" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Questions de recherche</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {THESE_SUJET.sousQuestions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </section>
        </div>

        <section aria-labelledby="objectifs-heading">
          <h2 id="objectifs-heading" className={h2}>Objectifs et critères de réussite</h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-zinc-50 text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Objectif</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Indicateur</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Cible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-zinc-600 dark:divide-zinc-800 dark:text-zinc-400">
                {THESE_SUJET.objectifs.map((o) => (
                  <tr key={o.objectif}>
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">{o.objectif}</td>
                    <td className="px-4 py-3">{o.indicateur}</td>
                    <td className="px-4 py-3">{o.cible}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="solution-heading" className={card}>
          <h2 id="solution-heading" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Solution envisagée</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Hypothèse de départ, à confirmer par l&apos;audit des données et la comparaison des scénarios.</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            {THESE_SUJET.solution.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="planning-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="planning-heading" className={h2}>Planning du projet</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              <strong className="text-zinc-900 dark:text-zinc-100">{faites}</strong> tâche{faites > 1 ? "s" : ""} faite{faites > 1 ? "s" : ""} sur {taches.length}
            </p>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-zinc-500 dark:text-zinc-400">
            Méthode : Scrum allégé, avec des sprints calés sur le rythme de l&apos;alternance, un backlog dans GitHub Projects et une partie de thèse rédigée à la fin de chaque phase.
          </p>

          <div className={`${card} mt-6 overflow-x-auto`}>
            <div className="min-w-[680px]">
              {THESE_PHASES.map((p) => {
                const left = pct(parseDay(p.debut));
                const width = Math.max(pct(parseDay(p.fin) + DAY) - left, 1.5);
                return (
                  <div key={p.id} className="grid grid-cols-[16rem_1fr] items-center gap-3 py-1.5">
                    <span className="truncate text-xs font-medium text-zinc-600 dark:text-zinc-400">{p.nom}</span>
                    <div className="relative h-5">
                      <div className="absolute inset-x-0 top-1/2 h-px bg-zinc-200 dark:bg-zinc-800" />
                      <div
                        className="absolute top-0 h-full rounded-md bg-emerald-500/80 dark:bg-emerald-400/70"
                        style={{ left: `${left}%`, width: `${width}%` }}
                        title={`${p.nom} : ${fmtShort.format(parseDay(p.debut))} au ${fmtShort.format(parseDay(p.fin))}`}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="grid grid-cols-[16rem_1fr] gap-3">
                <span />
                <div className="relative h-5 text-xs text-zinc-500 dark:text-zinc-400">
                  {months.map((m) => (
                    <span key={m} className="absolute" style={{ left: `${pct(m)}%` }}>
                      {fmtMonth.format(m)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <ol className="mt-6 space-y-4">
            {THESE_PHASES.map((p) => (
              <li key={p.id} className={card}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{p.nom}</h3>
                  <p className="text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
                    {fmtShort.format(parseDay(p.debut))} au {fmtShort.format(parseDay(p.fin))} · {p.partie}
                  </p>
                </div>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{p.objectif}</p>
                {p.jalon && (
                  <p className="mt-2 flex gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                    <Flag size={14} className="mt-px shrink-0" aria-hidden="true" />
                    {p.jalon}
                  </p>
                )}
                <ul className="mt-4 space-y-2">
                  {p.taches.map((t) => (
                    <li key={t.titre} className="flex gap-2 text-sm">
                      {STATUT_ICON[t.statut]}
                      <span className="sr-only">{t.statut} :</span>
                      <span className={t.statut === "Fait" ? "text-zinc-500 line-through dark:text-zinc-500" : "text-zinc-800 dark:text-zinc-200"}>
                        {t.titre}
                      </span>
                      {t.competences && <span className="ml-auto shrink-0 pl-2 text-xs text-zinc-500 dark:text-zinc-400">{t.competences}</span>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="plan-heading">
          <h2 id="plan-heading" className={h2}>Plan de la thèse (50 pages ± 10 %)</h2>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Structure imposée par le guide des évaluations : une partie par bloc de compétences.</p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-zinc-50 text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Partie</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Pages</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Compétences</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Contenu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-zinc-600 dark:divide-zinc-800 dark:text-zinc-400">
                {THESE_PLAN.map((p) => (
                  <tr key={p.partie}>
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">{p.partie}</td>
                    <td className="px-4 py-3 tabular-nums">{p.pages}</td>
                    <td className="px-4 py-3">{p.competences || "—"}</td>
                    <td className="px-4 py-3">{p.contenu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
            Livrables : NOM_PRENOM_PROJET.pdf, un ZIP technique (URL publique, code source, dump SQL, configuration, README) et NOM_PRENOM_PREZ.pdf.
            Soutenance de 90 min : présentation 30, questions 15, entretien professionnel 15, jeu de rôle client 30.
          </p>
        </section>

        <section aria-labelledby="risques-heading">
          <h2 id="risques-heading" className={h2}>Risques identifiés</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {THESE_RISQUES.map((r) => (
              <li key={r.risque} className={card}>
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{r.risque}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{r.cause}</p>
                <p className="mt-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">{r.action}</p>
              </li>
            ))}
          </ul>
        </section>

        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Les échéances de toute l&apos;année sont sur le{" "}
          <Link href="/master" className="font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400">
            tableau de bord du Mastère 2
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
