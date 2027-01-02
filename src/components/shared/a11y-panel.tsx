"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { m as motion } from "framer-motion";
import {
  Accessibility, X, Minus, Plus, Type,
  Contrast, Moon, Sun, BookOpen, Zap, AlignLeft,
  Link2, MousePointer2, Keyboard, Volume2, RotateCcw,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useA11y, TEXT_SCALES, type A11ySettings } from "@/context/accessibility";
import { useLangue } from "@/i18n/contexte";

/**
 * Panneau d'accessibilité façon « centre de contrôle » :
 * - écran ≥ md : bulle ancrée sous le bouton du menu, alignée sur son bord droit ;
 * - mobile : feuille qui monte du bas de l'écran.
 */

type TileProps = {
  icon: React.ReactNode;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
};

/** Tuile à bascule : s'allume en vert quand le réglage est actif */
function Tile({ icon, label, checked, onChange }: TileProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex min-h-[5.5rem] flex-col items-start justify-between gap-2 rounded-2xl p-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
        checked
          ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"
          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700/80"
      }`}
    >
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full ${
          checked ? "bg-white/20" : "bg-white text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400"
        }`}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="text-xs font-medium leading-tight">{label}</span>
    </button>
  );
}

type ToggleKey = Exclude<keyof A11ySettings, "textSize">;

const TILES: { key: ToggleKey; label: string; icon: React.ReactNode }[] = [
  { key: "highContrast",   label: "Contraste élevé",         icon: <Contrast size={16} /> },
  { key: "dyslexicFont",   label: "Police dyslexie",         icon: <BookOpen size={16} /> },
  { key: "reduceMotion",   label: "Moins d'animations",      icon: <Zap size={16} /> },
  { key: "readingAid",     label: "Espacement renforcé",     icon: <AlignLeft size={16} /> },
  { key: "highlightLinks", label: "Liens & titres visibles", icon: <Link2 size={16} /> },
  { key: "largeCursor",    label: "Grand curseur",           icon: <MousePointer2 size={16} /> },
  { key: "keyboardNav",    label: "Focus clavier renforcé",  icon: <Keyboard size={16} /> },
  { key: "tts",            label: "Lecture vocale au clic",  icon: <Volume2 size={16} /> },
];

export function A11yPanel({ triggerRef }: { triggerRef: RefObject<HTMLElement | null> }) {
  const { t } = useLangue();
  const { settings, isActive, update, reset, closePanel } = useA11y();
  const { setTheme, resolvedTheme } = useTheme();
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  // Position sous le déclencheur (ordinateur), recalculée au redimensionnement
  useLayoutEffect(() => {
    const place = () => {
      const desktop = window.matchMedia("(min-width: 768px)").matches;
      setIsDesktop(desktop);
      const r = triggerRef.current?.getBoundingClientRect();
      if (desktop && r && r.width > 0) {
        setPos({ top: r.bottom + 10, right: Math.max(12, window.innerWidth - r.right) });
      } else setPos(null);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [triggerRef]);

  // Focus dans le panneau, Échap ou clic à l'extérieur pour fermer
  useEffect(() => {
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closePanel(); };
    const onDown = (e: PointerEvent) => {
      const cible = e.target as Node;
      if (panelRef.current?.contains(cible) || triggerRef.current?.contains(cible)) return;
      closePanel();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [closePanel, triggerRef]);

  const scaleIdx = Math.max(0, Math.min(6, settings.textSize + 2));
  const dark = resolvedTheme === "dark";

  return (
    <>
      {/* Voile mobile derrière la feuille */}
      {!isDesktop && (
        <div className="fixed inset-0 z-[90] bg-zinc-950/30 backdrop-blur-[2px]" aria-hidden="true" />
      )}

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal={!isDesktop}
        aria-labelledby="a11y-panel-title"
        initial={isDesktop ? { opacity: 0, y: -8, scale: 0.97 } : { y: "100%" }}
        animate={isDesktop ? { opacity: 1, y: 0, scale: 1 } : { y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        style={isDesktop && pos ? { top: pos.top, right: pos.right, transformOrigin: "top right" } : undefined}
        className={`fixed z-[100] flex flex-col overflow-hidden border border-zinc-200/80 bg-white/90 shadow-2xl shadow-zinc-900/15 backdrop-blur-xl dark:border-zinc-700/80 dark:bg-zinc-900/90 ${
          isDesktop
            ? "max-h-[calc(100vh-6rem)] w-[22rem] rounded-3xl"
            : "inset-x-0 bottom-0 max-h-[85vh] rounded-t-3xl pb-[env(safe-area-inset-bottom)]"
        }`}
      >
        {!isDesktop && <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-zinc-300 dark:bg-zinc-600" aria-hidden="true" />}

        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <h2 id="a11y-panel-title" className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Accessibility size={16} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            {t("Accessibilité")}
          </h2>
          <button
            type="button"
            onClick={closePanel}
            aria-label={t("Fermer le panneau d'accessibilité")}
            className="rounded-full bg-zinc-100 p-1.5 text-zinc-500 transition hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto px-4 pb-4">
          {/* Taille du texte en pleine largeur, comme le curseur de luminosité de l'iPhone */}
          <div className="rounded-2xl bg-zinc-100 p-3 dark:bg-zinc-800">
            <p className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
              <Type size={14} className="text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
              {t("Taille du texte")}
            </p>
            <div className="mt-2.5 flex items-center gap-2" role="group" aria-label={t("Taille du texte")}>
              <button
                type="button"
                onClick={() => update({ textSize: Math.max(-2, settings.textSize - 1) })}
                disabled={settings.textSize === -2}
                aria-label={t("Réduire le texte")}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-30 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <div className="flex flex-1 items-center gap-1" aria-hidden="true">
                {TEXT_SCALES.map((s, i) => (
                  <span
                    key={s}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      i <= scaleIdx ? "bg-emerald-600" : "bg-zinc-300 dark:bg-zinc-600"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => update({ textSize: Math.min(4, settings.textSize + 1) })}
                disabled={settings.textSize === 4}
                aria-label={t("Agrandir le texte")}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-30 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1.5 text-center text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400" aria-live="polite">
              {TEXT_SCALES[scaleIdx]} %
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <Tile
              icon={dark ? <Moon size={16} /> : <Sun size={16} />}
              label={t("Mode sombre")}
              checked={dark}
              onChange={(v) => setTheme(v ? "dark" : "light")}
            />
            {TILES.map((tuile) => (
              <Tile
                key={tuile.key}
                icon={tuile.icon}
                label={t(tuile.label)}
                checked={settings[tuile.key]}
                onChange={(v) => update({ [tuile.key]: v } as Partial<A11ySettings>)}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200/80 px-5 py-3 dark:border-zinc-800">
          <button
            type="button"
            onClick={reset}
            disabled={!isActive}
            className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900 disabled:opacity-40 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <RotateCcw size={12} aria-hidden="true" />
            {t("Réinitialiser")}
          </button>
          <a href="/accessibilite" className="text-xs text-zinc-500 underline-offset-4 hover:text-emerald-700 hover:underline dark:text-zinc-400">
            {t("Déclaration d'accessibilité")}
          </a>
        </div>
      </motion.div>
    </>
  );
}
