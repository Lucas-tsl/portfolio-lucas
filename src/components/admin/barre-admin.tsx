"use client";

import { Eye, EyeOff, LayoutDashboard, PenLine, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Editeur } from "@/app/admin/contenus/editeur";
import { SuivreContexte } from "@/app/admin/contenus/formulaire";
import { documentParId } from "@/lib/contenus/documents";
import { contenusDePage, type ContenuDePage } from "@/lib/contenus/pages";
import type { Ouverture } from "@/lib/contenus/publication";
import { repereDe, trouver, type Cible } from "@/lib/contenus/reperes";
import { Stylos, defilerVers } from "./stylos";

/** Choix gardé d'une visite à l'autre : voir son site sans les stylos */
const STYLOS_CACHES = "lt-stylos-caches";
const lireCaches = () => {
  try {
    return localStorage.getItem(STYLOS_CACHES) === "1";
  } catch {
    return false;
  }
};

const PROBLEMES: Record<string, string> = {
  session: "La session a expiré. Se reconnecter depuis l'admin.",
  cle: "La clé GitHub n'est pas configurée dans Cloudflare.",
  github: "GitHub ne répond pas ou refuse la clé. Réessayer dans un instant.",
  absent: "Ce contenu est introuvable sur GitHub.",
  reseau: "Pas de réponse du serveur. Vérifier la connexion, puis réessayer.",
};

const bouton = "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500";

export function BarreAdmin({ page }: { page: string }) {
  const contenus = contenusDePage(page);
  // Ce que montre le panneau : toute la page, ou l'élément d'un stylo
  const [ouvert, setOuvert] = useState<{ contenus: ContenuDePage[]; repere: string | null } | null>(null);
  const [caches, setCaches] = useState(lireCaches);
  const basculer = () => {
    setCaches(!caches);
    try {
      localStorage.setItem(STYLOS_CACHES, caches ? "0" : "1");
    } catch {
      // Stockage bloqué : le choix vaut pour cette page
    }
  };
  const choisir = (cible: Cible) =>
    setOuvert({
      contenus: [cible.type === "article" ? { type: "article", nom: cible.nom, titre: "Article" } : { type: "document", nom: cible.nom, titre: documentParId(cible.nom)?.titre ?? "", pas: cible.pas }],
      repere: repereDe(cible),
    });

  return (
    <>
      <nav
        aria-label="Outils de l'espace privé"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 gap-1 whitespace-nowrap rounded-full border border-zinc-700 bg-zinc-950 p-1 shadow-xl print:hidden"
      >
        {contenus.length > 0 && (
          <button type="button" onClick={() => setOuvert({ contenus, repere: null })} className={`${bouton} bg-emerald-700 text-white hover:bg-emerald-600`}>
            <PenLine aria-hidden className="size-4" />
            Modifier cette page
          </button>
        )}
        <button
          type="button"
          onClick={basculer}
          aria-pressed={!caches}
          aria-label="Stylos sur la page"
          title={caches ? "Montrer les stylos" : "Cacher les stylos"}
          className={`${bouton} text-zinc-200 hover:bg-zinc-800`}
        >
          {caches ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
        {/* Balise a : la page privée se recharge entièrement, sans rien garder de la page publique */}
        <a href="/admin" className={`${bouton} text-zinc-200 hover:bg-zinc-800`}>
          <LayoutDashboard aria-hidden className="size-4" />
          Admin
        </a>
      </nav>
      <Stylos visibles={!caches} actif={ouvert?.repere ?? null} choisir={choisir} />
      {ouvert && <Panneau key={page} page={page} contenus={ouvert.contenus} repere={ouvert.repere} fermer={() => setOuvert(null)} />}
    </>
  );
}

function Panneau({ page, contenus, repere, fermer }: { page: string; contenus: ContenuDePage[]; repere: string | null; fermer: () => void }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const modifie = useRef(false);
  const [choix, setChoix] = useState(0);
  const [lu, setLu] = useState<Ouverture | { probleme: "reseau" } | null>(null);
  // Ouvert par un stylo, puis « Tout voir » : le document entier
  const [entier, setEntier] = useState(false);
  const contenu = contenus[choix];

  useEffect(() => {
    const retour = document.activeElement as HTMLElement | null;
    dialogue.current?.showModal();
    const racine = document.documentElement;
    const avant = racine.style.overflow;
    racine.style.overflow = "hidden";
    return () => {
      racine.style.overflow = avant;
      retour?.focus({ preventScroll: true });
    };
  }, []);

  const { type, nom } = contenu;
  useEffect(() => {
    const annulation = new AbortController();
    setLu(null);
    fetch(`/api/admin/contenu?${new URLSearchParams({ type, nom })}`, { cache: "no-store", signal: annulation.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Ouverture>) : Promise.reject(new Error(String(r.status)))))
      .then(setLu)
      .catch(() => !annulation.signal.aborted && setLu({ probleme: "reseau" }));
    return () => annulation.abort();
  }, [type, nom]);

  const surModification = useCallback((m: boolean) => {
    modifie.current = m;
  }, []);
  const abandonner = () => !modifie.current || window.confirm("Fermer sans publier ? Les modifications seront perdues.");
  const quitter = () => abandonner() && fermer();

  // La page suit : on voit derrière le panneau ce qu'on modifie
  const suivre = useCallback((chemin: string, valeur: string, rang: number) => {
    if (/\.\d+(\.|$)/.test(chemin)) return;
    const champs = chemin.split(".");
    defilerVers(repereDe({ type: "document", nom, pas: [...champs.slice(0, -1), [champs.at(-1)!, valeur, rang]] }), true);
  }, [nom]);

  const pas = contenu.type === "document" && !entier ? contenu.pas : undefined;
  const endroit = pas && lu && "depart" in lu ? trouver(lu.champs, lu.depart, pas) : undefined;
  const titre = endroit ? endroit.titre : lu && "titre" in lu ? lu.titre : contenu.titre;

  return (
    <dialog
      ref={dialogue}
      aria-labelledby="panneau-admin-titre"
      onCancel={(e) => {
        e.preventDefault();
        quitter();
      }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-white px-5 text-zinc-900 shadow-2xl backdrop:bg-zinc-950/25 sm:w-[40rem] sm:px-8 dark:bg-zinc-950 dark:text-zinc-100"
    >
      <header className="sticky top-0 z-20 -mx-5 flex items-center justify-between gap-4 border-b border-zinc-200 bg-white px-5 py-4 sm:-mx-8 sm:px-8 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 id="panneau-admin-titre" className="titre min-w-0 text-lg leading-tight">{titre}</h2>
        <button type="button" onClick={quitter} aria-label="Fermer" className="shrink-0 rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800">
          <X aria-hidden className="size-5" />
        </button>
      </header>
      {contenus.length > 1 && (
        <div role="group" aria-label="Partie à modifier" className="mt-5 flex flex-wrap gap-2">
          {contenus.map((c, i) => (
            <button
              key={c.nom}
              type="button"
              aria-pressed={i === choix}
              onClick={() => {
                if (i === choix || !abandonner()) return;
                setChoix(i);
                defilerVers(c.nom);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${i === choix ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900" : "border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"}`}
            >
              {c.titre}
            </button>
          ))}
        </div>
      )}
      {!lu && <p role="status" className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">Chargement…</p>}
      {lu && "probleme" in lu && (
        <p role="alert" className="mt-6 text-sm leading-6 text-red-700 dark:text-red-400">
          {PROBLEMES[lu.probleme]}{" "}
          <a href="/admin" className="font-medium underline">Ouvrir l&apos;admin</a>
        </p>
      )}
      {endroit === null && (
        <p role="status" className="mt-6 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          Cet élément a changé depuis la mise en ligne de cette page. Voici tout le contenu, dans sa dernière version.
        </p>
      )}
      {repere && endroit && (
        <button type="button" onClick={() => abandonner() && setEntier(true)} className="mt-5 text-sm font-medium text-emerald-800 underline underline-offset-4 dark:text-emerald-400">
          Tout voir : {contenu.titre}
        </button>
      )}
      {lu && "depart" in lu && (
        <SuivreContexte.Provider value={suivre}>
        <Editeur
          key={`${type}-${nom}-${entier}`}
          champs={lu.champs}
          depart={lu.depart}
          cible={lu.cible}
          brouillon={lu.brouillon}
          page={page}
          modifiable
          endroit={endroit ?? undefined}
          panneau={{ fermer, surModification }}
        />
        </SuivreContexte.Provider>
      )}
    </dialog>
  );
}
