"use client";

import { useEffect, useState, useTransition } from "react";
import { ranger, verifier, type Champ, type Erreur, type Valeurs } from "@/lib/contenus/champs";
import type { Cible, Resultat } from "@/lib/contenus/publication";
import type { Brouillon } from "@/lib/contenus/brouillons";
import type { PhotoEnvoyee } from "@/lib/contenus/github";
import { PHOTOS_MAX } from "@/lib/contenus/photos";
import { Apercu } from "./apercu";
import { ErreursContexte, Formulaire, boutonSecondaire } from "./formulaire";
import { FournisseurPhotos, useReservePhotos } from "./photos";
import { Suivi } from "./suivi";

type Props = {
  champs: Champ[];
  depart: Valeurs;
  cible: Cible;
  /** Page du site où voir le résultat */
  page: string;
  /** Ancienne version rouverte : publiable sans rien changer d'autre */
  ancienne?: boolean;
  /** Article : brouillon rouvert, dont `depart` contient déjà les valeurs */
  brouillon?: Pick<Brouillon, "photos" | "date">;
  /** Adresse d'un nouvel article déjà gardé en brouillon */
  adresseDepart?: string;
  /** Sans clé GitHub, le formulaire se consulte mais ne publie pas */
  modifiable: boolean;
  /** Un seul élément d'une liste (le projet affiché) ; tout le document sinon */
  element?: { liste: string; cle: string; valeur: string };
  /** Dans le panneau ouvert sur le site : remplace les liens vers l'admin */
  panneau?: { fermer: () => void; surModification: (modifie: boolean) => void };
};

async function demander<T>(adresse: string, method: "POST" | "DELETE", corps: unknown): Promise<T> {
  const res = await fetch(adresse, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}
const envoyer = (cible: Cible, valeurs: Valeurs, photos: PhotoEnvoyee[]) => demander<Resultat>("/api/admin/contenu", "POST", { cible, valeurs, photos });

const heure = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" });
const TROP_DE_PHOTOS: Resultat = { etat: "refuse", message: `Au plus ${PHOTOS_MAX} nouvelles photos à la fois. Publier, puis ajouter les suivantes.` };
const SANS_REPONSE: Resultat = { etat: "refuse", message: "Pas de réponse du serveur. Vérifier la connexion, puis réessayer : rien n'est perdu sur cette page." };

const adresseDepuis = (titre: string) =>
  titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "");

export function Editeur({ champs, depart, cible, page, ancienne = false, brouillon, adresseDepart, modifiable, element, panneau }: Props) {
  const [valeurs, setValeurs] = useState(depart);
  const [adresse, setAdresse] = useState<string | null>(adresseDepart ?? null);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [envoi, demarrer] = useTransition();
  const nouveau = cible.type === "article" && cible.slug === null;
  const slug = cible.type === "article" ? (cible.slug ?? adresse ?? adresseDepuis(String(valeurs.title ?? ""))) : "";
  const publie = resultat?.etat === "publie";
  const [garde, setGarde] = useState(brouillon ? { valeurs: depart, date: brouillon.date, slug: adresseDepart ?? "" } : null);
  const [vue, setVue] = useState<"ecrire" | "apercu">("ecrire");
  const [supprime, setSupprime] = useState(false);
  const { reserve, utilisees } = useReservePhotos(brouillon?.photos);
  const article = cible.type === "article";
  const modifie = !publie && !supprime && (ancienne || valeurs !== (garde?.valeurs ?? depart));
  const publiable = modifie || Boolean(garde);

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
    if (utilisees(propres).length > PHOTOS_MAX) return setResultat(TROP_DE_PHOTOS);
    if (erreurs.length) setVue("ecrire");
    if (erreurs.length) return setResultat({ etat: "refuse", message: "Certains champs sont à corriger.", erreurs });
    demarrer(async () => {
      try {
        const suite = await envoyer(cible.type === "article" ? { ...cible, slug } : cible, propres, utilisees(propres));
        if (suite.etat === "publie") await oublierAncienneAdresse();
        else setVue("ecrire");
        setResultat(suite);
      } catch {
        setResultat(SANS_REPONSE);
      }
    });
  };

  // Un nouvel article gardé en brouillon puis renommé ne doit pas rester en double
  const oublierAncienneAdresse = async () => {
    if (garde?.slug && garde.slug !== slug) await demander("/api/admin/brouillon", "DELETE", { slug: garde.slug }).catch(() => {});
  };

  const garder = () => {
    if (utilisees(valeurs).length > PHOTOS_MAX) return setResultat(TROP_DE_PHOTOS);
    demarrer(async () => {
      try {
        const suite = await demander<{ etat: "garde" } | Extract<Resultat, { etat: "refuse" }>>("/api/admin/brouillon", "POST", {
          slug, sha: cible.type === "article" ? cible.sha : null, valeurs, photos: utilisees(valeurs),
        });
        if (suite.etat === "refuse") return setResultat(suite);
        await oublierAncienneAdresse();
        setResultat(null);
        setGarde({ valeurs, date: new Date().toISOString(), slug });
      } catch {
        setResultat(SANS_REPONSE);
      }
    });
  };

  const abandonner = () => {
    if (!window.confirm(nouveau ? "Supprimer ce brouillon ? L'article n'a jamais été publié, son texte sera perdu." : "Supprimer ce brouillon ? L'article en ligne ne change pas.")) return;
    demarrer(async () => {
      try {
        await demander("/api/admin/brouillon", "DELETE", { slug: garde?.slug || slug });
        setSupprime(true);
      } catch {
        setResultat(SANS_REPONSE);
      }
    });
  };

  const supprimer = () => {
    if (!window.confirm("Supprimer cet article du blog ? Les liens déjà partagés et les résultats Google mèneront à une page introuvable.")) return;
    demarrer(async () => {
      try {
        const suite = await demander<Resultat>("/api/admin/contenu", "DELETE", { slug, sha: cible.type === "article" ? cible.sha : null });
        setSupprime(suite.etat === "publie");
        setResultat(suite);
      } catch {
        setResultat(SANS_REPONSE);
      }
    });
  };

  // Brouillon jeté : l'article en ligne se rouvre tel quel
  useEffect(() => {
    if (!supprime || publie) return;
    if (panneau) panneau.fermer();
    else window.location.assign(nouveau ? "/admin/contenus" : window.location.pathname);
  }, [supprime, publie, panneau, nouveau]);

  if (publie) {
    return (
      <Suivi commit={resultat.commit}>
          {panneau ? (
            <button type="button" onClick={panneau.fermer} className={boutonSecondaire}>Revenir à la page</button>
          ) : (
            <>
              <a href="/admin/contenus" className={boutonSecondaire}>Retour aux contenus</a>
              {supprime ? null : nouveau ? (
                <a href={`/admin/contenus/articles/${slug}`} className={boutonSecondaire}>Continuer à modifier</a>
              ) : (
                <a href={typeof window === "undefined" ? "" : window.location.pathname} className={boutonSecondaire}>Continuer à modifier</a>
              )}
              {!supprime && <a href={nouveau ? `/blog/${slug}` : page} target="_blank" rel="noopener" className={boutonSecondaire}>Voir la page</a>}
            </>
          )}
      </Suivi>
    );
  }

  const erreurs = resultat?.etat === "refuse" ? (resultat.erreurs ?? []) : [];
  return (
    <FournisseurPhotos value={reserve}>
    <ErreursContexte.Provider value={erreurs}>
      {article && (
        <div className="mt-6 flex max-w-3xl flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Affichage" className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
            {([["ecrire", "Écrire"], ["apercu", "Aperçu"]] as const).map(([v, nom]) => (
              <button
                key={v}
                type="button"
                aria-pressed={vue === v}
                onClick={() => setVue(v)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium ${vue === v ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100" : "text-zinc-600 dark:text-zinc-400"}`}
              >
                {nom}
              </button>
            ))}
          </div>
          {garde && (
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Brouillon gardé le {heure.format(new Date(garde.date))}.{" "}
              <button type="button" disabled={envoi} onClick={abandonner} className="font-medium text-red-700 underline dark:text-red-400">Le supprimer</button>
            </p>
          )}
        </div>
      )}
      {vue === "apercu" && <div className="mt-6 max-w-3xl"><Apercu valeurs={valeurs} /></div>}
      <form
        className="mt-6 max-w-3xl"
        onSubmit={(e) => {
          e.preventDefault();
          publier();
        }}
      >
        <fieldset disabled={envoi || !modifiable} hidden={vue === "apercu"} className="min-w-0">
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
                <span className="text-zinc-600 dark:text-zinc-400">{ancienne ? "Ancienne version, pas encore publiée." : modifie ? "Modifications non publiées." : garde ? "Brouillon gardé, pas encore publié." : "Aucune modification."}</span>
              )}
            </div>
            {article && !ancienne && (
              <button type="button" disabled={!modifie || envoi} onClick={garder} className={`${boutonSecondaire} !py-2.5 disabled:opacity-40`}>Garder en brouillon</button>
            )}
            <button
              type="submit"
              disabled={!publiable || envoi}
              className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
            >
              {envoi ? "Envoi…" : "Publier"}
            </button>
          </div>
        )}
        {article && !nouveau && modifiable && !ancienne && (
          <button type="button" disabled={envoi} onClick={supprimer} className="mb-6 text-sm font-medium text-red-700 underline dark:text-red-400">Supprimer l&apos;article</button>
        )}
      </form>
    </ErreursContexte.Provider>
    </FournisseurPhotos>
  );
}
