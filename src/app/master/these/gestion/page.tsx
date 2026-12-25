import type { Metadata } from "next";
import { CheckCircle2, Circle, CircleDot, Flag, Package } from "lucide-react";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { DaysLeft } from "@/components/master/days-left";
import { TheseTabs } from "@/components/master/these-tabs";
import {
  THESE_ECHEANCES,
  THESE_LIVRABLES,
  THESE_PHASES,
  THESE_PLAN,
  THESE_RISQUES,
  THESE_SUJET,
  type Statut,
} from "@/data/these-data";
import { modif } from "@/lib/contenus/reperes";

// Espace de travail personnel : volontairement hors sitemap et non indexé.
export const metadata: Metadata = {
  title: "Thèse professionnelle — gestion du projet",
  description: "Méthode, planning, échéances, avancement et livrables de ma thèse professionnelle de Mastère 2 Data & IA.",
  alternates: { canonical: "/master/these/gestion" },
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
const fmtDay = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const fmtMonth = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });
const pct = (t: number) => ((t - START) / (END - START)) * 100;

const STATUT_ICON: Record<Statut, React.ReactNode> = {
  Fait: <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
  "En cours": <CircleDot size={16} className="mt-0.5 shrink-0 text-amber-500" aria-hidden="true" />,
  "À faire": <Circle size={16} className="mt-0.5 shrink-0 text-zinc-400" aria-hidden="true" />,
};

const METHODE = [
  { titre: "Méthode", texte: "Scrum allégé : sprints de 2 à 3 semaines calés sur le rythme de l'alternance, avec un backlog unique." },
  { titre: "Outils", texte: "GitHub Projects (Kanban : À faire, En cours, Fait), dépôt Git pour le code, ce tableau de bord pour le suivi." },
  { titre: "Rituels", texte: "Point hebdomadaire avec le tuteur NOVI, revue en fin de sprint (démo + mise à jour de cette page), rétrospective courte." },
  { titre: "Rédaction", texte: "Une partie de thèse rédigée à la fin de chaque phase, pour ne pas tout écrire en été." },
];

const card = "rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900";
const h2 = "text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100";

function Progress({ done, total, label }: { done: number; total: number; label: string }) {
  const value = total ? Math.round((done / total) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
    >
      <div className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400" style={{ width: `${value}%` }} />
    </div>
  );
}

export default function GestionPage() {
  const taches = THESE_PHASES.flatMap((p) => p.taches);
  const faites = taches.filter((t) => t.statut === "Fait").length;
  const enCours = taches.filter((t) => t.statut === "En cours").length;
  const months: number[] = [];
  for (let d = new Date(START); d.getTime() < END; d.setUTCMonth(d.getUTCMonth() + 1)) months.push(d.getTime());
  const cles = [
    { label: "Cadrage", date: "2026-12-31", sub: "Partie 1 : entreprise, marché, problématique" },
    { label: "Épreuves de janvier", date: "2027-01-25", sub: "Études de cas BC1, BC2 et jeux de rôle (25 au 27/01)" },
    { label: "Rendu final", date: "2027-08-22", sub: "Thèse, ZIP et support, à 23h59" },
    { label: "Soutenance", date: "2027-09-03", sub: "90 min, jeu de rôle BC5 inclus" },
  ];

  return (
    <main id="main" className="mx-auto w-full container-site px-6 py-14">
      <Breadcrumb
        items={[
          { label: "Accueil", href: "/" },
          { label: "Mastère 2", href: "/master" },
          { label: "Thèse", href: "/master/these" },
          { label: "Gestion du projet" },
        ]}
      />

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
          Thèse professionnelle · RNCP 37137 · 2026-2027
        </p>
        <h1 {...modif("these", "sujet", "titre")} className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 md:text-4xl">{THESE_SUJET.titre}</h1>
      </header>

      <TheseTabs active="/master/these/gestion" />

      <div className="mt-10 space-y-14">
        <section aria-label="Dates clés" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cles.map((c) => (
            <div key={c.label} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{c.label}</p>
              <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-100">
                <DaysLeft date={c.date} />
              </p>
              <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">{fmtDay.format(parseDay(c.date))}</p>
              <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{c.sub}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="avancement-heading" className={card}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="avancement-heading" className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Avancement</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              <strong className="text-zinc-900 dark:text-zinc-100">{faites}</strong> faite{faites > 1 ? "s" : ""},{" "}
              <strong className="text-zinc-900 dark:text-zinc-100">{enCours}</strong> en cours, sur {taches.length} tâches
            </p>
          </div>
          <div className="mt-4">
            <Progress done={faites} total={taches.length} label="Avancement global" />
          </div>
          <ul className="mt-6 grid gap-x-8 gap-y-4 md:grid-cols-2">
            {THESE_PHASES.map((p) => {
              const done = p.taches.filter((t) => t.statut === "Fait").length;
              return (
                <li key={p.id}>
                  <div className="mb-1.5 flex justify-between gap-2 text-sm">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">{p.nom}</span>
                    <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                      {done}/{p.taches.length}
                    </span>
                  </div>
                  <Progress done={done} total={p.taches.length} label={`Avancement ${p.nom}`} />
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="methode-heading">
          <h2 id="methode-heading" className={h2}>Comment on procède</h2>
          <dl className="mt-6 grid gap-4 md:grid-cols-2">
            {METHODE.map((m) => (
              <div key={m.titre} className={card}>
                <dt className="font-semibold text-zinc-900 dark:text-zinc-100">{m.titre}</dt>
                <dd className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{m.texte}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="echeances-heading">
          <h2 id="echeances-heading" className={h2}>Échéances</h2>
          <ul className="mt-6 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {THESE_ECHEANCES.map((e) => (
              <li key={e.date + e.titre} {...modif("these", ["echeances", e.titre])} className="grid gap-1 px-5 py-3 text-sm sm:grid-cols-[11rem_1fr_9rem_5rem] sm:items-baseline sm:gap-4">
                <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-100">{fmtDay.format(parseDay(e.date))}</span>
                <span className="text-zinc-700 dark:text-zinc-300">{e.titre}</span>
                <span className={e.statut === "Confirmée" ? "text-xs text-emerald-700 dark:text-emerald-400" : "text-xs text-amber-700 dark:text-amber-400"}>
                  {e.type} · {e.statut.toLowerCase()}
                </span>
                <span className="tabular-nums text-zinc-500 dark:text-zinc-400 sm:text-right">
                  <DaysLeft date={e.date} />
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            Les jalons de thèse (décembre, mars, mai) n&apos;ont pas de date précise dans le guide : la fin du mois sert de repère.
          </p>
        </section>

        <section aria-labelledby="planning-heading">
          <h2 id="planning-heading" className={h2}>Planning par phase</h2>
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
              <li key={p.id} {...modif("these", ["phases", p.id])} className={card}>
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

        <section aria-labelledby="livrables-heading">
          <h2 id="livrables-heading" className={h2}>Ce qu&apos;il faut rendre à la fin</h2>
          <p className="mt-2 max-w-3xl text-sm text-zinc-500 dark:text-zinc-400">
            D&apos;après le guide des évaluations certificatives (V2 du 30/09/2026). Nommage : NOM_PRENOM_PROJET.pdf et NOM_PRENOM_PREZ.pdf.
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {THESE_LIVRABLES.map((l) => (
              <li key={l.nom} {...modif("these", ["livrables", l.nom])} className={card}>
                <div className="flex items-start gap-3">
                  <Package size={20} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <div>
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-100">{l.nom}</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {l.format} · {l.echeance}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {l.contenu.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="plan-heading">
          <h2 id="plan-heading" className={h2}>Plan du dossier de thèse</h2>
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
                  <tr key={p.partie} {...modif("these", ["plan", p.partie])}>
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">{p.partie}</td>
                    <td className="px-4 py-3 tabular-nums">{p.pages}</td>
                    <td className="px-4 py-3">{p.competences || "—"}</td>
                    <td className="px-4 py-3">{p.contenu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="risques-heading">
          <h2 id="risques-heading" className={h2}>Risques identifiés</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {THESE_RISQUES.map((r) => (
              <li key={r.risque} {...modif("these", ["risques", r.risque])} className={card}>
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{r.risque}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{r.cause}</p>
                <p className="mt-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">{r.action}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
