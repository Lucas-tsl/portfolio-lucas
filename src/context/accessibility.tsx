"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { A11yPanel } from "@/components/shared/a11y-panel";

// ─── Réglages ─────────────────────────────────────────────────────────────────

export type A11ySettings = {
  textSize: number; // -2 à 4 (index = textSize + 2 dans TEXT_SCALES)
  highContrast: boolean;
  dyslexicFont: boolean;
  reduceMotion: boolean;
  readingAid: boolean;
  largeCursor: boolean;
  tts: boolean;
  keyboardNav: boolean;
  highlightLinks: boolean;
};

export const A11Y_DEFAULTS: A11ySettings = {
  textSize: 0,
  highContrast: false,
  dyslexicFont: false,
  reduceMotion: false,
  readingAid: false,
  largeCursor: false,
  tts: false,
  keyboardNav: false,
  highlightLinks: false,
};

// 7 crans : -2 → 80 %, 0 → 100 %, +4 → 145 %
export const TEXT_SCALES = [80, 90, 100, 110, 120, 130, 145];

function loadSettings(): A11ySettings {
  try {
    const raw = localStorage.getItem("a11y-settings");
    if (raw) return { ...A11Y_DEFAULTS, ...(JSON.parse(raw) as Partial<A11ySettings>) };
  } catch { /* stockage indisponible : réglages par défaut */ }
  return A11Y_DEFAULTS;
}

function saveSettings(s: A11ySettings) {
  try { localStorage.setItem("a11y-settings", JSON.stringify(s)); } catch { /* stockage indisponible */ }
}

function loadDyslexicFont() {
  if (document.getElementById("a11y-lexend")) return;
  const link = Object.assign(document.createElement("link"), {
    id: "a11y-lexend",
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap",
  });
  document.head.appendChild(link);
}

function setCursorStyle(enabled: boolean) {
  const id = "a11y-cursor-style";
  if (!enabled) { document.getElementById(id)?.remove(); return; }
  if (document.getElementById(id)) return;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'><path d='M5 2L5 32L13 24L20 36L26 33L19 21L32 21Z' fill='black' stroke='white' stroke-width='1.5' stroke-linejoin='round'/></svg>`;
  const url = `url("data:image/svg+xml;base64,${btoa(svg)}")`;
  const style = Object.assign(document.createElement("style"), {
    id,
    textContent: `* { cursor: ${url} 5 2, auto !important; }`,
  });
  document.head.appendChild(style);
}

function applySettings(s: A11ySettings) {
  const html = document.documentElement;
  const idx = Math.max(0, Math.min(6, s.textSize + 2));
  html.style.fontSize = idx === 2 ? "" : `${TEXT_SCALES[idx]}%`;
  html.setAttribute("data-a11y-contrast", s.highContrast ? "on" : "off");
  html.setAttribute("data-a11y-dyslexic", s.dyslexicFont ? "on" : "off");
  html.setAttribute("data-a11y-motion", s.reduceMotion ? "reduced" : "off");
  html.setAttribute("data-a11y-reading", s.readingAid ? "on" : "off");
  html.setAttribute("data-a11y-kbd", s.keyboardNav ? "on" : "off");
  html.setAttribute("data-a11y-links", s.highlightLinks ? "on" : "off");
  html.setAttribute("data-a11y-tts", s.tts ? "on" : "off");
  setCursorStyle(s.largeCursor);
  if (s.dyslexicFont) loadDyslexicFont();
}

// ─── Contexte ─────────────────────────────────────────────────────────────────

type A11yContextValue = {
  settings: A11ySettings;
  /** Au moins un réglage modifié : pastille sur le bouton du menu */
  isActive: boolean;
  open: boolean;
  update: (patch: Partial<A11ySettings>) => void;
  reset: () => void;
  /** Ouvre ou ferme le panneau ; `trigger` reçoit le focus à la fermeture */
  togglePanel: (trigger: HTMLElement) => void;
  closePanel: () => void;
};

const A11yContext = createContext<A11yContextValue | null>(null);

export function useA11y() {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error("useA11y doit être utilisé dans <A11yProvider>");
  return ctx;
}

/**
 * Réglages d'accessibilité partagés par le bouton du menu (ordinateur) et l'entrée du menu burger (mobile).
 * Le panneau est rendu après `children`, donc hors de #a11y-main : le filtre CSS du contraste élevé
 * appliqué à #a11y-main ne fausse pas sa position fixe.
 */
export function A11yProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(A11Y_DEFAULTS);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Réglages enregistrés appliqués dès le chargement de la page
  useEffect(() => {
    const s = loadSettings();
    setSettings(s);
    applySettings(s);
  }, []);

  // Lecture vocale : un clic sur un texte le lit à voix haute
  useEffect(() => {
    if (!settings.tts) return;
    const handler = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest("p, h1, h2, h3, h4, li, a, button, label, span");
      const text = el?.textContent?.trim();
      if (!text || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = document.documentElement.lang || "fr";
      window.speechSynthesis.speak(utt);
    };
    document.addEventListener("click", handler);
    return () => {
      document.removeEventListener("click", handler);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, [settings.tts]);

  const update = useCallback((patch: Partial<A11ySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      applySettings(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    saveSettings(A11Y_DEFAULTS);
    setSettings(A11Y_DEFAULTS);
    applySettings(A11Y_DEFAULTS);
  }, []);

  const closePanel = useCallback(() => {
    setOpen(false);
    // Focus rendu au déclencheur s'il est encore visible, sinon au bouton du menu burger
    const t = triggerRef.current;
    requestAnimationFrame(() => {
      if (t && t.isConnected && t.offsetParent !== null) t.focus();
      else document.querySelector<HTMLElement>('[aria-controls="mobile-menu"]')?.focus();
    });
  }, []);

  const togglePanel = useCallback(
    (trigger: HTMLElement) => {
      if (open) { closePanel(); return; }
      triggerRef.current = trigger;
      setOpen(true);
    },
    [open, closePanel]
  );

  const isActive = (Object.keys(A11Y_DEFAULTS) as (keyof A11ySettings)[]).some(
    (k) => settings[k] !== A11Y_DEFAULTS[k]
  );

  return (
    <A11yContext.Provider value={{ settings, isActive, open, update, reset, togglePanel, closePanel }}>
      {children}
      {open && <A11yPanel triggerRef={triggerRef} />}
    </A11yContext.Provider>
  );
}
