"use client";

import { m as motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

type Props = {
  /** Tracé dans un repère de 1440 × hauteur, étiré à la largeur disponible */
  d: string;
  hauteur: number;
  /** Bord d'où la ligne se déroule */
  depuis: "gauche" | "droite";
  epaisseur?: number;
  className?: string;
};

/** La sangle verte de la slackline : le fil graphique du site. Une seule par page. */
export function LigneVerte({ d, hauteur, depuis, epaisseur = 8, className = "" }: Props) {
  const cache = depuis === "droite" ? "inset(-20px 0% -20px 100%)" : "inset(-20px 100% -20px 0%)";
  return (
    // Le défilement est observé sur le conteneur : un élément masqué par clip-path n'est jamais vu comme visible.
    <motion.div
      aria-hidden="true"
      initial="cachee"
      whileInView="deroulee"
      viewport={{ once: true, amount: 0.1 }}
      className={`pointer-events-none absolute w-full ${className}`}
    >
      <motion.svg
        viewBox={`0 0 1440 ${hauteur}`}
        preserveAspectRatio="none"
        variants={{ cachee: { clipPath: cache }, deroulee: { clipPath: "inset(-20px 0% -20px -50%)" } }}
        transition={{ duration: 1.1, ease }}
        className="block h-full w-full overflow-visible"
      >
        <path d={d} fill="none" stroke="#10b981" strokeWidth={epaisseur} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </motion.svg>
    </motion.div>
  );
}
