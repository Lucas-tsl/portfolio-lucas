import { describe, expect, it, vi } from "vitest";

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: vi.fn() }));
import { appareil, construireRapport, lireMesure, nomSource, normaliserPage } from "./portfolio-stats";

const PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Mobile/15E148 Safari/604.1";

describe("pages comptées", () => {
  it("garde les vraies pages et regroupe les discussions du forum", () => {
    expect(normaliserPage("/")).toBe("/");
    expect(normaliserPage("/projects/ville-groupe-novi/")).toBe("/projects/ville-groupe-novi");
    expect(normaliserPage("/blog/seo-technique-woocommerce")).toBe("/blog/seo-technique-woocommerce");
    expect(normaliserPage("/blog/forum/12-mon-titre")).toBe("/blog/forum/discussion");
  });
  it("ignore l'admin, les erreurs 404 et les adresses inventées", () => {
    for (const p of ["/admin", "/admin/connexion", "/projects/inconnu", "/wp-login.php", "//x.fr", "/blog/<script>", 3, null]) {
      expect(normaliserPage(p)).toBeNull();
    }
  });
});

describe("lireMesure", () => {
  it("compte une visite en totaux séparés", () => {
    expect(lireMesure({ page: "/cv", visite: true, source: "www.linkedin.com" }, { userAgent: IPHONE, pays: "FR" })).toEqual([
      { kind: "page", item: "/cv" },
      { kind: "visite", item: "" },
      { kind: "source", item: "LinkedIn" },
      { kind: "appareil", item: "Téléphone" },
      { kind: "pays", item: "FR" },
    ]);
  });
  it("ne compte que la page quand le visiteur est déjà sur le site", () => {
    expect(lireMesure({ page: "/cv" }, { userAgent: PC, pays: "FR" })).toEqual([{ kind: "page", item: "/cv" }]);
  });
  it("ignore les robots et les clics mal formés", () => {
    expect(lireMesure({ page: "/" }, { userAgent: "Googlebot/2.1", pays: "US" })).toEqual([]);
    expect(lireMesure({ clic: "https://x.fr/?jeton=1" }, { userAgent: PC, pays: null })).toEqual([]);
    expect(lireMesure({ clic: "www.github.com" }, { userAgent: PC, pays: null })).toEqual([{ kind: "clic", item: "github.com" }]);
  });
  it("nomme les sources et les appareils", () => {
    expect(nomSource("www.google.fr")).toBe("Google");
    expect(nomSource("google.fr.pirate.io")).toBe("google.fr.pirate.io");
    expect(nomSource("")).toBe("Accès direct");
    expect(nomSource("<b>")).toBe("Accès direct");
    expect(appareil("Mozilla/5.0 (Linux; Android 15; SM-X710) Safari/537.36")).toBe("Tablette");
  });
});

describe("construireRapport", () => {
  const lignes = [
    { day: "2026-12-25", kind: "visite", item: "", count: 3 },
    { day: "2026-12-25", kind: "page", item: "/", count: 4 },
    { day: "2026-12-19", kind: "page", item: "/cv", count: 5 },
    { day: "2026-12-18", kind: "visite", item: "", count: 2 },
    { day: "2026-12-12", kind: "page", item: "/", count: 1 },
    { day: "2026-12-11", kind: "page", item: "/", count: 99 },
  ];
  const midi = new Date("2026-12-25T12:00:00Z");
  it("sépare la période de la précédente et remplit les jours vides", () => {
    const r = construireRapport(lignes, 7, "2026-12-01", midi);
    expect(r.parJour).toHaveLength(7);
    expect(r).toMatchObject({ visites: 3, pagesVues: 9, avant: { visites: 2, pagesVues: 1 } });
    expect(r.pages[0]).toEqual({ item: "/cv", count: 5 });
  });
  it("ne compare pas avec une période mesurée en partie", () => {
    expect(construireRapport(lignes, 7, "2026-12-13", midi).avant).toBeNull();
  });
});
