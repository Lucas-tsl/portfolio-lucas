"use client";

import { Check, Languages } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLangue } from "./contexte";
import { LANGUES, memePage, NOMS_LANGUES } from "./langues";

/** Bouton du menu : ouvre la même page dans une autre langue */
export function ChoixLangue() {
  const { langue, t } = useLangue();
  const page = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const bloc = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!ouvert) return;
    const auClavier = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      bouton.current?.focus();
    };
    const dehors = (e: Event) => {
      if (!bloc.current?.contains(e.target as Node)) setOuvert(false);
    };
    document.addEventListener("keydown", auClavier);
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("focusin", dehors);
    return () => {
      document.removeEventListener("keydown", auClavier);
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("focusin", dehors);
    };
  }, [ouvert]);

  return (
    <div ref={bloc} className="relative">
      <button
        ref={bouton}
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-label={`${t("Langue")} : ${NOMS_LANGUES[langue]}`}
        aria-expanded={ouvert}
        aria-controls="choix-langue"
        className="inline-flex items-center gap-1 rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <Languages size={18} aria-hidden="true" />
        <span className="text-xs font-semibold uppercase" aria-hidden="true">{langue}</span>
      </button>
      {ouvert && (
        <ul id="choix-langue" className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-zinc-200 bg-white p-1 text-sm shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
          {LANGUES.map((l) => (
            <li key={l}>
              {/* Lien classique : la page se recharge dans sa langue */}
              <a
                href={memePage(page, l)}
                hrefLang={l}
                lang={l}
                aria-current={l === langue ? "true" : undefined}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {NOMS_LANGUES[l]}
                {l === langue && <Check size={14} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
