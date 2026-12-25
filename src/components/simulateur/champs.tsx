"use client";

// Champs communs au simulateur public et aux outils personnels de l'admin.
import { useId, useState } from "react";
import { lireNombre } from "@/lib/simulateur-logement";

export const euros = (n: number) => `${(Math.round(n) || 0).toLocaleString("fr-FR")}\u00a0€`;

export const champ =
  "min-h-11 w-full rounded-lg border border-zinc-400 bg-white px-3 text-base text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 aria-invalid:border-red-600 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100";
export const carte = "rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60";
export const etiquette = "text-sm text-zinc-700 dark:text-zinc-300";

export function Nombre({ label, unite = "€", valeur, max, onChange }: { label: string; unite?: string; valeur: number; max?: number; onChange: (n: number) => void }) {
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

export function Choix<T extends string | number>({ label, valeur, options, onChange }: { label: string; valeur: T; options: [T, string][]; onChange: (v: T) => void }) {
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
