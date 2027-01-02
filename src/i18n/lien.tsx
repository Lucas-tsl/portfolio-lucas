"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useLangue } from "./contexte";
import { adresse, resteEnFrancais } from "./langues";

/** Lien interne qui garde la langue du visiteur quand la page existe dans cette langue */
export default function Lien({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { langue } = useLangue();
  // Changer de langue recharge la page : le dictionnaire et la balise <html> suivent
  if (resteEnFrancais(href, langue)) return <a href={href} hrefLang="fr" {...props} />;
  return <Link href={adresse(href, langue)} {...props} />;
}

/** « FR » à côté d'un lien qui mène à une page en français, sur les versions traduites */
export function MentionFrancais({ href }: { href: string }) {
  const { langue, t } = useLangue();
  if (!resteEnFrancais(href, langue)) return null;
  return (
    <span className="ml-1 align-middle text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
      <span aria-hidden="true">FR</span>
      <span className="sr-only">{t("(en français)")}</span>
    </span>
  );
}
