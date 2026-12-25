"use client";

import { useEffect, useRef, useState } from "react";
import { euros } from "@/components/simulateur/champs";

export type Serie = { id: string; nom: string; couleur: number; valeurs: number[] };

/** Couleur d'une solution : la même partout, quel que soit son rang. Testées pour les daltoniens, en clair et en sombre. */
export const COULEURS = [
  "text-[#257de0] dark:text-[#338ced]",
  "text-[#f47230] dark:text-[#e76624]",
  "text-[#00b894] dark:text-[#00a888]",
  "text-[#6a4ce2] dark:text-[#9887ef]",
  "text-[#ee7fac] dark:text-[#e24d8b]",
  "text-[#008a17] dark:text-[#0aac23]",
];
export const Pastille = ({ couleur }: { couleur: number }) => (
  <svg aria-hidden viewBox="0 0 12 12" className={`size-3 shrink-0 ${COULEURS[couleur]}`}><rect width="12" height="12" rx="3" fill="currentColor" /></svg>
);

const HAUTEUR = 280;
const BORD = { gauche: 62, droite: 12, haut: 12, bas: 28 };

/** Reste par mois, en escalier. Les valeurs exactes sont aussi dans le tableau de la page. */
export function Courbe({ series, mois, courts, choisi }: { series: Serie[]; mois: string[]; courts: string[]; choisi: number }) {
  const cadre = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(0);
  const [survol, setSurvol] = useState<number | null>(null);
  useEffect(() => {
    const observateur = new ResizeObserver(([e]) => setLargeur(Math.round(e.contentRect.width)));
    if (cadre.current) observateur.observe(cadre.current);
    return () => observateur.disconnect();
  }, []);

  const n = mois.length;
  const toutes = series.flatMap((s) => s.valeurs);
  const [min, max] = [Math.min(...toutes) - 20, Math.max(...toutes) + 20];
  const pas = [20, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 50000].find((p) => (max - min) / p <= 5) ?? 100000;
  const bas = Math.floor(min / pas) * pas;
  const haut = Math.ceil(max / pas) * pas;
  const zone = largeur - BORD.gauche - BORD.droite;
  const x = (i: number) => BORD.gauche + (i * zone) / n;
  const y = (v: number) => BORD.haut + ((haut - v) * (HAUTEUR - BORD.haut - BORD.bas)) / (haut - bas);
  const reperes = Array.from({ length: Math.round((haut - bas) / pas) + 1 }, (_, i) => bas + i * pas);
  const pasMois = Math.ceil((n * 46) / Math.max(1, zone));
  const vu = Math.min(survol ?? choisi, n - 1);

  return (
    <div>
      <div
        ref={cadre}
        className="relative h-[280px]"
        onPointerMove={(e) => {
          const px = e.clientX - e.currentTarget.getBoundingClientRect().left - BORD.gauche;
          setSurvol(Math.max(0, Math.min(n - 1, Math.floor((px * n) / zone))));
        }}
        onPointerLeave={() => setSurvol(null)}
      >
        {largeur > 0 && (
          <svg viewBox={`0 0 ${largeur} ${HAUTEUR}`} className="block size-full" role="img" aria-label="Reste par mois pour chaque solution, valeurs dans le tableau">
            {reperes.map((v) => (
              <g key={v}>
                <line x1={BORD.gauche} x2={largeur - BORD.droite} y1={y(v)} y2={y(v)} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={v === 0 ? 2 : 1} />
                <text x={BORD.gauche - 8} y={y(v) + 4} textAnchor="end" className="fill-zinc-600 text-xs dark:fill-zinc-400">{euros(v)}</text>
              </g>
            ))}
            {courts.map((t, i) => i % pasMois === 0 && (
              <text key={i} x={x(i + 0.5)} y={HAUTEUR - 6} textAnchor="middle" className="fill-zinc-600 text-xs dark:fill-zinc-400">{t}</text>
            ))}
            <rect x={x(vu)} width={zone / n} y={BORD.haut} height={HAUTEUR - BORD.haut - BORD.bas} className="fill-zinc-500/10" />
            {series.map((s, k) => {
              // Deux solutions au même niveau : la seconde en pointillés laisse voir la première
              const cachee = series.slice(0, k).some((p) => p.valeurs.every((v, i) => Math.abs(y(v) - y(s.valeurs[i])) < 4));
              return (
                <path
                  key={s.id}
                  d={s.valeurs.map((v, i) => `${i ? "V" : `M${x(0)} `}${y(v)}H${x(i + 1)}`).join("")}
                  className={COULEURS[s.couleur]}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  strokeDasharray={cachee ? "10 10" : undefined}
                />
              );
            })}
          </svg>
        )}
        {survol !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 max-w-56 rounded-md bg-zinc-900 px-3 py-2 text-xs text-white shadow dark:bg-zinc-100 dark:text-zinc-900"
            style={vu < n / 2 ? { left: x(vu + 1) + 8 } : { right: largeur - x(vu) + 8 }}
          >
            <b>{mois[vu]}</b>
            {[...series].sort((a, b) => b.valeurs[vu] - a.valeurs[vu]).map((s) => (
              <div key={s.id} className="mt-1 flex items-center gap-2"><Pastille couleur={s.couleur} /><b className="whitespace-nowrap tabular-nums">{euros(s.valeurs[vu])}</b><span className="min-w-0 truncate">{s.nom}</span></div>
            ))}
          </div>
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
        {series.map((s) => <li key={s.id} className="flex items-center gap-2"><Pastille couleur={s.couleur} />{s.nom}</li>)}
      </ul>
    </div>
  );
}
