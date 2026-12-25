import type { Metadata } from "next";
import Link from "next/link";
import { contactSubjects } from "@/data/portfolio-data";
import { isAdmin } from "@/lib/admin-auth";
import { nombreDeCles } from "@/lib/admin-cles";
import { pendingCount } from "@/lib/forum/db";
import { rapport } from "@/lib/portfolio-stats";
import { countByStatus, listRequests, purgeExpiredRequests } from "@/lib/requests-db";
import { report } from "@/lib/ville-stats";
import { AdminShell } from "./admin-shell";
import { Chiffre, Classement, VisitesParJour, carte, evolution, lienVert, nombre } from "./graphiques";
import { LoginView } from "./login-view";
import { lienPage, nomPage } from "./noms-pages";

// Page privée : rendue à chaque requête, jamais indexée, protégée par lien de connexion email (src/lib/admin-auth.ts)
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vue d'ensemble",
  robots: { index: false, follow: false },
};

const JOURS = 30;
const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" });

/** Une base en panne ne doit pas cacher le reste du tableau de bord */
async function ouNul<T>(lecture: Promise<T>): Promise<T | null> {
  try {
    return await lecture;
  } catch (error) {
    console.error("[admin] vue d'ensemble", error);
    return null;
  }
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ lien?: string }> }) {
  if (!(await isAdmin())) return <LoginView status={(await searchParams).lien} avecCle={((await ouNul(nombreDeCles())) ?? 0) > 0} />;

  await ouNul(purgeExpiredRequests());
  const [stats, ville, statuts, demandes, forum] = await Promise.all([
    ouNul(rapport(JOURS)),
    ouNul(report(JOURS)),
    ouNul(countByStatus()),
    ouNul(listRequests(undefined, 4)),
    ouNul(pendingCount()),
  ]);
  const chiffre = (n: number | undefined | null) => (n === undefined || n === null ? "Indisponible" : nombre(n));

  return (
    <AdminShell current="/admin" titre="Vue d'ensemble" intro="Le site sur les 30 derniers jours, et ce qui attend une réponse.">
      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        <Chiffre label="Visites du portfolio" valeur={chiffre(stats?.visites)} detail={stats ? evolution(stats.visites, stats.avant?.visites, JOURS) : undefined} href="/admin/statistiques" />
        <Chiffre label="Pages vues" valeur={chiffre(stats?.pagesVues)} detail={stats ? evolution(stats.pagesVues, stats.avant?.pagesVues, JOURS) : undefined} href="/admin/statistiques" />
        <Chiffre label="Visites de la ville 3D" valeur={chiffre(ville?.totals.sessions)} detail={`sur ${JOURS} jours`} href="/admin/ville" />
        <Chiffre label="Demandes à traiter" valeur={chiffre(statuts && statuts.nouveau + statuts.en_cours)} detail={statuts ? `dont ${nombre(statuts.nouveau)} sans réponse` : undefined} href="/admin/demandes" />
        <Chiffre label="Forum à relire" valeur={chiffre(forum)} href="/admin/forum" />
      </div>

      {stats && (
        <>
          <section className={`${carte} mt-6 p-5`}>
            <h2 className="titre text-base text-zinc-900 dark:text-zinc-100">Visites par jour</h2>
            <div className="mt-3">
              <VisitesParJour parJour={stats.parJour} />
            </div>
          </section>
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <Classement titre="Pages les plus vues" lignes={stats.pages.slice(0, 5).map((p) => ({ cle: p.item, label: nomPage(p.item), count: p.count, href: lienPage(p.item) }))} />
            <Classement titre="D'où viennent les visites" lignes={stats.sources.slice(0, 5).map((s) => ({ cle: s.item, label: s.item, count: s.count }))} />
          </div>
        </>
      )}

      <section className={`${carte} mt-6 p-5`}>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="titre text-base text-zinc-900 dark:text-zinc-100">Dernières demandes</h2>
          <Link href="/admin/demandes" className={lienVert}>Toutes les demandes</Link>
        </div>
        {!demandes?.length ? (
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{demandes ? "Aucune demande pour l'instant." : "Base de données indisponible."}</p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
            {demandes.map((d) => (
              <li key={d.ref} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5">
                <span className="text-zinc-900 dark:text-zinc-100">
                  <b className="font-semibold">{d.name}</b> · {contactSubjects.find((s) => s.value === d.subject)?.label ?? d.subject}
                </span>
                <span className="text-xs text-zinc-600 dark:text-zinc-400">{date.format(new Date(d.created_at))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
