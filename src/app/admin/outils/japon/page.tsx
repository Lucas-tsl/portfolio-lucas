import type { Metadata } from "next";
import { nomDate, h2, discret } from "../textes";
import { carte } from "../../graphiques";
import { Candidatures } from "../candidatures/candidatures";
import { PageOutil } from "../page-outil";
import { PLATEFORMES, REPERES } from "@/lib/outils-perso/japon";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Emploi au Japon", robots: { index: false, follow: false } };

const lien = "font-medium text-emerald-700 hover:underline dark:text-emerald-400";

export default function JaponPage() {
  return (
    <PageOutil outil="candidatures" titre="Emploi au Japon" intro="Où chercher, ce qu'il faut savoir, et les offres que j'ai repérées.">
      {({ donnees, version, aujourdhui }) => (
        <>
          <section className="mt-6">
            <h2 className={h2}>Où chercher</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {PLATEFORMES.map((p) => (
                <li key={p.nom} className={`${carte} p-4`}>
                  <a href={p.lien} target="_blank" rel="noopener noreferrer" className={lien}>{p.nom}<span className="sr-only"> (nouvel onglet)</span></a>
                  <p className={discret}>{p.texte}</p>
                </li>
              ))}
            </ul>
          </section>
          <h2 className={`${h2} mt-10`}>Mes offres au Japon</h2>
          <Candidatures initial={donnees.candidatures} version={version} aujourdhui={aujourdhui} japon />
          <section className="mt-10">
            <h2 className={h2}>Visas et salaires</h2>
            <ul className="mt-3 grid gap-3 lg:grid-cols-2">
              {REPERES.map((r) => (
                <li key={r.titre} className={`${carte} p-4`}>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">{r.titre}</h3>
                  <p className={`${discret} mt-1`}>{r.texte}</p>
                  <p className={`${discret} mt-1`}>
                    <a href={r.lien} target="_blank" rel="noopener noreferrer" className={lien}>{r.source}<span className="sr-only"> (nouvel onglet)</span></a>, vérifié le {nomDate(r.verifie)}
                  </p>
                </li>
              ))}
            </ul>
            <p className={`${discret} mt-3`}>À confirmer auprès de l&apos;ambassade ou de l&apos;immigration japonaise avant toute démarche.</p>
          </section>
        </>
      )}
    </PageOutil>
  );
}
