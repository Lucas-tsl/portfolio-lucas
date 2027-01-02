import { GENERAUX, PARTIES, PROGRAMME, SOURCES, THEMES } from "@/lib/outils-perso/toeic/conseils";
import { carte, lienVert } from "@/app/admin/graphiques";
import { discret, h2 } from "@/app/admin/outils/textes";

const Liste = ({ lignes }: { lignes: string[] }) => <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-zinc-800 dark:text-zinc-200">{lignes.map((l) => <li key={l}>{l}</li>)}</ul>;
const Lien = ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" className={lienVert}>{children}<span className="sr-only"> (nouvel onglet)</span></a>;
const titre3 = "font-semibold text-zinc-900 dark:text-zinc-100";

export function Conseils() {
  return (
    <div className="space-y-8">
      <section>
        <h2 className={h2}>Le jour du test</h2>
        <p className={`${discret} mt-1`}>200 questions : 100 d&apos;écoute en 45 minutes environ, puis 100 de lecture en 75 minutes. Score de 10 à 990.</p>
        <Liste lignes={GENERAUX} />
      </section>
      <section>
        <h2 className={h2}>Partie par partie</h2>
        <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
          {Object.entries(PARTIES).map(([p, x]) => (
            <div key={p} className={`${carte} p-4`}>
              <h3 className={titre3}>Partie {p} : {x.nom}</h3>
              <p className={discret}>{x.nombre} questions, {x.rythme}.</p>
              <Liste lignes={x.conseils} />
            </div>
          ))}
        </div>
      </section>
      <section>
        <h2 className={h2}>Les règles à connaître</h2>
        <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
          {Object.entries(THEMES).map(([t, x]) => <div key={t} className={`${carte} p-4`}><h3 className={titre3}>{x.nom}</h3><Liste lignes={x.regles} /></div>)}
        </div>
      </section>
      <section>
        <h2 className={h2}>Programme de trois semaines</h2>
        <p className={`${discret} mt-1`}>Environ 45 minutes par jour.</p>
        <div className="mt-3 grid items-start gap-3 md:grid-cols-3">
          {PROGRAMME.map((s) => <div key={s.titre} className={`${carte} p-4`}><h3 className={titre3}>{s.titre}</h3><Liste lignes={s.jours} /></div>)}
        </div>
      </section>
      <section>
        <h2 className={h2}>D&apos;où vient le contenu</h2>
        <div className={`${discret} mt-1 space-y-2`}>
          <p>Les questions sont des exercices dans le style du TOEIC, pas des questions officielles. Elles viennent de <Lien href={SOURCES.questions}>TOEIC Question Ocean</Lien> (Chun-Hsiung Luo, licence MIT), avec des corrections réécrites en français. Cinq photos viennent de Pexels, les vingt autres sont générées.</p>
          <p>Le vocabulaire a été choisi en s&apos;appuyant sur la <Lien href={SOURCES.mots}>TOEIC Service List</Lien> (Browne et Culligan, licence CC BY-SA 4.0). Les voix de l&apos;écoute sont synthétiques, avec <Lien href={SOURCES.voix}>Kokoro</Lien>.</p>
          <p>Le format du test vient du <Lien href={SOURCES.format}>guide d&apos;ETS</Lien>, et le score estimé d&apos;un <Lien href={SOURCES.bareme}>barème indicatif</Lien> : ETS n&apos;en publie pas. Avant l&apos;examen, faites aussi le <Lien href={SOURCES.exemple}>test d&apos;exemple officiel</Lien>.</p>
          <p>TOEIC est une marque d&apos;ETS, qui n&apos;a ni relu ni approuvé cette page.</p>
        </div>
      </section>
    </div>
  );
}
