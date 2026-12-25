"use client";

import { LayoutDashboard, PenLine, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Editeur } from "@/app/admin/contenus/editeur";
import { contenusDePage, type ContenuDePage } from "@/lib/contenus/pages";
import type { Ouverture } from "@/lib/contenus/publication";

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
  const [ouvert, setOuvert] = useState(false);

  return (
    <>
      <nav
        aria-label="Outils de l'espace privé"
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 gap-1 whitespace-nowrap rounded-full border border-zinc-700 bg-zinc-950 p-1 shadow-xl print:hidden"
      >
        {contenus.length > 0 && (
          <button type="button" onClick={() => setOuvert(true)} className={`${bouton} bg-emerald-700 text-white hover:bg-emerald-600`}>
            <PenLine aria-hidden className="size-4" />
            Modifier cette page
          </button>
        )}
        {/* Balise a : la page privée se recharge entièrement, sans rien garder de la page publique */}
        <a href="/admin" className={`${bouton} text-zinc-200 hover:bg-zinc-800`}>
          <LayoutDashboard aria-hidden className="size-4" />
          Admin
        </a>
      </nav>
      {ouvert && <Panneau key={page} page={page} contenus={contenus} fermer={() => setOuvert(false)} />}
    </>
  );
}

function Panneau({ page, contenus, fermer }: { page: string; contenus: ContenuDePage[]; fermer: () => void }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const modifie = useRef(false);
  const [choix, setChoix] = useState(0);
  const [lu, setLu] = useState<Ouverture | { probleme: "reseau" } | null>(null);
  const contenu = contenus[choix];

  useEffect(() => {
    dialogue.current?.showModal();
    const racine = document.documentElement;
    const avant = racine.style.overflow;
    racine.style.overflow = "hidden";
    return () => {
      racine.style.overflow = avant;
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

  const element = contenu.type === "document" ? contenu.element : undefined;
  const affiche = element && lu && "depart" in lu ? (lu.depart[element.liste] as Record<string, unknown>[] | undefined)?.find((e) => e[element.cle] === element.valeur) : undefined;
  const titre = affiche
    ? String(affiche.title ?? affiche.name ?? contenu.titre)
    : lu && "titre" in lu ? lu.titre : contenu.titre;

  return (
    <dialog
      ref={dialogue}
      aria-labelledby="panneau-admin-titre"
      onCancel={(e) => {
        e.preventDefault();
        quitter();
      }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-white px-5 text-zinc-900 shadow-2xl backdrop:bg-zinc-950/40 sm:w-[40rem] sm:px-8 dark:bg-zinc-950 dark:text-zinc-100"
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
              onClick={() => i !== choix && abandonner() && setChoix(i)}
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
      {lu && "depart" in lu && (
        <Editeur
          key={`${type}-${nom}`}
          champs={lu.champs}
          depart={lu.depart}
          cible={lu.cible}
          brouillon={lu.brouillon}
          page={page}
          modifiable
          element={element}
          panneau={{ fermer, surModification }}
        />
      )}
    </dialog>
  );
}
