/** Défilement doux, sauf si le visiteur a demandé moins d'animations (réglage de l'appareil ou panneau Accessibilité) */
export const defilement = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.a11yMotion === "reduced" ? "auto" : "smooth";
