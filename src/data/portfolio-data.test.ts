import { describe, expect, it } from "vitest";
import { projects } from "./portfolio-data";

// Les cartes de /projects suivent un gabarit fixe (résumé sur 3 lignes au plus) :
// chaque projet doit fournir un résumé court, distinct de sa description complète.
describe("résumés des cartes projet", () => {
  it.each(projects.map((p) => [p.id, p.summary] as const))("%s a un résumé de 140 caractères au plus", (_id, summary) => {
    expect(summary.trim().length).toBeGreaterThan(40);
    expect(summary.length).toBeLessThanOrEqual(140);
  });

  it("les identifiants de projet sont uniques", () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("boîte à outils (/outils)", async () => {
  const { tools, TOOL_CATEGORIES } = await import("./tools-data");
  const categories = new Set(TOOL_CATEGORIES.map((c) => c.value));

  it("chaque outil a un nom unique, un site officiel en https (ou une page du site) et une catégorie connue", () => {
    expect(new Set(tools.map((t) => t.name)).size).toBe(tools.length);
    for (const t of tools) {
      expect(t.url, t.name).toMatch(/^(https:\/\/|\/[a-z])/);
      expect(categories.has(t.category), t.name).toBe(true);
    }
  });

  it("chaque outil dit quand et comment il est utilisé", () => {
    for (const t of tools) {
      expect(t.when.length, t.name).toBeGreaterThan(15);
      expect(t.how.length, t.name).toBeGreaterThan(15);
    }
  });

  it("chaque outil a un logo dans public/images/tools, sauf logo « none »", async () => {
    const { existsSync } = await import("node:fs");
    const logos = (await import("./tools-logos.json")).default as Record<string, string>;
    const { toolSlug } = await import("@/lib/tool-slug");
    for (const t of tools) {
      if (t.logo === "none") continue;
      const file = logos[toolSlug(t.name)];
      expect(file, `${t.name} : lancer node scripts/tools-logos.mjs`).toBeTruthy();
      expect(existsSync(`public${file}`), t.name).toBe(true);
    }
  });

  it("les liens vers le site sont internes", () => {
    for (const t of tools) if (t.related) expect(t.related.href, t.name).toMatch(/^\/[a-z]/);
  });
});
