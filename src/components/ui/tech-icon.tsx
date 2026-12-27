/** Nom de la techno : fichier de public/images/technos, écrit par scripts/technos-logos.mjs */
const ICON_MAP: Record<string, string> = {
  // JS / TS
  javascript:       "javascript",
  js:               "javascript",
  typescript:       "typescript",
  ts:               "typescript",

  // Frontend
  react:            "react",
  "next.js":        "nextdotjs",
  "next.js 15":     "nextdotjs",
  "next.js 16":     "nextdotjs",
  html5:            "html5",
  html:             "html5",
  css3:             "css",
  css:              "css",
  "tailwind css":   "tailwindcss",
  "tailwind css v4":"tailwindcss",
  "framer motion":  "framer",

  // Backend / Runtime
  "node.js":        "nodedotjs",
  php:              "php",
  express:          "express",
  prisma:           "prisma",
  sql:              "mysql",

  // CMS / E-commerce
  wordpress:        "wordpress",
  woocommerce:      "woocommerce",
  prestashop:       "prestashop",
  elementor:        "elementor",

  // Databases
  mysql:            "mysql",
  postgresql:       "postgresql",
  mongodb:          "mongodb",

  // Tools / Design / Collab
  github:                "github",
  "github projects":     "github",
  figma:                 "figma",
  "figma (wireframing)": "figma",
  canva:                 "canvas",
  vercel:                "vercel",
  "vercel analytics":    "vercel",
  resend:                "resend",
  notion:                "notion",
  "google sheets":       "googlesheets",
  airtable:              "airtable",

  // Video / Media
  "api youtube":         "youtube",
  "youtube api":         "youtube",
  youtube:               "youtube",

  // Analytics / SEO
  "google analytics 4":     "googleanalytics",
  "google analytics":        "googleanalytics",
  "google tag manager":      "googletagmanager",
  "tag manager":             "googletagmanager",
  "google data studio":      "googlecloud",
  "google merchant center":  "googlecloud",
  "google search console":   "googlesearchconsole",
  "google places api":       "googlecloud",
  "pagespeed insights":      "lighthouse",
  lighthouse:                "lighthouse",
  "core web vitals":         "lighthouse",

  // AI / Dev tools
  claude:              "anthropic",
  "chatgpt / gpt-4":  "anthropic",
  "chatgpt":           "anthropic",
  "github copilot":    "githubcopilot",
  python:              "python",
  "python (en formation)": "python",

  // Extra aliases
  "css mobile-first":  "css",
};

interface TechIconProps {
  name: string;
  size?: number;
  showLabel?: boolean;
  className?: string;
}

export function TechIcon({ name, size = 16, showLabel = false, className = "" }: TechIconProps) {
  const key = name.toLowerCase();
  const icon = ICON_MAP[key];

  if (!icon) {
    if (showLabel) return <span className={`text-xs text-zinc-600 dark:text-zinc-400 ${className}`}>{name}</span>;
    return null;
  }

  const svgEl = (
    // eslint-disable-next-line @next/next/no-img-element -- SVG de moins de 5 Ko, rien à optimiser
    <img src={`/images/technos/${icon}.svg`} alt="" width={size} height={size} loading="lazy" decoding="async" className="shrink-0" />
  );

  if (!showLabel) return svgEl;

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {svgEl}
      <span className="text-xs">{name}</span>
    </span>
  );
}

const ABBREV_MAP: Record<string, string> = {
  javascript:              "JS",
  js:                      "JS",
  typescript:              "TS",
  ts:                      "TS",
  react:                   "React",
  "next.js":               "Next",
  "next.js 15":            "Next 15",
  "next.js 16":            "Next 16",
  html5:                   "HTML",
  html:                    "HTML",
  css3:                    "CSS",
  css:                     "CSS",
  "tailwind css":          "TW",
  "tailwind css v4":       "TW v4",
  "framer motion":         "Framer",
  "node.js":               "Node",
  php:                     "PHP",
  express:                 "Express",
  prisma:                  "Prisma",
  sql:                     "SQL",
  wordpress:               "WP",
  woocommerce:             "WC",
  prestashop:              "PS",
  elementor:               "Elementor",
  mysql:                   "MySQL",
  postgresql:              "PSQL",
  mongodb:                 "Mongo",
  github:                  "GitHub",
  figma:                   "Figma",
  canva:                   "Canva",
  vercel:                  "Vercel",
  resend:                  "Resend",
  "google analytics 4":    "GA4",
  "google analytics":      "GA",
  "google tag manager":    "GTM",
  "tag manager":           "GTM",
  "google data studio":    "GDS",
  "google merchant center":"GMC",
  "google search console": "GSC",
  "pagespeed insights":    "PSI",
  lighthouse:              "LH",
  claude:                  "Claude",
  "chatgpt / gpt-4":       "GPT-4",
  chatgpt:                 "GPT",
  "github copilot":        "Copilot",
  python:                  "Python",
  "python (en formation)": "Python",
  notion:                  "Notion",
  "api youtube":           "YouTube",
  "youtube api":           "YouTube",
  youtube:                 "YouTube",
  "github projects":       "GH Projects",
  "figma (wireframing)":   "Figma",
  "vercel analytics":      "Vercel",
  "google places api":     "Places API",
  "core web vitals":       "CWV",
  "css mobile-first":      "CSS",
  // Pas d'icône dans simple-icons — abréviation seule
  "microsoft excel":       "Excel",
  excel:                   "Excel",
  bdd:                     "BDD",
  "base de données":       "BDD",
  "google sheets":         "Sheets",
  airtable:                "Airtable",
};

export function getTechAbbrev(name: string): string {
  return ABBREV_MAP[name.toLowerCase()] ?? name;
}

/**
 * Libellé d'une techno : abréviation visible + nom complet pour les lecteurs d'écran.
 * Quand il n'y a pas d'abréviation, le nom n'est rendu qu'une fois (évite les doublons
 * « Resend Resend » lus par les moteurs de recherche et les lecteurs d'écran).
 */
export function TechLabel({ name }: { name: string }) {
  const abbrev = getTechAbbrev(name);
  if (abbrev === name) return <span>{name}</span>;
  return (
    <>
      <span aria-hidden="true">{abbrev}</span>
      <span className="sr-only">{name}</span>
    </>
  );
}

export function hasTechIcon(name: string): boolean {
  return name.toLowerCase() in ICON_MAP;
}
