"use client";

import { useEffect, useRef, useState } from "react";

type CountUpProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Durée de l'animation, en millisecondes */
  duration?: number;
  className?: string;
};

/** Nombre qui défile de 0 à sa valeur quand il devient visible (figé si les animations sont réduites). */
export function CountUp({ value, prefix = "", suffix = "", duration = 1200, className }: CountUpProps) {
  // Valeur finale par défaut : visible pour Google, les aperçus de liens et sans JS
  const [count, setCount] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          setCount(0);
          const startTime = performance.now();
          const step = (now: number) => {
            const t = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            setCount(Math.round(eased * value));
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <>
      {/* Compteur animé masqué aux lecteurs d'écran, qui lisent la valeur finale (aria-label est interdit sur un span sans rôle) */}
      <span ref={ref} className={className} aria-hidden="true">
        {prefix}{count}{suffix}
      </span>
      <span className="sr-only">{prefix}{value}{suffix}</span>
    </>
  );
}
