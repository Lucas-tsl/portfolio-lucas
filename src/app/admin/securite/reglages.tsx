"use client";

import { startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { defiAjout, enregistrerCle, nouveauxCodes } from "./actions";

const vert = "rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-70";
const discret = "rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 disabled:opacity-70 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export function Reglages({ active }: { active: boolean }) {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [occupe, setOccupe] = useState(false);

  async function ajouter(e: React.FormEvent) {
    e.preventDefault();
    setOccupe(true);
    setMessage("");
    try {
      const options = await defiAjout();
      const ajout = options && (await enregistrerCle(await startRegistration({ optionsJSON: options }), nom));
      if (ajout) {
        if (ajout.codes.length) setCodes(ajout.codes);
        setNom("");
        setMessage("Clé d'accès ajoutée.");
        router.refresh();
      } else setMessage("La clé n'a pas été enregistrée. Déconnectez-vous, reconnectez-vous, puis réessayez.");
    } catch (erreur) {
      setMessage(erreur instanceof Error && erreur.name === "InvalidStateError" ? "Cet appareil a déjà une clé d'accès." : "L'ajout a été annulé ou n'a pas abouti.");
    }
    setOccupe(false);
  }

  async function renouveler() {
    setOccupe(true);
    const nouveaux = await nouveauxCodes().catch(() => null);
    if (nouveaux) setCodes(nouveaux);
    setMessage(nouveaux ? "Les anciens codes ne fonctionnent plus." : "Déconnectez-vous, reconnectez-vous, puis réessayez.");
    setOccupe(false);
    router.refresh();
  }

  const copier = () =>
    navigator.clipboard.writeText(codes.join("\n")).then(
      () => setMessage("Codes copiés."),
      () => setMessage("Copie impossible : sélectionnez les codes à la main.")
    );

  return (
    <div className="mt-5 grid gap-5">
      <form onSubmit={ajouter} className="flex flex-wrap items-end gap-3">
        <div className="grid gap-1.5">
          <label htmlFor="nom-cle" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">Nom de cet appareil</label>
          <input
            id="nom-cle"
            required
            maxLength={40}
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Mon Mac"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>
        <button type="submit" disabled={occupe} className={vert}>Ajouter une clé d&apos;accès</button>
        {active && <button type="button" onClick={renouveler} disabled={occupe} className={discret}>Créer de nouveaux codes de secours</button>}
      </form>
      <p role="status" className="text-sm text-zinc-700 dark:text-zinc-300">{message}</p>
      {codes.length > 0 && (
        <section aria-labelledby="codes" className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          <h3 id="codes" className="text-sm font-semibold">Vos codes de secours, affichés une seule fois</h3>
          <p className="mt-1 text-sm leading-6">Gardez-les hors de cet appareil, par exemple imprimés. Un code et le lien par e-mail ouvrent l&apos;espace privé si vous perdez vos appareils.</p>
          <ul className="mt-3 grid gap-1 font-mono text-sm sm:grid-cols-2">
            {codes.map((c) => <li key={c}>{c}</li>)}
          </ul>
          <button type="button" onClick={copier} className={`${discret} mt-4`}>Copier les codes</button>
        </section>
      )}
    </div>
  );
}
