import { describe, expect, it } from "vitest";
import { COURSES_VIDE, enDouble, lireDonneesCourses, listeDe, platDe, preparerSemaine, recherche, texteListe, totalDe, type DonneesCourses } from "./courses";
import { documentSemaine } from "./courses-document";
import { RECETTES } from "./recettes";

const suite = (n: number, depart: DonneesCourses = COURSES_VIDE) => {
  let d = depart;
  for (let i = 0; i < n; i++) d = { ...d, semaines: [...d.semaines, preparerSemaine(d, "2026-03-04")] };
  return d;
};

describe("courses de la semaine", () => {
  it("prépare des semaines complètes qui se suivent, dans le budget", () => {
    const d = suite(8, { ...COURSES_VIDE, reglages: { ...COURSES_VIDE.reglages, budget: 110 } });
    expect(d.semaines.map((s) => s.nom).slice(0, 3)).toEqual(["semaine1", "semaine2", "semaine3"]);
    expect(d.semaines.map((s) => s.debut).slice(0, 2)).toEqual(["2026-03-09", "2026-03-16"]);
    for (const s of d.semaines) {
      for (let j = 0; j < 7; j++) for (const m of ["matin", "midi", "soir"] as const) expect(platDe(s, j, m)).not.toBeNull();
      expect(new Set(s.jours.map((j) => j.soir)).size).toBe(7);
      const total = totalDe(listeDe(s, d), s);
      expect(total).toBeGreaterThan(40);
      expect(total).toBeLessThanOrEqual(110);
    }
    const [a, b] = d.semaines;
    expect(b.jours.filter((j) => a.jours.some((k) => k.soir === j.soir)).length).toBeLessThanOrEqual(1);
  });
  it("commence le jour même si c'est un lundi", () => {
    expect(preparerSemaine(COURSES_VIDE, "2026-03-09").debut).toBe("2026-03-09");
    expect(preparerSemaine(COURSES_VIDE, "2026-03-08").debut).toBe("2026-03-09"); // dimanche
  });
  it("additionne les repas pour toutes les personnes et arrondit au paquet", () => {
    const vide = { matin: "", midi: "", soir: "" };
    const d = lireDonneesCourses({ reglages: { personnes: 2 }, habituels: [], prix: { pates: 2 }, semaines: [{ id: "x", debut: "2026-03-09", jours: [{ ...vide, soir: "thonPates" }, { ...vide, midi: "reste" }] }] })!;
    const [s] = d.semaines;
    expect(enDouble(s, 0)).toBe(true);
    const lignes = listeDe(s, d);
    expect(lignes.find((l) => l.id === "pates")).toMatchObject({ paquets: 1, besoin: "360 g", total: 2 });
    expect(lignes.find((l) => l.id === "thon")).toMatchObject({ paquets: 1, besoin: "2 pièces" }); // 4 portions d'une demi-boîte
    const sansPates = { ...s, maison: ["pates"] };
    expect(totalDe(lignes, sansPates)).toBeCloseTo(totalDe(lignes, s) - 2);
    expect(texteListe(sansPates, lignes)).not.toContain("Pâtes");
  });
  it("achète les croquettes toutes les cinq semaines et la pâtée chaque semaine", () => {
    const d = suite(6);
    const semaines = (id: string) => d.semaines.flatMap((s, i) => (listeDe(s, d).some((l) => l.id === id) ? [i + 1] : []));
    expect(semaines("h-croquettes")).toEqual([1, 6]);
    expect(semaines("h-patee")).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("prend le menu le moins cher si le budget est trop court", () => {
    const serre = { ...COURSES_VIDE, reglages: { ...COURSES_VIDE.reglages, budget: 1 } };
    const total = (d: DonneesCourses) => { const s = preparerSemaine(d, "2026-03-04"); return totalDe(listeDe(s, d), s); };
    expect(total(serre)).toBeLessThanOrEqual(total(COURSES_VIDE));
  });
  it("écarte les recettes inconnues, les restes sans veille et les prix invalides", () => {
    const d = lireDonneesCourses({ habituels: [], prix: { pates: -1, constructor: 3 }, semaines: [{ debut: "2026-03-09", jours: [{ matin: "chili", midi: "reste", soir: "toString" }] }, { nom: "sans date" }] })!;
    expect(d.prix).toEqual({});
    expect(d.semaines).toHaveLength(1);
    expect(d.semaines[0].jours).toHaveLength(7);
    expect(d.semaines[0].jours[0]).toEqual({ matin: "", midi: "", soir: "" });
    expect(lireDonneesCourses({})).toBeNull();
    const garde = suite(2);
    expect(lireDonneesCourses(JSON.parse(JSON.stringify(garde)))).toEqual(garde);
  });
  it("écrit un document sans laisser passer de balise", () => {
    const d = suite(1);
    const s = { ...d.semaines[0], nom: "<script>x" };
    const html = documentSemaine(s, listeDe(s, d));
    expect(html).not.toContain("<script>");
    expect(html).toContain("à cuisiner en double");
    expect(html).toContain("Pâtée pour chat");
  });
  it("réduit un article aux mots à chercher", () => {
    expect(["Carottes 1 kg", "Ail, 3 têtes", "Bœuf haché 15 % 500 g", "Pâtée pour chat, 12 sachets", "7up 1,5 L", ", 3"].map(recherche)).toEqual(["Carottes", "Ail", "Bœuf haché", "Pâtée pour chat", "7up", ", 3"]);
  });
  it("n'utilise que des quantités positives", () => {
    for (const r of Object.values(RECETTES)) expect(Object.values(r.ingredients).every((q) => q > 0)).toBe(true);
  });
});
