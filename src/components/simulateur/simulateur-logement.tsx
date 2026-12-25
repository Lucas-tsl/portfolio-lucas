"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  EXEMPLE,
  LOGEMENTS_MAX,
  lireNombre,
  lireSauvegarde,
  loyerDegressif,
  simuler,
  type Etat,
  type Logement,
  type Mode,
  type Situation,
  type Zone,
} from "@/lib/simulateur-logement";

const CLE = "simulateur-logement";
const euros = (n: number) => `${(Math.round(n) || 0).toLocaleString("fr-FR")}\u00a0€`;

const champ =
  "min-h-11 w-full rounded-lg border border-zinc-400 bg-white px-3 text-base text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 aria-invalid:border-red-600 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100";
const carte = "rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60";
const etiquette = "text-sm text-zinc-700 dark:text-zinc-300";

function Nombre({ label, unite = "€", valeur, max, onChange }: { label: string; unite?: string; valeur: number; max?: number; onChange: (n: number) => void }) {
  const id = useId();
  // Texte en cours de saisie : gardé tel quel (« 12, »), le calcul n'utilise que les valeurs valables
  const [texte, setTexte] = useState<string | null>(null);
  const invalide = texte !== null && lireNombre(texte, max) === null;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-3">
      <label htmlFor={id} className={etiquette}>
        {label} ({unite})
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        className={`${champ} text-right tabular-nums`}
        aria-invalid={invalide || undefined}
        value={texte ?? String(valeur).replace(".", ",")}
        onChange={(e) => {
          setTexte(e.target.value);
          const n = lireNombre(e.target.value, max);
          if (n !== null) onChange(n);
        }}
        onBlur={() => setTexte(null)}
      />
    </div>
  );
}

function Choix<T extends string | number>({ label, valeur, options, onChange }: { label: string; valeur: T; options: [T, string][]; onChange: (v: T) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={etiquette}>{label}</label>
      <select id={id} className={`${champ} mt-1`} value={valeur} onChange={(e) => onChange(options.find(([v]) => String(v) === e.target.value)![0])}>
        {options.map(([v, texte]) => <option key={v} value={v}>{texte}</option>)}
      </select>
    </div>
  );
}

export function SimulateurLogement() {
  const [etat, setEtat] = useState<Etat>(EXEMPLE);
  const [pret, setPret] = useState(false);
  const compteur = useRef(0);

  // La page est statique : la sauvegarde du navigateur est lue après l'affichage de l'exemple
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const sauvegarde = lireSauvegarde(localStorage.getItem(CLE));
        if (sauvegarde) setEtat(sauvegarde);
      } catch { /* stockage indisponible : l'exemple reste affiché */ }
      setPret(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const modifier = (suivant: Etat) => {
    setEtat(suivant);
    try { localStorage.setItem(CLE, JSON.stringify(suivant)); } catch { /* stockage indisponible */ }
  };
  const { situation, logements } = etat;
  const surSituation = (m: Partial<Situation>) => modifier({ ...etat, situation: { ...situation, ...m } });
  const surLogement = (id: string, m: Partial<Logement>) =>
    modifier({ ...etat, logements: logements.map((l) => (l.id === id ? { ...l, ...m } : l)) });
  const ajouter = () =>
    modifier({ ...etat, logements: [...logements, { ...EXEMPLE.logements[1], id: `n${Date.now()}-${compteur.current++}`, nom: "Autre logement" }] });
  const effacer = () => {
    setEtat(EXEMPLE);
    try { localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
  };

  const resultats = logements.map((l) => ({ l, r: simuler(l, situation) }));
  const meilleur = resultats.reduce((a, b) => (b.r.reste > a.r.reste ? b : a));
  const max = Math.max(1, ...resultats.map((x) => x.r.reste));

  return (
    <div className="mt-10">
      <section aria-labelledby="sim-resultat" className={`${carte} sm:p-8`}>
        <h2 id="sim-resultat" className="titre titre-section text-zinc-900 dark:text-zinc-100" aria-live="polite">
          «&nbsp;{meilleur.l.nom || "Sans nom"}&nbsp;» laisse le plus&nbsp;: {euros(meilleur.r.reste)} par mois
        </h2>
        <ul className="mt-6 divide-y divide-zinc-200 dark:divide-zinc-800">
          {resultats.map(({ l, r }) => (
            <li key={l.id} className="py-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="min-w-0 break-words font-semibold text-zinc-900 dark:text-zinc-100">{l.nom || "Sans nom"}</span>
                <span className="shrink-0 text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">{euros(r.reste)}</span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded bg-zinc-100 dark:bg-zinc-800" aria-hidden="true">
                <div
                  className={`h-full rounded-r transition-[width] motion-reduce:transition-none ${l.id === meilleur.l.id ? "bg-emerald-600" : "bg-zinc-400 dark:bg-zinc-500"}`}
                  style={{ width: `${Math.max(0, (r.reste / max) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Votre part du logement&nbsp;: {euros(r.logement)}. Aide au logement{l.mode === "couple" ? " du foyer" : ""}&nbsp;: {euros(r.aide)}. Prime d&apos;activité&nbsp;: {euros(r.prime)}.
                {l.frais > 0 && <> Frais d&apos;entrée&nbsp;: {euros(l.frais)}.</>} Reste sans aucune aide&nbsp;: {euros(r.resteSansAide)}.
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Reste par mois après logement et dépenses courantes, hors frais d&apos;entrée. Les chiffres affichés à l&apos;ouverture sont un exemple.
        </p>
      </section>

      <fieldset disabled={!pret} className="mt-10 min-w-0">
        <legend className="titre titre-section text-zinc-900 dark:text-zinc-100">Votre situation</legend>
        <div className={`${carte} mt-4 grid gap-x-10 gap-y-4 md:grid-cols-2`}>
          <Choix<Zone>
            label="Où cherchez-vous ?"
            valeur={situation.zone}
            options={[[1, "Paris et son agglomération"], [2, "Agglomération de plus de 100 000 habitants, Corse"], [3, "Autre commune de métropole"]]}
            onChange={(zone) => surSituation({ zone })}
          />
          <Choix<string>
            label="Votre contrat"
            valeur={situation.apprenti ? "apprenti" : "salarie"}
            options={[["apprenti", "Contrat d'apprentissage"], ["salarie", "Salarié"]]}
            onChange={(v) => surSituation({ apprenti: v === "apprenti" })}
          />
          <Nombre label="Votre salaire net" valeur={situation.salaire} onChange={(salaire) => surSituation({ salaire })} />
          <Nombre label="Courses, transport, loisirs, abonnements" valeur={situation.depenses} onChange={(depenses) => surSituation({ depenses })} />
          <Nombre label="Salaire net de votre conjoint" valeur={situation.salaireConjoint} onChange={(salaireConjoint) => surSituation({ salaireConjoint })} />
          <Nombre label="Mois travaillés par votre conjoint sur les 12 derniers" unite="mois" max={12} valeur={situation.moisConjoint} onChange={(moisConjoint) => surSituation({ moisConjoint })} />
        </div>
      </fieldset>

      <fieldset disabled={!pret} className="mt-10 min-w-0">
        <legend className="titre titre-section text-zinc-900 dark:text-zinc-100">Les logements à comparer</legend>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {logements.map((l) => {
            const limite = loyerDegressif(l, situation.zone);
            return (
              <div key={l.id} role="group" aria-label={l.nom || "Sans nom"} className={`${carte} grid content-start gap-3`}>
                <label className={etiquette}>
                  Nom
                  <input className={`${champ} mt-1`} maxLength={40} value={l.nom} onChange={(e) => surLogement(l.id, { nom: e.target.value })} />
                </label>
                <Choix<Mode>
                  label="Vous y vivez"
                  valeur={l.mode}
                  options={[["seul", "Seul"], ["couple", "En couple"], ["coloc", "En colocation"]]}
                  onChange={(mode) => surLogement(l.id, { mode, part: mode === "couple" ? 50 : 100 })}
                />
                <Nombre label="Loyer hors charges" valeur={l.loyer} onChange={(loyer) => surLogement(l.id, { loyer })} />
                <Nombre label="Charges" valeur={l.charges} onChange={(charges) => surLogement(l.id, { charges })} />
                <Nombre label="Énergie, internet, assurance" valeur={l.factures} onChange={(factures) => surLogement(l.id, { factures })} />
                <Nombre label="Part que vous payez" unite="%" max={100} valeur={l.part} onChange={(part) => surLogement(l.id, { part })} />
                <Nombre label="Agence et déménagement" valeur={l.frais} onChange={(frais) => surLogement(l.id, { frais })} />
                {l.mode === "coloc" && <p className="text-sm text-zinc-600 dark:text-zinc-400">Indiquez votre part du loyer et des charges.</p>}
                {l.loyer > limite && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Au-dessus de {euros(limite)} hors charges, l&apos;aide au logement diminue.</p>
                )}
                {logements.length > 1 && (
                  <Button variant="ghost" size="sm" className="min-h-11 justify-self-start" aria-label={`Supprimer ${l.nom || "ce logement"}`} onClick={() => modifier({ ...etat, logements: logements.filter((x) => x.id !== l.id) })}>
                    <Trash2 size={14} aria-hidden="true" /> Supprimer
                  </Button>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {logements.length < LOGEMENTS_MAX && (
            <Button onClick={ajouter}><Plus size={16} aria-hidden="true" /> Ajouter un logement</Button>
          )}
          <Button variant="secondary" onClick={effacer}><RotateCcw size={16} aria-hidden="true" /> Effacer mes données</Button>
        </div>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          Vos chiffres restent dans ce navigateur. Rien n&apos;est envoyé.
        </p>
      </fieldset>
    </div>
  );
}
