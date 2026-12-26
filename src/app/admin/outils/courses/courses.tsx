"use client";

import { useState } from "react";
import { Check, ClipboardCopy, ExternalLink, FileText, Plus, Trash2 } from "lucide-react";
import { Choix, Nombre } from "@/components/simulateur/champs";
import { Button } from "@/components/ui/button";
import { CHAMPS_HABITUEL, CHAMPS_REGLAGES, COURSES_VIDE, MOMENTS, SEMAINES_MAX, enDouble, listeDe, platDe, preparerSemaine, recherche, texteListe, totalDe, type DonneesCourses, type Ligne, type Moment, type Repas, type Semaine } from "@/lib/outils-perso/courses";
import { documentSemaine } from "@/lib/outils-perso/courses-document";
import { lienSur, lireChamps, plusJours } from "@/lib/outils-perso/fiches";
import { ARTICLES, RAYONS, RECETTES, type IdArticle, type IdRecette } from "@/lib/outils-perso/recettes";
import { Chiffre, carte } from "../../graphiques";
import { BarreOutil, Formulaire, ListeFiches, appliquer, useDonnees } from "../commun";
import { discret, h2, nomDate, nomJour } from "../textes";

const bouton = "min-h-11";
// Au centime : le format commun arrondit à l'euro
const centimes = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const euros = (n: number) => centimes.format(n);
const NOMS: Record<Moment, string> = { matin: "Matin", midi: "Midi, en boîte", soir: "Soir" };
const options = (type: "matin" | "plat"): [Repas, string][] => [["", "Rien de prévu"], ...(Object.keys(RECETTES) as IdRecette[]).filter((id) => RECETTES[id].moment === type).map((id): [Repas, string] => [id, RECETTES[id].nom])];
const [MATINS, PLATS] = [options("matin"), options("plat")];
const RESTE: [Repas, string] = ["reste", "Reste de la veille au soir"];
const estArticle = (id: string): id is IdArticle => Object.hasOwn(ARTICLES, id);
const bascule = (liste: string[], id: string) => (liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id]);

/** Copie les mots à coller dans la recherche du drive, et le confirme sur le bouton */
function CopierArticle({ nom }: { nom: string }) {
  const [etat, setEtat] = useState<"" | "copie" | "refus">("");
  const copier = async () => {
    setEtat(await navigator.clipboard.writeText(recherche(nom)).then(() => "copie" as const, () => "refus" as const));
    setTimeout(() => setEtat(""), 2000);
  };
  return (
    <Button variant="secondary" size="sm" className={`${bouton} w-24`} onClick={() => void copier()}>
      {etat === "copie" ? <Check aria-hidden size={14} /> : <ClipboardCopy aria-hidden size={14} />}
      <span aria-live="polite">{etat === "copie" ? "Copié" : etat === "refus" ? "Refusé" : "Copier"}</span><span className="sr-only"> : {recherche(nom)}</span>
    </Button>
  );
}

function LigneCourse({ ligne, semaine, onSemaine, onPrix }: { ligne: Ligne; semaine: Semaine; onSemaine: (s: Semaine) => void; onPrix?: (n: number) => void }) {
  const maison = semaine.maison.includes(ligne.id);
  const pris = semaine.pris.includes(ligne.id);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2">
      <label className="flex min-h-11 min-w-0 flex-1 basis-60 items-center gap-3">
        <input type="checkbox" className="size-5 shrink-0 accent-emerald-700" checked={pris} disabled={maison} onChange={() => onSemaine({ ...semaine, pris: bascule(semaine.pris, ligne.id) })} />
        <span className={`min-w-0 break-words text-sm ${maison || pris ? "text-zinc-600 line-through dark:text-zinc-400" : "text-zinc-900 dark:text-zinc-100"}`}>
          <strong className="tabular-nums">{ligne.paquets} x</strong> {ligne.nom}
          {ligne.besoin && <span className="text-zinc-600 dark:text-zinc-400"> (besoin : {ligne.besoin})</span>}
        </span>
      </label>
      {onPrix ? <Nombre label="Prix" max={1000} valeur={ligne.prix} onChange={onPrix} /> : <span className={discret}>{euros(ligne.prix)}</span>}
      <CopierArticle nom={ligne.nom} />
      <Button variant="ghost" size="sm" className={bouton} aria-pressed={maison} onClick={() => onSemaine({ ...semaine, maison: bascule(semaine.maison, ligne.id) })}>
        {maison ? "À racheter" : "J'en ai déjà"}<span className="sr-only"> : {ligne.nom}</span>
      </Button>
    </li>
  );
}

export function Courses({ initial, version, aujourdhui }: { initial?: DonneesCourses; version: number; aujourdhui: string }) {
  const outil = useDonnees("courses", initial, COURSES_VIDE, version);
  const { donnees, modifier } = outil;
  const { reglages, semaines, habituels } = donnees;
  const triees = [...semaines].sort((a, b) => b.debut.localeCompare(a.debut));
  const [choisie, setChoisie] = useState("");
  const [message, setMessage] = useState("");
  // Sans choix : la semaine en cours, sinon la plus récente
  const semaine = triees.find((s) => s.id === choisie) ?? triees.find((s) => s.debut <= aujourdhui && plusJours(s.debut, 6) >= aujourdhui) ?? triees[0];
  const lignes = semaine ? listeDe(semaine, donnees) : [];
  const total = semaine ? totalDe(lignes, semaine) : 0;
  const reste = reglages.budget - total;
  const aPrendre = semaine ? lignes.filter((l) => !semaine.maison.includes(l.id)) : [];
  const drive = lienSur(reglages.drive);

  const changer = (s: Semaine, cle = "") => modifier({ ...donnees, semaines: semaines.map((x) => (x.id === s.id ? s : x)) }, cle);
  const preparer = () => {
    const s = preparerSemaine(donnees, aujourdhui);
    modifier({ ...donnees, semaines: [...semaines, s] });
    setChoisie(s.id);
    setMessage(`${s.nom} est prête.`);
  };
  const copier = async () => {
    if (!semaine) return;
    setMessage(await navigator.clipboard.writeText(texteListe(semaine, lignes)).then(() => "Liste copiée.", () => "La copie a été refusée par le navigateur."));
  };
  const ouvrirDocument = () => {
    if (!semaine) return;
    const url = URL.createObjectURL(new Blob([documentSemaine(semaine, lignes)], { type: "text/html;charset=utf-8" }));
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return (
    <div className="mt-6 space-y-8">
      {semaine && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Chiffre label={`Total estimé, ${semaine.nom}`} valeur={euros(total)} detail={reste >= 0 ? `${euros(reste)} sous le budget` : `${euros(-reste)} au-dessus du budget`} />
          <Chiffre label="Articles à prendre" valeur={String(aPrendre.reduce((n, l) => n + l.paquets, 0))} detail={`${aPrendre.filter((l) => semaine.pris.includes(l.id)).length} lignes cochées sur ${aPrendre.length}`} />
          <Chiffre label="Semaine" valeur={nomDate(semaine.debut)} detail={`au ${nomDate(plusJours(semaine.debut, 6))}`} />
        </div>
      )}
      <BarreOutil outil={outil} />

      <section className="space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <Button size="sm" className={bouton} disabled={semaines.length >= SEMAINES_MAX} onClick={preparer}><Plus aria-hidden size={16} /> Préparer une semaine</Button>
          {semaine && triees.length > 1 && <Choix label="Semaine affichée" valeur={semaine.id} options={triees.map((s): [string, string] => [s.id, `${s.nom}, du ${nomDate(s.debut)}`])} onChange={setChoisie} />}
        </div>
        <p role="status" className={discret}>{message || (semaine ? "" : "Aucune semaine pour le moment. Vérifier les réglages plus bas, puis en préparer une.")}</p>
      </section>

      {semaine && (
        <>
          <section>
            <h2 className={h2}>Repas</h2>
            <p className={`${discret} mb-3 mt-1`}>Le plat du soir est cuisiné en double pour la boîte du lendemain midi. Changer un repas met la liste à jour.</p>
            <ul className="space-y-3">
              {semaine.jours.map((j, i) => (
                <li key={i} className={`${carte} p-4`}>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{nomJour(plusJours(semaine.debut, i))}</h3>
                  <div className="mt-2 grid gap-3 md:grid-cols-3">
                    {MOMENTS.map((m) => {
                      const plat = platDe(semaine, i, m);
                      return (
                        <div key={m} className="min-w-0">
                          <Choix<Repas> label={NOMS[m]} valeur={j[m]} options={m === "matin" ? MATINS : m === "midi" && i > 0 ? [RESTE, ...PLATS] : PLATS} onChange={(v) => changer({ ...semaine, jours: semaine.jours.map((x, k) => (k === i ? { ...x, [m]: v } : x)) })} />
                          <p className={`${discret} mt-1`}>{j[m] === "reste" ? (plat ? plat.nom : "Rien de prévu la veille au soir.") : plat?.preparation}{m === "soir" && enDouble(semaine, i) && <strong> À cuisiner en double.</strong>}</p>
                        </div>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className={h2}>Liste de courses</h2>
            <p className={`${discret} mb-3 mt-1`}>Les prix sont des estimations. Un prix corrigé ici sert aussi aux semaines suivantes. « Copier » prend le nom d&apos;un article, à coller dans la recherche du drive.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" className={bouton} onClick={() => void copier()}><ClipboardCopy aria-hidden size={14} /> Copier la liste</Button>
              <Button variant="secondary" size="sm" className={bouton} onClick={ouvrirDocument}><FileText aria-hidden size={14} /> Document à imprimer</Button>
              {drive && <a href={drive} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 px-3 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400">Ouvrir le drive <ExternalLink aria-hidden size={14} /><span className="sr-only">(nouvel onglet)</span></a>}
            </div>
            {RAYONS.map((r) => {
              const du = lignes.filter((l) => l.rayon === r);
              return du.length > 0 && (
                <div key={r} className="mt-4">
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{r}</h3>
                  <ul className={`${carte} mt-2 divide-y divide-zinc-200 dark:divide-zinc-800`}>
                    {du.map((l) => {
                      const { id } = l;
                      return <LigneCourse key={id} ligne={l} semaine={semaine} onSemaine={changer} onPrix={estArticle(id) ? (n) => modifier({ ...donnees, prix: { ...donnees.prix, [id]: n } }, `prix-${id}`) : undefined} />;
                    })}
                  </ul>
                </div>
              );
            })}
            <Button variant="ghost" size="sm" className={`${bouton} mt-3`} onClick={() => { modifier({ ...donnees, semaines: semaines.filter((s) => s.id !== semaine.id) }); setMessage(`${semaine.nom} est supprimée. « Annuler » la rétablit.`); }}><Trash2 aria-hidden size={14} /> Supprimer {semaine.nom}</Button>
          </section>
        </>
      )}

      <section>
        <h2 className={h2}>Réglages</h2>
        <div className={`${carte} mt-3 p-4`}>
          <Formulaire champs={CHAMPS_REGLAGES} valeurs={reglages} aujourdhui={aujourdhui} onChange={(cle, v) => modifier({ ...donnees, reglages: { ...reglages, [cle]: v } }, cle)} />
        </div>
      </section>
      <section>
        <h2 className={h2}>Achats habituels</h2>
        <p className={`${discret} mb-3 mt-1`}>Ajoutés à la liste sans recette : chat, produits pour la maison. Un achat toutes les 5 semaines tombe la première semaine, puis la sixième.</p>
        <ListeFiches
          fiches={habituels}
          champs={CHAMPS_HABITUEL}
          nouvelle={() => lireChamps(CHAMPS_HABITUEL, {})}
          ajouter="Ajouter un achat"
          vide="Aucun achat habituel."
          aujourdhui={aujourdhui}
          apercu={(h) => ({ titre: h.nom || "Achat sans nom", detail: `${h.quantite} ${h.quantite > 1 ? "paquets" : "paquet"}, ${h.tous > 1 ? `toutes les ${h.tous} semaines` : "chaque semaine"}, ${euros(h.prix)} le paquet` })}
          onChange={(c) => modifier({ ...donnees, habituels: appliquer(habituels, c) }, c.cle)}
        />
      </section>
    </div>
  );
}
