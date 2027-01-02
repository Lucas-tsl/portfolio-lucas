"use client";

import { Printer } from "lucide-react";
import { useLangue } from "@/i18n/contexte";

export function PrintButton() {
  const { t } = useLangue();
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
    >
      <Printer size={15} aria-hidden="true" />
      {t("Imprimer")}
    </button>
  );
}
