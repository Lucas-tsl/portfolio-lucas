"use client";

import { useEffect, useState } from "react";

const DAY = 86_400_000;
/** Jour de référence du rendu serveur, remplacé par la date du jour côté client. */
const REFERENCE_DAY = Date.UTC(2026, 11, 14);

/** Nombre de jours restants avant une date AAAA-MM-JJ, recalculé à chaque visite. */
export function DaysLeft({ date }: { date: string }) {
  const [today, setToday] = useState(REFERENCE_DAY);
  useEffect(() => {
    const n = new Date();
    setToday(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
  }, []);
  const [y, m, d] = date.split("-").map(Number);
  const jours = Math.round((Date.UTC(y, m - 1, d) - today) / DAY);
  if (jours < 0) return <>passé</>;
  if (jours === 0) return <>aujourd&apos;hui</>;
  return <>J-{jours}</>;
}
