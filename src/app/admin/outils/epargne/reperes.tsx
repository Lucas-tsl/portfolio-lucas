"use client";

// Partie « Placements et exemples » : repères publics et sourcés, sans donnée personnelle hormis la part sûre affichée en comparaison.
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Choix } from "@/components/simulateur/champs";
import { CAS, CONSEILS, NOMS_PROXIMITE, NOMS_RISQUE, PLACEMENTS, RELEVE, type Proximite } from "@/lib/outils-perso/epargne-reperes";
import { carte } from "../../graphiques";
import { Badge, type Ton } from "../commun";
import { discret, h2, nomDate, nomMois } from "../textes";

const texte = "text-sm leading-6 text-zinc-700 dark:text-zinc-300";
const TON_RISQUE: Record<number, Ton> = { 1: "bon", 2: "bon", 3: "neutre", 4: "alerte", 5: "alerte" };

const Source = ({ href, quoi }: { href: string; quoi: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-6 items-center gap-1 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400">
    Source <span className="sr-only">: {quoi} (nouvel onglet)</span><ExternalLink aria-hidden size={14} />
  </a>
);

const Jauge = ({ part }: { part: number }) => (
  <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-amber-500 dark:bg-amber-600">
    <div className="h-full border-r-2 border-white bg-emerald-700 dark:border-zinc-900 dark:bg-emerald-500" style={{ width: `${part}%` }} />
  </div>
);

export function Reperes({ sure }: { sure: number | null }) {
  const [filtre, setFiltre] = useState<Proximite | "tous">("tous");
  const [tri, setTri] = useState<"proche" | "sur">("proche");
  const ordre = Object.keys(NOMS_PROXIMITE);
  const cas = CAS.filter((c) => filtre === "tous" || c.proximite === filtre).sort((a, b) => (tri === "proche" ? ordre.indexOf(a.proximite) - ordre.indexOf(b.proximite) : 0) || b.sure - a.sure);
  return (
    <>
      <section>
        <h2 className={h2}>Placements, du plus sûr au plus risqué</h2>
        <ol className="mt-3 grid gap-3 lg:grid-cols-2">
          {PLACEMENTS.map((p, i) => (
            <li key={p.nom} className={`${carte} p-5`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{i + 1}. {p.nom}</h3>
                <Badge ton={TON_RISQUE[p.risque]}>{NOMS_RISQUE[p.risque]}</Badge>
              </div>
              <p className={`${discret} mt-1`}>Argent récupérable : {p.horizon.toLowerCase()}</p>
              <p className={`${texte} mt-2`}>{p.pourquoi}</p>
              <p className={`${texte} mt-2`}><strong>Attention :</strong> {p.attention}</p>
              <Source href={p.source} quoi={p.nom} />
            </li>
          ))}
        </ol>
      </section>
      <section>
        <h2 className={h2}>Ce que conseillent les références</h2>
        <ul className={`${carte} mt-3 divide-y divide-zinc-200 dark:divide-zinc-800`}>
          {CONSEILS.map((c) => (
            <li key={c.qui} className="p-4">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">{c.qui}</p>
              <p className={`${texte} mt-0.5`}>{c.conseil}</p>
              <Source href={c.source} quoi={c.qui} />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className={h2}>Comment font les autres</h2>
        <p className={`${discret} mt-1`}>Situations réelles racontées sur un forum public d&apos;épargnants, non vérifiées. Ceux qui y écrivent épargnent souvent plus que la moyenne : s&apos;en inspirer pour la méthode, pas pour les montants.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Choix label="Situation" valeur={filtre} options={[["tous", "Toutes"], ...(Object.entries(NOMS_PROXIMITE) as [Proximite, string][])]} onChange={setFiltre} />
          <Choix label="Classer par" valeur={tri} options={[["proche", "Situation la plus proche"], ["sur", "Épargne la plus sûre"]]} onChange={setTri} />
        </div>
        {sure !== null && (
          <div className={`${carte} mt-4 border-emerald-700 p-4 dark:border-emerald-500`}>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">Mon épargne : {sure} % à capital garanti</p>
            <Jauge part={sure} />
          </div>
        )}
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">
          {cas.map((c) => (
            <li key={c.id} className={`${carte} p-5`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{c.qui}</h3>
                <Badge>{NOMS_PROXIMITE[c.proximite]}</Badge>
              </div>
              <p className={`${discret} mt-1`}>{c.sure} % à capital garanti{c.flux ? ", sur les versements du mois" : ""}. Message de {c.date.length > 4 ? nomMois(c.date) : c.date}.</p>
              <Jauge part={c.sure} />
              <p className={`${texte} mt-3`}>{c.fait}</p>
              <p className={`${texte} mt-2`}><strong>Conseils reçus :</strong> {c.conseils}</p>
              <Source href={c.source} quoi={c.qui} />
            </li>
          ))}
        </ul>
        <p className={`${discret} mt-3`}>Repères relevés le {nomDate(RELEVE)}. Barre verte : capital garanti. Barre orange : placements qui peuvent baisser.</p>
      </section>
    </>
  );
}
