"use client";

import Link, { MentionFrancais } from "@/i18n/lien";
import { ChoixLangue } from "@/i18n/choix-langue";
import { useLangue } from "@/i18n/contexte";
import { adresse } from "@/i18n/langues";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/portfolio-data";
import { useCommandPalette } from "@/context/command-palette";
import { useA11y } from "@/context/accessibility";
import { Accessibility, ChevronRight, Menu, Search, X } from "lucide-react";
import { COMMUN } from "@/data/commun-data";

const navLinks = [
  { href: "/", label: COMMUN.menu.accueil },
  { href: "/about", label: COMMUN.menu.apropos },
  { href: "/projects", label: COMMUN.menu.projets },
  { href: "/saito", label: COMMUN.menu.saito },
  { href: "/formations", label: COMMUN.menu.formations },
  { href: "/blog", label: COMMUN.menu.blog },
  { href: "/#contact", label: COMMUN.menu.contact },
];

function isActive(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return pathname === "/";
  return pathname.startsWith(href);
}

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLangue();
  const pathname = adresse(usePathname(), "fr"); // la page française équivalente
  const { togglePalette } = useCommandPalette();
  const a11y = useA11y();
  const boutonMenu = useRef<HTMLButtonElement>(null);

  // Échap ferme le menu du téléphone et rend le focus au bouton. Le panneau d'accessibilité, ouvert par-dessus, passe d'abord.
  useEffect(() => {
    if (!isOpen || a11y.open) return;
    const fermer = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsOpen(false);
      boutonMenu.current?.focus();
    };
    document.addEventListener("keydown", fermer);
    return () => document.removeEventListener("keydown", fermer);
  }, [isOpen, a11y.open]);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/70 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/70">
      <nav
        aria-label={t("Navigation principale")}
        className="mx-auto flex w-full container-site items-center justify-between px-6 py-4"
      >
        <Link
          href="/"
          className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 rounded"
          aria-label={`${profile.name} — ${t("Retour à l'accueil")}`}
        >
          {profile.name}
        </Link>

        {/* Desktop nav : sans « Accueil », le nom juste à gauche y mène déjà (deux liens voisins vers la même
            adresse = « lien redondant » pour les lecteurs d'écran, signalé par WAVE). Le menu mobile le garde. */}
        <ul className="hidden items-center gap-3 text-sm lg:gap-5 text-zinc-700 dark:text-zinc-300 md:flex list-none m-0 p-0">
          {navLinks.filter((link) => link.href !== "/").map((link) => {
            const active = isActive(link.href, pathname);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded px-1 py-0.5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 ${
                    active
                      ? "font-semibold text-zinc-950 dark:text-white"
                      : "hover:text-zinc-950 dark:hover:text-white"
                  }`}
                >
                  {t(link.label)}
                  <MentionFrancais href={link.href} />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1.5 md:gap-2">
          {/* Accessibilité : sur ordinateur, à gauche de la recherche ; sur mobile, dans le menu burger */}
          <button
            type="button"
            onClick={(e) => a11y.togglePanel(e.currentTarget)}
            aria-label={t(a11y.isActive ? "Accessibilité (réglages actifs)" : "Accessibilité")}
            aria-haspopup="dialog"
            aria-expanded={a11y.open}
            className={`relative hidden rounded-lg p-1.5 transition md:inline-flex focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 ${
              a11y.open
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
          >
            <Accessibility size={18} aria-hidden="true" />
            {a11y.isActive && (
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-950" aria-hidden="true" />
            )}
          </button>
          <ChoixLangue />
          <button
            onClick={togglePalette}
            aria-label={t("Ouvrir la recherche (⌘K)")}
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <Search size={18} aria-hidden="true" />
          </button>
          <button
            ref={boutonMenu}
            className="md:hidden text-zinc-700 dark:text-zinc-300 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={t(isOpen ? "Fermer le menu" : "Ouvrir le menu")}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {isOpen && (
        <div
          id="mobile-menu"
          className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950"
          role="navigation"
          aria-label={t("Menu mobile")}
        >
          <div className="flex flex-col px-6 py-4 space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
            {navLinks.map((link) => {
              const active = isActive(link.href, pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded px-2 py-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 ${
                    active
                      ? "font-semibold text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-800"
                      : "hover:text-zinc-950 hover:bg-zinc-50 dark:hover:text-white dark:hover:bg-zinc-900"
                  }`}
                >
                  {t(link.label)}
                  <MentionFrancais href={link.href} />
                </Link>
              );
            })}

            {/* Accessibilité (mobile) : ouvre la feuille de réglages */}
            <button
              type="button"
              onClick={(e) => a11y.togglePanel(e.currentTarget)}
              aria-haspopup="dialog"
              aria-expanded={a11y.open}
              className="mt-2 flex items-center justify-between rounded-xl border border-zinc-200 px-3 py-2.5 text-left transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <span className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400" aria-hidden="true">
                  <Accessibility size={15} />
                </span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{t("Accessibilité")}</span>
                {a11y.isActive && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                    {t("Réglages actifs")}
                  </span>
                )}
              </span>
              <ChevronRight size={16} className="text-zinc-400" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
