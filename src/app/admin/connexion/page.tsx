import type { Metadata } from "next";
import Link from "next/link";
import { confirmLogin } from "../actions";

// Ouverte depuis le lien de l'email. Le jeton n'est consommé qu'au clic (POST) :
// un antivirus de messagerie qui pré-visite le lien ne peut pas le griller.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connexion",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // le jeton présent dans l'URL ne fuit vers aucun autre site
};

export default async function ConnexionPage({ searchParams }: { searchParams: Promise<{ jeton?: string }> }) {
  const { jeton } = await searchParams;

  return (
    <main id="main" className="mx-auto w-full max-w-md px-6 py-20">
      <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Espace privé</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Connexion</h1>

      {jeton ? (
        <form action={confirmLogin} className="mt-6">
          <input type="hidden" name="jeton" value={jeton} />
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Ouvrir l&apos;espace demandes
          </button>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">Vous resterez connecté 7 jours sur cet appareil.</p>
        </form>
      ) : (
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Lien incomplet.{" "}
          <Link href="/admin" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            Demander un nouveau lien
          </Link>
        </p>
      )}
    </main>
  );
}
