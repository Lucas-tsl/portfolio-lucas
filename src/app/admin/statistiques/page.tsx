import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { PERIODES, rapport, type PortfolioReport } from "@/lib/portfolio-stats";
import { AdminShell } from "../admin-shell";
import { Chiffre, Classement, VisitesParJour, carte, evolution, nombre } from "../graphiques";
import { lienPage, nomPage } from "../noms-pages";

// Statistiques anonymes du portfolio : page privée, rendue à chaque requête, jamais indexée
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Statistiques",
  robots: { index: false, follow: false },
};

const nomPays = new Intl.DisplayNames("fr", { type: "region" });
const dateLongue = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
/** En dessous, le nombre exact n'est pas affiché : quelques visites d'un même pays pourraient désigner une personne */
const SEUIL_PAYS = 5;

export default async function StatistiquesPage({ searchParams }: { searchParams: Promise<{ jours?: string }> }) {
  if (!(await isAdmin())) redirect("/admin");

  const { jours: choix } = await searchParams;
  const jours = PERIODES.find((p) => String(p) === choix) ?? 30;

  let r: PortfolioReport | null = null;
  try {
    r = await rapport(jours);
  } catch (error) {
    console.error("[admin] statistiques", error);
  }

  return (
    <AdminShell current="/admin/statistiques" titre="Statistiques" intro="Les pages du portfolio, hors ville 3D. Vos visites ne sont pas comptées sur les navigateurs où vous vous êtes déjà connecté ici.">
      <nav aria-label="Période" className="mt-6 flex flex-wrap gap-2">
        {PERIODES.map((p) => (
          <Link
            key={p}
            href={`/admin/statistiques?jours=${p}`}
            aria-current={p === jours ? "page" : undefined}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
              p === jours
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                : "border-zinc-300 text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300"
            }`}
          >
            {p === 365 ? "1 an" : `${p} jours`}
          </Link>
        ))}
      </nav>

      {!r ? (
        <p role="alert" className="mt-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          Base de données indisponible. Réessayer dans un instant ; si ça persiste, regarder les logs du Worker.
        </p>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Chiffre label="Visites" valeur={nombre(r.visites)} detail={evolution(r.visites, r.avant?.visites, jours)} />
            <Chiffre label="Pages vues" valeur={nombre(r.pagesVues)} detail={evolution(r.pagesVues, r.avant?.pagesVues, jours)} />
            <Chiffre label="Pages par visite" valeur={r.visites ? (r.pagesVues / r.visites).toFixed(1).replace(".", ",") : "0"} />
            <Chiffre label="Clics" valeur={nombre(r.clics.reduce((n, c) => n + c.count, 0))} detail="Vers d'autres sites, l'e-mail et le CV" />
          </div>
          <section className={`${carte} mt-6 p-5`}>
            <h2 className="titre text-base text-zinc-900 dark:text-zinc-100">Visites par {jours > 90 ? "semaine" : "jour"}</h2>
            <div className="mt-3">
              <VisitesParJour parJour={r.parJour} />
            </div>
          </section>
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <Classement titre="Pages les plus vues" lignes={r.pages.map((p) => ({ cle: p.item, label: nomPage(p.item), count: p.count, href: lienPage(p.item) }))} />
            <div className="grid min-w-0 gap-6">
              <Classement titre="D'où viennent les visites" note="« Accès direct » : adresse tapée, favori, ou application qui ne dit pas d'où vient le clic." lignes={r.sources.map((s) => ({ cle: s.item, label: s.item, count: s.count }))} />
              <Classement titre="Où mènent les clics" lignes={r.clics.map((c) => ({ cle: c.item, label: c.item, count: c.count }))} />
              <Classement titre="Appareils" lignes={r.appareils.map((a) => ({ cle: a.item, label: a.item, count: a.count }))} />
              <Classement titre="Pays" lignes={r.pays.map((p) => ({ cle: p.item, label: p.item === "T1" ? "Réseau Tor" : (nomPays.of(p.item) ?? p.item), count: p.count, affiche: p.count < SEUIL_PAYS ? "moins de 5" : undefined }))} />
            </div>
          </div>
        </>
      )}

      <p className="mt-10 max-w-3xl text-xs leading-5 text-zinc-600 dark:text-zinc-400">
        Une visite est une arrivée depuis l&apos;extérieur du site : une personne qui revient le lendemain compte deux fois. Totaux par jour (heure UTC), sans
        cookie, adresse IP ni identifiant, gardés 13 mois.{r?.debut && ` Mesure commencée le ${dateLongue.format(new Date(r.debut))}.`}
      </p>
    </AdminShell>
  );
}
