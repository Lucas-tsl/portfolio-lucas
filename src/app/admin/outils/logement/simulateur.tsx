"use client";

import { useRef, useState } from "react";
import { Copy, Download, Plus, Trash2, Undo2, Upload } from "lucide-react";
import { Choix, Nombre, champ, etiquette, euros } from "@/components/simulateur/champs";
import { Button } from "@/components/ui/button";
import { loyerDegressif, type Mode, type Zone } from "@/lib/simulateur-logement";
import {
  DEPENSES_MAX,
  EXEMPLE_LOGEMENT,
  MOIS_MAX,
  POSTES,
  SOLUTIONS_MAX,
  VERSIONS_MAX,
  calculer,
  coutTotal,
  lireDonneesLogement,
  moisDuRang,
  periode,
  rang,
  type DonneesLogement,
  type EtatPerso,
  type LogementPerso,
  type Poste,
  type ResultatPerso,
} from "@/lib/outils-perso/logement";
import { carte } from "../../graphiques";
import { AlerteEnregistrement } from "../commun";
import { useEnregistrement } from "../use-enregistrement";
import { COULEURS, Courbe, Pastille } from "./courbe";

const formatMois = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("fr-FR", { ...options, timeZone: "UTC" });
  return (mois: string) => f.format(new Date(`${mois}-01T00:00:00Z`));
};
const moisLong = formatMois({ month: "long", year: "numeric" });
const moisCourt = formatMois({ month: "short" });
const h2 = "titre text-xl text-zinc-900 dark:text-zinc-100";
const discret = "text-sm leading-6 text-zinc-600 dark:text-zinc-400";
const bouton = "min-h-11";
const auCentime = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 2 });
/** Montant saisi, sans arrondi : 13,50 € reste 13,50 € */
const exact = (n: number) => (Number.isInteger(n) ? euros(n) : auCentime.format(n));
const nomDe = (l: LogementPerso) => l.nom || "Sans nom";

type CleMontant = "loyer" | "charges" | Poste | "part" | "mobili" | "frais" | "depot" | "enPlus";
const CHAMPS: [CleMontant, string, string?][] = [
  ["loyer", "Loyer hors charges"],
  ["charges", "Charges communes"],
  ...POSTES.map(([cle, label]): [CleMontant, string] => [cle, label]),
  ["part", "Ma part", "%"],
  ["mobili", "Mobili-Jeune par mois"],
  ["frais", "Agence et déménagement"],
  ["depot", "Dépôt de garantie"],
  ["enPlus", "Mes dépenses en plus ici"],
];

function Case({ label, coche, onChange }: { label: string; coche: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={`${etiquette} flex min-h-11 items-center gap-3`}>
      <input type="checkbox" className="size-5 shrink-0 accent-emerald-700" checked={coche} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** Rappelle la valeur de la situation de départ quand elle a changé */
const Depart = ({ montre, children }: { montre: boolean; children: React.ReactNode }) =>
  montre ? <p className="mt-1 text-right text-xs text-emerald-800 dark:text-emerald-400">Départ : {children}</p> : null;

export function SimulateurPrive({ initial, version, annee }: { initial: DonneesLogement | null; version: number; annee: number }) {
  const [donnees, setDonnees] = useState<DonneesLogement>(initial ?? EXEMPLE_LOGEMENT);
  const [exemple, setExemple] = useState(!initial);
  const [choisi, setChoisi] = useState(0);
  const [passe, setPasse] = useState<EtatPerso[]>([]);
  const [nomVersion, setNomVersion] = useState("");
  const [effacement, setEffacement] = useState(false);
  const [erreurImport, setErreurImport] = useState("");
  const dernierChamp = useRef("");
  const fichier = useRef<HTMLInputElement>(null);
  const { etat: enregistrement, message, garder, effacer, reessayer } = useEnregistrement("logement", version);

  const { actuel, depart, versions } = donnees;
  const ecrire = (suivant: DonneesLogement) => {
    setDonnees(suivant);
    setExemple(false);
    garder(suivant);
  };
  /** `cle` : une saisie continue dans le même champ s'annule d'un seul coup */
  const modifier = (m: Partial<EtatPerso>, cle = "") => {
    if (!cle || cle !== dernierChamp.current) setPasse((p) => [...p.slice(-49), actuel]);
    dernierChamp.current = cle;
    ecrire({ ...donnees, actuel: { ...actuel, ...m } });
  };
  const surLogement = (id: string, m: Partial<LogementPerso>, cle = "") =>
    modifier({ logements: actuel.logements.map((l) => (l.id === id ? { ...l, ...m } : l)) }, cle && `${id}-${cle}`);
  const annuler = () => {
    const avant = passe.at(-1);
    if (!avant) return;
    setPasse(passe.slice(0, -1));
    dernierChamp.current = "";
    ecrire({ ...donnees, actuel: avant });
  };
  const ajouter = (modele: LogementPerso, nom: string) => {
    const prises = actuel.logements.map((l) => l.couleur);
    const couleur = COULEURS.findIndex((_, i) => !prises.includes(i));
    modifier({ logements: [...actuel.logements, { ...modele, id: `n-${Date.now().toString(36)}`, nom: nom.slice(0, 40), couleur: Math.max(0, couleur) }] });
  };

  const exporter = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(donnees, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `simulateur-logement-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importer = async (f: File | undefined) => {
    if (!f) return;
    let lues: DonneesLogement | null = null;
    try {
      if (f.size < 500_000) lues = lireDonneesLogement(JSON.parse(await f.text()));
    } catch { /* fichier illisible : message ci-dessous */ }
    if (!lues) return setErreurImport("Ce fichier ne vient pas de cet outil. Rien n'a changé.");
    setErreurImport("");
    // L'import ne supprime aucune version déjà gardée : elles suivent celles du fichier
    const gardees = exemple ? [] : versions;
    const toutes = [...lues.versions, ...gardees].slice(0, VERSIONS_MAX).map((v, i) => ({ ...v, id: `v-${i}` }));
    if (!exemple) setPasse((p) => [...p.slice(-49), actuel]);
    dernierChamp.current = "";
    setChoisi(0);
    ecrire({ ...lues, versions: toutes });
  };
  const toutEffacer = async () => {
    if (!(await effacer())) return;
    setDonnees(EXEMPLE_LOGEMENT);
    setExemple(true);
    setPasse([]);
    setEffacement(false);
    setChoisi(0);
  };

  const mois = periode(actuel);
  const vu = Math.min(choisi, mois.length - 1);
  const resultats = actuel.logements.map((l) => {
    const parMois = mois.map((m) => calculer(l, actuel, m));
    return { l, r: parMois[vu], parMois, total: coutTotal(l, actuel) };
  });
  const [premier, second] = [...resultats].sort((a, b) => b.r.reste - a.r.reste);
  const moinsCher = resultats.reduce((a, b) => (b.total < a.total ? b : a));
  const max = Math.max(1, ...resultats.map((x) => x.r.reste));
  const trimestres = mois.map((m, i) => ({ m, i })).filter(({ m, i }) => i === 0 || rang(m) % 3 === 0);

  const [r1, r2] = [Math.min((annee - 1) * 12, rang(actuel.debut)), Math.max(annee * 12 + 35, rang(actuel.fin))];
  const optionsMois = Array.from({ length: r2 - r1 + 1 }, (_, i) => moisDuRang(r1 + i)).map((m): [string, string] => [m, moisLong(m)]);
  const optionsConjoint: [string, string][] = [["", "Depuis plus d'un an"], ...optionsMois];
  if (actuel.debutConjoint && !optionsMois.some(([m]) => m === actuel.debutConjoint)) optionsConjoint.splice(1, 0, [actuel.debutConjoint, moisLong(actuel.debutConjoint)]);

  type Rangee = { titre: string; valeur: (x: { l: LogementPerso; r: ResultatPerso; total: number }) => number; fort?: boolean; format?: (n: number) => string };
  // Une facture à zéro partout n'a pas de ligne
  const depense = (titre: string, valeur: (l: LogementPerso) => number): Rangee[] =>
    actuel.logements.some((l) => valeur(l) > 0) ? [{ titre, valeur: (x) => valeur(x.l), format: exact }] : [];
  const lignes: Rangee[] = [
    { titre: "Mon salaire net", valeur: () => actuel.salaire },
    ...depense("Loyer hors charges", (l) => l.loyer),
    ...depense("Charges communes", (l) => l.charges),
    ...POSTES.flatMap(([cle, titre]) => depense(titre, (l) => l[cle])),
    { titre: "Total du logement", valeur: (x) => x.r.brut, fort: true },
    { titre: "Aide au logement du foyer", valeur: (x) => x.r.aide },
    { titre: "Ma part du logement, après aides", valeur: (x) => x.r.logement, fort: true },
    { titre: "Ma prime d'activité", valeur: (x) => x.r.prime },
    ...actuel.depenses.flatMap((d) => depense(d.nom || "Dépense sans nom", () => d.montant)),
    ...depense("Mes dépenses en plus dans cette solution", (l) => l.enPlus),
    { titre: "Total de mes dépenses", valeur: (x) => x.r.depenses, fort: true },
    { titre: "Reste par mois", valeur: (x) => x.r.reste, fort: true },
    { titre: "Reste sans aucune aide", valeur: (x) => x.r.resteSansAide },
    { titre: "Coût net sur la période, frais d'entrée compris", valeur: (x) => x.total, fort: true },
    { titre: "À avancer à l'entrée (frais et dépôt)", valeur: (x) => x.l.frais + x.l.depot },
  ];

  const statut =
    enregistrement === "encours" ? "Enregistrement…"
    : enregistrement === "garde" ? "Enregistré."
    : exemple ? "Rien d'enregistré pour le moment."
    : "Enregistrement automatique.";

  return (
    <div className="mt-6 space-y-6">
      {exemple && (
        <div className={`${carte} flex flex-wrap items-center justify-between gap-4 border-emerald-700 p-5 dark:border-emerald-600`}>
          <p className={`${discret} max-w-xl`}>
            Les chiffres affichés sont un exemple fictif. Importer un fichier de données, ou modifier un chiffre : tout s&apos;enregistre ensuite dans la base privée.
          </p>
          <Button className={bouton} onClick={() => fichier.current?.click()}><Upload aria-hidden size={16} /> Importer mes données</Button>
        </div>
      )}
      <input ref={fichier} type="file" accept="application/json,.json" className="hidden" aria-label="Fichier de données" onChange={(e) => { void importer(e.target.files?.[0]); e.target.value = ""; }} />
      {erreurImport && <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">{erreurImport}</p>}
      <AlerteEnregistrement etat={enregistrement} message={message} reessayer={reessayer} />

      <section aria-labelledby="sp-resultat" className={`${carte} p-5 sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 max-w-2xl">
            <h2 id="sp-resultat" className="titre text-2xl text-zinc-900 dark:text-zinc-100" aria-live="polite">
              En {moisLong(mois[vu])}, «&nbsp;{nomDe(premier.l)}&nbsp;» laisse le plus&nbsp;: {euros(premier.r.reste)}
            </h2>
            <p className={`${discret} mt-2`}>
              {second && <>Soit {euros(premier.r.reste - second.r.reste)} de plus par mois que «&nbsp;{nomDe(second.l)}&nbsp;». </>}
              Sur toute la période, frais d&apos;entrée compris, la solution la moins chère est «&nbsp;{nomDe(moinsCher.l)}&nbsp;».
            </p>
          </div>
          <div className="w-full sm:w-52">
            <Choix label="Mois comparé" valeur={mois[vu]} options={mois.map((m): [string, string] => [m, moisLong(m)])} onChange={(m) => setChoisi(mois.indexOf(m))} />
          </div>
        </div>
        <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800">
          {resultats.map(({ l, r }) => (
            <li key={l.id} className="py-3">
              <div className="flex items-baseline justify-between gap-4 text-zinc-900 dark:text-zinc-100">
                <span className="flex min-w-0 items-center gap-2 font-semibold"><Pastille couleur={l.couleur} /><span className="min-w-0 break-words">{nomDe(l)}</span></span>
                <span className="titre shrink-0 text-2xl tabular-nums">{euros(r.reste)}</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded bg-zinc-100 dark:bg-zinc-800" aria-hidden>
                <div className={`h-full rounded-r bg-current transition-[width] motion-reduce:transition-none ${COULEURS[l.couleur]}`} style={{ width: `${Math.max(0, (r.reste / max) * 100)}%` }} />
              </div>
              <p className={`${discret} mt-1.5`}>
                Logement {euros(r.logement)} pour moi, après {euros(r.aide)} d&apos;aide{l.mode === "couple" ? " pour le foyer" : ""}. Prime d&apos;activité {euros(r.prime)}.
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" className={bouton} disabled={passe.length === 0} onClick={annuler}><Undo2 aria-hidden size={14} /> Annuler</Button>
          <Button variant="secondary" size="sm" className={bouton} disabled={exemple || actuel === depart} onClick={() => modifier(depart)}>Revenir au départ</Button>
          <Button variant="secondary" size="sm" className={bouton} disabled={exemple || actuel === depart} onClick={() => ecrire({ ...donnees, depart: actuel })}>Prendre ces chiffres comme départ</Button>
          <span role="status" className={discret}>{statut}</span>
        </div>
      </section>

      <section className={`${carte} p-5 sm:p-6`}>
        <h2 className={h2}>Ce qu&apos;il reste chaque mois</h2>
        <p className={`${discret} mb-4 mt-1`}>Après logement et dépenses. L&apos;aide au logement est recalculée chaque trimestre.</p>
        <Courbe series={resultats.map(({ l, parMois }) => ({ id: l.id, nom: nomDe(l), couleur: l.couleur, valeurs: parMois.map((r) => r.reste) }))} mois={mois.map(moisLong)} courts={mois.map(moisCourt)} choisi={vu} />
      </section>

      <section>
        <h2 className={h2}>Les solutions</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {actuel.logements.map((l) => {
            const origine = depart.logements.find((d) => d.id === l.id);
            const limite = loyerDegressif(l, actuel.zone);
            return (
              <div key={l.id} role="group" aria-label={nomDe(l)} className={`${carte} grid content-start gap-3 p-5`}>
                <label className={etiquette}>
                  <span className="flex items-center gap-2"><Pastille couleur={l.couleur} /> Nom</span>
                  <input className={`${champ} mt-1`} maxLength={40} value={l.nom} onChange={(e) => surLogement(l.id, { nom: e.target.value }, "nom")} />
                </label>
                <Choix<Mode> label="J'y vis" valeur={l.mode} options={[["seul", "Seul"], ["couple", "En couple"], ["coloc", "En colocation"]]} onChange={(mode) => surLogement(l.id, { mode, part: mode === "couple" ? 50 : 100 })} />
                {CHAMPS.map(([cle, label, unite]) => (
                  <div key={cle}>
                    <Nombre label={label} unite={unite} max={cle === "part" ? 100 : undefined} valeur={l[cle]} onChange={(n) => surLogement(l.id, { [cle]: n }, cle)} />
                    <Depart montre={origine !== undefined && origine[cle] !== l[cle]}>{unite ? `${origine?.[cle]} %` : exact(origine?.[cle] ?? 0)}</Depart>
                  </div>
                ))}
                <p className={discret}>{l.mode === "coloc" ? "Indiquer ma part du loyer, des charges et des factures." : "Loyer, charges et factures : pour tout le logement, par mois."} Les dépenses en plus sont pour moi seulement, comme des courses plus chères.</p>
                {l.loyer > limite && <p className={discret}>Au-dessus de {euros(limite)} hors charges, l&apos;aide au logement baisse.</p>}
                <div className="flex flex-wrap gap-1">
                  {actuel.logements.length < SOLUTIONS_MAX && (
                    <Button variant="ghost" size="sm" className={bouton} aria-label={`Dupliquer ${nomDe(l)}`} onClick={() => ajouter(l, `${nomDe(l)} (copie)`)}><Copy aria-hidden size={14} /> Dupliquer</Button>
                  )}
                  {actuel.logements.length > 1 && (
                    <Button variant="ghost" size="sm" className={bouton} aria-label={`Supprimer ${nomDe(l)}`} onClick={() => modifier({ logements: actuel.logements.filter((x) => x.id !== l.id) })}><Trash2 aria-hidden size={14} /> Supprimer</Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {actuel.logements.length < SOLUTIONS_MAX && (
          <Button className={`${bouton} mt-4`} onClick={() => ajouter({ ...EXEMPLE_LOGEMENT.actuel.logements[1] }, "Nouvelle solution")}><Plus aria-hidden size={16} /> Ajouter une solution</Button>
        )}
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className={`${carte} grid content-start gap-3 p-5`}>
          <h2 className={h2}>Revenus et période</h2>
          <div>
            <Nombre label="Mon salaire net" valeur={actuel.salaire} onChange={(salaire) => modifier({ salaire }, "salaire")} />
            <Depart montre={depart.salaire !== actuel.salaire}>{euros(depart.salaire)}</Depart>
          </div>
          <div>
            <Nombre label="Salaire net du conjoint" valeur={actuel.salaireConjoint} onChange={(salaireConjoint) => modifier({ salaireConjoint }, "conjoint")} />
            <Depart montre={depart.salaireConjoint !== actuel.salaireConjoint}>{euros(depart.salaireConjoint)}</Depart>
          </div>
          <Choix label="Premier mois de salaire du conjoint" valeur={actuel.debutConjoint} options={optionsConjoint} onChange={(debutConjoint) => modifier({ debutConjoint })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Choix label="Comparer de" valeur={actuel.debut} options={optionsMois} onChange={(debut) => { setChoisi(0); modifier({ debut, fin: moisDuRang(Math.max(rang(debut), Math.min(rang(debut) + MOIS_MAX - 1, rang(actuel.fin)))) }); }} />
            <Choix label="à" valeur={actuel.fin} options={optionsMois.filter(([m]) => rang(m) >= rang(actuel.debut) && rang(m) < rang(actuel.debut) + MOIS_MAX)} onChange={(fin) => modifier({ fin })} />
          </div>
          <Choix<Zone> label="Zone" valeur={actuel.zone} options={[[1, "Paris et son agglomération"], [2, "Agglomération de plus de 100 000 habitants, Corse"], [3, "Autre commune de métropole"]]} onChange={(zone) => modifier({ zone })} />
          <div>
            <Case label="Contrat d'apprentissage" coche={actuel.apprenti} onChange={(apprenti) => modifier({ apprenti })} />
            <Case label="Compter la prime d'activité" coche={actuel.compterPrime} onChange={(compterPrime) => modifier({ compterPrime })} />
            <Case label="Aide prudente : la CAF retient le forfait étudiant, seul ou en colocation" coche={actuel.forfaitEtudiant} onChange={(forfaitEtudiant) => modifier({ forfaitEtudiant })} />
          </div>
        </section>

        <section className={`${carte} grid content-start gap-3 p-5`}>
          <h2 className={h2}>Mes dépenses par mois</h2>
          {actuel.depenses.map((d, i) => {
            const changer = (m: Partial<typeof d>, cle: string) => modifier({ depenses: actuel.depenses.map((x, j) => (j === i ? { ...x, ...m } : x)) }, `depense-${i}-${cle}`);
            return (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 border-t border-zinc-200 pt-3 first-of-type:border-t-0 first-of-type:pt-0 dark:border-zinc-800">
                <div className="grid gap-2">
                  <input aria-label={`Nom de la dépense ${i + 1}`} className={champ} maxLength={40} value={d.nom} onChange={(e) => changer({ nom: e.target.value }, "nom")} />
                  <Nombre label="Montant" valeur={d.montant} onChange={(montant) => changer({ montant }, "montant")} />
                </div>
                <Button variant="ghost" size="sm" className={bouton} aria-label={`Supprimer ${d.nom || "cette dépense"}`} onClick={() => modifier({ depenses: actuel.depenses.filter((_, j) => j !== i) })}><Trash2 aria-hidden size={16} /></Button>
              </div>
            );
          })}
          {actuel.depenses.length < DEPENSES_MAX && (
            <Button variant="secondary" size="sm" className={`${bouton} justify-self-start`} onClick={() => modifier({ depenses: [...actuel.depenses, { nom: "Nouvelle dépense", montant: 0 }] })}><Plus aria-hidden size={14} /> Ajouter une dépense</Button>
          )}
        </section>
      </div>

      <section className={`${carte} p-5 sm:p-6`}>
        <h2 className={h2}>Le détail en {moisLong(mois[vu])}</h2>
        <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Tableau de détail">
          <table className="w-full text-sm tabular-nums text-zinc-800 dark:text-zinc-200">
            <thead>
              <tr>
                <td />
                {resultats.map(({ l }) => <th key={l.id} scope="col" className="min-w-24 px-3 py-2 text-right align-bottom font-semibold">{nomDe(l)}</th>)}
              </tr>
            </thead>
            <tbody>
              {lignes.map((g, i) => (
                <tr key={`${i}-${g.titre}`} className={`border-t border-zinc-200 dark:border-zinc-800 ${g.fort ? "font-semibold" : ""}`}>
                  <th scope="row" className={`min-w-36 py-2 pr-3 text-left ${g.fort ? "font-semibold" : "font-normal"}`}>{g.titre}</th>
                  {resultats.map((x) => <td key={x.l.id} className="whitespace-nowrap px-3 py-2 text-right">{(g.format ?? euros)(g.valeur(x))}</td>)}
                </tr>
              ))}
              {trimestres.map(({ m, i }) => (
                <tr key={m} className="border-t border-zinc-200 dark:border-zinc-800">
                  <th scope="row" className="py-2 pr-3 text-left font-normal">Reste en {moisLong(m)}</th>
                  {resultats.map((x) => <td key={x.l.id} className="whitespace-nowrap px-3 py-2 text-right">{euros(x.parMois[i].reste)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${carte} p-5 sm:p-6`}>
        <h2 className={h2}>Versions et données</h2>
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const nom = nomVersion.trim() || `Version du ${new Date().toLocaleDateString("fr-FR", { dateStyle: "medium" })}`;
            ecrire({ ...donnees, versions: [...versions, { id: `v-${Date.now().toString(36)}`, nom, date: new Date().toISOString(), etat: actuel }] });
            setNomVersion("");
          }}
        >
          <input aria-label="Nom de la version" placeholder="Ex. : studio près du travail" className={`${champ} max-w-xs`} maxLength={60} value={nomVersion} onChange={(e) => setNomVersion(e.target.value)} />
          <Button type="submit" className={bouton} disabled={versions.length >= VERSIONS_MAX}>Garder cette version</Button>
        </form>
        <ul className="mt-3 divide-y divide-zinc-200 dark:divide-zinc-800">
          {versions.map((v) => (
            <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="min-w-0 break-words text-sm font-medium text-zinc-900 dark:text-zinc-100">{v.nom}</span>
              <span className="flex gap-1">
                <Button variant="secondary" size="sm" className={bouton} aria-label={`Ouvrir ${v.nom}`} onClick={() => modifier(v.etat)}>Ouvrir</Button>
                <Button variant="ghost" size="sm" className={bouton} aria-label={`Supprimer ${v.nom}`} onClick={() => ecrire({ ...donnees, versions: versions.filter((x) => x.id !== v.id) })}>Supprimer</Button>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <Button variant="secondary" size="sm" className={bouton} disabled={exemple} onClick={exporter}><Download aria-hidden size={14} /> Exporter</Button>
          <Button variant="secondary" size="sm" className={bouton} onClick={() => fichier.current?.click()}><Upload aria-hidden size={14} /> Importer</Button>
          {!exemple && !effacement && <Button variant="ghost" size="sm" className={bouton} onClick={() => setEffacement(true)}>Tout effacer</Button>}
          {effacement && (
            <>
              <span className={discret}>Effacer mes chiffres et toutes les versions ? Cette action est définitive.</span>
              <Button variant="danger" size="sm" className={bouton} onClick={() => void toutEffacer()}>Effacer</Button>
              <Button variant="secondary" size="sm" className={bouton} onClick={() => setEffacement(false)}>Garder</Button>
            </>
          )}
        </div>
      </section>

      <p className={discret}>
        Estimations : barèmes d&apos;octobre 2026 pour l&apos;aide au logement, d&apos;avril 2026 pour la prime d&apos;activité. Seule la CAF donne le montant exact.
      </p>
    </div>
  );
}
