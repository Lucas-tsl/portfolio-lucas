export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(dateStr));
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const MONTHS: Record<string, string> = {
  jan: "01", janv: "01", janvier: "01", feb: "02", fev: "02", fevr: "02", fevrier: "02",
  mar: "03", mars: "03", apr: "04", avr: "04", avril: "04", may: "05", mai: "05",
  jun: "06", juin: "06", jul: "07", juil: "07", juillet: "07", aug: "08", aou: "08", aout: "08",
  sep: "09", sept: "09", septembre: "09", oct: "10", octobre: "10", nov: "11", novembre: "11",
  dec: "12", decembre: "12",
};

/**
 * Convertit une date affichée (« Oct 2024 », « Décembre 2026 », « 2026 ») en valeur valide
 * pour l'attribut datetime de <time> (« 2024-10 », « 2026-12 », « 2026 »). Renvoie undefined si inconnue.
 */
export function toDateTime(label: string): string | undefined {
  const s = label.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\./g, "").trim();
  const year = s.match(/\b(\d{4})\b/)?.[1];
  if (!year) return undefined;
  const word = s.match(/^([a-z]+)\s+\d{4}$/)?.[1];
  if (!word) return /^\d{4}$/.test(s) ? year : undefined;
  const month = MONTHS[word];
  return month ? `${year}-${month}` : undefined;
}
