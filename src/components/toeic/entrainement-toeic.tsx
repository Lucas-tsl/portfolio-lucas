"use client";

import { useEffect, useState } from "react";
import { Choix } from "@/components/simulateur/champs";
import { Button } from "@/components/ui/button";
import { jours } from "@/lib/outils-perso/fiches";
import { CHAMPS_TOEIC, DUREES, MARGE, SU, ajouterResultat, composer, entrainer, estTest, faiblesses, score, type DonneesToeic, type Lexique, type Mode, type Resultat, type Serie } from "@/lib/outils-perso/toeic";
import { PARTIES, THEMES, type Theme } from "@/lib/outils-perso/toeic/conseils";
import { Chiffre, carte } from "@/app/admin/graphiques";
import { Formulaire } from "@/app/admin/outils/commun";
import { discret, h2, nomDate } from "@/app/admin/outils/textes";
import { Conseils } from "./conseils";
import { Correction, Entrainement, Test } from "./seance";
import { versLeHaut, type Reponses } from "./serie";
import { Vocabulaire } from "./vocabulaire";

const bouton = "min-h-11";
const ONGLETS = [["exercices", "Exercices"], ["vocabulaire", "Vocabulaire"], ["conseils", "Conseils"], ["progres", "Mes résultats"]] as const;
type Onglet = (typeof ONGLETS)[number][0];
const NOMS_MODE: Record<Mode, string> = { complet: "Test complet", demi: "Demi-test", partie: "Entraînement", erreurs: "Révision des erreurs" };
const minutes = (s: number) => `${Math.max(1, Math.round(s / 60))} min`;
const LONGUEURS: [number, string][] = [[10, "Environ 10 questions"], [20, "Environ 20 questions"], [40, "Environ 40 questions"]];

type Contenu = { series: Serie[]; lexique: Lexique };
type Seance = { series: Serie[]; mode: Mode; fini?: { reponses: Reponses; resultat: Resultat } };

const fourchette = (total: number) => `entre ${Math.max(10, total - MARGE)} et ${Math.min(990, total + MARGE)}`;

function LigneResultat({ r }: { r: Resultat }) {
  const s = estTest(r) ? score(r.parties) : null;
  const [j, t] = Object.values(r.parties).reduce<[number, number]>(([a, b], v) => [a + v![0], b + v![1]], [0, 0]);
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100">
      <span>{nomDate(r.date)}, {NOMS_MODE[r.mode].toLowerCase()}{estTest(r) ? "" : ` (${Object.keys(r.parties).length > 1 ? "parties" : "partie"} ${Object.keys(r.parties).join(", ")})`}</span>
      <span className="tabular-nums">{j} sur {t}, {minutes(r.secondes)}{s && <strong>, environ {s.total}</strong>}</span>
    </li>
  );
}

type Props = {
  donnees: DonneesToeic;
  /** `cle` : champ en cours de saisie */
  modifier: (suivant: DonneesToeic, cle?: string) => void;
  /** État de l'enregistrement : base du site dans l'admin, navigateur sur la page publique */
  barre: React.ReactNode;
  aujourdhui: string;
};

/** Entraînement au TOEIC, commun à /outils/toeic et à l'outil personnel de l'admin */
export function EntrainementToeic({ donnees, modifier, barre, aujourdhui }: Props) {
  const [contenu, setContenu] = useState<Contenu | "erreur" | null>(null);
  const [onglet, setOnglet] = useState<Onglet>("exercices");
  const [seance, setSeance] = useState<Seance | null>(null);
  const [partie, setPartie] = useState(5);
  const [longueur, setLongueur] = useState(10);
  const [theme, setTheme] = useState<Theme | "">("");

  // Questions et mots : chargés à part, pour garder une page légère
  useEffect(() => {
    Promise.all([import("@/lib/outils-perso/toeic/questions.json"), import("@/lib/outils-perso/toeic/vocabulaire.json")]).then(
      ([q, v]) => setContenu({ series: q.default as unknown as Serie[], lexique: v.default as unknown as Lexique }),
      () => setContenu("erreur"),
    );
  }, []);

  if (contenu === "erreur") return <p role="alert" className="mt-6 text-sm text-red-700 dark:text-red-300">Les exercices n&apos;ont pas pu être chargés. Recharger la page.</p>;
  if (!contenu) return <p role="status" className={`${discret} mt-6`}>Chargement des exercices…</p>;
  const { series, lexique } = contenu;

  const lancer = (mode: Mode, choisies: Serie[]) => { if (choisies.length) { setSeance({ mode, series: choisies }); versLeHaut(); } };
  const finir = (reponses: Reponses, secondes: number) => {
    if (!seance) return;
    const suite = ajouterResultat(donnees, seance.series, reponses, { date: aujourdhui, mode: seance.mode, secondes });
    modifier(suite);
    setSeance({ ...seance, fini: { reponses, resultat: suite.resultats.at(-1)! } });
    versLeHaut();
  };

  if (seance && !seance.fini) {
    const Vue = seance.mode === "complet" || seance.mode === "demi" ? Test : Entrainement;
    return <Vue series={seance.series} mode={seance.mode} onFin={finir} onQuitter={() => setSeance(null)} />;
  }
  if (seance?.fini) {
    const { reponses, resultat } = seance.fini;
    const s = estTest(resultat) ? score(resultat.parties) : null;
    const [j, t] = Object.values(resultat.parties).reduce<[number, number]>(([a, b], v) => [a + v![0], b + v![1]], [0, 0]);
    return (
      <div className="mt-6 space-y-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <Chiffre label="Bonnes réponses" valeur={`${j} sur ${t}`} detail={`${Math.round((j / t) * 100)} %, en ${minutes(resultat.secondes)}`} />
          {s && <Chiffre label="Score estimé" valeur={String(s.total)} detail={`${fourchette(s.total)}, estimation non officielle`} />}
          {s && <Chiffre label="Écoute et lecture" valeur={`${s.ecoute} et ${s.lecture}`} detail="sur 495 chacune" />}
        </div>
        {barre}
        <Correction series={seance.series} reponses={reponses} />
        <Button className={bouton} onClick={() => setSeance(null)}>Revenir aux exercices</Button>
      </div>
    );
  }

  const { reglages, resultats, erreurs, vues } = donnees;
  const dernier = resultats.filter(estTest).at(-1);
  const scoreDernier = dernier && score(dernier.parties);
  const faibles = faiblesses(resultats);
  const sus = Object.values(donnees.cartes).filter(([n]) => n >= SU).length;
  const totalMots = lexique.reduce((n, l) => n + l.mots.length, 0);
  const totalQuestions = series.reduce((n, x) => n + x.questions.length, 0);
  const reste = reglages.examen ? jours(aujourdhui, reglages.examen) : null;
  const aRevoir = series.filter((x) => erreurs.includes(x.id));

  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Chiffre label="Dernier score estimé" valeur={scoreDernier ? String(scoreDernier.total) : "Aucun"} detail={scoreDernier ? `objectif ${reglages.objectif}` : "Faites un demi-test pour vous situer"} />
        <Chiffre label="Mots sus" valeur={String(sus)} detail={`sur ${totalMots}`} />
        <Chiffre label="À revoir" valeur={String(aRevoir.length)} detail="exercices ratés" />
        <Chiffre label="Examen" valeur={reste === null ? "Pas de date" : reste < 0 ? "Passé" : reste === 0 ? "Aujourd'hui" : `J-${reste}`} detail={reste === null ? "À noter dans Mes résultats" : nomDate(reglages.examen)} />
      </div>
      <div role="group" aria-label="Rubriques" className="flex flex-wrap gap-2">
        {ONGLETS.map(([id, nom]) => <Button key={id} variant={onglet === id ? "primary" : "secondary"} className={bouton} aria-pressed={onglet === id} onClick={() => setOnglet(id)}>{nom}</Button>)}
      </div>

      {onglet === "exercices" && (
        <div className="space-y-8">
          <section>
            <h2 className={h2}>Test blanc</h2>
            <p className={`${discret} mt-1`}>L&apos;audio ne passe qu&apos;une fois et la correction arrive à la fin. Prévoir un casque et du calme.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button className={bouton} onClick={() => lancer("demi", composer(series, "demi", vues))}>Demi-test, 100 questions</Button>
              <Button variant="secondary" className={bouton} onClick={() => lancer("complet", composer(series, "complet", vues))}>Test complet, 200 questions</Button>
            </div>
            <p className={`${discret} mt-2`}>Lecture : {DUREES.demi / 60} ou {DUREES.complet / 60} minutes. L&apos;écoute va plus vite qu&apos;au vrai test, car il n&apos;y a ni consignes ni questions lues à voix haute.</p>
          </section>
          <section>
            <h2 className={h2}>S&apos;entraîner sur une partie</h2>
            <div className="mt-3 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Choix label="Partie" valeur={partie} options={Object.entries(PARTIES).map(([p, x]): [number, string] => [Number(p), `${p}. ${x.nom}`])} onChange={setPartie} />
              {partie === 5 && <Choix<Theme | ""> label="Règle" valeur={theme} options={[["", "Toutes les règles"], ...(Object.keys(THEMES) as Theme[]).map((t): [Theme, string] => [t, THEMES[t].nom])]} onChange={setTheme} />}
              <Choix label="Longueur" valeur={longueur} options={LONGUEURS} onChange={setLongueur} />
            </div>
            <p className={`${discret} mt-3`}><strong>Conseil :</strong> {PARTIES[partie].conseils[0]}</p>
            <Button className={`${bouton} mt-3`} onClick={() => lancer("partie", entrainer(series, partie, longueur, vues, partie === 5 && theme ? theme : undefined))}>Commencer</Button>
          </section>
          <section>
            <h2 className={h2}>Revoir mes erreurs</h2>
            <p className={`${discret} mt-1`}>{aRevoir.length ? "Un exercice réussi en entier sort de cette liste." : "Aucune erreur à revoir pour le moment."}</p>
            {aRevoir.length > 0 && <Button variant="secondary" className={`${bouton} mt-3`} onClick={() => lancer("erreurs", aRevoir.slice(0, 10))}>Revoir {Math.min(10, aRevoir.length)} {aRevoir.length > 1 ? "exercices" : "exercice"}</Button>}
          </section>
          <p className={discret}>{totalQuestions} questions en tout. Celles jamais vues passent en premier.</p>
        </div>
      )}
      {onglet === "vocabulaire" && <>{barre}<Vocabulaire lexique={lexique} donnees={donnees} aujourdhui={aujourdhui} modifier={modifier} /></>}
      {onglet === "conseils" && <Conseils />}
      {onglet === "progres" && (
        <div className="space-y-8">
          {barre}
          <section>
            <h2 className={h2}>Réussite par partie</h2>
            {faibles.length === 0 ? <p className={`${discret} mt-1`}>Rien à afficher avant le premier exercice.</p> : (
              <ul className="mt-3 space-y-3">
                {faibles.map((f) => (
                  <li key={f.partie}>
                    <p className="flex justify-between gap-3 text-sm text-zinc-900 dark:text-zinc-100"><span>Partie {f.partie} : {PARTIES[f.partie].nom}</span><span className="tabular-nums"><strong>{f.pct} %</strong> sur {f.total} questions</span></p>
                    <div aria-hidden className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"><div className="h-full bg-emerald-700 dark:bg-emerald-500" style={{ width: `${f.pct}%` }} /></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className={h2}>Historique</h2>
            {resultats.length === 0 ? <p className={`${discret} mt-1`}>Aucun résultat pour le moment.</p> : <ul className={`${carte} mt-3 divide-y divide-zinc-200 dark:divide-zinc-800`}>{resultats.slice(-30).reverse().map((r, i) => <LigneResultat key={resultats.length - i} r={r} />)}</ul>}
            <p className={`${discret} mt-2`}>Les scores sont des estimations, pas des résultats officiels.</p>
          </section>
          <section>
            <h2 className={h2}>Réglages</h2>
            <div className={`${carte} mt-3 p-4`}><Formulaire champs={CHAMPS_TOEIC} valeurs={reglages} aujourdhui={aujourdhui} onChange={(cle, v) => modifier({ ...donnees, reglages: { ...reglages, [cle]: v } }, cle)} /></div>
          </section>
        </div>
      )}
    </div>
  );
}
