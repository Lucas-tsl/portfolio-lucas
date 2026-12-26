import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import envies from "../../public/ville/catalogue/envies.json";
import index from "../../public/ville/recherche/index.json";
import { classer, propos, regles } from "../../public/ville/js/recherche-savoir.js";
import essais from "./ville-recherche.essais.json";
import { lireRecherche, MODELE_SENS, preparer, proximites, rechercher, resultat, toutesLesFiches } from "./ville-recherche";
import { BOUTIQUES, type Fiche } from "./ville-vendeur";

const fichier = readFileSync(path.join(process.cwd(), "public/ville/recherche/vecteurs.bin"));
const octets = () => fichier.buffer.slice(fichier.byteOffset, fichier.byteOffset + fichier.byteLength) as ArrayBuffer;
const V = preparer(octets());
const vecteur = (e: { vecteur: string }) => { const b = Buffer.from(e.vecteur, "base64"); return Array.from(new Int8Array(b.buffer, b.byteOffset, b.length)); };
const fiche = (r: { boutique: string; ref: string }) => toutesLesFiches()[r.boutique as (typeof BOUTIQUES)[number]].find((f) => f.ref === r.ref)!;
const chercher = (message: string) => {
  const e = essais.find((x) => x.message === message)!, { fermees } = regles(toutesLesFiches() as never, message);
  return resultat(message, proximites(vecteur(e), V), fermees).map(fiche);
};
const parMots = (message: string) => classer({ parBoutique: toutesLesFiches(), message } as never) as unknown as Fiche[];

describe("données de la recherche", () => {
  it("les vecteurs correspondent aux phrases d'envies.json (sinon : python3 tools/ville/envies.py)", () => {
    const phrases = [...new Set([envies.types, envies.produits].flatMap((b) => Object.values(b)).flatMap((o) => Object.values(o as Record<string, string[]>)).flat())];
    // même ordre que Python : par point de code
    phrases.sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
    expect(createHash("sha256").update(phrases.join("\n")).digest("hex")).toBe(index.empreinte);
    expect(MODELE_SENS).toContain(index.modele);
  });
  it("chaque envie mène à un produit du catalogue, jamais à un complément alimentaire", () => {
    for (const b of BOUTIQUES) for (const ref of Object.keys(envies.produits[b])) {
      const f = toutesLesFiches()[b].find((q) => q.ref === ref);
      expect(f && !f.sensible, `${b} ${ref}`).toBe(true);
    }
  });
  it("aucune envie ne parle de santé ou de poids", () => {
    expect(JSON.stringify(envies.produits.physiomins) + JSON.stringify(envies.types.physiomins)).not.toMatch(/maigr|minc|poids|calorie|régime|détox|sommeil|stress|digest|énergie/i);
  });
});

describe("recherche par le sens", () => {
  it.each(essais.filter((e) => e.attendus.length).map((e) => [e.message, e.attendus] as const))("« %s »", (message, attendus) => {
    const noms = chercher(message).slice(0, 3).map((f) => f.nom);
    expect(noms.some((n) => attendus.some((a) => n.toLowerCase().includes(a.toLowerCase()))), noms.join(", ") || "rien").toBe(true);
  });
  it.each(essais.filter((e) => !e.attendus.length).map((e) => e.message))("ne propose rien pour « %s »", (message) => {
    expect(chercher(message).map((f) => f.nom)).toEqual([]);
  });
  it("respecte le budget", () => {
    const L = chercher("un cadeau à moins de 15 euros");
    expect(L.length).toBeGreaterThan(2);
    for (const f of L) expect(f.cents).toBeLessThanOrEqual(1500);
  });
});

describe("garde-fous et mots", () => {
  it("retire le budget et les refus avant de chercher le sens", () => {
    expect(propos("un cadeau à moins de 15 euros")).toBe("un cadeau");
    expect(propos("un parfum boisé, pas trop sucré")).toBe("un parfum boisé");
    expect(propos("moins de 10 €")).toBe("");
    expect(propos("un truc doux pour l'hiver")).toBe("un truc doux pour l'hiver");
  });
  it("ne propose rien pour un besoin de santé, une détresse ou des coordonnées", () => {
    for (const m of ["je dors mal", "perdre du poids", "je suis enceinte", "mon mail est a@b.fr", "envie de mourir"]) expect(regles(toutesLesFiches() as never, m).stop, m).toBeTruthy();
    expect(regles(toutesLesFiches() as never, "j'ai le regard fatigué")).toMatchObject({ fermees: ["physiomins", "pureden"] });
    expect(chercher("j'ai le regard fatigué").every((f) => ["jozz", "senteurs"].includes((f as Fiche & { boutique: string }).boutique))).toBe(true);
  });
  it("un complément ne sort que si on le nomme", () => {
    expect(parMots("un parfum frais pour l'été").some((f) => f.sensible)).toBe(false);
    expect(parMots("Microbiote Équilibré")[0].nom).toBe("Microbiote Équilibré");
  });
  it("un budget seul montre les produits à ce prix", async () => {
    const L = resultat("moins de 5 €", new Map(), []).map(fiche);
    expect(L.length).toBeGreaterThan(1);
    for (const f of L) expect(f.cents).toBeLessThanOrEqual(500);
  });
  it("un refus écarte ce qu'il vise", () => {
    expect(chercher("un parfum boisé, pas trop sucré").slice(0, 3).map((f) => f.nom).join()).not.toMatch(/Vanille|Chocolat|Tonka/);
  });
  it("sans IA, les mots suffisent pour un nom ou un type", () => {
    expect(parMots("Satin Silk Lipwear")[0].nom).toBe("Satin Silk Lipwear");
    expect(parMots("crème solaire")[0].nom).toMatch(/Solaire/);
  });
});

describe("serveur", () => {
  const base = (accepte = true) => ({ prepare: () => ({ run: async () => ({}), bind: () => ({ first: async () => (accepte ? { neurones: 1 } : null) }) }) });
  const env = (plus = {}) => ({ AI: { run: vi.fn(async () => ({ data: [vecteur(essais[0])] })) }, DB: base(), VILLE_IA_PLAFOND: "1000", ...plus }) as never;
  const lire = async () => octets();
  it("n'accepte qu'une phrase courte", () => {
    expect(lireRecherche(null)).toBeNull();
    expect(lireRecherche({ message: 4 })).toBeNull();
    expect(lireRecherche({ message: "a".repeat(900) })).toHaveLength(200);
  });
  it("rend des produits, et passe aux mots quand l'IA manque, tarde ou a fini son quota", async () => {
    const r = await rechercher(essais[0].message, env(), "1.2.3.4", lire);
    expect(r.mode === "sens" && r.produits.length).toBeGreaterThan(3);
    expect(await rechercher("un parfum", env({ AI: undefined }), "", lire)).toEqual({ mode: "mots", raison: "indisponible" });
    expect(await rechercher("un parfum", env({ DB: base(false) }), "", lire)).toEqual({ mode: "mots", raison: "quota" });
    expect(await rechercher("un parfum", env({ VILLE_IA_DEBIT: { limit: async () => ({ success: false }) } }), "", lire)).toEqual({ mode: "mots", raison: "debit" });
    const erreur = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await rechercher("un parfum", env({ AI: { run: async () => ({ data: [[1, 2]] }) } }), "", lire)).toEqual({ mode: "mots", raison: "indisponible" });
    expect(JSON.stringify(erreur.mock.calls)).not.toContain("un parfum");
    erreur.mockRestore();
  });
  it("n'envoie jamais à l'IA un message arrêté par les garde-fous", async () => {
    const run = vi.fn();
    expect((await rechercher("je suis enceinte", env({ AI: { run } }), "", lire)).mode).toBe("stop");
    expect(run).not.toHaveBeenCalled();
  });
});
