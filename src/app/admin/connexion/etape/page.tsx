import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { etapeValable } from "@/lib/admin-auth";
import { connexionParCode } from "../../securite/actions";
import { BoutonCle } from "../bouton-cle";

// Après le lien reçu par e-mail, quand une clé d'accès est enregistrée
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Deuxième vérification",
  robots: { index: false, follow: false },
};

export default async function EtapePage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  if (!(await etapeValable())) redirect("/admin?lien=expire");
  const refuse = (await searchParams).code === "refuse";

  return (
    <main id="main" data-admin className="mx-auto w-full max-w-md px-6 py-20">
      <h1 className="titre text-3xl text-zinc-900 dark:text-zinc-100">Deuxième vérification</h1>
      <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-400">Le lien est valable. Confirmez maintenant que c&apos;est bien vous.</p>
      <BoutonCle />
      <form action={connexionParCode} className="mt-6 grid gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <label htmlFor="code" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          Ou un code de secours
        </label>
        <input
          id="code"
          name="code"
          required
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="xxxx-xxxx-xxxx-xxxx"
          aria-describedby="code-aide"
          className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 font-mono text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />
        <p id="code-aide" role={refuse ? "alert" : undefined} className={`text-sm ${refuse ? "text-red-700 dark:text-red-400" : "text-zinc-600 dark:text-zinc-400"}`}>
          {refuse ? "Ce code est faux ou a déjà servi." : "Chaque code ne sert qu'une fois."}
        </p>
        <button type="submit" className="rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
          Entrer avec ce code
        </button>
      </form>
    </main>
  );
}
