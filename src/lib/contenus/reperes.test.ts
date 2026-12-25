import { readFileSync } from "node:fs";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Valeurs } from "./champs";
import { cheminDocument, documentParId } from "./documents";
import { lireA, lireRepere, modif, poserA, repereDe, trouver } from "./reperes";
import { AboutContent } from "@/components/sections/about-tabs";
import { ContactSection } from "@/components/sections/contact";
import { FaqSection } from "@/components/sections/faq";
import { FocusCard } from "@/components/sections/focus-card";
import { HeroSection } from "@/components/sections/hero";
import { ProjectsSection } from "@/components/sections/projects";
import { ProjectsBrowser } from "@/components/sections/projects-browser";
import { SkillsSection } from "@/components/sections/skills";
import { StatsSection } from "@/components/sections/stats";
import { MasterDashboard } from "@/components/master/master-dashboard";
import CvPage from "@/app/cv/page";
import FormationsPage from "@/app/formations/page";
import SaitoPage from "@/app/saito/page";
import OutilsPage from "@/app/outils/page";
import ThesePage from "@/app/master/these/page";
import GestionPage from "@/app/master/these/gestion/page";
import ProjetPage from "@/app/projects/[slug]/page";
import ExtensionPage from "@/app/saito/[slug]/page";
import { projects } from "@/data/portfolio-data";
import { saitoPlugins } from "@/data/saito-data";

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
    accueil: () => createElement("div", null, ...[HeroSection, StatsSection, FocusCard, ProjectsSection, SkillsSection, FaqSection, ContactSection].map((C, key) => createElement(C, { key }))),
    projets: () => createElement(ProjectsBrowser),
    "à propos": () => createElement(AboutContent),
    cv: CvPage, formations: FormationsPage, saito: SaitoPage, outils: OutilsPage,
    mastère: () => createElement(MasterDashboard),
    mémoire: ThesePage, gestion: GestionPage,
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
