import { describe, expect, it } from "vitest";
import { lireSitemap, pagesModifiees } from "../../scripts/indexnow.mjs";

const sitemap = (...pages: [string, string?][]) =>
  `<?xml version="1.0"?><urlset>${pages
    .map(([url, date]) => `<url>\n<loc>${url}</loc>\n${date ? `<lastmod>${date}</lastmod>\n` : ""}</url>`)
    .join("\n")}</urlset>`;

describe("pagesModifiees", () => {
  it("garde les pages nouvelles et celles dont la date a changé", () => {
    const avant = sitemap(["https://x.fr", "2026-12-01"], ["https://x.fr/ville", "2026-12-20"]);
    const apres = sitemap(["https://x.fr", "2026-12-01"], ["https://x.fr/ville", "2026-12-23"], ["https://x.fr/blog/a", "2026-12-23"]);
    expect(pagesModifiees(avant, apres)).toEqual(["https://x.fr/ville", "https://x.fr/blog/a"]);
  });

  it("ne signale rien si rien n'a changé, même sans date", () => {
    const xml = sitemap(["https://x.fr", "2026-12-01"], ["https://x.fr/cv"]);
    expect(pagesModifiees(xml, xml)).toEqual([]);
  });

  it("ne signale pas une page supprimée", () => {
    expect(pagesModifiees(sitemap(["https://x.fr/a", "2026-12-01"]), sitemap())).toEqual([]);
  });
});

it("ne trouve aucune page dans une page d'erreur HTML", () => {
  expect(lireSitemap("<html><body>Erreur 503</body></html>").size).toBe(0);
});
