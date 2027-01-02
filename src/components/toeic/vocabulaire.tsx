"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { Choix, champ } from "@/components/simulateur/champs";
import { Button } from "@/components/ui/button";
import { plusJours } from "@/lib/outils-perso/fiches";
import { SU, noter, paquet, type DonneesToeic, type Lexique } from "@/lib/outils-perso/toeic";
import { carte } from "@/app/admin/graphiques";
import { Badge } from "@/app/admin/outils/commun";
import { discret, h2 } from "@/app/admin/outils/textes";

const bouton = "min-h-11";

/** Lit un mot avec une voix anglaise de l'appareil */
function dire(texte: string) {
  const s = window.speechSynthesis;
  if (!s) return;
  s.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = "en-US";
  const voix = s.getVoices().find((v) => v.lang.replace("_", "-") === "en-US") ?? s.getVoices().find((v) => v.lang.startsWith("en"));
  if (voix) u.voice = voix;
  u.rate = 0.9;
  s.speak(u);
}
const Dire = ({ mot }: { mot: string }) => (
  <Button variant="ghost" size="sm" className={`${bouton} min-w-11`} onClick={() => dire(mot)}><Volume2 aria-hidden size={18} /><span className="sr-only">Écouter {mot}</span></Button>
);

export function Vocabulaire({ lexique, donnees, aujourdhui, modifier }: { lexique: Lexique; donnees: DonneesToeic; aujourdhui: string; modifier: (d: DonneesToeic, cle?: string) => void }) {
  const [theme, setTheme] = useState("");
  const [file, setFile] = useState<string[] | null>(null);
  const [vu, setVu] = useState(false);
  const [cherche, setCherche] = useState("");
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const { cartes, reglages } = donnees;
  const themes = theme ? lexique.filter((t) => t.id === theme) : lexique;
  const mots = themes.flatMap((t) => t.mots);
  const fiche = new Map(lexique.flatMap((t) => t.mots).map((m) => [m[0], m]));
  const sus = mots.filter(([m]) => (cartes[m]?.[0] ?? 0) >= SU).length;
  // Nouveaux mots déjà commencés aujourd'hui
  const commences = Object.values(cartes).filter(([n, d]) => (n === 0 && d === aujourdhui) || (n === 1 && d === plusJours(aujourdhui, 1))).length;
  const duJour = paquet(mots.map(([m]) => m), cartes, aujourdhui, reglages.nouveaux, commences);
  const enPlus = mots.filter(([m]) => !cartes[m]).slice(0, 10).map(([m]) => m);
  const courant = file?.[0] ? fiche.get(file[0]) : undefined;
  const q = cherche.trim().toLowerCase();

  const repondre = (su: boolean) => {
    if (!file || !courant) return;
    const [mot] = courant;
    modifier({ ...donnees, cartes: { ...cartes, [mot]: noter(cartes[mot], su, aujourdhui) } });
    setFile(su ? file.slice(1) : [...file.slice(1), mot]);
    setVu(false);
  };
  const commencer = (l: string[]) => { setFile(l); setVu(false); };

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="max-w-sm"><Choix label="Thème" valeur={theme} options={[["", "Tous les thèmes"], ...lexique.map((t): [string, string] => [t.id, t.titre])]} onChange={(v) => { setTheme(v); setFile(null); }} /></div>
        <p className={discret}>{sus} mots sus sur {mots.length}. Un mot su revient après 1, 3, 7, 16 puis 35 jours. Un mot raté revient tout de suite.</p>
        {courant ? (
          <div className={`${carte} max-w-xl p-6`}>
            <p className={discret}>{file!.length} {file!.length > 1 ? "cartes restantes" : "carte restante"}</p>
            <div className="mt-2 flex items-center gap-2"><p lang="en" className="titre break-words text-3xl text-zinc-900 dark:text-zinc-100">{courant[0]}</p><Dire mot={courant[0]} /></div>
            <p lang="en" className="mt-3 text-base leading-7 text-zinc-800 dark:text-zinc-200">{courant[2]}</p>
            <div aria-live="polite">{vu && <p className="mt-3 text-lg font-semibold text-emerald-800 dark:text-emerald-300">{courant[1]}</p>}</div>
            <div className="mt-5 flex flex-wrap gap-3">
              {vu ? <><Button className={bouton} onClick={() => repondre(true)}>Je savais</Button><Button variant="secondary" className={bouton} onClick={() => repondre(false)}>À revoir</Button></> : <Button className={bouton} onClick={() => setVu(true)}>Voir la traduction</Button>}
              <Button variant="ghost" className={bouton} onClick={() => setFile(null)}>Arrêter</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            {file && <p role="status" className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Cartes terminées, bravo.</p>}
            {duJour.length > 0 ? <Button className={bouton} onClick={() => commencer(duJour)}>Réviser {duJour.length} {duJour.length > 1 ? "mots" : "mot"}</Button>
              : enPlus.length > 0 ? <><p className={discret}>Plus rien à réviser aujourd&apos;hui dans ce thème.</p><Button variant="secondary" className={bouton} onClick={() => commencer(enPlus)}>Apprendre {enPlus.length} mots de plus</Button></>
              : <p className={discret}>Tous les mots sont commencés, et rien n&apos;est à revoir aujourd&apos;hui.</p>}
          </div>
        )}
      </section>
      <section>
        <h2 className={h2}>Tous les mots</h2>
        <label className="mt-3 block max-w-sm text-sm text-zinc-700 dark:text-zinc-300">Chercher en anglais ou en français<input type="search" className={`${champ} mt-1`} value={cherche} onChange={(e) => setCherche(e.target.value)} /></label>
        {themes.map((t) => {
          const lignes = t.mots.filter((m) => !q || m[0].toLowerCase().includes(q) || m[1].toLowerCase().includes(q));
          return lignes.length > 0 && (
            <details key={`${t.id}-${q ? "filtre" : theme}`} open={Boolean(q || theme)} className={`${carte} mt-3`}>
              <summary className="min-h-11 cursor-pointer px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-100">{t.titre} <span className="font-normal text-zinc-600 dark:text-zinc-400">({lignes.length})</span></summary>
              <ul className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {lignes.map(([m, fr, ex]) => (
                  <li key={m} className="flex items-center gap-2 py-1 pl-4 pr-2">
                    <div className="min-w-0 flex-1 py-1">
                      <p className="break-words text-sm text-zinc-900 dark:text-zinc-100"><strong lang="en">{m}</strong> : {fr}</p>
                      <p lang="en" className={`${discret} break-words`}>{ex}</p>
                    </div>
                    {(cartes[m]?.[0] ?? 0) >= SU && <Badge ton="bon">Su</Badge>}
                    <Dire mot={m} />
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </section>
    </div>
  );
}
