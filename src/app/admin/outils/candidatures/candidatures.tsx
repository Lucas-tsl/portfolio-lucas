"use client";

import { useState } from "react";
import { CHAMPS_CANDIDATURE, EN_COURS, STATUTS, champsPour, suiteDe, type Candidature, type DonneesCandidatures, type Statut } from "@/lib/outils-perso/candidatures";
import { lireChamps } from "@/lib/outils-perso/fiches";
import { Chiffre } from "../../graphiques";
import { BarreOutil, ListeFiches, appliquer, useDonnees, type Ton } from "../commun";
import { nomDate } from "../textes";

type Filtre = "encours" | "toutes" | Statut;
const TON: Partial<Record<Statut, Ton>> = { entretien: "bon", offre: "bon" };

/** `japon` : seulement les offres au Japon, dans la même liste */
export function Candidatures({ initial, version, aujourdhui, japon = false }: { initial?: DonneesCandidatures; version: number; aujourdhui: string; japon?: boolean }) {
  const outil = useDonnees("candidatures", initial, { liste: [] }, version);
  const [filtre, setFiltre] = useState<Filtre>("encours");
  const { liste } = outil.donnees;
  const visibles = japon ? liste.filter((c) => c.pays === "japon") : liste;
  const enCours = visibles.filter((c) => EN_COURS.includes(c.statut));
  const aFaire = visibles.filter((c) => (suiteDe(c)?.date ?? "9") <= aujourdhui);
  const nombre = (f: Filtre) => (f === "toutes" ? visibles : f === "encours" ? enCours : visibles.filter((c) => c.statut === f)).length;
  const filtres: (readonly [Filtre, string])[] = [["encours", "En cours"], ...STATUTS.filter(([s]) => nombre(s) > 0), ["toutes", "Toutes"]];
  // Le filtre d'un statut qui vient de se vider revient à « En cours »
  const actif = filtres.some(([f]) => f === filtre) ? filtre : "encours";
  const fiches = visibles
    .filter((c) => actif === "toutes" || (actif === "encours" ? EN_COURS.includes(c.statut) : c.statut === actif))
    .sort((a, b) => (suiteDe(a)?.date ?? "9").localeCompare(suiteDe(b)?.date ?? "9"));

  return (
    <div className="mt-4 space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Chiffre label="En cours" valeur={String(enCours.length)} />
        <Chiffre label="À relancer ou à faire" valeur={String(aFaire.length)} detail="aujourd'hui ou en retard" />
        <Chiffre label="Entretiens" valeur={String(nombre("entretien"))} />
        <Chiffre label="Offres reçues" valeur={String(nombre("offre"))} />
      </div>
      <BarreOutil outil={outil} />
      <div role="group" aria-label="Filtrer par statut" className="flex flex-wrap gap-2">
        {filtres.map(([f, label]) => (
          <button
            key={f}
            type="button"
            aria-pressed={actif === f}
            onClick={() => setFiltre(f)}
            className={`min-h-11 rounded-lg border px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${actif === f ? "border-emerald-700 bg-emerald-700 text-white" : "border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}
          >
            {label} ({nombre(f)})
          </button>
        ))}
      </div>
      <ListeFiches<Candidature>
        fiches={fiches}
        champs={champsPour}
        nouvelle={() => {
          setFiltre("encours");
          return lireChamps(CHAMPS_CANDIDATURE, { pays: japon ? "japon" : "france" });
        }}
        ajouter={japon ? "Ajouter une offre" : "Ajouter une candidature"}
        vide={visibles.length ? "Rien avec ce statut." : japon ? "Aucune offre repérée. Coller le lien d'une annonce pour la garder ici." : "Aucune candidature pour le moment."}
        aujourdhui={aujourdhui}
        apercu={(c) => {
          const suite = suiteDe(c);
          const retard = suite && suite.date <= aujourdhui;
          return {
            titre: [c.poste, c.entreprise].filter(Boolean).join(", ") || "Nouvelle offre",
            detail: [c.lieu || (c.pays === "japon" && !japon ? "Japon" : ""), c.salaire, suite && `${suite.titre.split(" : ").at(-1)} le ${nomDate(suite.date)}`].filter(Boolean).join(" · "),
            badge: retard ? { texte: "À faire", ton: "alerte" } : { texte: STATUTS.find(([s]) => s === c.statut)![1], ton: TON[c.statut] },
          };
        }}
        onChange={(c) => outil.modifier({ liste: appliquer(liste, c) }, c.cle)}
      />
    </div>
  );
}
