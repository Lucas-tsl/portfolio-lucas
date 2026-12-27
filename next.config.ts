import type { NextConfig } from "next";

// `next dev` recharge les modules avec eval() : sans cette permission, aucun JavaScript ne s'exécute.
// Jamais ajoutée par `next build` : la règle du site en ligne ne change pas.
const devScriptSrc = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Next.js inline scripts + JSON-LD + Cloudflare Web Analytics + Turnstile (anti-spam)
      `script-src 'self' 'unsafe-inline'${devScriptSrc} https://static.cloudflareinsights.com https://challenges.cloudflare.com`,
      // Turnstile s'affiche dans une iframe Cloudflare
      "frame-src https://challenges.cloudflare.com",
      // Tailwind inline styles + Framer Motion
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      // Notion images + Unsplash
      "img-src 'self' data: blob: https://s3.us-west-2.amazonaws.com https://prod-files-secure.s3.us-west-2.amazonaws.com https://secure.notion-static.com https://img.notionusercontent.com https://images.unsplash.com",
      // Cloudflare Web Analytics (envoi des mesures)
      "connect-src 'self' https://cloudflareinsights.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

// Ville du Groupe Novi (/ville, fichiers statiques de public/ville) : jeu 3D multijoueur.
// Il lui faut le WebSocket du salon ('self', voir worker.ts), celui du serveur de secours (Render) et le micro pour la voix de proximité.
// Mêmes règles dans public/_headers, qui s'applique aux fichiers statiques en production.
const villeCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://lessenteursgourmandes.fr https://jozzbeauty.com https://pureden.fr", // photos produits lues sur les sites des marques
  "media-src 'self' blob: https://lessenteursgourmandes.fr https://jozzbeauty.com https://www.physiomins.com", // extraits vidéo des fiches produit
  "frame-src 'self' https://www.youtube-nocookie.com", // miroir d'essayage, et shorts des marques (lus au clic)
  "connect-src 'self' wss://ville-novi.onrender.com https://ville-novi.onrender.com https://cloudflareinsights.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");
const villeHeaders = [
  ...securityHeaders.filter((h) => h.key !== "Content-Security-Policy" && h.key !== "Permissions-Policy"),
  { key: "Content-Security-Policy", value: villeCsp },
  // caméra : seulement pour le miroir d'essayage (/essayage), ouvert dans une iframe du même site
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
];

// Miroir d'essayage Jozz Beauty (/essayage, fichiers statiques de public/essayage), ouvert depuis la ville.
// MediaPipe a besoin d'eval() : la page est donc isolée du reste du site, sans script en ligne, et
// connect-src 'self' + form-action 'none' empêchent toute image de la caméra de partir vers un autre serveur.
// Mêmes règles dans public/_headers, qui s'applique aux fichiers statiques en production.
const essayageCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'none'",
].join("; ");
const essayageHeaders = [
  ...securityHeaders.filter((h) => h.key !== "Content-Security-Policy" && h.key !== "Permissions-Policy"),
  { key: "Content-Security-Policy", value: essayageCsp },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Début du build : /admin/contenus compare cette date à celle des modifications pour dire si elles sont en ligne
  env: { DATE_BUILD: new Date().toISOString() },
  // CSS (une seule feuille, ~18 Ko compressés) intégrée au HTML : plus de requête CSS qui bloque le premier affichage.
  // Effet secondaire : les faux positifs Tailwind v4 (@property…) apparaissent aussi dans le validateur HTML W3C.
  experimental: { inlineCss: true },
  // la ville est une page statique (public/ville/index.html, avec <base href="/ville/"> pour ses chemins relatifs)
  rewrites: async () => ({
    beforeFiles: [],
    afterFiles: [
    { source: "/ville", destination: "/ville/index.html" },
    { source: "/ville/en", destination: "/ville/en/index.html" }, // copie anglaise, fabriquée par tools/ville/anglais/generer.mjs
    { source: "/ville/labo", destination: "/ville/labo/index.html" }, // comparaison de rendus, non référencée
    { source: "/essayage", destination: "/essayage/index.html" },
    ],
    // Adresse inconnue : page 404 construite au build et lue dans le cache. Sans cela, chaque 404 démarre tout le
    // serveur Next dans le Worker et répond parfois 500 (temps de calcul limité de l'offre gratuite).
    fallback: [{ source: "/:chemin*", destination: "/_not-found" }],
  }),
  headers: async () => [
    {
      // tout le site sauf la ville et le miroir d'essayage, qui ont leurs propres règles ci-dessous
      source: "/((?!ville(?:/|$)|essayage(?:/|$)).*)",
      headers: securityHeaders,
    },
    { source: "/ville", headers: villeHeaders },
    { source: "/ville/:path*", headers: villeHeaders },
    { source: "/essayage", headers: essayageHeaders },
    { source: "/essayage/:path*", headers: essayageHeaders },
    {
      // Préproduction et adresses techniques (*.workers.dev, localhost) : jamais indexées par les moteurs,
      // pour éviter le contenu en double avec le domaine officiel
      source: "/(.*)",
      missing: [{ type: "host", value: "(www\\.)?lucas-troteseil\\.fr" }],
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    },
  ],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "s3.us-west-2.amazonaws.com" },
      { protocol: "https", hostname: "prod-files-secure.s3.us-west-2.amazonaws.com" },
      { protocol: "https", hostname: "secure.notion-static.com" },
      { protocol: "https", hostname: "*.notion.so" },
      { protocol: "https", hostname: "img.notionusercontent.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  // Pages dynamiques (forum) : <title> et <meta> toujours dans le <head>, pour tous les visiteurs. Par défaut, Next
  // les « diffuse » dans le <body> sauf pour une liste de robots connus : HTML invalide (validateur W3C) et
  // métadonnées manquées par les robots absents de cette liste.
  htmlLimitedBots: /.*/,
};

export default nextConfig;
