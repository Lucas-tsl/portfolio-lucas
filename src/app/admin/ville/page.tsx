import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { REPORT_PERIODS, report, type VilleReport } from "@/lib/ville-stats";
import { logout } from "../actions";
import { AdminNav } from "../admin-nav";

// Statistiques anonymes du mini-jeu (/ville) : page privée, rendue à chaque requête, jamais indexée
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ville 3D · statistiques",
  robots: { index: false, follow: false },
};

/** Couleur principale de chaque boutique, comme dans le jeu (repère visuel à côté du nom) */
const BRAND_COLOR: Record<string, string> = {
  "Les Senteurs Gourmandes": "#a85d3a",
  Physiomins: "#3f8f46",
  "Jozz Beauty": "#8c2234",
  "Pur Eden": "#6f8f5e",
};

/** Noms lisibles des panneaux et onglets suivis par le jeu */
const PANEL_LABEL: Record<string, string> = {
  info: "Panneau devant une boutique",
  comparer: "Onglet Comparer",
  tendances: "Panneau Tendances (place)",
  specs: "Onglet Spécifications",
  notes: "Onglet Notes olfactives",
  conseils: "Onglet Conseils",
  composition: "Onglet Composition",
  recyclage: "Onglet Recyclage",
  quiz: "Quiz parfum",
  ouvrir: "Produit ouvert",
  tester: "Produit testé (spray, gouttes…)",
  essayage: "Miroir d'essayage ouvert",
  "essai caméra": "Essayage avec la caméra",
  "essai photo": "Essayage avec une photo",
};

const nf = new Intl.NumberFormat("fr-FR");
const pct = new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 1 });
const dayLabel = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

function duration(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, "0")}`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}

function rate(part: number, whole: number) {
  return whole ? pct.format(part / whole) : "—";
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-100">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>}
    </div>
  );
}

function BrandDot({ brand }: { brand: string }) {
  return (
    <span
      aria-hidden
      className="mr-2 inline-block size-2.5 shrink-0 rounded-full align-middle"
      style={{ background: BRAND_COLOR[brand] ?? "#71717a" }}
    />
  );
}

/** Visites par jour : une seule série, barres fines, valeur au survol, tableau équivalent dessous */
function DailyChart({ daily }: { daily: VilleReport["daily"] }) {
  const peak = Math.max(0, ...daily.map((d) => d.sessions));
  const max = Math.max(1, peak);
  const step = daily.length > 31 ? 14 : daily.length > 7 ? 7 : 1;
  return (
    <figure>
      <div className="flex h-40 items-end gap-[2px] border-b border-zinc-300 dark:border-zinc-700" role="img" aria-label="Visites par jour">
        {daily.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t-[4px] bg-emerald-700 transition-opacity group-hover:opacity-80 dark:bg-emerald-500"
              style={{ height: d.sessions ? `${Math.max(3, (d.sessions / max) * 100)}%` : "0" }}
            />
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-xs text-white shadow group-hover:block dark:bg-zinc-100 dark:text-zinc-900">
              <b>{dayLabel.format(new Date(d.day))}</b> · {nf.format(d.sessions)} visite(s) · {nf.format(d.views)} produit(s) ·{" "}
              {nf.format(d.clicks)} clic(s)
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex text-[11px] text-zinc-500 dark:text-zinc-400">
        {daily.map((d, i) => (
          <span key={d.day} className="flex-1 text-center">
            {(i % step === 0 && daily.length - 1 - i >= step / 2) || i === daily.length - 1 ? dayLabel.format(new Date(d.day)) : ""}
          </span>
        ))}
      </div>
      <figcaption className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
        Pic : {nf.format(peak)} visite(s) en un jour. Survolez une barre pour le détail.
      </figcaption>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs font-medium text-emerald-700 dark:text-emerald-400">Voir le tableau</summary>
        <table className="mt-2 w-full text-left text-xs tabular-nums">
          <thead className="text-zinc-500 dark:text-zinc-400">
            <tr>
              <th className="py-1 font-medium">Jour</th>
              <th className="py-1 text-right font-medium">Visites</th>
              <th className="py-1 text-right font-medium">Produits pris</th>
              <th className="py-1 text-right font-medium">Clics boutique</th>
            </tr>
          </thead>
          <tbody>
            {[...daily].reverse().map((d) => (
              <tr key={d.day} className="border-t border-zinc-100 dark:border-zinc-800">
                <td className="py-1">{dayLabel.format(new Date(d.day))}</td>
                <td className="py-1 text-right">{nf.format(d.sessions)}</td>
                <td className="py-1 text-right">{nf.format(d.views)}</td>
                <td className="py-1 text-right">{nf.format(d.clicks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** Entonnoir du parcours d'achat simulé : une seule teinte, longueur = volume, taux par rapport à l'étape précédente */
function Funnel({ totals }: { totals: VilleReport["totals"] }) {
  const steps = [
    { label: "Produits pris en main", value: totals.views },
    { label: "Ajouts au panier", value: totals.carts },
    { label: "Passages en caisse", value: totals.checkouts },
    { label: "Commandes simulées", value: totals.orders },
  ];
  const max = Math.max(1, ...steps.map((s) => s.value));
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => (
        <li key={s.label}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">{s.label}</span>
            <span className="tabular-nums text-zinc-700 dark:text-zinc-300">
              <b>{nf.format(s.value)}</b>
              {i > 0 && <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">{rate(s.value, steps[i - 1].value)} de l&apos;étape d&apos;avant</span>}
            </span>
          </div>
          <div className="mt-1 h-3 rounded-full bg-zinc-100 dark:bg-zinc-800" aria-hidden>
            <div
              className="h-full rounded-full bg-emerald-700 dark:bg-emerald-500"
              style={{ width: s.value ? `${Math.max(1.5, (s.value / max) * 100)}%` : "0" }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Section({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
      {note && <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

const th = "px-3 py-2 font-medium";
const td = "px-3 py-2";

export default async function VilleAdminPage({ searchParams }: { searchParams: Promise<{ jours?: string }> }) {
  if (!(await isAdmin())) redirect("/admin");

  const { jours } = await searchParams;
  const days = REPORT_PERIODS.find((p) => String(p) === jours) ?? 30;

  let data: VilleReport | null = null;
  try {
    data = await report(days);
  } catch (error) {
    console.error("ville admin report", error);
  }

  const clicks = data ? data.totals.buys + data.totals.links : 0;
  const maxProduct = Math.max(1, ...(data?.products.map((p) => p.views) ?? []));

  return (
    <main id="main" className="mx-auto w-full max-w-4xl px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Espace privé</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Ville 3D</h1>
        </div>
        <div className="flex items-center gap-4">
          <a href="/ville/index.html" className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            Ouvrir le jeu →
          </a>
          <form action={logout}>
            <button
              type="submit"
              className="text-sm font-medium text-zinc-500 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Se déconnecter
            </button>
          </form>
        </div>
      </header>
      <AdminNav current="/admin/ville" />

      <nav aria-label="Période" className="mt-8 flex flex-wrap gap-2">
        {REPORT_PERIODS.map((p) => (
          <Link
            key={p}
            href={`/admin/ville?jours=${p}`}
            aria-current={p === days ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              p === days
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "border border-zinc-200 text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300"
            }`}
          >
            {p} jours
          </Link>
        ))}
      </nav>

      {!data ? (
        <p className="mt-12 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          Base de données indisponible. Réessayez dans un instant ; si ça persiste, regardez les logs du Worker.
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Visites" value={nf.format(data.totals.sessions)} hint={`sur ${days} jours`} />
            <Stat
              label="Produits pris en main"
              value={nf.format(data.totals.views)}
              hint={
                data.totals.sessions
                  ? `${(data.totals.views / data.totals.sessions).toFixed(1).replace(".", ",")} par visite`
                  : undefined
              }
            />
            <Stat
              label="Temps d'inspection"
              value={duration(data.totals.inspectMs)}
              hint={data.totals.views ? `${duration(data.totals.inspectMs / data.totals.views)} par produit` : undefined}
            />
            <Stat label="Clics vers les boutiques" value={nf.format(clicks)} hint={`${rate(clicks, data.totals.views)} des produits pris`} />
          </div>

          <Section title="Visites par jour" note="Une visite = une entrée dans la ville. Jours en heure UTC.">
            <DailyChart daily={data.daily} />
          </Section>

          <Section
            title="Parcours d'achat (simulé)"
            note="Depuis la v2.0 du jeu : panier, caisse au comptoir et commande fictive. Aucun paiement réel."
          >
            <Funnel totals={data.totals} />
          </Section>

          <Section title="Par boutique" note="Clics = « Acheter » + « Voir la fiche » ; taux = clics ÷ produits pris en main.">
            <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full min-w-[720px] text-left text-sm tabular-nums">
                <thead className="bg-zinc-50 text-xs text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    <th className={th}>Boutique</th>
                    <th className={`${th} text-right`}>Entrées</th>
                    <th className={`${th} text-right`}>Produits pris</th>
                    <th className={`${th} text-right`}>Acheter</th>
                    <th className={`${th} text-right`}>Fiche</th>
                    <th className={`${th} text-right`}>Taux de clic</th>
                    <th className={`${th} text-right`}>Paniers</th>
                    <th className={`${th} text-right`}>Commandes</th>
                    <th className={`${th} text-right`}>Inspection</th>
                  </tr>
                </thead>
                <tbody className="text-zinc-800 dark:text-zinc-200">
                  {data.brands.map((b) => (
                    <tr key={b.brand} className="border-t border-zinc-100 dark:border-zinc-800">
                      <td className={`${td} whitespace-nowrap font-medium`}>
                        <BrandDot brand={b.brand} />
                        {b.brand}
                      </td>
                      <td className={`${td} text-right`}>{nf.format(b.visits)}</td>
                      <td className={`${td} text-right`}>{nf.format(b.views)}</td>
                      <td className={`${td} text-right`}>{nf.format(b.buys)}</td>
                      <td className={`${td} text-right`}>{nf.format(b.links)}</td>
                      <td className={`${td} text-right`}>{rate(b.buys + b.links, b.views)}</td>
                      <td className={`${td} text-right`}>{nf.format(b.carts)}</td>
                      <td className={`${td} text-right`}>{nf.format(b.orders)}</td>
                      <td className={`${td} text-right`}>{duration(b.inspectMs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="Produits" note="Les 15 produits les plus pris en main sur la période.">
            {data.products.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Aucun produit pris en main sur la période.</p>
            ) : (
              <ol className="space-y-2">
                {data.products.map((p, i) => (
                  <li
                    key={`${p.brand}-${p.item}`}
                    className="rounded-lg border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        <span className="mr-2 font-mono text-xs text-zinc-500">{i + 1}</span>
                        <BrandDot brand={p.brand} />
                        {p.item}
                      </p>
                      <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                        {nf.format(p.views)} pris · {nf.format(p.carts)} panier · {nf.format(p.buys)} acheter · {nf.format(p.links)} fiche · {duration(p.avgMs)} en
                        moyenne
                      </p>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800" aria-hidden>
                      <div
                        className="h-full rounded-full bg-emerald-700 dark:bg-emerald-500"
                        style={{ width: `${(p.views / maxProduct) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Section>

          <Section title="Panneaux et onglets consultés">
            {data.panels.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Rien pour l&apos;instant.</p>
            ) : (
              <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 text-sm dark:divide-zinc-800 dark:border-zinc-800">
                {data.panels.map((p) => (
                  <li key={p.item} className="flex justify-between px-4 py-2 text-zinc-800 dark:text-zinc-200">
                    <span>{PANEL_LABEL[p.item] ?? p.item}</span>
                    <span className="tabular-nums">{nf.format(p.count)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}

      <p className="mt-10 text-xs text-zinc-500 dark:text-zinc-400">
        Compteurs anonymes par jour : ni pseudo, ni adresse IP, ni identifiant. Conservés 90 jours (politique de confidentialité).
      </p>
    </main>
  );
}
