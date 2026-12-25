// Éléments de mesure partagés par la vue d'ensemble et les statistiques. Une seule série par graphique, valeurs toujours lisibles en texte.
import Link from "next/link";

const nf = new Intl.NumberFormat("fr-FR");
export const nombre = (n: number) => nf.format(n);
const jourCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

export const carte = "rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900";
export const lienVert = "text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400";

export function Chiffre({ label, valeur, detail, href }: { label: string; valeur: string; detail?: string; href?: string }) {
  const contenu = (
    <>
      <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{label}</p>
      <p className="titre mt-1 text-2xl text-zinc-900 dark:text-zinc-100">{valeur}</p>
      {detail && <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">{detail}</p>}
    </>
  );
  return href ? (
    <Link href={href} className={`${carte} block p-4 transition hover:border-emerald-600`}>{contenu}</Link>
  ) : (
    <div className={`${carte} p-4`}>{contenu}</div>
  );
}

/** Évolution en toutes lettres ; rien à dire si la période d'avant est vide ou incomplète */
export function evolution(valeur: number, avant: number | undefined, jours: number): string {
  if (!avant) return `sur ${jours} jours`;
  const ecart = Math.round(((valeur - avant) / avant) * 100);
  return `${ecart > 0 ? "+" : ""}${nombre(ecart)} % par rapport aux ${jours} jours d'avant`;
}

type Jour = { day: string; visites: number; pagesVues: number };

/** Une barre par jour, ou par semaine au-delà de 90 jours */
export function VisitesParJour({ parJour }: { parJour: Jour[] }) {
  const semaine = parJour.length > 90;
  const barres: Jour[] = [];
  if (semaine) {
    for (let fin = parJour.length; fin > 0; fin -= 7) {
      const bloc = parJour.slice(Math.max(0, fin - 7), fin);
      barres.unshift({
        day: bloc[0].day,
        visites: bloc.reduce((n, d) => n + d.visites, 0),
        pagesVues: bloc.reduce((n, d) => n + d.pagesVues, 0),
      });
    }
  } else barres.push(...parJour);

  const pic = Math.max(0, ...barres.map((d) => d.visites));
  const pas = Math.ceil(barres.length / 6);
  const nom = (d: Jour) => `${semaine ? "Semaine du " : ""}${jourCourt.format(new Date(d.day))}`;
  return (
    <figure>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        Pic : {nombre(pic)} {pic > 1 ? "visites" : "visite"} en {semaine ? "une semaine" : "un jour"}
      </p>
      <div className="mt-2 flex h-40 items-end gap-[2px] border-b border-zinc-300 dark:border-zinc-700" role="img" aria-label={`Visites par ${semaine ? "semaine" : "jour"}, détail dans le tableau`}>
        {barres.map((d, i) => (
          <div key={d.day} className="group relative flex h-full flex-1 items-end">
            <div
              className="mx-auto w-full max-w-6 rounded-t-[4px] bg-emerald-700 transition-opacity group-hover:opacity-80 dark:bg-emerald-500"
              style={{ height: d.visites ? `${Math.max(3, (d.visites / pic) * 100)}%` : "0" }}
            />
            <div
              className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-xs text-white shadow group-hover:block dark:bg-zinc-100 dark:text-zinc-900 ${
                i < barres.length / 3 ? "left-0" : i > (barres.length * 2) / 3 ? "right-0" : "left-1/2 -translate-x-1/2"
              }`}
            >
              <b>{nom(d)}</b> · {nombre(d.visites)} visite(s) · {nombre(d.pagesVues)} page(s)
            </div>
          </div>
        ))}
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-zinc-600 dark:text-zinc-400" aria-hidden>
        {barres.map((d, i) =>
          i % pas === 0 && i < barres.length - pas / 2 ? (
            <span key={d.day} className="absolute whitespace-nowrap" style={{ left: `${(i / barres.length) * 100}%` }}>
              {jourCourt.format(new Date(d.day))}
            </span>
          ) : null
        )}
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer text-xs font-medium text-emerald-700 dark:text-emerald-400">Voir le tableau</summary>
        <div className="mt-2 max-h-72 overflow-y-auto">
          <table className="w-full text-left text-xs tabular-nums text-zinc-800 dark:text-zinc-200">
            <thead className="text-zinc-600 dark:text-zinc-400">
              <tr>
                <th className="py-1 font-medium">{semaine ? "Semaine" : "Jour"}</th>
                <th className="py-1 text-right font-medium">Visites</th>
                <th className="py-1 text-right font-medium">Pages vues</th>
              </tr>
            </thead>
            <tbody>
              {[...barres].reverse().map((d) => (
                <tr key={d.day} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="py-1">{nom(d)}</td>
                  <td className="py-1 text-right">{nombre(d.visites)}</td>
                  <td className="py-1 text-right">{nombre(d.pagesVues)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

type Ligne = { cle: string; label: string; count: number; href?: string; affiche?: string };

/** Classement : le nom et la valeur en texte, la barre en appui */
export function Classement({ titre, note, lignes, vide = "Rien sur cette période." }: { titre: string; note?: string; lignes: Ligne[]; vide?: string }) {
  const max = Math.max(1, ...lignes.map((l) => l.count));
  return (
    <section className={`${carte} min-w-0 p-5`}>
      <h2 className="titre text-base text-zinc-900 dark:text-zinc-100">{titre}</h2>
      {note && <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{note}</p>}
      {lignes.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{vide}</p>
      ) : (
        <ol className="mt-4 space-y-3">
          {lignes.map((l) => (
            <li key={l.cle}>
              <div className="flex items-baseline justify-between gap-4 text-sm text-zinc-900 dark:text-zinc-100">
                {l.href ? <a href={l.href} className="min-w-0 truncate hover:underline">{l.label}</a> : <span className="min-w-0 truncate">{l.label}</span>}
                <span className="shrink-0 font-semibold tabular-nums">{l.affiche ?? nombre(l.count)}</span>
              </div>
              {!l.affiche && (
                <div className="mt-1 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800" aria-hidden>
                  <div className="h-full rounded-full bg-emerald-700 dark:bg-emerald-500" style={{ width: `${(l.count / max) * 100}%` }} />
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
