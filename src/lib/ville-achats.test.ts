import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cleChoix, creerAchats, htmlAchats } from "../../public/ville/js/achats.js";

// Du panier du jeu aux vrais sites : chaque produit vendu mène au bon article, dans la bonne teinte et la bonne contenance.
const lire = (f: string) => JSON.parse(readFileSync(path.join(process.cwd(), "public", f), "utf8"));
type Fiche = { nom: string; url: string; contenances?: Record<string, [number, number]> };
const sites: Record<string, Record<string, Fiche>> = lire("ville/catalogue/sites.json"), donnees = lire("ville/catalogue/achats.json");
const A = creerAchats(donnees);
const produit = (marque: string, ref: string) => ({ ref, name: sites[marque][ref].nom, url: sites[marque][ref].url });
const WOO = ["senteurs", "jozz", "pureden"];

describe("clé d'un choix", () => {
  it("s'écrit pareil sur le site et dans le jeu", () => {
    expect(cleChoix("teinte: N°7 Audrey")).toBe("audrey");
    expect(cleChoix("Teinte: N°6 HONEY – CHAUD")).toBe("honey");
    expect(cleChoix("Contenance: 30ml")).toBe("30");
    expect(cleChoix("Contenance: 100 ml")).toBe("100");
    expect(cleChoix("Émeraude")).toBe(cleChoix("teinte: EMERAUDE"));
  });
});

describe("identifiants sur les vrais sites", () => {
  it("chaque teinte de la gamme Jozz a le sien", () => {
    const vus = new Set<number>();
    for (const p of lire("essayage/catalogue.json").produits) {
      if (p.id === "trio-3-wishes") continue; // une palette de trois fards, vendue entière
      for (const t of p.teintes.length ? p.teintes : [null]) {
        const nom = t ? `${p.nom} · ${t.nom.replace(/^N°\d+ /, "").replace(/ - .*/, "").toLowerCase()}` : p.nom, id = A.identifiant("jozz", { p: { gid: p.id, name: nom, url: p.url } });
        expect(id, nom).toBeGreaterThan(0);
        vus.add(id!);
      }
    }
    expect(vus.size).toBeGreaterThan(60);
  });
  it("chaque contenance de parfum a le sien", () => {
    for (const [ref, f] of Object.entries(sites.senteurs)) for (const ml of Object.keys(f.contenances ?? {})) expect(A.identifiant("senteurs", { p: produit("senteurs", ref), ml: +ml }), `${f.nom} ${ml} ml`).toBeGreaterThan(0);
  });
  it.each(WOO)("%s : tout le catalogue est relié, ou demande un choix", (m) => {
    for (const [ref, f] of Object.entries(sites[m])) expect(donnees[m].produits[ref]?.choix || A.identifiant(m, { p: produit(m, ref) }), f.nom).toBeTruthy();
  });
});

describe("plan d'achat", () => {
  it("réunit les articles d'une marque dans un seul lien", () => {
    const { lien, fiches } = A.plan("pureden", [{ p: produit("pureden", "26295"), q: 2 }, { p: produit("pureden", "2291"), q: 1 }]);
    const u = new URL(lien!);
    expect(u.origin + u.pathname).toBe("https://pureden.fr/checkout-link/");
    expect(u.searchParams.get("products")).toBe("26295:2,2291:1");
    expect(fiches).toEqual([]);
  });
  it("ouvre les fiches Physiomins une par une, avec la quantité", () => {
    const { lien, fiches } = A.plan("physiomins", [{ p: produit("physiomins", "134"), q: 3 }, { p: produit("physiomins", "137"), q: 1 }]);
    expect(lien).toBeNull();
    expect(new URL(fiches[0].url).searchParams.get("quantity_wanted")).toBe("3");
    expect(fiches[1].url).toBe(sites.physiomins["137"].url);
  });
  it("met à part un article épuisé ou dont le choix manque", () => {
    const D = { x: { commande: "https://x.fr/checkout-link/", epuises: [1], produits: { 1: { slug: "a" }, 2: { slug: "b", choix: { rose: 20 } }, 3: { slug: "c" } } } };
    const p = (ref: string) => ({ ref, name: ref, url: `https://x.fr/produit/${ref}/` });
    const r = creerAchats(D).plan("x", [{ p: p("1"), q: 1 }, { p: p("2"), q: 1 }, { p: p("3"), q: 1 }]);
    expect(new URL(r.lien!).searchParams.get("products")).toBe("3:1");
    expect(r.fiches.map((l: { p: { ref: string } }) => l.p.ref)).toEqual(["1", "2"]);
    expect(r.epuises).toHaveLength(1);
  });
  it("sans achats.json, chaque produit garde le lien vers sa fiche", () => {
    const r = creerAchats({}).plan("jozz", [{ p: produit("jozz", "364"), q: 1 }]);
    expect(r.lien).toBeNull();
    expect(r.fiches).toHaveLength(1);
  });
  it("échappe les noms dans la page", () => {
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    const h = htmlAchats({ lien: null, compris: [], epuises: [], fiches: [{ p: { name: '<b>"x"' }, q: 1, url: "https://x.fr/" }] }, { site: "x.fr", couleur: "#000", esc, marquer: (u: string) => u, vues: new Set() });
    expect(h).not.toContain('<b>"x"');
  });
});
