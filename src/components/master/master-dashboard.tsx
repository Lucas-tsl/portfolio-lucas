"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, GraduationCap, HelpCircle } from "lucide-react";
import { MASTER_ITEMS, type MasterCategory, type MasterItem } from "@/data/master-m2-data";
import { modif } from "@/lib/contenus/reperes";

type Priority = "Urgent" | "À préparer" | "Plus tard" | "Facultatif" | "À clarifier" | "Passé";

interface Ranked extends MasterItem {
  jours: number | null;
  priorite: Priority;
}

const ORDER: Record<Priority, number> = { Urgent: 1, "À préparer": 2, "Plus tard": 3, Facultatif: 4, "À clarifier": 5, Passé: 6 };

const CATEGORY_DOT: Record<MasterCategory, string> = {
  "Épreuve certificative": "bg-emerald-600 dark:bg-emerald-400",
  "Thèse professionnelle": "bg-teal-600 dark:bg-teal-400",
  "Module de cours": "bg-amber-500 dark:bg-amber-400",
  "Vie étudiante": "bg-sky-500 dark:bg-sky-400",
  Administratif: "bg-zinc-400",
};

const TIMELINE_LANES: MasterCategory[] = ["Épreuve certificative", "Thèse professionnelle", "Module de cours", "Vie étudiante"];

const PRIORITY_STYLE: Record<Priority, string> = {
  Urgent: "border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
  "À préparer": "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
  "Plus tard": "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-300",
  Facultatif: "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400",
  "À clarifier": "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
  Passé: "border-zinc-200 bg-white text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-500",
};

const DAY = 86_400_000;
/** Jour de référence du premier rendu (serveur) : remplacé par la date du jour côté client. */
const REFERENCE_DAY = Date.UTC(2026, 11, 14);

const fmtDay = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const fmtShort = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const fmtMonth = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });

function parseDay(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function dateLabel(item: MasterItem): string {
  if (!item.date) return "Non communiquée";
  const start = parseDay(item.date);
  return item.dateFin ? `${fmtShort.format(start)} au ${fmtDay.format(parseDay(item.dateFin))}` : fmtDay.format(start);
}

/**
 * Priorité : urgent à moins de 3 semaines, ou épreuve certifiante à moins de 2 mois ;
 * à préparer à moins de 4 mois, ou certifiant à moins de 6 mois ; plus tard sinon.
 */
function rank(items: MasterItem[], today: number): Ranked[] {
  return items
    .map((item): Ranked => {
      if (!item.date) return { ...item, jours: null, priorite: "À clarifier" };
      const jours = Math.round((parseDay(item.date) - today) / DAY);
      let priorite: Priority;
      if (jours < 0) priorite = "Passé";
      else if (item.poids === 0) priorite = "Facultatif";
      else if (jours <= 21 || (item.poids === 3 && jours <= 60)) priorite = "Urgent";
      else if (jours <= 120 || (item.poids === 3 && jours <= 180)) priorite = "À préparer";
      else priorite = "Plus tard";
      return { ...item, jours, priorite };
    })
    .sort(
      (a, b) =>
        ORDER[a.priorite] - ORDER[b.priorite] || (a.jours ?? 1e9) - (b.jours ?? 1e9) || b.poids - a.poids,
    );
}

function StatCard({ label, value, unit, sub }: { label: string; value: string; unit?: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-100">
        {value}
        {unit && <span className="ml-1 text-base font-semibold text-zinc-500 dark:text-zinc-400">{unit}</span>}
      </p>
      <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{sub}</p>
    </div>
  );
}

function PriorityPill({ priority }: { priority: Priority }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${PRIORITY_STYLE[priority]}`}>
      {priority}
    </span>
  );
}

function Timeline({ items, today }: { items: Ranked[]; today: number }) {
  const dated = items.filter((i) => i.date && TIMELINE_LANES.includes(i.categorie));
  const times = dated.map((i) => parseDay(i.date));
  const first = new Date(Math.min(today, ...times));
  const last = new Date(Math.max(...times));
  const start = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1);
  const end = Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + 1, 1);
  const pos = (t: number) => `${(((t - start) / (end - start)) * 100).toFixed(2)}%`;

  const months: number[] = [];
  for (let d = new Date(start); d.getTime() < end; d.setUTCMonth(d.getUTCMonth() + 1)) months.push(d.getTime());

  const size = (poids: number) => ["h-2.5 w-2.5", "h-3 w-3", "h-3.5 w-3.5", "h-4 w-4"][poids];

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[640px]">
        {TIMELINE_LANES.map((lane) => (
          <div key={lane} className="grid grid-cols-[8.5rem_1fr] items-center gap-3 py-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{lane}</span>
            <div className="relative h-6">
              <div className="absolute inset-x-0 top-1/2 h-px bg-zinc-200 dark:bg-zinc-800" />
              <div
                className="absolute top-0 h-full w-px border-l border-dashed border-zinc-400 dark:border-zinc-500"
                style={{ left: pos(today) }}
                aria-hidden="true"
              />
              {dated
                .filter((i) => i.categorie === lane)
                .map((i) => (
                  <span
                    key={i.id}
                    title={`${i.titre} · ${dateLabel(i)}`}
                    className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white dark:ring-zinc-900 ${CATEGORY_DOT[i.categorie]} ${size(i.poids)} ${i.jours !== null && i.jours < 0 ? "opacity-35" : ""}`}
                    style={{ left: pos(parseDay(i.date)) }}
                  >
                    <span className="sr-only">
                      {i.titre}, {dateLabel(i)}
                    </span>
                  </span>
                ))}
            </div>
          </div>
        ))}
        <div className="grid grid-cols-[8.5rem_1fr] gap-3">
          <span />
          <div className="relative h-5 text-xs text-zinc-500 dark:text-zinc-400">
            {months.map((m) => (
              <span key={m} className="absolute -translate-x-1/2" style={{ left: pos(m) }}>
                {fmtMonth.format(m)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MasterDashboard() {
  const [today, setToday] = useState(REFERENCE_DAY);
  useEffect(() => {
    const n = new Date();
    setToday(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
  }, []);

  const ranked = useMemo(() => rank(MASTER_ITEMS, today), [today]);
  const upcoming = ranked.filter((i) => i.jours !== null && i.jours >= 0);
  const unknown = ranked.filter((i) => i.jours === null);
  const past = ranked.filter((i) => i.jours !== null && i.jours < 0).sort((a, b) => (b.jours ?? 0) - (a.jours ?? 0));
  const next = [...upcoming].sort((a, b) => (a.jours ?? 0) - (b.jours ?? 0))[0];
  const daysTo = (id: string) => ranked.find((i) => i.id === id)?.jours ?? null;
  const in60 = upcoming.filter((i) => (i.jours ?? 0) <= 60).length;
  const certif = daysTo("ec-bc1");
  const rendu = daysTo("rendu-final");

  return (
    <div className="space-y-12">
      <p className="max-w-3xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
        Prochaine échéance :{" "}
        <strong className="text-zinc-900 dark:text-zinc-100">{next ? next.titre : "aucune"}</strong>
        {next && (
          <>
            , dans <strong className="text-zinc-900 dark:text-zinc-100">{next.jours}</strong> jours
          </>
        )}
        . <strong className="text-zinc-900 dark:text-zinc-100">{in60}</strong> échéances tombent dans les 60 prochains jours, et{" "}
        <strong className="text-zinc-900 dark:text-zinc-100">{unknown.length}</strong> n&apos;ont pas encore de date.
      </p>

      <section aria-label="Chiffres clés" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Prochaine échéance" value={next ? String(next.jours) : "—"} unit="j" sub={next?.titre ?? "Plus rien à venir"} />
        <StatCard
          label="Épreuves de janvier"
          value={certif === null ? "—" : String(Math.max(0, certif))}
          unit="j"
          sub="Études de cas BC1, BC2 et jeux de rôle BC1, BC4 (25 au 27/01)"
        />
        <StatCard
          label="Rendu final"
          value={rendu === null ? "—" : String(Math.max(0, rendu))}
          unit="j"
          sub="Thèse, ZIP et support, le 22/08/2027 à 23h59"
        />
        <StatCard label="Sans date" value={String(unknown.length)} sub="À demander à l'école ou à l'intervenant" />
      </section>

      <section aria-labelledby="frise-heading" className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="frise-heading" className="flex items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            <CalendarClock size={20} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Frise de l&apos;année
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Pointillés : aujourd&apos;hui. Plus le point est gros, plus l&apos;enjeu est fort.</p>
        </div>
        <div className="mt-6">
          <Timeline items={ranked} today={today} />
        </div>
      </section>

      <section aria-labelledby="priorites-heading">
        <h2 id="priorites-heading" className="flex items-center gap-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          <GraduationCap size={22} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          À venir, par ordre de priorité
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Urgent : moins de 3 semaines, ou épreuve certifiante à moins de 2 mois. Ensuite, l&apos;échéance la plus proche passe devant, puis l&apos;enjeu.
        </p>
        <ol className="mt-6 space-y-3">
          {upcoming.map((item) => (
            <li
              key={item.id}
              {...modif("master", ["echeances", item.id])}
              className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 md:grid-cols-[9rem_1fr_12rem]"
            >
              <div className="flex flex-row items-center gap-3 md:flex-col md:items-start">
                <PriorityPill priority={item.priorite} />
                <p className="text-sm tabular-nums text-zinc-900 dark:text-zinc-100">
                  <span className="text-2xl font-bold">{item.jours}</span> j
                </p>
              </div>
              <div>
                <h3 className="font-semibold leading-snug text-zinc-900 dark:text-zinc-100">{item.titre}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{item.livrables}</p>
                {item.modalite && <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{item.modalite}</p>}
                {item.note && (
                  <p className="mt-2 flex gap-1.5 text-xs text-amber-700 dark:text-amber-400">
                    <AlertTriangle size={14} className="mt-px shrink-0" aria-hidden="true" />
                    {item.note}
                  </p>
                )}
              </div>
              <dl className="space-y-1 text-sm">
                <div>
                  <dt className="sr-only">Échéance</dt>
                  <dd className="font-medium text-zinc-900 dark:text-zinc-100">{dateLabel(item)}</dd>
                </div>
                <div>
                  <dt className="sr-only">Statut de la date</dt>
                  <dd className={item.statutDate.startsWith("Confirmée") ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}>
                    {item.statutDate}
                  </dd>
                </div>
                <div>
                  <dt className="sr-only">Enjeu</dt>
                  <dd className="text-zinc-600 dark:text-zinc-400">{item.poidsLabel}</dd>
                </div>
                {item.bloc && (
                  <div>
                    <dt className="sr-only">Bloc</dt>
                    <dd className="text-xs text-zinc-500 dark:text-zinc-400">{item.bloc}</dd>
                  </div>
                )}
              </dl>
            </li>
          ))}
        </ol>
      </section>

      {unknown.length > 0 && (
        <section aria-labelledby="clarifier-heading">
          <h2 id="clarifier-heading" className="flex items-center gap-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            <HelpCircle size={22} className="text-amber-500" aria-hidden="true" />
            Sans date : à clarifier
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {unknown.map((item) => (
              <li key={item.id} {...modif("master", ["echeances", item.id])} className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-900/60 dark:bg-amber-950/20">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{item.titre}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{item.livrables}</p>
                <p className="mt-2 text-xs font-medium text-amber-800 dark:text-amber-300">{item.note}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {past.length > 0 && (
        <section aria-labelledby="passe-heading">
          <h2 id="passe-heading" className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Déjà passé
          </h2>
          <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
            {past.map((item) => (
              <li key={item.id} {...modif("master", ["echeances", item.id])} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 text-sm">
                <span className="w-40 shrink-0 tabular-nums text-zinc-500 dark:text-zinc-400">{dateLabel(item)}</span>
                <span className="font-medium text-zinc-700 dark:text-zinc-300">{item.titre}</span>
                {item.note && <span className="text-xs text-zinc-500 dark:text-zinc-400">{item.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
