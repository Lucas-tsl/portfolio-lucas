"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/data/faq-data";
import type { FaqItem } from "@/data/faq-data";
import { modif } from "@/lib/contenus/reperes";
import { ACCUEIL } from "@/data/accueil-data";
import { useLangue } from "@/i18n/contexte";

export type { FaqItem };

function FaqEntry({ item, index }: { item: FaqItem; index: number }) {
  const [open, setOpen] = useState(false);
  const id = `faq-${index}`;

  return (
    <div {...modif("faq", ["questions", item.question])} className="border-b border-zinc-200 dark:border-zinc-800">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-medium text-zinc-900 transition hover:text-emerald-700 dark:text-zinc-100 dark:hover:text-emerald-400"
      >
        {item.question}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-zinc-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={id}
        role="region"
        aria-label={item.question}
        className={`overflow-hidden text-sm leading-7 text-zinc-600 transition-all duration-200 dark:text-zinc-400 ${
          open ? "max-h-96 pb-5 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {item.answer}
      </div>
    </div>
  );
}

export function FaqSection() {
  const { t } = useLangue();
  const { faq } = t(ACCUEIL);
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="mx-auto w-full container-site px-6 py-20 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12"
    >
      <div {...modif("accueil", "faq")} className="text-center lg:text-left">
      <h2
        id="faq-heading"
        className="titre titre-section text-zinc-900 dark:text-zinc-100"
      >
        {faq.titre}
      </h2>
      <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
        {faq.intro}
      </p>
      </div>

      <div className="mt-10 lg:mt-0">
        {t(FAQ_ITEMS).map((item, i) => (
          <FaqEntry key={i} item={item} index={i} />
        ))}
      </div>
    </section>
  );
}
