"use client";

// Une série à l'écran : photo ou texte, questions, puis correction.
import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import type { Serie } from "@/lib/outils-perso/toeic";
import { carte } from "@/app/admin/graphiques";
import { discret } from "@/app/admin/outils/textes";

export type Reponses = Record<string, number | undefined>;
/** Revenir en haut de l'outil, sous l'en-tête du site */
export const versLeHaut = () => document.getElementById("toeic")?.scrollIntoView({ block: "start" });
export const cleDe = (s: Serie, i: number) => `${s.id}-${i}`;
export const nomDuree = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const PERSONNES: Record<string, string> = { W: "Femme", M: "Homme" };

/** Compte à rebours fondé sur l'heure : juste même si l'onglet passe en arrière-plan. À monter avec une `key` par décompte. */
export function Decompte({ secondes, onFin, children }: { secondes: number; onFin: () => void; children: (reste: number) => React.ReactNode }) {
  const [reste, setReste] = useState(secondes);
  const fin = useRef(onFin);
  useEffect(() => { fin.current = onFin; }, [onFin]);
  useEffect(() => {
    const limite = Date.now() + secondes * 1000;
    const minuteur = setInterval(() => {
      const r = Math.max(0, Math.ceil((limite - Date.now()) / 1000));
      setReste(r);
      if (r === 0) {
        clearInterval(minuteur);
        fin.current();
      }
    }, 250);
    return () => clearInterval(minuteur);
  }, [secondes]);
  return children(reste);
}

function Texte({ serie }: { serie: Serie }) {
  if (serie.partie === 3)
    return (
      <dl className="space-y-2">
        {serie.texte!.split("\n").map((l, i) => (
          <div key={i} className="flex gap-3">
            <dt className="w-16 shrink-0 font-semibold">{PERSONNES[l[0]]}</dt>
            <dd lang="en">{l.slice(3)}</dd>
          </div>
        ))}
      </dl>
    );
  return (
    <div lang="en" className="whitespace-pre-line break-words">
      {serie.texte!.split(/(\[\d\])/).map((m, i) => (/^\[\d\]$/.test(m) ? <strong key={i} className="whitespace-nowrap rounded bg-emerald-100 px-1.5 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100">({m[1]}) ____</strong> : m))}
    </div>
  );
}

export function SerieVue({ serie, premier, reponses, corrige, onReponse }: {
  serie: Serie;
  /** Numéro de la première question */
  premier: number;
  reponses: Reponses;
  corrige: boolean;
  onReponse?: (cle: string, choix: number) => void;
}) {
  const { partie, questions } = serie;
  const ecoute = partie <= 4;
  // Parties 1 et 2 : comme au test, seules les lettres s'affichent avant la correction
  const lettresSeules = partie <= 2 && !corrige;
  return (
    <div className={partie >= 6 ? "grid items-start gap-6 xl:grid-cols-2" : "space-y-5"}>
      {serie.image && (
        // eslint-disable-next-line @next/next/no-img-element -- déjà en WebP à la bonne taille
        <img src={`/images/toeic/${serie.image}.webp`} width={960} height={640} alt="Photo à décrire" className="h-auto w-full max-w-xl rounded-xl" />
      )}
      {serie.texte && (!ecoute || corrige) && (
        <div className={`${carte} p-4 text-base leading-7 text-zinc-900 dark:text-zinc-100`}>
          <Texte serie={serie} />
        </div>
      )}
      <div className="space-y-6">
        {questions.map((q, i) => {
          const cle = cleDe(serie, i);
          const donnee = reponses[cle];
          const intitule = partie === 1 ? "Quelle phrase décrit la photo ?" : partie === 6 ? `Blanc (${i + 1})` : partie === 2 && !corrige ? "Quelle est la bonne réponse ?" : q.texte;
          return (
            <fieldset key={cle} className="min-w-0">
              <legend className="text-base font-semibold leading-7 text-zinc-900 dark:text-zinc-100">
                <span className="tabular-nums">{premier + i}.</span> <span lang={partie === 1 || partie === 6 || (partie === 2 && !corrige) ? undefined : "en"}>{intitule.replace("_____", "______")}</span>
              </legend>
              <div className={`mt-2 grid gap-2 ${lettresSeules ? "max-w-sm grid-cols-4" : ""}`}>
                {q.choix.map((c, k) => {
                  const juste = corrige && k === q.bonne;
                  const faux = corrige && k === donnee && k !== q.bonne;
                  return (
                    <label
                      key={k}
                      className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 text-base has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-emerald-600 ${
                        juste ? "border-emerald-700 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100"
                        : faux ? "border-red-600 bg-red-50 text-red-950 dark:bg-red-950/40 dark:text-red-100"
                        : "border-zinc-300 text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
                      } ${corrige ? "" : "cursor-pointer hover:border-emerald-600 has-[:checked]:border-emerald-700 has-[:checked]:bg-emerald-50 dark:has-[:checked]:bg-emerald-950/50"}`}
                    >
                      <input type="radio" name={cle} className="size-4 shrink-0 accent-emerald-700" checked={donnee === k} disabled={corrige} onChange={() => onReponse?.(cle, k)} />
                      <span className="font-semibold">{"ABCD"[k]}</span>
                      {!lettresSeules && <span lang="en" className="min-w-0 break-words">{c}</span>}
                      {juste && <><Check aria-hidden size={18} className="ml-auto shrink-0" /><span className="sr-only">Bonne réponse</span></>}
                      {faux && <><X aria-hidden size={18} className="ml-auto shrink-0" /><span className="sr-only">Votre réponse, fausse</span></>}
                    </label>
                  );
                })}
              </div>
              {corrige && <p className={`${discret} mt-2`}>{donnee === undefined && <strong>Sans réponse. </strong>}{q.pourquoi}</p>}
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}
