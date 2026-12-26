"use client";

import { lireChamps } from "@/lib/outils-perso/fiches";
import { CHAMPS_EXAMEN, CHAMPS_SEANCE, MINIMUM, NOMS_EPREUVE, NOMS_SEANCE, PERMIS_VIDE, duree, etatDe, heures, nomHeure, parDate, probleme, prochaineSeance, type DonneesPermis, type Seance, type TypeSeance } from "@/lib/outils-perso/permis";
import { Chiffre, carte } from "../../graphiques";
import { BarreOutil, ListeFiches, appliquer, useDonnees } from "../commun";
import { discret, h2, nomDate, nomJour } from "../textes";

const enHeures = (n: number) => `${String(Math.round(n * 100) / 100).replace(".", ",")} h`;
const horaires = (s: Seance) => (s.debut && s.fin ? `, ${nomHeure(s.debut)} à ${nomHeure(s.fin)}` : "");

/** Heures faites, puis prévues, avec le repère du minimum légal */
function Avancement({ type, faites, prevues }: { type: TypeSeance; faites: number; prevues: number }) {
  const minimum = MINIMUM[type];
  const total = Math.max(minimum, faites + prevues);
  const part = (n: number) => `${(n / total) * 100}%`;
  const manque = minimum - faites - prevues;
  return (
    <div className={`${carte} p-5`}>
      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{NOMS_SEANCE[type]}</h3>
      <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{enHeures(faites)} sur {enHeures(faites + prevues)}</p>
      <div aria-hidden className="relative mt-3 flex h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <span className="bg-emerald-700 dark:bg-emerald-500" style={{ width: part(faites) }} />
        <span className="bg-emerald-200 dark:bg-emerald-900" style={{ width: part(prevues) }} />
        {minimum < total && <span className="absolute inset-y-0 w-0.5 bg-zinc-900 dark:bg-zinc-100" style={{ left: part(minimum) }} />}
      </div>
      <p className={`mt-2 text-sm leading-6 ${manque > 0 ? "text-amber-800 dark:text-amber-300" : "text-zinc-600 dark:text-zinc-400"}`}>
        {manque > 0
          ? `Il manque ${enHeures(manque)} au planning pour atteindre le minimum obligatoire de ${enHeures(minimum)}.`
          : faites >= minimum
            ? `Minimum obligatoire de ${enHeures(minimum)} atteint.`
            : `Minimum obligatoire : ${enHeures(minimum)}, couvert par le planning.`}
      </p>
    </div>
  );
}

export function PermisMoto({ initial, version, aujourdhui }: { initial?: DonneesPermis; version: number; aujourdhui: string }) {
  const outil = useDonnees("permis", initial, PERMIS_VIDE, version);
  const { donnees, modifier } = outil;
  const { seances, examens } = donnees;
  const total = heures(seances, aujourdhui);
  const prochaine = prochaineSeance(seances, aujourdhui);
  const passee = (s: Seance) => Boolean(s.date) && s.date < aujourdhui;
  // À venir dans l'ordre, puis les séances passées, la plus récente d'abord
  const triees = [...seances].sort((a, b) => Number(passee(a)) - Number(passee(b)) || (passee(a) ? parDate(b, a) : parDate(a, b)));
  const restantes = seances.filter((s) => etatDe(s, aujourdhui) === "prevue").length;

  return (
    <div className="mt-6 space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <Chiffre label="Heures faites" valeur={enHeures(total.faites)} detail={`sur ${enHeures(total.faites + total.prevues)}`} />
        <Chiffre label="Heures restantes" valeur={enHeures(total.prevues)} detail={`${restantes} ${restantes > 1 ? "séances" : "séance"}`} />
        <Chiffre label="Prochaine séance" valeur={prochaine ? (prochaine.date === aujourdhui ? "Aujourd'hui" : nomDate(prochaine.date)) : "Aucune"} detail={prochaine ? `${NOMS_SEANCE[prochaine.type]}${horaires(prochaine)}` : undefined} />
      </div>
      <BarreOutil outil={outil} />

      <section>
        <h2 className={h2}>Heures par type</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(["plateau", "circulation"] as const).map((type) => <Avancement key={type} type={type} {...heures(seances, aujourdhui, type)} />)}
        </div>
        <p className={`${discret} mt-2`}>Minimums du permis A2, sans permis A1. L&apos;auto-école peut en demander plus.</p>
      </section>

      <section>
        <h2 className={h2}>Séances</h2>
        <p className={`${discret} mb-3 mt-1`}>Une séance compte comme faite dès le lendemain. Si elle n&apos;a pas eu lieu, l&apos;ouvrir et cocher « Annulée ou manquée ».</p>
        <ListeFiches
          fiches={triees}
          champs={CHAMPS_SEANCE}
          nouvelle={() => lireChamps(CHAMPS_SEANCE, {})}
          ajouter="Ajouter une séance"
          vide="Aucune séance pour le moment."
          aujourdhui={aujourdhui}
          apercu={(s) => {
            const etat = etatDe(s, aujourdhui);
            const souci = probleme(s, seances);
            return {
              titre: s.date ? `${nomJour(s.date)}${horaires(s)}` : "Séance sans date",
              detail: [s.titre.toLowerCase().includes(s.type) ? "" : NOMS_SEANCE[s.type], s.titre, duree(s) ? enHeures(duree(s)) : ""].filter(Boolean).join(", "),
              badge: souci ? { texte: souci, ton: "alerte" } : etat === "faite" ? { texte: "Faite", ton: "bon" } : etat === "annulee" ? { texte: "Annulée" } : undefined,
            };
          }}
          onChange={(c) => modifier({ ...donnees, seances: appliquer(seances, c) }, c.cle)}
        />
      </section>

      <section>
        <h2 className={h2}>Examens</h2>
        <p className={`${discret} mb-3 mt-1`}>Dans l&apos;ordre : code moto (valable 5 ans), plateau, puis circulation. Le plateau réussi reste acquis 3 ans, pour cinq essais en circulation au plus.</p>
        <ListeFiches
          fiches={[...examens].sort((a, b) => (a.date || "9").localeCompare(b.date || "9"))}
          champs={CHAMPS_EXAMEN}
          nouvelle={() => lireChamps(CHAMPS_EXAMEN, {})}
          ajouter="Ajouter un examen"
          vide="Aucun examen pour le moment."
          aujourdhui={aujourdhui}
          apercu={(e) => ({
            titre: NOMS_EPREUVE[e.epreuve],
            detail: nomDate(e.date),
            badge: e.resultat === "reussi" ? { texte: "Réussi", ton: "bon" } : e.resultat === "rate" ? { texte: "Raté" } : e.date && e.date < aujourdhui ? { texte: "Résultat à noter", ton: "alerte" } : { texte: "À passer" },
          })}
          onChange={(c) => modifier({ ...donnees, examens: appliquer(examens, c) }, c.cle)}
        />
      </section>
    </div>
  );
}
