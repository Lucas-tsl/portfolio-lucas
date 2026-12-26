"use client";

// Pièces communes aux outils personnels : enregistrement, formulaire et liste de fiches.
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ExternalLink, Plus, Trash2, Undo2 } from "lucide-react";
import { Choix, Nombre, champ, etiquette } from "@/components/simulateur/champs";
import { Button } from "@/components/ui/button";
import { FICHES_MAX, lienSur, type AvecId, type Champ, type Valeur } from "@/lib/outils-perso/fiches";
import { moisDuRang, rang } from "@/lib/outils-perso/logement";
import type { IdOutil, ToutesDonnees } from "@/lib/outils-perso/outils";
import { carte } from "../graphiques";
import { discret, nomMois } from "./textes";
import { useEnregistrement, type EtatEnregistrement } from "./use-enregistrement";

const bouton = "min-h-11";

export function AlerteEnregistrement({ etat, message, reessayer }: { etat: EtatEnregistrement; message: string; reessayer: () => Promise<void> }) {
  if (etat !== "conflit" && etat !== "echec") return null;
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-600 bg-red-50 px-4 py-3 text-sm leading-6 text-red-950 dark:bg-red-950/40 dark:text-red-100">
      <p>
        {etat === "conflit"
          ? "Ces données ont été modifiées dans un autre onglet ou sur un autre appareil. Noter ce qui compte ici, puis recharger la page."
          : `L'enregistrement a échoué. ${message || "Vérifier la connexion, puis réessayer."}`}
      </p>
      {etat === "echec" && <Button variant="secondary" size="sm" className={bouton} onClick={() => void reessayer()}>Réessayer</Button>}
    </div>
  );
}

/** Données d'un outil, enregistrées à chaque modification, avec annulation */
export function useDonnees<K extends IdOutil>(outil: K, initial: ToutesDonnees[K] | undefined, vide: ToutesDonnees[K], version: number) {
  const [donnees, setDonnees] = useState(initial ?? vide);
  const [passe, setPasse] = useState<ToutesDonnees[K][]>([]);
  const dernier = useRef("");
  const envoi = useEnregistrement(outil, version);
  const { adopter, garder } = envoi;

  // Une autre page a enregistré pendant l'ouverture de celle-ci (Candidatures et Japon partagent leur liste)
  useEffect(() => {
    if (initial && adopter(version)) queueMicrotask(() => setDonnees(initial));
  }, [initial, version, adopter]);

  const ecrire = (suivant: ToutesDonnees[K]) => {
    setDonnees(suivant);
    garder(suivant);
  };
  return {
    donnees,
    /** `cle` : une saisie continue dans le même champ s'annule d'un seul coup */
    modifier: (suivant: ToutesDonnees[K], cle = "") => {
      if (!cle || cle !== dernier.current) setPasse((p) => [...p.slice(-29), donnees]);
      dernier.current = cle;
      ecrire(suivant);
    },
    annuler: () => {
      const avant = passe.at(-1);
      if (!avant) return;
      setPasse(passe.slice(0, -1));
      dernier.current = "";
      ecrire(avant);
    },
    peutAnnuler: passe.length > 0,
    envoi,
  };
}

export function BarreOutil({ outil }: { outil: Pick<ReturnType<typeof useDonnees>, "annuler" | "peutAnnuler" | "envoi"> }) {
  const { etat, message, reessayer } = outil.envoi;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="sm" className={bouton} disabled={!outil.peutAnnuler} onClick={outil.annuler}><Undo2 aria-hidden size={14} /> Annuler</Button>
        <span role="status" className={discret}>{etat === "encours" ? "Enregistrement…" : etat === "garde" ? "Enregistré." : "Enregistrement automatique."}</span>
      </div>
      <AlerteEnregistrement etat={etat} message={message} reessayer={reessayer} />
    </>
  );
}

function ChampTexte({ c, valeur, onChange }: { c: Champ; valeur: string; onChange: (v: string) => void }) {
  const id = useId();
  const lien = c.type === "lien" ? lienSur(valeur) : null;
  return (
    <div className={c.type === "note" ? "sm:col-span-full" : undefined}>
      <label htmlFor={id} className={etiquette}>{c.label}</label>
      {c.type === "note" ? (
        <textarea id={id} rows={3} maxLength={4000} className={`${champ} mt-1 py-2`} value={valeur} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type={c.type === "date" ? "date" : c.type === "heure" ? "time" : c.type === "lien" ? "url" : "text"} maxLength={c.type === "date" || c.type === "heure" ? undefined : c.type === "lien" ? 1000 : 200} className={`${champ} mt-1`} value={valeur} onChange={(e) => onChange(e.target.value)} />
      )}
      {lien && (
        <a href={lien} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-6 items-center gap-1 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400">
          Ouvrir l&apos;offre <ExternalLink aria-hidden size={14} /><span className="sr-only">(nouvel onglet)</span>
        </a>
      )}
    </div>
  );
}

/** Formulaire bâti à partir de la description des champs */
export function Formulaire<T extends object>({ champs, valeurs, aujourdhui, onChange }: { champs: readonly Champ[]; valeurs: T; aujourdhui: string; onChange: (cle: string, v: Valeur) => void }) {
  return (
    <div className="grid items-start gap-x-6 gap-y-4 sm:grid-cols-2">
      {champs.map((c) => {
        const v = (valeurs as Record<string, Valeur>)[c.cle];
        const changer = (n: Valeur) => onChange(c.cle, n);
        if (c.type === "nombre") return <Nombre key={c.cle} label={c.label} unite={c.unite} max={c.max} valeur={Number(v)} onChange={changer} />;
        if (c.type === "choix") return <Choix<string> key={c.cle} label={c.label} valeur={String(v)} options={(c.options ?? []).map(([a, b]): [string, string] => [a, b])} onChange={changer} />;
        if (c.type === "mois") {
          const ici = rang(aujourdhui.slice(0, 7));
          const mois = Array.from({ length: 49 }, (_, i) => moisDuRang(ici + 6 - i));
          if (v && !mois.includes(String(v))) mois.push(String(v));
          return <Choix<string> key={c.cle} label={c.label} valeur={String(v)} options={[["", "Choisir"], ...mois.map((m): [string, string] => [m, nomMois(m)])]} onChange={changer} />;
        }
        if (c.type === "case")
          return (
            <label key={c.cle} className={`${etiquette} flex min-h-11 items-center gap-3 self-end`}>
              <input type="checkbox" className="size-5 shrink-0 accent-emerald-700" checked={Boolean(v)} onChange={(e) => changer(e.target.checked)} />
              {c.label}
            </label>
          );
        return <ChampTexte key={c.cle} c={c} valeur={String(v)} onChange={changer} />;
      })}
    </div>
  );
}

const TONS = {
  neutre: "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
  bon: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  alerte: "bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200",
};
export type Ton = keyof typeof TONS;
export const Badge = ({ ton = "neutre", children }: { ton?: Ton; children: React.ReactNode }) => (
  <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${TONS[ton]}`}>{children}</span>
);

type Apercu = { titre: string; detail?: string; badge?: { texte: string; ton?: Ton } };

/** Liste de fiches repliables : on ajoute, on ouvre, on modifie sur place */
export function ListeFiches<T extends AvecId>({ fiches, champs, nouvelle, ajouter, vide, aujourdhui, apercu, entete, onChange }: {
  fiches: T[];
  champs: readonly Champ[] | ((f: T) => readonly Champ[]);
  nouvelle: () => object;
  /** Texte du bouton d'ajout */
  ajouter: string;
  vide: string;
  aujourdhui: string;
  apercu: (f: T) => Apercu;
  /** Contenu au-dessus du formulaire, une fois la fiche ouverte */
  entete?: (f: T) => React.ReactNode;
  /** `cle` regroupe une saisie continue pour l'annulation ; `f` est la fiche changée, ajoutée ou retirée */
  onChange: (changement: { type: "ajout" | "retrait" | "modif"; fiche: T; cle: string }) => void;
}) {
  const [ouverte, setOuverte] = useState("");
  const creer = () => {
    const fiche = { ...nouvelle(), id: `f-${Date.now().toString(36)}` } as T;
    onChange({ type: "ajout", fiche, cle: "" });
    setOuverte(fiche.id);
  };
  return (
    <div>
      <Button size="sm" className={bouton} disabled={fiches.length >= FICHES_MAX} onClick={creer}><Plus aria-hidden size={16} /> {ajouter}</Button>
      {fiches.length === 0 && <p className={`${discret} mt-3`}>{vide}</p>}
      <ul className="mt-3 space-y-2">
        {fiches.map((f) => {
          const a = apercu(f);
          const actif = ouverte === f.id;
          return (
            <li key={f.id} className={carte}>
              <button type="button" aria-expanded={actif} onClick={() => setOuverte(actif ? "" : f.id)} className="flex min-h-14 w-full items-center gap-3 rounded-xl px-4 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600">
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-semibold text-zinc-900 dark:text-zinc-100">{a.titre}</span>
                  {a.detail && <span className={`${discret} block break-words`}>{a.detail}</span>}
                </span>
                {a.badge && <Badge ton={a.badge.ton}>{a.badge.texte}</Badge>}
                <ChevronDown aria-hidden size={18} className={`shrink-0 text-zinc-500 transition-transform motion-reduce:transition-none ${actif ? "rotate-180" : ""}`} />
              </button>
              {actif && (
                <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
                  {entete?.(f)}
                  <Formulaire champs={typeof champs === "function" ? champs(f) : champs} valeurs={f} aujourdhui={aujourdhui} onChange={(cle, v) => onChange({ type: "modif", fiche: { ...f, [cle]: v }, cle: `${f.id}-${cle}` })} />
                  <Button variant="ghost" size="sm" className={`${bouton} mt-3`} onClick={() => onChange({ type: "retrait", fiche: f, cle: "" })}><Trash2 aria-hidden size={14} /> Supprimer</Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Applique à une liste le changement annoncé par ListeFiches */
export const appliquer = <T extends AvecId>(liste: T[], { type, fiche }: { type: "ajout" | "retrait" | "modif"; fiche: T }): T[] =>
  type === "ajout" ? [fiche, ...liste] : type === "retrait" ? liste.filter((x) => x.id !== fiche.id) : liste.map((x) => (x.id === fiche.id ? fiche : x));
