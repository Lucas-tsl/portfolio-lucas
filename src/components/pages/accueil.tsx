import dynamic from "next/dynamic";
import { HeroSection } from "@/components/sections/hero";
import { FaqSection } from "@/components/sections/faq";
import { FAQ_ITEMS } from "@/data/faq-data";
import { metrics, projetsAccueil } from "@/data/projets-data";
import type { Metadata } from "next";
import { BASE_URL } from "@/lib/site";
import { apercu, adresse, alternatives, LOCALES, type Langue } from "@/i18n/langues";
import { traduireEn } from "@/i18n/serveur";

// Above-the-fold: eager
// Below-the-fold: code-split into separate chunks — reduces initial bundle ~40-50 kB
const StatsSection       = dynamic(() => import("@/components/sections/stats").then((m) => m.StatsSection));
const AboutSection       = dynamic(() => import("@/components/sections/about").then((m) => m.AboutSection));
const SkillsSection      = dynamic(() => import("@/components/sections/skills").then((m) => m.SkillsSection));
const ProjectsSection    = dynamic(() => import("@/components/sections/projects").then((m) => m.ProjectsSection));
const ContentHubSection  = dynamic(() => import("@/components/sections/content-hub").then((m) => m.ContentHubSection));
const ContactSection     = dynamic(() => import("@/components/sections/contact").then((m) => m.ContactSection));


const faqLd = (langue: Langue) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: traduireEn(langue)(FAQ_ITEMS).map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
});

const jsonLd = (langue: Langue) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${BASE_URL}/#person`,
      name: "Lucas Troteseil",
      jobTitle: traduireEn(langue)("Chef de projet Data / IA & Développeur Web"),
      url: BASE_URL,
      image: `${BASE_URL}/images/about/portrait.webp`,
      email: "contact@lucas-troteseil.fr",
      sameAs: [
        "https://github.com/Lucas-tsl",
        "https://www.linkedin.com/in/lucas-tsl/",
        "https://profiles.wordpress.org/lucastsl/",
        // Fiche Google Business (lien permanent par identifiant « cid », pas une URL de recherche)
        "https://maps.google.com/?cid=17019486694029821477",
      ],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bordeaux",
        addressCountry: "FR",
      },
      knowsAbout: ["Next.js", "WordPress", "SEO technique", "Intelligence Artificielle", "TypeScript", "WooCommerce"],
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      url: `${BASE_URL}${adresse("/", langue).replace(/^\/$/, "")}`,
      name: "Lucas Troteseil — Portfolio",
      description: traduireEn(langue)("Chef de projet Data / IA & Développeur Web basé à Bordeaux."),
      inLanguage: LOCALES[langue],
      publisher: { "@id": `${BASE_URL}/#person` },
    },
  ],
});

const DESCRIPTION = "Chef de projet Data / IA et Développeur Web basé à Bordeaux. Expertise Next.js, WordPress, SEO technique et IA appliquée.";

export function metaAccueil(langue: Langue): Metadata {
  const description = traduireEn(langue)(DESCRIPTION);
  const alternates = alternatives("/", langue);
  return {
    description,
    alternates: { ...alternates, types: { "application/rss+xml": `${BASE_URL}/feed.xml` } },
    openGraph: { ...apercu(langue), title: "Lucas Troteseil | Portfolio", description, url: alternates.canonical, siteName: "Lucas Troteseil", locale: LOCALES[langue].replace("-", "_"), type: "website" },
  };
}

export function PageAccueil({ langue }: { langue: Langue }) {
  return (
    <>
      {/* Téléphone : la photo d'accueil part avant les scripts. Mêmes fichiers que la première source de HeroSection. */}
      <link
        rel="preload"
        as="image"
        type="image/avif"
        media="(max-width: 639px)"
        imageSrcSet="/images/accueil/equilibre-mobile-750.avif 750w, /images/accueil/equilibre-mobile-1080.avif 1080w, /images/accueil/equilibre-mobile-1290.avif 1290w"
        imageSizes="100vw"
        fetchPriority="high"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(langue)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(langue)) }}
      />
      <div className="bg-[radial-gradient(1200px_600px_at_10%_-10%,#fcd34d22,transparent),radial-gradient(900px_500px_at_100%_0%,#34d39922,transparent)] dark:bg-[radial-gradient(1200px_600px_at_10%_-10%,#f59e0b1f,transparent),radial-gradient(900px_500px_at_100%_0%,#10b9811a,transparent)]">
        <main className="flex-1">
          <HeroSection />
          <StatsSection metrics={metrics} />
          <AboutSection />
          <ProjectsSection projets={traduireEn(langue)(projetsAccueil)} />
          <SkillsSection />
          <ContentHubSection />
          <FaqSection />
          <ContactSection />
        </main>
      </div>
    </>
  );
}
