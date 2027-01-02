import { readFileSync } from "node:fs";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Valeurs } from "./champs";
import { cheminDocument, documentParId } from "./documents";
import { lireA, lireRepere, modif, poserA, repereDe, trouver } from "./reperes";
import { AboutContent } from "@/components/sections/about-tabs";
import { ContactSection } from "@/components/sections/contact";
import { FaqSection } from "@/components/sections/faq";
import { FocusCard } from "@/components/sections/focus-card";
import { HeroSection } from "@/components/sections/hero";
import { ProjectsSection } from "@/components/sections/projects";
import { SkillsSection } from "@/components/sections/skills";
import { StatsSection } from "@/components/sections/stats";
import { AboutSection } from "@/components/sections/about";
import { WordpressProfile } from "@/components/sections/wordpress-profile";
import { ContentHubSection } from "@/components/sections/content-hub";
import { Footer } from "@/components/shared/footer";
import AccessibilitePage from "@/app/accessibilite/page";
import ArticlePage from "@/app/blog/[slug]/page";
import BlogPage from "@/app/blog/page";
import ChartePage from "@/app/blog/forum/charte/page";
import NouvellePage from "@/app/blog/forum/nouvelle/page";
import MasterPage from "@/app/master/page";
import MentionsPage from "@/app/mentions-legales/page";
import SimulateurPage from "@/app/outils/simulateur-logement/page";
import ToeicPage from "@/app/outils/toeic/page";
import ConfidentialitePage from "@/app/politique-confidentialite/page";
import ProjectsPage from "@/app/projects/page";
import BoutiquesPage from "@/app/projects/ville-groupe-novi/boutiques/page";
import BoutiquePage from "@/app/projects/ville-groupe-novi/boutiques/[marque]/page";
import CvPage from "@/app/cv/page";
import FormationsPage from "@/app/formations/page";
import SaitoPage from "@/app/saito/page";
import VeillePage from "@/app/saito/veille/page";
import OutilsPage from "@/app/outils/page";
import ThesePage from "@/app/master/these/page";
import GestionPage from "@/app/master/these/gestion/page";
import ProjetPage from "@/app/projects/[slug]/page";
import ExtensionPage from "@/app/saito/[slug]/page";
import { MARQUES_NOVI } from "@/data/marques-novi";
import { metrics, projects, projetsAccueil } from "@/data/projets-data";
import { saitoPlugins } from "@/data/saito-data";

// Le formulaire du forum lit le routeur, absent de ce rendu
vi.mock("next/navigation", async (vrai) => ({ ...(await vrai<object>()), useRouter: () => ({}) }));

const contenu = (id: string) => JSON.parse(readFileSync(cheminDocument(id), "utf8")) as Valeurs;
const chercher = (repere: string) => {
  const cible = lireRepere(repere);
  const doc = documentParId(cible.nom);
  return doc ? trouver(doc.champs, contenu(cible.nom), cible.pas) : null;
};

describe("repères", () => {
  it("se relisent à l'identique, accents et ponctuation compris", () => {
    for (const pas of [["profil", "name"], [["questions", "Prix / délai = combien @ peu près ?"]], [["autres", "Développeur", 2], "tags"]] as Parameters<typeof repereDe>[0]["pas"][]) {
      const cible = { type: "document" as const, nom: "x", pas };
      expect(lireRepere(repereDe(cible))).toEqual(cible);
    }
    expect(lireRepere("article:mon-article")).toEqual({ type: "article", nom: "mon-article", pas: [] });
  });

  it("visent un champ, un élément ou une liste entière", () => {
    const id = projects[3].id;
    expect(chercher(modif("projets", ["projets", id], "title")["data-modif"])).toMatchObject({ chemin: ["projets", 3], champs: [{ nom: "title" }], titre: "Titre" });
    expect(chercher(modif("projets", ["projets", id])["data-modif"])?.titre).toBe(projects[3].title);
    expect(chercher(modif("profil", "sujets")["data-modif"])).toMatchObject({ chemin: [], champs: [{ nom: "sujets" }] });
  });

  it("n'ouvrent jamais un autre élément que celui visé", () => {
    const champs = documentParId("cv")!.champs;
    const cv = { experience: [{ title: "Dev", detail: "A" }, { title: "Dev", detail: "B" }] };
    expect(trouver(champs, cv, [["experience", "Dev", 1]])?.chemin).toEqual(["experience", 1]);
    expect(trouver(champs, cv, [["experience", "Dev"]])).toBeNull();
    expect(trouver(champs, cv, [["experience", "Dev", 7]])).toBeNull();
    expect(trouver(champs, cv, [["experience", "Parti"]])).toBeNull();
    expect(trouver(champs, cv, ["inconnu"])).toBeNull();
  });

  it("ne changent que l'endroit visé", () => {
    const avant = { a: [{ x: 1 }, { x: 2 }], b: { c: 3 } };
    expect(poserA(avant, ["a", 1], { ...lireA(avant, ["a", 1]), x: 9 })).toEqual({ a: [{ x: 1 }, { x: 9 }], b: { c: 3 } });
    expect(avant.a[1].x).toBe(2);
  });
});

describe("repères posés dans les pages", () => {
  const parametres = (slug: string) => ({ params: Promise.resolve({ slug }) });
  const pages: Record<string, () => ReactElement | Promise<ReactElement>> = {
    accueil: () => createElement("div", null, ...[HeroSection, () => createElement(StatsSection, { metrics }), AboutSection, FocusCard, WordpressProfile, () => createElement(ProjectsSection, { projets: projetsAccueil }), SkillsSection, ContentHubSection, FaqSection, ContactSection, Footer].map((C, key) => createElement(C, { key }))),
    projets: ProjectsPage, blog: BlogPage, charte: ChartePage, simulateur: SimulateurPage, toeic: ToeicPage, boutiques: BoutiquesPage,
    "nouvelle discussion": () => NouvellePage({ searchParams: Promise.resolve({}) }),
    mentions: MentionsPage, confidentialité: ConfidentialitePage, accessibilité: AccessibilitePage,
    article: () => ArticlePage(parametres("core-web-vitals-guide")),
    "à propos": () => createElement(AboutContent),
    cv: CvPage, formations: FormationsPage, saito: SaitoPage, veille: VeillePage, outils: OutilsPage,
    mastère: MasterPage,
    mémoire: ThesePage, gestion: GestionPage,
    ...Object.fromEntries(MARQUES_NOVI.map((m) => [`boutique ${m.id}`, () => BoutiquePage({ params: Promise.resolve({ marque: m.slug }) })])),
    ...Object.fromEntries(projects.map((p) => [`projet ${p.id}`, () => ProjetPage(parametres(p.id))])),
    ...Object.fromEntries(saitoPlugins.map((p) => [`extension ${p.slug}`, () => ExtensionPage(parametres(p.slug))])),
  };
  it.each(Object.keys(pages))("%s : chaque stylo ouvre un contenu qui existe", async (nom) => {
    const html = renderToStaticMarkup(await pages[nom]());
    const reperes = [...html.matchAll(/data-modif="([^"]+)"/g)].map((m) => m[1].replaceAll("&#x27;", "'").replaceAll("&amp;", "&"));
    expect(reperes.length).toBeGreaterThan(0);
    expect(reperes.filter((r) => !r.startsWith("article:") && !chercher(r))).toEqual([]);
  });
});
