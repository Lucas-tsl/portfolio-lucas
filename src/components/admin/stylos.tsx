"use client";

import { PenLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lireRepere, type Cible } from "@/lib/contenus/reperes";

const TAILLE = 32;
const ECART = TAILLE + 4;
const MARGE = 8;
const NAVBAR = 88;

type Cadre = { x: number; y: number; l: number; h: number };
type Stylo = Cadre & { repere: string; rang: number; nom: string; sx: number; sy: number };

const reduit = (texte: string) => {
  const t = texte.replace(/\s+/g, " ").trim();
  return t.length > 60 ? `${t.slice(0, 60)}…` : t;
};

/** Un texte seul est plus étroit que son bloc : on se cale sur les mots, et sur la carte quand il y en a une */
function cadre(el: Element): { r: DOMRect; carte: boolean } {
  const style = getComputedStyle(el);
  const carte = parseFloat(style.borderTopWidth) > 0 || parseFloat(style.borderLeftWidth) > 0 || style.backgroundColor !== "rgba(0, 0, 0, 0)" || el.tagName === "TR";
  // Poste, étape : un bloc avec son petit titre se comporte comme une carte, même sans cadre (sauf dans le CV, où il cacherait les dates)
  const bloc = !el.closest("#cv-sheet") && !el.matches("h3") && !!el.querySelector("h3") && !el.querySelector("h1,h2");
  if (carte || bloc) return { r: el.getBoundingClientRect(), carte: true };
  const mots = document.createRange();
  mots.selectNodeContents(el);
  const r = mots.getBoundingClientRect();
  return { r: r.width ? r : el.getBoundingClientRect(), carte };
}

function relever(origine: DOMRect): Stylo[] {
  const largeur = document.documentElement.clientWidth;
  const vus = new Map<string, number>();
  const stylos: Stylo[] = [];
  for (const el of document.querySelectorAll("[data-modif]")) {
    const repere = el.getAttribute("data-modif")!;
    const rang = vus.get(repere) ?? 0;
    vus.set(repere, rang + 1);
    if (!el.getClientRects().length || el.closest("dialog")) continue;
    // CV en miniature sur téléphone : des stylos y seraient les uns sur les autres, « Modifier cette page » suffit
    if (largeur <= 760 && el.closest("#cv-sheet")) continue;
    const { r, carte } = cadre(el);
    const [x, y] = [r.left - origine.left, r.top - origine.top];
    // Partie entière sans cadre : le stylo se range à côté de son titre, l'entourage montre tout ce qu'il modifie
    const titre = carte ? null : el.querySelector("h1,h2");
    const t = titre ? cadre(titre).r : r;
    // À cheval sur le coin d'une carte ; juste après un texte, ou au-dessus de sa fin quand il prend toute la largeur
    // Titres du CV : alignés contre le contenu, leur stylo passe devant
    const devant = el.matches("#cv-sheet h2");
    const apres = !carte && t.right + MARGE + TAILLE <= largeur - MARGE;
    const gauche = devant ? t.left - MARGE - TAILLE : Math.min(apres ? t.right + MARGE : t.right - TAILLE / 2, largeur - MARGE - TAILLE);
    const ligne = Math.min(t.height, parseFloat(getComputedStyle(titre ?? el).lineHeight) || TAILLE);
    const y1 = t.top - origine.top;
    const haut = apres ? y1 + (ligne - TAILLE) / 2 : y1 - (carte ? TAILLE / 2 : TAILLE - 4);
    stylos.push({
      repere, rang, x, y, l: r.width, h: r.height,
      nom: reduit(el.querySelector("h1,h2,h3")?.textContent ?? el.textContent ?? ""),
      sx: Math.max(MARGE, gauche - origine.left), sy: Math.max(0, haut),
    });
  }
  // Deux stylos trop proches : le second se décale vers la gauche
  const poses: Stylo[] = [];
  for (const s of stylos) {
    for (let essai = 0; essai < 4; essai++) {
      if (!poses.some((p) => Math.abs(p.sx - s.sx) < ECART && Math.abs(p.sy - s.sy) < ECART)) break;
      s.sx = Math.max(MARGE, s.sx - ECART);
    }
    poses.push(s);
  }
  return poses;
}

/** Amène la page sur un élément modifiable, sous la barre du haut. Sans élément affiché, la page ne bouge pas. */
export function defilerVers(debut: string, exact = false) {
  // Le rang n'est écrit dans la page que là où deux éléments peuvent avoir le même titre
  const sansRang = debut.replace(/@\d+$/, "");
  const el = [...document.querySelectorAll("[data-modif]")].find((e) => {
    const repere = e.getAttribute("data-modif")!;
    return e.getClientRects().length > 0 && !e.closest("dialog") && (repere === debut || repere === sansRang || (!exact && repere.startsWith(`${debut}/`)));
  });
  if (!el) return false;
  // Premier élément d'une partie : on montre aussi le titre de sa section
  const section = exact ? null : el.closest("section");
  const haut = (section ?? el).getBoundingClientRect().top + window.scrollY - NAVBAR;
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, haut), behavior: calme ? "auto" : "smooth" });
  return true;
}

/**
 * Les stylos sont posés par-dessus la page, jamais dedans : son HTML reste celui des visiteurs.
 * `actif` : repère en cours de modification, entouré tant que le panneau est ouvert.
 */
export function Stylos({ visibles, actif, choisir }: { visibles: boolean; actif: string | null; choisir: (cible: Cible) => void }) {
  const couche = useRef<HTMLDivElement>(null);
  const [stylos, setStylos] = useState<Stylo[]>([]);
  const [survol, setSurvol] = useState<string | null>(null);

  useEffect(() => {
    let image = 0;
    let avant = "";
    const mesurer = () => {
      image = 0;
      if (!couche.current) return;
      const suite = relever(couche.current.getBoundingClientRect());
      const etat = JSON.stringify(suite, (_, v) => (typeof v === "number" ? Math.round(v) : v));
      if (etat === avant) return;
      avant = etat;
      setStylos(suite);
    };
    const demander = () => {
      image ||= requestAnimationFrame(mesurer);
    };
    // Changement de page, filtre, menu déplié, animation d'arrivée : tout ce qui déplace un élément
    const mutations = new MutationObserver((liste) => {
      if (liste.some((m) => !couche.current?.contains(m.target))) demander();
    });
    mutations.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class", "hidden", "open", "data-modif"] });
    const tailles = new ResizeObserver(demander);
    tailles.observe(document.documentElement);
    tailles.observe(document.body);
    window.addEventListener("scroll", demander, { passive: true, capture: true });
    document.addEventListener("transitionend", demander);
    demander();
    return () => {
      cancelAnimationFrame(image);
      mutations.disconnect();
      tailles.disconnect();
      window.removeEventListener("scroll", demander, true);
      document.removeEventListener("transitionend", demander);
    };
  }, []);

  const cle = (s: Stylo) => `${s.repere}#${s.rang}`;
  const entoure = stylos.find((s) => cle(s) === survol) ?? stylos.find((s) => s.repere === actif);
  return createPortal(
    <div ref={couche} className="absolute left-0 top-0 z-30 h-0 w-0 print:hidden">
      {entoure && (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-xl outline outline-2 outline-emerald-500"
          style={{ left: entoure.x - 6, top: entoure.y - 6, width: entoure.l + 12, height: entoure.h + 12 }}
        />
      )}
      {visibles &&
        stylos.map((s) => (
          <button
            key={cle(s)}
            type="button"
            aria-label={`Modifier : ${s.nom}`}
            title="Modifier"
            onClick={() => choisir(lireRepere(s.repere))}
            onPointerEnter={() => setSurvol(cle(s))}
            onPointerLeave={() => setSurvol(null)}
            onFocus={() => setSurvol(cle(s))}
            onBlur={() => setSurvol(null)}
            className="absolute flex size-8 items-center justify-center rounded-full border border-emerald-700 bg-white text-emerald-700 shadow-md hover:bg-emerald-700 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-emerald-500 dark:bg-zinc-900 dark:text-emerald-400 dark:hover:bg-emerald-600 dark:hover:text-white"
            style={{ left: s.sx, top: s.sy }}
          >
            <PenLine aria-hidden className="size-4" />
          </button>
        ))}
    </div>,
    document.body,
  );
}
