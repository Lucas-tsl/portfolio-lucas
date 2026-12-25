"use client";

import { useEffect, useState, useTransition } from "react";
import { ranger, verifier, type Champ, type Erreur, type Valeurs } from "@/lib/contenus/champs";
import type { Cible, Resultat } from "@/lib/contenus/publication";
import { ErreursContexte, Formulaire, boutonSecondaire } from "./formulaire";

type Props = {
  champs: Champ[];
  depart: Valeurs;
  cible: Cible;
  /** Page du site où voir le résultat */
  page: string;
  /** Ancienne version rouverte : publiable sans rien changer d'autre */
  ancienne?: boolean;
  /** Sans clé GitHub, le formulaire se consulte mais ne publie pas */
  modifiable: boolean;
  /** Un seul élément d'une liste (le projet affiché) ; tout le document sinon */
  element?: { liste: string; cle: string; valeur: string };
  /** Dans le panneau ouvert sur le site : remplace les liens vers l'admin */
  panneau?: { fermer: () => void; surModification: (modifie: boolean) => void };
};

async function envoyer(cible: Cible, valeurs: Valeurs): Promise<Resultat> {
  const res = await fetch("/api/admin/contenu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cible, valeurs }) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<Resultat>;
}

const adresseDepuis = (titre: string) =>
  titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "");

export function Editeur({ champs, depart, cible, page, ancienne = false, modifiable, element, panneau }: Props) {
  const [valeurs, setValeurs] = useState(depart);
  const [adresse, setAdresse] = useState<string | null>(null);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [envoi, demarrer] = useTransition();
  const nouveau = cible.type === "article" && cible.slug === null;
  const slug = cible.type === "article" ? (cible.slug ?? adresse ?? adresseDepuis(String(valeurs.title ?? ""))) : "";
  const publie = resultat?.etat === "publie";
  const modifie = !publie && (ancienne || valeurs !== depart);

  // Repéré une fois pour toutes : l'élément reste le bon même si son identifiant change pendant la saisie
  const [rang] = useState(() => (element ? ((depart[element.liste] as Valeurs[] | undefined) ?? []).findIndex((e) => e[element.cle] === element.valeur) : -1));
  const liste = rang >= 0 ? champs.find((c): c is Extract<Champ, { type: "liste" }> => c.type === "liste" && c.nom === element?.liste) : undefined;

  const surModification = panneau?.surModification;
  useEffect(() => surModification?.(modifie), [surModification, modifie]);

  // Fermer l'onglet ou suivre un lien ne doit pas faire perdre une saisie
  useEffect(() => {
    if (!modifie || ancienne) return;
    const avantDeQuitter = (e: BeforeUnloadEvent) => e.preventDefault();
    const auClic = (e: MouseEvent) => {
      const lien = (e.target as Element | null)?.closest?.("a[href]");
      if (!lien || lien.getAttribute("target") === "_blank") return;
      if (!window.confirm("Quitter sans publier ? Les modifications seront perdues.")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", avantDeQuitter);
    document.addEventListener("click", auClic, true);
    return () => {
      window.removeEventListener("beforeunload", avantDeQuitter);
      document.removeEventListener("click", auClic, true);
    };
  }, [modifie, ancienne]);

  const publier = () => {
    const propres = ranger(champs, valeurs);
    const erreurs: Erreur[] = verifier(champs, propres);
    if (erreurs.length) return setResultat({ etat: "refuse", message: "Certains champs sont à corriger.", erreurs });
    demarrer(async () => {
      try {
        setResultat(await envoyer(cible.type === "article" ? { ...cible, slug } : cible, propres));
      } catch {
        setResultat({ etat: "refuse", message: "Pas de réponse du serveur. Vérifier la connexion, puis réessayer : rien n'est perdu sur cette page." });
      }
    });
  };

  if (publie) {
    return (
      <div role="status" className="mt-6 rounded-xl border border-emerald-600 bg-emerald-50 p-5 text-sm leading-6 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100">
        <p className="titre text-lg">C&apos;est enregistré</p>
        <p className="mt-1">Le site se reconstruit : la modification sera en ligne dans deux à trois minutes.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {panneau ? (
            <button type="button" onClick={panneau.fermer} className={boutonSecondaire}>Revenir à la page</button>
          ) : (
            <>
              <a href="/admin/contenus" className={boutonSecondaire}>Retour aux contenus</a>
              {nouveau ? (
                <a href={`/admin/contenus/articles/${slug}`} className={boutonSecondaire}>Continuer à modifier</a>
              ) : (
                <a href={typeof window === "undefined" ? "" : window.location.pathname} className={boutonSecondaire}>Continuer à modifier</a>
              )}
              <a href={nouveau ? `/blog/${slug}` : page} target="_blank" rel="noopener" className={boutonSecondaire}>Voir la page</a>
            </>
          )}
        </div>
      </div>
    );
  }

  const erreurs = resultat?.etat === "refuse" ? (resultat.erreurs ?? []) : [];
  return (
    <ErreursContexte.Provider value={erreurs}>
      <form
        className="mt-6 max-w-3xl"
        onSubmit={(e) => {
          e.preventDefault();
          publier();
        }}
      >
        <fieldset disabled={envoi || !modifiable} className="min-w-0">
          {nouveau && (
            <div className="mb-5">
              <label htmlFor="adresse" className="mb-1.5 block text-sm font-medium text-zinc-900 dark:text-zinc-100">Adresse de l&apos;article</label>
              <div className="flex items-center gap-1 text-sm text-zinc-600 dark:text-zinc-400">
                /blog/
                <input
                  id="adresse"
                  value={slug}
                  onChange={(e) => setAdresse(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">Proposée d&apos;après le titre. Elle ne change plus après la publication.</p>
            </div>
          )}
          {liste ? (
            <Formulaire
              champs={liste.champs}
              valeurs={(valeurs[liste.nom] as Valeurs[])[rang]}
              chemin={`${liste.nom}.${rang}.`}
              onChange={(v) => setValeurs({ ...valeurs, [liste.nom]: (valeurs[liste.nom] as Valeurs[]).map((e, k) => (k === rang ? v : e)) })}
            />
          ) : (
            <Formulaire champs={champs} valeurs={valeurs} onChange={setValeurs} />
          )}
        </fieldset>
        {modifiable && (
          <div className="sticky bottom-0 z-10 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-white py-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div role="status" className="min-w-0 flex-1 text-sm">
              {resultat?.etat === "refuse" ? (
                <>
                  <p className="font-medium text-red-700 dark:text-red-400">{resultat.message}</p>
                  {erreurs.length > 0 && (
                    <ul className="mt-1 text-xs leading-5 text-zinc-700 dark:text-zinc-300">
                      {erreurs.slice(0, 4).map((e) => <li key={e.chemin}>{e.message}</li>)}
                      {erreurs.length > 4 && <li>Et {erreurs.length - 4} autres.</li>}
                    </ul>
                  )}
                </>
              ) : (
                <span className="text-zinc-600 dark:text-zinc-400">{ancienne ? "Ancienne version, pas encore publiée." : modifie ? "Modifications non publiées." : "Aucune modification."}</span>
              )}
            </div>
            <button
              type="submit"
              disabled={!modifie || envoi}
              className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
            >
              {envoi ? "Publication…" : "Publier"}
            </button>
          </div>
        )}
      </form>
    </ErreursContexte.Provider>
  );
}
