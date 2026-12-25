"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { createContext, useContext, useId, useRef, useState } from "react";
import { BoutonPhoto, ChoixPhoto, type PhotoPosee } from "./photos";
import { flushSync } from "react-dom";
import { cleDeListe } from "@/lib/contenus/reperes";
import { estVide, modele, type Champ, type Erreur, type Valeurs } from "@/lib/contenus/champs";

/** Erreurs renvoyées par la dernière tentative de publication, par chemin (« projets.3.title ») */
export const ErreursContexte = createContext<Erreur[]>([]);

/** Sur le site : fait défiler la page jusqu'à l'élément qu'on ouvre dans le formulaire */
export const SuivreContexte = createContext<(chemin: string, valeur: string, rang: number) => void>(() => {});

// 16 px sur téléphone : en dessous, l'iPhone zoome dans la page à chaque champ touché
const saisie =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base leading-6 text-zinc-900 sm:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 aria-[invalid=true]:border-red-600 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";
const petitBouton =
  "rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100";
export const boutonSecondaire =
  "inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-800 hover:border-emerald-600 dark:border-zinc-700 dark:text-zinc-200";

type Props = { champs: Champ[]; valeurs: Valeurs; chemin?: string; onChange: (valeurs: Valeurs) => void };

export function Formulaire({ champs, valeurs, chemin = "", onChange }: Props) {
  return (
    <div className="space-y-5">
      {champs.map((champ) => (
        <UnChamp
          key={champ.nom}
          champ={champ}
          chemin={chemin + champ.nom}
          valeur={valeurs[champ.nom]}
          onChange={(v) => {
            const suite = { ...valeurs };
            // Un champ facultatif vidé disparaît : le site se comporte alors comme s'il n'avait jamais été rempli
            if (v === undefined) delete suite[champ.nom];
            else suite[champ.nom] = v;
            onChange(suite);
          }}
          // Une photo remplit d'un coup son adresse et ses dimensions
          onPhoto={(p) => onChange({ ...valeurs, ...Object.fromEntries(champs.filter((c) => c.nom in p).map((c) => [c.nom, p[c.nom as keyof PhotoPosee]])) })}
        />
      ))}
    </div>
  );
}

type PropsChamp = { champ: Champ; valeur: unknown; chemin: string; onChange: (v: unknown) => void; onPhoto: (photo: PhotoPosee) => void };

function UnChamp({ champ, valeur, chemin, onChange, onPhoto }: PropsChamp) {
  const id = useId();
  const erreurs = useContext(ErreursContexte);
  const zone = useRef<HTMLTextAreaElement>(null);
  if (champ.type === "liste") return <Liste champ={champ} valeur={(valeur as Valeurs[]) ?? []} chemin={chemin} onChange={onChange} />;
  if (champ.type === "objet") return <Objet champ={champ} valeur={valeur as Valeurs | undefined} chemin={chemin} onChange={onChange} />;

  const erreur = erreurs.find((e) => e.chemin === chemin)?.message;
  const commun = {
    id,
    "aria-invalid": erreur ? true : undefined,
    "aria-describedby": erreur || champ.aide ? `${id}-aide` : undefined,
    className: saisie,
  };
  const texteChange = (e: { target: { value: string } }) => onChange(e.target.value === "" && !champ.requis ? undefined : e.target.value);
  const texte = typeof valeur === "string" ? valeur : "";

  const inserer = (p: PhotoPosee) => {
    const ici = zone.current?.selectionStart ?? texte.length;
    const legende = "Décrire la photo";
    const debut = `${texte.slice(0, ici).trimEnd()}\n\n![`.trimStart();
    flushSync(() => onChange(`${debut}${legende}](${p.src})\n\n${texte.slice(ici).trimStart()}`));
    // La description est sélectionnée : il n'y a plus qu'à l'écrire
    zone.current?.focus();
    zone.current?.setSelectionRange(debut.length, debut.length + legende.length);
  };

  if (champ.type === "case") {
    return (
      <div>
        <label htmlFor={id} className="flex items-center gap-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
          <input id={id} type="checkbox" checked={valeur === true} onChange={(e) => onChange(e.target.checked)} aria-describedby={commun["aria-describedby"]} className="size-4 accent-emerald-700" />
          {champ.label}
        </label>
        <Aide id={id} erreur={erreur} aide={champ.aide} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          {champ.label}
          {!champ.requis && <span className="font-normal text-zinc-600 dark:text-zinc-400"> (facultatif)</span>}
        </label>
        {(champ.type === "texte" || champ.type === "long") && champ.max && (
          <span className={`text-xs tabular-nums ${texte.length > champ.max ? "font-semibold text-red-700 dark:text-red-400" : "text-zinc-600 dark:text-zinc-400"}`}>
            {texte.length} / {champ.max}
          </span>
        )}
      </div>
      {champ.type === "texte" && champ.photo && <ChoixPhoto src={texte} onPhoto={onPhoto} />}
      {champ.type === "long" && champ.markdown && <div className="mb-2 flex flex-wrap items-center gap-3"><BoutonPhoto label="Ajouter une photo" onPhoto={inserer} /></div>}
      {champ.type === "texte" && <input {...commun} type={champ.format === "date" ? "date" : "text"} value={texte} onChange={texteChange} />}
      {champ.type === "long" && <textarea ref={zone} {...commun} rows={champ.nom === "corps" ? 28 : Math.min(9, Math.max(2, Math.ceil(texte.length / 85)))} value={texte} onChange={texteChange} />}
      {champ.type === "nombre" && (
        <input {...commun} type="number" min={0} value={typeof valeur === "number" ? valeur : ""} onChange={(e) => onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)} />
      )}
      {champ.type === "choix" && (
        <select {...commun} value={texte} onChange={(e) => onChange(e.target.value)}>
          {champ.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
      {champ.type === "lignes" && <Lignes commun={commun} valeur={Array.isArray(valeur) ? (valeur as string[]) : []} onChange={onChange} />}
      <Aide id={id} erreur={erreur} aide={champ.aide} />
    </div>
  );
}

function Aide({ id, erreur, aide }: { id: string; erreur?: string; aide?: string }) {
  if (!erreur && !aide) return null;
  return (
    <p id={`${id}-aide`} className={`mt-1 text-xs leading-5 ${erreur ? "font-medium text-red-700 dark:text-red-400" : "text-zinc-600 dark:text-zinc-400"}`}>
      {erreur ?? aide}
    </p>
  );
}

function Lignes({ commun, valeur, onChange }: { commun: React.TextareaHTMLAttributes<HTMLTextAreaElement>; valeur: string[]; onChange: (v: string[]) => void }) {
  const rangs = valeur.reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 85)), 1);
  return <textarea {...commun} rows={Math.min(16, Math.max(3, rangs))} value={valeur.join("\n")} onChange={(e) => onChange(e.target.value ? e.target.value.split("\n") : [])} />;
}

const cadre = "rounded-xl border border-zinc-200 dark:border-zinc-800";
const legende = "titre text-base text-zinc-900 dark:text-zinc-100";

function Objet({ champ, valeur, chemin, onChange }: { champ: Extract<Champ, { type: "objet" }>; valeur?: Valeurs; chemin: string; onChange: (v: unknown) => void }) {
  return (
    <fieldset className={`${cadre} p-4`}>
      <legend className={`${legende} px-1`}>{champ.label}</legend>
      {champ.aide && <p className="mb-4 text-xs text-zinc-600 dark:text-zinc-400">{champ.aide}</p>}
      {valeur || champ.requis ? (
        <>
          <Formulaire champs={champ.champs} valeurs={valeur ?? {}} chemin={`${chemin}.`} onChange={onChange} />
          {!champ.requis && (
            <button type="button" onClick={() => onChange(undefined)} className={`${boutonSecondaire} mt-4`}>
              <Trash2 aria-hidden className="size-4" />
              Retirer « {champ.label} »
            </button>
          )}
        </>
      ) : (
        <button type="button" onClick={() => onChange(modele(champ.champs))} className={boutonSecondaire}>
          <Plus aria-hidden className="size-4" />
          Ajouter
        </button>
      )}
    </fieldset>
  );
}

let prochaineCle = 0;
const nouvelleCle = () => ++prochaineCle;

function Liste({ champ, valeur, chemin, onChange }: { champ: Extract<Champ, { type: "liste" }>; valeur: Valeurs[]; chemin: string; onChange: (v: unknown) => void }) {
  // Clés stables : un élément déplacé garde son état ouvert ou fermé
  const [cles, setCles] = useState(() => valeur.map(nouvelleCle));
  const [ouverts, setOuverts] = useState<ReadonlySet<number>>(new Set());
  const [recherche, setRecherche] = useState("");
  const erreurs = useContext(ErreursContexte);
  const suivre = useContext(SuivreContexte);
  const erreurListe = erreurs.find((e) => e.chemin === chemin)?.message;

  const nom = (element: Valeurs) => (estVide(element[champ.titre]) ? `Sans nom` : String(element[champ.titre]));
  const deplacer = (i: number, vers: number) => {
    const echanger = <T,>(liste: T[]) => liste.map((v, k) => (k === i ? liste[vers] : k === vers ? liste[i] : v));
    setCles(echanger(cles));
    onChange(echanger(valeur));
  };
  const retirer = (i: number) => {
    if (!window.confirm(`Retirer « ${nom(valeur[i])} » ? Le site ne change qu'après la publication.`)) return;
    setCles(cles.filter((_, k) => k !== i));
    onChange(valeur.filter((_, k) => k !== i));
  };
  // Le plus récent en tête, comme sur le site
  const ajouter = () => {
    const cle = nouvelleCle();
    setCles([cle, ...cles]);
    setOuverts(new Set([...ouverts, cle]));
    setRecherche("");
    onChange([modele(champ.champs), ...valeur]);
  };
  const cherche = recherche.trim().toLowerCase();

  return (
    <section aria-label={champ.label}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h3 className={legende}>
          {champ.label} <span className="font-sans text-sm font-normal text-zinc-600 dark:text-zinc-400">{valeur.length}</span>
        </h3>
        <div className="flex flex-wrap gap-2">
          {valeur.length > 12 && (
            <input type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher" aria-label={`Rechercher dans ${champ.label}`} className={`${saisie} !w-48 !py-1.5`} />
          )}
          <button type="button" onClick={ajouter} className={boutonSecondaire}>
            <Plus aria-hidden className="size-4" />
            Ajouter : {champ.element}
          </button>
        </div>
      </div>
      {erreurListe && <p className="mb-3 text-xs font-medium text-red-700 dark:text-red-400">{erreurListe}</p>}
      <ul className="space-y-2">
        {valeur.map((element, i) => {
          if (cherche && !nom(element).toLowerCase().includes(cherche)) return null;
          const cle = cles[i];
          const ici = `${chemin}.${i}.`;
          const fautif = erreurs.some((e) => e.chemin.startsWith(ici));
          const ouvert = ouverts.has(cle);
          return (
            <li key={cle} className={`${cadre} bg-white dark:bg-zinc-900 ${fautif ? "!border-red-600" : ""}`}>
              <div className="flex items-center gap-1 pr-2">
                <button
                  type="button"
                  aria-expanded={ouvert}
                  onClick={() => {
                    const suite = new Set(ouverts);
                    if (ouvert) suite.delete(cle);
                    else {
                      suite.add(cle);
                      suivre(chemin, String(element[cleDeListe(champ)] ?? ""), i);
                    }
                    setOuverts(suite);
                  }}
                  className="min-w-0 flex-1 rounded-xl px-4 py-3 text-left text-sm font-medium text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-zinc-100"
                >
                  <span className="line-clamp-1">{nom(element)}</span>
                  {fautif && <span className="text-xs text-red-700 dark:text-red-400">À corriger</span>}
                </button>
                {!cherche && (
                  <>
                    <button type="button" disabled={i === 0} onClick={() => deplacer(i, i - 1)} aria-label={`Monter ${nom(element)}`} className={petitBouton}>
                      <ArrowUp aria-hidden className="size-4" />
                    </button>
                    <button type="button" disabled={i === valeur.length - 1} onClick={() => deplacer(i, i + 1)} aria-label={`Descendre ${nom(element)}`} className={petitBouton}>
                      <ArrowDown aria-hidden className="size-4" />
                    </button>
                  </>
                )}
                <button type="button" onClick={() => retirer(i)} aria-label={`Retirer ${nom(element)}`} className={petitBouton}>
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
              {ouvert && (
                <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
                  <Formulaire champs={champ.champs} valeurs={element} chemin={ici} onChange={(v) => onChange(valeur.map((e, k) => (k === i ? v : e)))} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
