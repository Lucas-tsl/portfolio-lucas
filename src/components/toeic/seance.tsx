"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Choix } from "@/components/simulateur/champs";
import { Button } from "@/components/ui/button";
import { DUREES, bilan, pauseApres, tempsLecture, type Mode, type Serie } from "@/lib/outils-perso/toeic";
import { PARTIES } from "@/lib/outils-perso/toeic/conseils";
import { carte } from "@/app/admin/graphiques";
import { discret, h2 } from "@/app/admin/outils/textes";
import { Decompte, SerieVue, cleDe, nomDuree, versLeHaut, type Reponses } from "./serie";

const bouton = "min-h-11";
const audioDe = (s: Serie) => `/audio/toeic/${s.id}.mp3`;
const VITESSES: [number, string][] = [[0.8, "Lente"], [1, "Normale"], [1.2, "Rapide"]];

type Props = {
  series: Serie[];
  mode: Mode;
  onFin: (reponses: Reponses, secondes: number) => void;
  onQuitter: () => void;
};

/** Numéro de la première question de chaque série */
const numeros = (series: Serie[]) => series.reduce<number[]>((l, s, i) => [...l, i ? l[i - 1] + series[i - 1].questions.length : 1], []);

/** Fermer l'onglet en pleine séance : le navigateur demande confirmation */
function useGardeFou() {
  useEffect(() => {
    const avant = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avant);
    return () => window.removeEventListener("beforeunload", avant);
  }, []);
}

function Entete({ serie, rang, total, children }: { serie: Serie; rang: string; total: number; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 className={h2}>Partie {serie.partie} : {PARTIES[serie.partie].nom}</h2>
      <p className={`${discret} tabular-nums`}>Question {rang} sur {total}</p>
      {children}
    </div>
  );
}
const rangDe = (premier: number, s: Serie) => (s.questions.length > 1 ? `${premier} à ${premier + s.questions.length - 1}` : String(premier));

/** Une série à la fois, corrigée aussitôt */
export function Entrainement({ series, onFin, onQuitter }: Props) {
  const [i, setI] = useState(0);
  const [reponses, setReponses] = useState<Reponses>({});
  const [corrige, setCorrige] = useState(false);
  const [vitesse, setVitesse] = useState(1);
  const debut = useRef(0);
  const haut = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  useGardeFou();
  useEffect(() => { debut.current = Date.now(); }, []);
  useEffect(() => { if (audio.current) audio.current.playbackRate = vitesse; }, [vitesse, i]);

  const serie = series[i];
  const debuts = useMemo(() => numeros(series), [series]);
  const total = debuts.at(-1)! + series.at(-1)!.questions.length - 1;
  const complete = serie.questions.every((_, k) => reponses[cleDe(serie, k)] !== undefined);
  const suivant = () => {
    if (i === series.length - 1) return onFin(reponses, Math.round((Date.now() - debut.current) / 1000));
    setI(i + 1);
    setCorrige(false);
    haut.current?.focus();
    haut.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div ref={haut} tabIndex={-1} className="mt-6 scroll-mt-20 space-y-5 outline-none">
      <Entete serie={serie} rang={rangDe(debuts[i], serie)} total={total}>
        {serie.partie >= 5 && !corrige && (
          <Decompte key={serie.id} secondes={tempsLecture(serie)} onFin={() => {}}>
            {(r) => <p className={`text-sm font-semibold tabular-nums ${r ? "text-zinc-900 dark:text-zinc-100" : "text-amber-800 dark:text-amber-300"}`}>{r ? `Temps conseillé : ${nomDuree(r)}` : "Temps conseillé dépassé"}</p>}
          </Decompte>
        )}
      </Entete>
      {serie.partie <= 4 && (
        <div className="flex flex-wrap items-end gap-4">
          <audio ref={audio} key={serie.id} controls preload="auto" src={audioDe(serie)} aria-label="Audio de la question" className="w-full max-w-md" onPlay={(e) => { e.currentTarget.playbackRate = vitesse; }} />
          <div className="w-36"><Choix label="Vitesse" valeur={vitesse} options={VITESSES} onChange={setVitesse} /></div>
        </div>
      )}
      <SerieVue serie={serie} premier={debuts[i]} reponses={reponses} corrige={corrige} onReponse={(cle, k) => setReponses((r) => ({ ...r, [cle]: k }))} />
      <div className="flex flex-wrap gap-3">
        {corrige ? <Button className={bouton} onClick={suivant}>{i === series.length - 1 ? "Voir le résultat" : "Suivant"}</Button> : <Button className={bouton} disabled={!complete} onClick={() => setCorrige(true)}>Vérifier</Button>}
        <Button variant="ghost" className={bouton} onClick={onQuitter}>Arrêter sans enregistrer</Button>
      </div>
    </div>
  );
}

/** Écoute du test : chaque audio passe une fois, puis la question suivante arrive toute seule */
function Ecoute({ series, debuts, total, reponses, onReponse, onFin }: { series: Serie[]; debuts: number[]; total: number; reponses: Reponses; onReponse: (cle: string, k: number) => void; onFin: () => void }) {
  const [i, setI] = useState(0);
  const [etat, setEtat] = useState<"audio" | "bloque" | "erreur" | "pause">("audio");
  const audio = useRef<HTMLAudioElement>(null);
  const serie = series[i];
  const jouer = () => void audio.current?.play().then(() => setEtat("audio"), (e: unknown) => { if ((e as DOMException).name === "NotAllowedError") setEtat("bloque"); });
  // Le même lecteur sert tout le test : Safari n'autorise le son que sur un lecteur déjà lancé par un clic
  useEffect(jouer, [i]);
  const suivant = () => {
    if (i === series.length - 1) return onFin();
    setEtat("audio");
    setI(i + 1);
  };
  return (
    <div className="space-y-5">
      <Entete serie={serie} rang={rangDe(debuts[i], serie)} total={total} />
      <audio ref={audio} src={audioDe(serie)} preload="auto" onEnded={() => setEtat("pause")} onError={() => setEtat("erreur")} />
      {series[i + 1] && <link rel="prefetch" href={audioDe(series[i + 1])} />}
      <div className={`${carte} flex min-h-14 items-center px-4 py-2 text-sm font-medium text-zinc-900 dark:text-zinc-100`}>
        {etat === "audio" && "Écoute en cours. L'audio ne passe qu'une fois."}
        {etat === "bloque" && <Button size="sm" className={bouton} onClick={jouer}><Play aria-hidden size={14} /> Lancer l&apos;audio</Button>}
        {etat === "erreur" && <span className="flex flex-wrap items-center gap-3">L&apos;audio n&apos;a pas pu être chargé.<Button size="sm" className={bouton} onClick={() => { audio.current?.load(); jouer(); }}>Réessayer</Button><Button size="sm" variant="secondary" className={bouton} onClick={suivant}>Passer</Button></span>}
        {etat === "pause" && <Decompte key={serie.id} secondes={pauseApres(serie)} onFin={suivant}>{(r) => <span className="tabular-nums">Question suivante dans {r} s</span>}</Decompte>}
      </div>
      <SerieVue serie={serie} premier={debuts[i]} reponses={reponses} corrige={false} onReponse={onReponse} />
    </div>
  );
}

/** Test complet ou demi-test : écoute, puis lecture chronométrée, corrigé à la fin */
export function Test({ series, mode, onFin, onQuitter }: Props) {
  const [etape, setEtape] = useState<"ecoute" | "entracte" | "lecture">("ecoute");
  const [reponses, setReponses] = useState<Reponses>({});
  const [i, setI] = useState(0);
  const [confirmer, setConfirmer] = useState(false);
  const debut = useRef(0);
  useGardeFou();
  useEffect(() => { debut.current = Date.now(); }, []);
  const debuts = useMemo(() => numeros(series), [series]);
  const total = debuts.at(-1)! + series.at(-1)!.questions.length - 1;
  const ecoute = useMemo(() => series.filter((s) => s.partie <= 4), [series]);
  const lecture = useMemo(() => series.filter((s) => s.partie > 4), [series]);
  const debutsLecture = debuts.slice(ecoute.length);
  const repondre = (cle: string, k: number) => setReponses((r) => ({ ...r, [cle]: k }));
  const finir = () => onFin(reponses, Math.round((Date.now() - debut.current) / 1000));
  const vides = lecture.reduce((n, s) => n + s.questions.filter((_, k) => reponses[cleDe(s, k)] === undefined).length, 0);
  const quitter = <Button variant="ghost" className={bouton} onClick={onQuitter}>Abandonner le test</Button>;

  if (etape === "ecoute") return <div className="mt-6 space-y-5"><Ecoute series={ecoute} debuts={debuts} total={total} reponses={reponses} onReponse={repondre} onFin={() => setEtape("entracte")} />{quitter}</div>;
  if (etape === "entracte")
    return (
      <div className={`${carte} mt-6 space-y-3 p-5`}>
        <h2 className={h2}>L&apos;écoute est finie</h2>
        <p className={discret}>La lecture dure {DUREES[mode === "complet" ? "complet" : "demi"] / 60} minutes. Vous pouvez revenir en arrière et changer vos réponses. Au vrai test, il n&apos;y a pas de pause ici.</p>
        <div className="flex flex-wrap gap-3"><Button className={bouton} onClick={() => setEtape("lecture")}>Commencer la lecture</Button>{quitter}</div>
      </div>
    );
  const serie = lecture[i];
  const aller = (n: number) => { setI(n); setConfirmer(false); versLeHaut(); };
  return (
    <div className="mt-6 space-y-5">
      <div className="sticky top-[var(--haut,0px)] z-10 -mx-2 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-2 py-2 dark:border-zinc-800 dark:bg-zinc-950">
        <Decompte secondes={DUREES[mode === "complet" ? "complet" : "demi"]} onFin={finir}>
          {(r) => <p className={`text-lg font-semibold tabular-nums ${r <= 300 ? "text-amber-800 dark:text-amber-300" : "text-zinc-900 dark:text-zinc-100"}`}>{nomDuree(r)}<span className="sr-only"> restantes</span></p>}
        </Decompte>
        <p className={`${discret} tabular-nums`}>{vides} sans réponse</p>
      </div>
      <Entete serie={serie} rang={rangDe(debutsLecture[i], serie)} total={total} />
      <SerieVue serie={serie} premier={debutsLecture[i]} reponses={reponses} corrige={false} onReponse={repondre} />
      <div className="flex flex-wrap items-end gap-3">
        <Button variant="secondary" className={bouton} disabled={i === 0} onClick={() => aller(i - 1)}>Précédent</Button>
        {i < lecture.length - 1 && <Button className={bouton} onClick={() => aller(i + 1)}>Suivant</Button>}
        <div className="w-56"><Choix label="Aller à" valeur={i} options={lecture.map((s, n): [number, string] => [n, `Partie ${s.partie}, ${rangDe(debutsLecture[n], s)}${s.questions.some((_, k) => reponses[cleDe(s, k)] === undefined) ? "" : " (fait)"}`])} onChange={aller} /></div>
        {confirmer ? <Button variant="danger" className={bouton} onClick={finir}>{vides ? `Terminer avec ${vides} sans réponse` : "Confirmer la fin du test"}</Button> : <Button variant={i === lecture.length - 1 ? "primary" : "secondary"} className={bouton} onClick={() => setConfirmer(true)}>Terminer le test</Button>}
        {quitter}
      </div>
    </div>
  );
}

/** Après la séance : réussite par partie et erreurs expliquées */
export function Correction({ series, reponses }: { series: Serie[]; reponses: Reponses }) {
  const debuts = useMemo(() => numeros(series), [series]);
  const b = bilan(series, reponses);
  const ratees = series.map((s, i) => ({ s, premier: debuts[i] })).filter(({ s }) => s.questions.some((q, k) => reponses[cleDe(s, k)] !== q.bonne));
  return (
    <>
      <ul className={`${carte} divide-y divide-zinc-200 dark:divide-zinc-800`}>
        {Object.entries(b).map(([p, v]) => (
          <li key={p} className="flex items-baseline justify-between gap-3 px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100">
            <span>Partie {p} : {PARTIES[Number(p)].nom}</span>
            <span className="font-semibold tabular-nums">{v![0]} sur {v![1]}</span>
          </li>
        ))}
      </ul>
      {ratees.length > 0 && (
        <section>
          <h3 className={h2}>Vos erreurs</h3>
          <ul className="mt-3 space-y-4">
            {ratees.map(({ s, premier }) => (
              <li key={s.id} className={`${carte} space-y-4 p-4`}>
                {s.partie <= 4 && <audio controls preload="none" src={audioDe(s)} aria-label={`Audio de la question ${premier}`} className="w-full max-w-md" />}
                <SerieVue serie={s} premier={premier} reponses={reponses} corrige />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
