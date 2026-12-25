"use client";

import { useEffect, useRef, useState } from "react";
import { FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAMPS_PAIE, type Paie } from "@/lib/outils-perso/contrat";
import { lireBulletins, type ClePaie, type FicheLue } from "@/lib/outils-perso/fiche-pdf";
import { carte } from "../../graphiques";
import { Badge, Formulaire } from "../commun";
import { discret, h2, nomMois } from "../textes";
import { ErreurPdf, lirePages, type Echec } from "./lire-pdf";

type ARelire = { cle: string; fichier: string; lue: FicheLue; valeurs: Omit<Paie, "id"> };

const ECHECS: Record<Echec | "vide", string> = {
  taille: "fichier trop lourd (15 Mo au plus).",
  motdepasse: "protégé par un mot de passe. En enregistrer une copie sans mot de passe, puis réessayer.",
  scan: "c'est une image, sans texte à lire. Recopier les montants avec « Ajouter une fiche de paie ».",
  illisible: "ce fichier n'a pas pu être ouvert comme un PDF.",
  vide: "aucun montant de fiche de paie reconnu. Recopier les montants avec « Ajouter une fiche de paie ».",
};
const LUS = CHAMPS_PAIE.filter((c) => c.cle !== "note") as ((typeof CHAMPS_PAIE)[number] & { cle: ClePaie })[];
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function ImportPdf({ fiches, aujourdhui, entete, garder }: {
  fiches: Paie[];
  aujourdhui: string;
  entete: (f: Paie) => React.ReactNode;
  garder: (f: Paie) => void;
}) {
  const choix = useRef<HTMLInputElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const [lecture, setLecture] = useState(false);
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [liste, setListe] = useState<ARelire[]>([]);
  const [annonce, setAnnonce] = useState("");

  const lire = async (fichiers: File[]) => {
    setLecture(true);
    setErreurs([]);
    setAnnonce("");
    const rates: string[] = [];
    const lues: ARelire[] = [];
    for (const fichier of fichiers) {
      try {
        const bulletins = lireBulletins(await lirePages(fichier));
        if (!bulletins.length) rates.push(`${fichier.name} : ${ECHECS.vide}`);
        for (const lue of bulletins) {
          const ancienne = fiches.find((f) => f.mois && f.mois === lue.valeurs.mois);
          // Une fiche déjà saisie garde ses notes et ce que le PDF ne donne pas
          const valeurs = ancienne ? { ...ancienne, ...Object.fromEntries(LUS.filter((c) => lue.sources[c.cle] !== undefined).map((c) => [c.cle, lue.valeurs[c.cle]])) } : lue.valeurs;
          lues.push({ cle: crypto.randomUUID(), fichier: fichier.name, lue, valeurs });
        }
      } catch (e) {
        rates.push(`${fichier.name} : ${ECHECS[e instanceof ErreurPdf ? e.echec : "illisible"]}`);
      }
    }
    setListe((l) => [...l, ...lues]);
    setErreurs(rates);
    setLecture(false);
  };
  const retirer = (cle: string, message: string) => {
    setListe((l) => l.filter((x) => x.cle !== cle));
    setAnnonce(message);
  };

  const actuelle = liste[0];
  const cleActuelle = actuelle?.cle;
  useEffect(() => {
    if (cleActuelle) titre.current?.focus();
  }, [cleActuelle]);
  const existante = actuelle && fiches.find((f) => f.mois && f.mois === actuelle.valeurs.mois);
  const fiche: Paie | undefined = actuelle && { ...actuelle.valeurs, id: existante?.id ?? `p-${actuelle.cle.slice(0, 30)}` };
  const manquants = actuelle ? LUS.filter((c) => actuelle.lue.sources[c.cle] === undefined) : [];

  return (
    <div>
      <input
        ref={choix}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        hidden
        aria-label="Fiches de paie en PDF"
        onChange={(e) => {
          const fichiers = [...(e.target.files ?? [])];
          e.target.value = "";
          if (fichiers.length) void lire(fichiers);
        }}
      />
      <Button variant="secondary" size="sm" className="min-h-11" disabled={lecture} onClick={() => choix.current?.click()}>
        <FileUp aria-hidden size={16} /> {lecture ? "Lecture…" : "Lire des fiches en PDF"}
      </Button>
      <p className={`${discret} mt-2`}>Les PDF sont lus dans ce navigateur : ils ne sont ni envoyés ni conservés.</p>
      <p role="status" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{annonce}</p>
      {erreurs.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 rounded-lg border border-amber-600 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
          {erreurs.map((e) => <li key={e} className="break-words">{e}</li>)}
        </ul>
      )}
      {actuelle && fiche && (
        <section aria-labelledby="relecture" className={`${carte} mt-4 p-4 sm:p-5`}>
          <h2 id="relecture" ref={titre} tabIndex={-1} className={`${h2} focus:outline-none`}>À relire : {nomMois(fiche.mois)}</h2>
          <p className={`${discret} mt-1 break-words`}>{actuelle.fichier}{liste.length > 1 && `, encore ${liste.length - 1} après celle-ci`}. Rien n&apos;est enregistré pour l&apos;instant.</p>

          <h3 className="mt-5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Lu dans le PDF</h3>
          <dl className="mt-2 divide-y divide-zinc-200 text-sm leading-6 dark:divide-zinc-800">
            {LUS.filter((c) => actuelle.lue.sources[c.cle] !== undefined).map((c) => (
              <div key={c.cle} className="grid gap-x-4 py-1.5 sm:grid-cols-[14rem_minmax(0,1fr)]">
                <dt className="text-zinc-600 dark:text-zinc-400">{c.label}</dt>
                <dd className="break-words text-zinc-900 dark:text-zinc-100">
                  {majuscule(actuelle.lue.sources[c.cle]!)} {actuelle.lue.douteux.includes(c.cle) && <Badge ton="alerte">À comparer au PDF</Badge>}
                </dd>
              </div>
            ))}
          </dl>
          {manquants.length > 0 && <p className={`${discret} mt-2`}>Pas trouvé, à compléter si la fiche l&apos;indique : {manquants.map((c) => c.label.toLowerCase()).join(", ")}.</p>}
          {actuelle.lue.absence && <p className="mt-2 text-sm leading-6 text-amber-800 dark:text-amber-300">Une absence apparaît sur la fiche : retirer ces heures des heures payées.</p>}

          <div className="my-5"><Formulaire champs={CHAMPS_PAIE} valeurs={fiche} aujourdhui={aujourdhui} onChange={(cle, v) => setListe((l) => l.map((x) => (x.cle === actuelle.cle ? { ...x, valeurs: { ...x.valeurs, [cle]: v } } : x)))} /></div>
          {entete(fiche)}
          {existante && <p className="mb-3 text-sm leading-6 text-amber-800 dark:text-amber-300">Une fiche existe déjà pour ce mois : elle sera remplacée.</p>}
          <div className="flex flex-wrap gap-3">
            <Button size="sm" className="min-h-11" disabled={!fiche.mois} onClick={() => { garder(fiche); retirer(actuelle.cle, `Fiche ajoutée : ${nomMois(fiche.mois)}.`); }}>
              {existante ? "Remplacer la fiche" : "Enregistrer la fiche"}
            </Button>
            <Button variant="ghost" size="sm" className="min-h-11" onClick={() => retirer(actuelle.cle, "Fiche ignorée.")}>Ignorer</Button>
          </div>
        </section>
      )}
    </div>
  );
}
