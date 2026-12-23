"use client";

import { m as motion } from "framer-motion";
import { metrics } from "@/data/portfolio-data";
import { CountUp } from "@/components/ui/count-up";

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
      initial={{ y: 12 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease, delay: i * 0.07 }}
      className="flex flex-col items-center gap-1 rounded-2xl border border-zinc-200 bg-white px-4 py-5 text-center dark:border-zinc-800 dark:bg-zinc-900"
    >
      <CountUp
        value={num}
        prefix={prefix}
        suffix={suffix}
        duration={1200 + i * 100}
        className="text-2xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400 sm:text-3xl"
      />
      <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{m.label}</span>
      <span className="text-xs text-zinc-500 dark:text-zinc-400">{m.sublabel}</span>
    </motion.div>
  );
}

export function StatsSection() {
  return (
    <section aria-label="Chiffres clés" className="mx-auto w-full container-site px-6 py-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {metrics.map((m, i) => (
          <MetricCard key={m.label} m={m} i={i} />
        ))}
      </div>
    </section>
  );
}
