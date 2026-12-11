import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { readDaily, readSummary, type VilleSummary } from "@/lib/ville-stats";

// Tableau de bord privé des statistiques anonymes du jeu public/boutiques/ (voir src/lib/ville-stats.ts).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Statistiques de la ville 3D",
  robots: { index: false, follow: false },
};

const BRAND_COLORS: Record<string, string> = {
  "Les Senteurs Gourmandes": "#a85d3a",
  Physiomins: "#3f8f46",
  "Jozz Beauty": "#8c2234",
  "Pur Eden": "#6f8f5e",
};

const PANEL_LABELS: Record<string, string> = {
  specs: "Spécifications",
  notes: "Notes olfactives",
  conseils: "Conseils",
  composition: "Composition",
  recyclage: "Recyclage",
  acheter: "Clic « Acheter sur le site »",
  quiz: "Quiz « Quel parfum pour moi ? »",
  ouvrir: "Produits ouverts (bouchon, boîte)",
  tester: "Produits testés (spray, gouttes, roll-on)",
};

const dayFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

function Bars({ rows }: { rows: { label: string; value: number; color?: string; note?: string }[] }) {
  if (rows.length === 0) return <p className="text-sm text-zinc-500 dark:text-zinc-400">Pas encore de données.</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="relative h-8 overflow-hidden rounded-md bg-zinc-100 dark:bg-zinc-800">
            <div className="absolute inset-y-0 left-0 rounded-md opacity-90" style={{ width: `${(r.value / max) * 100}%`, background: r.color ?? "#52525b" }} />
            <span className="relative block truncate px-3 text-sm leading-8 text-zinc-900 dark:text-zinc-100">{r.label}</span>
          </div>
          <span className="font-mono text-sm text-zinc-700 dark:text-zinc-300">
            {r.value}
            {r.note ? <span className="ml-2 text-xs text-zinc-500">{r.note}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{value}</p>
    </div>
  );
}

export default async function VilleStatsPage() {
  if (!(await isAdmin())) redirect("/admin");

  let summary: VilleSummary | null = null;
  let daily: Awaited<ReturnType<typeof readDaily>> = [];
  try {
    [summary, daily] = await Promise.all([readSummary(30), readDaily(30)]);
  } catch (error) {
    console.error("[admin/ville] lecture impossible", error);
  }

  const maxDay = Math.max(1, ...daily.map((d) => d.sessions));
  const totalProducts = summary?.products.reduce((t, p) => t + p.count, 0) ?? 0;
  const buyClicks = summary?.panels.find((p) => p.item === "acheter")?.count ?? 0;

  return (
    <main id="main" className="mx-auto w-full max-w-4xl px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Espace privé</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Ville 3D : 30 derniers jours</h1>
        </div>
        <nav className="flex gap-4 text-sm font-medium">
          <Link href="/boutiques/index.html" className="text-zinc-500 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100">
            Ouvrir le jeu
          </Link>
          <Link href="/admin" className="text-zinc-500 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100">
            Demandes
          </Link>
        </nav>
      </header>

      {!summary ? (
        <p className="mt-12 text-center text-sm text-zinc-500 dark:text-zinc-400">Statistiques indisponibles pour le moment.</p>
      ) : (
        <>
          <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Figure label="Visites" value={String(summary.sessions)} />
            <Figure label="Produits pris en main" value={String(totalProducts)} />
            <Figure label="Temps d'inspection" value={`${Math.round(summary.inspectMs / 60000)} min`} />
            <Figure label="Clics « Acheter »" value={String(buyClicks)} />
          </section>

          <section className="mt-10">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Visites par jour</h2>
            <div className="mt-4 flex h-40 items-end gap-1" role="img" aria-label="Visites par jour sur 30 jours">
              {daily.map((d) => (
                <div key={d.day} className="group relative flex-1">
                  <div
                    className="rounded-t bg-zinc-900 dark:bg-zinc-100"
                    style={{ height: `${Math.max(2, (d.sessions / maxDay) * 152)}px`, opacity: d.sessions ? 1 : 0.15 }}
                    title={`${dayFormat.format(new Date(d.day))} : ${d.sessions} visite(s), ${d.products} produit(s)`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-xs text-zinc-500">
              <span>{daily[0] ? dayFormat.format(new Date(daily[0].day)) : ""}</span>
              <span>{daily.at(-1) ? dayFormat.format(new Date(daily.at(-1)!.day)) : ""}</span>
            </div>
          </section>

          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <section>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Produits les plus pris en main</h2>
              <div className="mt-4">
                <Bars
                  rows={summary.products.slice(0, 10).map((p) => ({
                    label: p.item,
                    value: p.count,
                    color: BRAND_COLORS[p.brand],
                    note: p.count ? `${Math.round(p.ms / p.count / 1000)} s` : undefined,
                  }))}
                />
              </div>
            </section>
            <section>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Visites par boutique</h2>
              <div className="mt-4">
                <Bars rows={summary.shops.map((s) => ({ label: s.brand, value: s.count, color: BRAND_COLORS[s.brand] }))} />
              </div>
              <h2 className="mt-10 text-lg font-semibold text-zinc-900 dark:text-zinc-100">Infos consultées</h2>
              <div className="mt-4">
                <Bars rows={summary.panels.map((p) => ({ label: PANEL_LABELS[p.item] ?? p.item, value: p.count }))} />
              </div>
            </section>
          </div>
          <p className="mt-10 text-xs text-zinc-500 dark:text-zinc-400">
            Compteurs anonymes, sans adresse IP ni identifiant. La durée affichée à côté d&apos;un produit est le temps moyen d&apos;inspection.
          </p>
        </>
      )}
    </main>
  );
}
