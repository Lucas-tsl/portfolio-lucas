import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as R from "../../public/ville/js/quetes/regles.js";
import { creerProgres, niveau, relire, NB_ETOILES } from "../../public/ville/js/quetes/progres.js";

// Quêtes et mini-jeux de la ville : les textes renvoient à de vrais produits, et chaque épreuve peut être gagnée.
const lire = (f: string) => JSON.parse(readFileSync(path.join(process.cwd(), "public", f), "utf8"));
type Ingredient = { id: string; etage: string; profil: Record<string, number> };
type Commande = { id: string; veut?: string; evite?: string; cible: Record<string, number> };
type Teinte = { nom: string; hex: string };
const Q = lire("ville/catalogue/quetes.json"), gamme = lire("ville/catalogue/gamme.json"), jozz = lire("essayage/catalogue.json").produits;
const ING: Ingredient[] = Q.ingredients;
const existe = (b: string, ref: string) => (ref.startsWith("g:") ? jozz.some((p: { id: string }) => p.id === ref.slice(2)) : gamme[b].produits.some((p: { id: string }) => p.id === ref));

describe("chasse aux sceaux", () => {
  it("chaque énigme désigne un produit vendu dans sa boutique", () => {
    for (const b of Object.keys(Q.enigmes)) for (const e of Q.enigmes[b]) expect(existe(b, e.ref), `${b} ${e.ref}`).toBe(true);
  });
  it("tire une énigme par boutique et ne répète pas la chasse précédente", () => {
    for (let g = 0; g < 50; g++) {
      const h = R.hasard(g), a = R.tirerChasse(Q.enigmes, h), refs = a.map((e) => e.ref), b = R.tirerChasse(Q.enigmes, h, refs);
      expect(new Set(a.map((e) => e.b)).size).toBe(4);
      expect(b.some((e) => refs.includes(e.ref))).toBe(false);
    }
  });
  it("réchauffe à mesure que l'on approche", () => {
    const n = [20, 7, 4, 2.5, 1].map((d) => R.temperature(d).n);
    expect(n).toEqual([0, 1, 2, 3, 4]);
  });
});

describe("atelier de parfum", () => {
  // recherche gloutonne : le meilleur ajout, puis des échanges de gouttes
  function meilleure(c: Commande) {
    const r: Record<string, number> = {}, note = () => { const n = R.noter(r, c, ING); return n.accord * 72 + n.equilibre * 28 - (n.manque ? 20 : 0) - (n.interdit ? 25 : 0); };
    const essai = (f: () => void, annule: () => void) => { f(); const v = note(); annule(); return v; };
    for (let k = 0; k < R.FLACON; k++) { const s = ING.map((i) => ({ i: i.id, v: essai(() => { r[i.id] = (r[i.id] || 0) + 1; }, () => { r[i.id]--; }) })).sort((a, b) => b.v - a.v)[0]; r[s.i] = (r[s.i] || 0) + 1; }
    for (let passe = 0; passe < 4; passe++) for (const a of ING) for (const b of ING) if (r[a.id] && a !== b) { const v0 = note(); r[a.id]--; r[b.id] = (r[b.id] || 0) + 1; if (note() <= v0) { r[a.id]++; r[b.id]--; } }
    return r;
  }
  it.each((Q.commandes as Commande[]).map((c) => [c.id, c] as const))("la commande « %s » peut obtenir trois étoiles", (_, c) => {
    expect(R.noter(meilleure(c), c, ING).etoiles).toBe(3);
  });
  it("vider un seul flacon d'ingrédient ne suffit jamais", () => {
    for (const c of Q.commandes) for (const i of ING) expect(R.noter({ [i.id]: R.FLACON }, c, ING).etoiles, `${c.id} ${i.id}`).toBeLessThan(2);
  });
  it("les parfums et les commandes n'utilisent que des ingrédients et des produits connus", () => {
    const ids = new Set(ING.map((i) => i.id));
    for (const p of Q.parfums) { expect(p.notes.every((n: string) => ids.has(n))).toBe(true); if (p.ref) expect(existe("senteurs", p.ref), p.nom).toBe(true); }
    for (const c of Q.commandes) for (const i of [c.veut, c.evite]) if (i) expect(ids.has(i)).toBe(true);
    for (const i of ING) for (const k in i.profil) expect(k in R.FAMILLES).toBe(true);
  });
  it("reconnaît un parfum de la boutique à ses propres notes", () => {
    for (const p of Q.parfums) { const r: Record<string, number> = {}; p.notes.forEach((n: string) => { r[n] = (r[n] || 0) + 1; }); expect(R.plusProche(r, Q.parfums, ING).p.nom).toBe(p.nom); }
  });
});

describe("mélange de teintes", () => {
  const cibles = jozz.filter((p: { zone: string }) => ["levres", "teint"].includes(p.zone)).flatMap((p: { nom: string; teintes: Teinte[] }) => p.teintes.map((t) => ({ ...t, nom: `${p.nom} ${t.nom}` })));
  it("chaque teinte proposée peut être retrouvée avec trois étoiles", () => {
    const rates: string[] = [];
    for (const t of cibles) {
      let mieux = 999;
      for (const depart of [{ blanc: 5, rouge: 3 }, { blanc: 8, rose: 1, ocre: 1 }, { rouge: 5, noir: 1 }, { blanc: 4, ocre: 4, rouge: 2 }] as Record<string, number>[]) {
        const d = { ...depart }; let v = R.ecartTeinte(R.melangerTeinte(d)!, t.hex), bouge = true;
        while (bouge) { bouge = false; for (const p of R.PIGMENTS) for (const s of [-2, -1, 1, 2]) { const q = (d[p.id] || 0) + s; if (q < 0 || q > R.DOSE_MAX) continue; const c = R.melangerTeinte({ ...d, [p.id]: q }); if (c && R.ecartTeinte(c, t.hex) < v - 1e-6) { v = R.ecartTeinte(c, t.hex); d[p.id] = q; bouge = true; } } }
        mieux = Math.min(mieux, v);
      }
      if (R.etoilesTeinte(mieux) < 3) rates.push(`${t.nom} ${t.hex} ${mieux.toFixed(1)}`);
    }
    expect(rates).toEqual([]);
  });
  it("le blanc éclaircit, le noir assombrit, et rien ne donne rien", () => {
    const clarte = (h: string) => parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16), r = R.melangerTeinte({ rouge: 4 })!;
    expect(clarte(R.melangerTeinte({ rouge: 4, blanc: 4 })!)).toBeGreaterThan(clarte(r));
    expect(clarte(R.melangerTeinte({ rouge: 4, noir: 4 })!)).toBeLessThan(clarte(r));
    expect(R.melangerTeinte({})).toBeNull();
  });
});

describe("herbier et course", () => {
  it("chaque plante cite un soin existant dont la fiche parle bien d'elle", () => {
    const sites = lire("ville/catalogue/sites.json").pureden, cite: Record<string, string> = { aloe: "aloe", coco: "coco", noisette: "noisette", cypres: "cyprès" };
    for (const p of Q.plantes) { if (p.ref === "*0") continue; expect(existe("pureden", p.ref), p.id).toBe(true); expect(sites[p.ref].desc.toLowerCase(), p.id).toContain(cite[p.id] ?? p.nom.toLowerCase()); }
  });
  it("rejoue la trace du fantôme et s'arrête à la fin", () => {
    const T = [0, 0, 3, 2, 0, -3, 4, 2, -3];
    expect(R.fantomeA(T, 0.05, 0.1)).toMatchObject({ x: 1, z: 0 });
    expect(Math.abs(R.fantomeA(T, 0.05, 0.1)!.cap)).toBeGreaterThan(3); // le cap passe par pi, sans faire le tour
    expect(R.fantomeA(T, 0.2, 0.1)).toBeNull();
  });
  it("écrit les temps à la française", () => { expect(R.chrono(31.456)).toBe("31,46 s"); expect(R.chrono(65)).toBe("1 min 05,00 s"); expect(R.chrono(59.999)).toBe("1 min 00,00 s"); });
});

describe("progression", () => {
  const memoire = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
  it("survit à une sauvegarde abîmée", () => {
    for (const s of [null, "", "{", "[]", '{"v":1,"xp":"x","jeux":{"parfum":{"etoiles":99}},"etoiles":[1,1,-2,"a",40],"parfums":[null,{"recette":{"rose":3},"couleur":"url(x)"}],"trace":[1,null,2]}']) {
      const e = relire(s as string); expect(e.jeux.parfum.etoiles).toBeLessThanOrEqual(3); expect(e.xp).toBe(0); expect(e.trace).toBeNull();
    }
    const e = relire('{"v":1,"etoiles":[1,1,-2,40],"parfums":[{"recette":{"rose":3},"couleur":"url(x)"}]}');
    expect(e.etoiles).toEqual([1]); expect((e.parfums as { couleur: string }[])[0].couleur).toBe("#d9a860");
  });
  it("garde les records, compte les étoiles et relit la même partie", () => {
    const m = memoire(), P = creerProgres(m); P.finir("course", 1, 50, true); const r = P.finir("course", 3, 30, true);
    expect(r.record).toBe(true); expect(r.medailles.map((x) => x.id)).toEqual(["vent"]); expect(P.finir("course", 0, 80, true).record).toBe(false);
    for (let i = 0; i < NB_ETOILES; i++) P.etoile(i);
    expect(P.etoile(3)).toBeNull(); expect(creerProgres(m).etat).toEqual(P.etat); expect(P.etat.jeux.course).toMatchObject({ record: 30, etoiles: 3, fois: 3 }); expect(P.etat.medailles).toContain("etoiles");
  });
  it("les niveaux se suivent", () => { expect(niveau(0).nom).toBe("Flâneur"); expect(niveau(60).nom).toBe("Curieux"); expect(niveau(1e4)).toMatchObject({ part: 1, reste: 0 }); });
});
