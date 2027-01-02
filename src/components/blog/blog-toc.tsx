"use client";

import { useEffect, useRef, useState } from "react";
import type { TocEntry } from "@/lib/blog-utils";
import { defilement } from "@/lib/defilement";

// Un titre est atteint quand il passe sous la barre du haut (les ancres s'arrêtent à 96 px)
const LIGNE = 120;
const GESTES = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

/** Sommaire des articles et des pages légales */
export function BlogToc({ entries }: { entries: TocEntry[] }) {
  const [activeId, setActiveId] = useState<string>("");

  // Rubrique choisie au clic : elle reste surlignée tant que le visiteur ne défile pas lui-même,
  // car les dernières, trop près du bas de la page, ne peuvent pas remonter jusqu'en haut
  const choisie = useRef(false);

  useEffect(() => {
    if (entries.length === 0) return;

    let image = 0;
    const suivre = () => {
      image = 0;
      if (choisie.current) return;
      const titres = entries.flatMap(({ id }) => document.getElementById(id) ?? []);
      const enBas = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const actif = enBas ? titres.at(-1) : titres.findLast((t) => t.getBoundingClientRect().top <= LIGNE);
      setActiveId(actif?.id ?? "");
    };
    const demander = () => { image ||= requestAnimationFrame(suivre); };
    const liberer = () => { choisie.current = false; };

    demander();
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    GESTES.forEach((g) => window.addEventListener(g, liberer, { passive: true }));
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
      GESTES.forEach((g) => window.removeEventListener(g, liberer));
    };
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <nav aria-label="Table des matières" className="sticky top-24 hidden xl:block">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        Sommaire
      </p>
      <ul className="space-y-1.5 border-l border-zinc-200 dark:border-zinc-800">
        {entries.map(({ id, text, level }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={[
                "block py-0.5 text-sm leading-snug transition-colors",
                level === 2 ? "pl-4" : "pl-7",
                activeId === id
                  ? "border-l-2 -ml-px border-emerald-500 font-medium text-emerald-600 dark:text-emerald-400"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
              ].join(" ")}
              onClick={(e) => {
                e.preventDefault();
                choisie.current = true;
                setActiveId(id);
                document.getElementById(id)?.scrollIntoView({ behavior: defilement() });
              }}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
