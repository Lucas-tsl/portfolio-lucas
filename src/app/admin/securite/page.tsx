import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { codesRestants, listerCles } from "@/lib/admin-cles";
import { AdminShell } from "../admin-shell";
import { carte } from "../graphiques";
import { retirerCle } from "./actions";
import { Reglages } from "./reglages";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sécurité",
  robots: { index: false, follow: false },
};

const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

export default async function SecuritePage({ searchParams }: { searchParams: Promise<{ refus?: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const [cles, codes, { refus }] = await Promise.all([listerCles(), codesRestants(), searchParams]);

  return (
    <AdminShell current="/admin/securite" titre="Sécurité" intro="Avec une clé d'accès, votre empreinte ou votre visage ouvre l'espace privé, et l'accès à votre boîte mail ne suffit plus pour entrer.">
      {refus && <p role="alert" className="mt-6 text-sm text-red-700 dark:text-red-400">Par sécurité, déconnectez-vous puis reconnectez-vous avant de changer vos clés.</p>}
      <section className={`${carte} mt-6 p-5`}>
        <h2 className="titre text-base text-zinc-900 dark:text-zinc-100">Clés d&apos;accès</h2>
        {cles.length === 0 ? (
          <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Aucune clé pour l&apos;instant : le lien par e-mail suffit pour entrer. Ajoutez une clé sur cet appareil, puis une autre sur votre téléphone.
          </p>
        ) : (
          <>
            <ul className="mt-3 divide-y divide-zinc-100 text-sm dark:divide-zinc-800">
              {cles.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <span className="text-zinc-900 dark:text-zinc-100">
                    <b className="font-semibold">{c.nom}</b>
                    <span className="block text-xs text-zinc-600 dark:text-zinc-400">
                      Ajoutée le {date.format(new Date(c.cree_le))}
                      {c.vu_le ? `, utilisée le ${date.format(new Date(c.vu_le))}` : ", pas encore utilisée"}
                    </span>
                  </span>
                  <form action={retirerCle}>
                    <input type="hidden" name="id" value={c.id} />
                    <button type="submit" aria-label={`Retirer ${c.nom}`} className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40">Retirer</button>
                  </form>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">Codes de secours encore valables : {codes}</p>
          </>
        )}
        <Reglages active={cles.length > 0} />
      </section>
    </AdminShell>
  );
}
