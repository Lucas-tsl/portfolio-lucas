import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { MotionProvider } from "@/components/providers/motion-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ErrorBoundary } from "@/components/providers/error-boundary";
import { CommandPaletteProvider } from "@/context/command-palette";
import { Navbar } from "@/components/shared/navbar";
import { Footer } from "@/components/shared/footer";
import { CommandPaletteLoader } from "@/components/shared/command-palette-loader";
import { A11yProvider } from "@/context/accessibility";
import { Mesure } from "@/components/shared/mesure";
import { BarreAdminLoader } from "@/components/admin/barre-admin-loader";
import { BackToTop } from "@/components/shared/back-to-top";
import "./globals.css";
import { BASE_URL } from "@/lib/site";

// Geist, réduite aux caractères latins (30 Ko au lieu de 70) : elle est préchargée sur chaque page et passait
// devant la photo de l'accueil sur mobile. Autres alphabets : police du système.
const geistSans = localFont({
  src: "../fonts/geist-latin.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  // Secours réglé à la main dans globals.css : celui de Next.js est trop large pour du français et décalait la page
  adjustFontFallback: false,
  fallback: ["Geist Secours"],
});
// Police à chasse fixe : même fichier que geist/font/mono, mais sans préchargement.
// Elle ne sert qu'aux blocs de code, à la palette de recherche et à l'admin : la précharger
// sur chaque page concurrençait le CSS au premier affichage (68 Ko en priorité haute).
const geistMono = localFont({
  src: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  preload: false,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Roboto Mono", "Menlo", "Monaco", "Liberation Mono", "DejaVu Sans Mono", "Courier New", "monospace"],
});

// Archivo en chasse large (125 %) : titres et chiffres. Fichier figé à une seule graisse, en latin, pour rester léger.
const archivoLarge = localFont({
  src: "../fonts/archivo-large.woff2",
  variable: "--font-archivo-large",
  weight: "760",
});

// Jeton public Cloudflare Web Analytics (vide = script désactivé)
const CF_BEACON_TOKEN = "ee73a0d870d64fbe8b0be37cc0500495";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Lucas Troteseil | Portfolio",
    template: "%s | Lucas Troteseil",
  },
  description:
    "Chef de projet Data / IA et Développeur Web basé à Bordeaux. Expertise Next.js, WordPress, SEO technique et IA appliquée.",
  authors: [{ name: "Lucas Troteseil", url: BASE_URL }],
  creator: "Lucas Troteseil",
  keywords: [
    "Lucas Troteseil",
    "Chef de projet",
    "Développeur Web",
    "Next.js",
    "WordPress",
    "SEO",
    "Intelligence Artificielle",
    "Bordeaux",
    "Portfolio",
  ],
  openGraph: {
    title: "Lucas Troteseil | Portfolio",
    description:
      "Chef de projet Data / IA et Développeur Web basé à Bordeaux. Expertise Next.js, WordPress, SEO technique et IA appliquée.",
    url: BASE_URL,
    siteName: "Lucas Troteseil",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lucas Troteseil | Portfolio",
    description:
      "Chef de projet Data / IA et Développeur Web basé à Bordeaux. Expertise Next.js, WordPress, SEO technique et IA appliquée.",
    creator: "@lucastsl",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: {
    canonical: BASE_URL,
    types: {
      "application/rss+xml": `${BASE_URL}/feed.xml`,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${archivoLarge.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Skip navigation — accessibility */}
        <a
          href="#main-content"
          className="skip-link sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-zinc-950 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white dark:focus:bg-zinc-100 dark:focus:text-zinc-900"
        >
          Aller au contenu principal
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <MotionProvider>
            <CommandPaletteProvider>
            <A11yProvider>
              {/* id="a11y-main" reçoit le filtre du contraste élevé : le panneau d'accessibilité est rendu hors de ce bloc par A11yProvider pour garder sa position fixe */}
              <div id="a11y-main" className="flex min-h-screen flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
                <Navbar />
                <CommandPaletteLoader />
                <ErrorBoundary>
                  <div id="main-content" className="flex-1 w-full" tabIndex={-1}>
                    {children}
                  </div>
                </ErrorBoundary>
                <Footer />
              </div>
              <BackToTop />
            </A11yProvider>
            </CommandPaletteProvider>
          </MotionProvider>
        </ThemeProvider>
        {/* Compteurs anonymes du site, lus dans /admin/statistiques */}
        <Mesure />
        {/* Rien pour les visiteurs : la barre ne se charge que sur un appareil déjà connecté à /admin */}
        <BarreAdminLoader />
        {/* Cloudflare Web Analytics — sans cookie, jeton public (Web Analytics > lucas-troteseil.fr) */}
        {CF_BEACON_TOKEN && (
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
