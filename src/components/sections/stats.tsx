"use client";

import { m as motion } from "framer-motion";
import type { Metric } from "@/data/projets-data";
import { LigneVerte } from "@/components/ui/ligne-verte";
import { CountUp } from "@/components/ui/count-up";
import { modif } from "@/lib/contenus/reperes";
import { useLangue } from "@/i18n/contexte";

const ease = [0.22, 1, 0.36, 1] as const;

function parseMetric(value: string) {
  const match = value.match(/^([^0-9]*)(\d+)(.*)$/);
  if (!match) return { prefix: "", num: 0, suffix: value };
  return { prefix: match[1], num: parseInt(match[2], 10), suffix: match[3] };
}

function MetricCard({ m, i }: { m: { value: string; label: string; sublabel: string }; i: number }) {
  const { prefix, num, suffix } = parseMetric(m.value);
  return (
    <motion.div
      {...modif("profil", ["chiffres", m.label])}
      initial={{ y: 12 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease, delay: i * 0.07 }}
      className="flex flex-col items-start gap-1"
    >
      <CountUp
        value={num}
        prefix={prefix}
        suffix={suffix}
        duration={1200 + i * 100}
        className="titre mb-1.5 text-[clamp(1.75rem,0.7rem+4.6vw,2.75rem)] md:text-[clamp(1.75rem,3.75vw,3.375rem)] leading-none text-zinc-950 dark:text-zinc-50"
      />
      <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{m.label}</span>
      <span className="text-xs text-zinc-500 dark:text-zinc-400">{m.sublabel}</span>
    </motion.div>
  );
}

export function StatsSection({ metrics }: { metrics: Metric[] }) {
  const { t } = useLangue();
  return (
    <section aria-label={t("Chiffres clés")} className="relative mx-auto w-full max-w-[1920px] pb-24 pt-10 lg:pb-36 lg:pt-22">
      <div className="mx-auto grid w-full container-site grid-cols-2 gap-x-3 gap-y-6 px-6 md:grid-cols-4">
        {t(metrics).map((m, i) => (
          <MetricCard key={m.label} m={m} i={i} />
        ))}
      </div>
      {/* Grand écran : prolonge la sangle de la photo (sortie à 91 % de la largeur), passe sous les chiffres et plie sous le premier */}
      <LigneVerte
        depuis="droite"
        hauteur={340}
        className="inset-0 hidden h-full lg:block"
        d="M1312 -4 C1385 26 1418 60 1418 120 L1418 180 C1418 222 1396 240 1330 241 L240 268 Q170 272 110 264 L-5 248 L-600 176"
      />
      <LigneVerte
        depuis="droite"
        hauteur={60}
        epaisseur={5}
        className="bottom-6 left-0 h-12 lg:hidden"
        d="M1445 10 Q870 26 360 44 Q190 50 -5 20"
      />
    </section>
  );
}
