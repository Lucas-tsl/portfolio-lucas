import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, mkdir, readFile, copyFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { pageMarque } from "../data/marques-novi";
import { boutiquesVille } from "./ville-produits";
import { describe, expect, it } from "vitest";
import { deviner, nomPropre, recuperer, texte } from "../../scripts/catalogues.mjs";

const fichier = path.join(process.cwd(), "public/ville/catalogue/gamme.json");
type Marque = { produits: { id: string; nom: string; prix: number; forme: string; url: string }[]; rayons: { etageres: [string, string[]][]; [k: string]: unknown }; deja: string[] };
const gamme: Record<string, Marque> = JSON.parse(readFileSync(fichier, "utf8"));
const NOM = /^[\p{L}\p{N} '’&.,·+\-()%]{1,64}$/u; // même règle que ville-stats.ts

describe("catalogue des boutiques", () => {
  it.each(Object.entries(gamme))("%s : produits valides, uniques et tous rangés", (_, m) => {
    const ids = m.produits.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(m.produits.map((p) => p.nom)).size).toBe(ids.length);
    for (const p of m.produits) { expect(p.nom).toMatch(NOM); expect(p.prix).toBeGreaterThan(0); expect(p.url).toMatch(/^https:\/\//); }
    const { etageres, ...presentoirs } = m.rayons;
    const refs = [...etageres.flatMap(([, l]) => l), ...Object.values(presentoirs).flatMap((l) => (l as string[]).slice(1))].flatMap((s) => s.split(" ")).filter((r) => /^\d/.test(r));
    expect([...new Set(refs)].sort()).toEqual([...ids].sort());
  });
});

describe("produits fidèles aux photos", () => {
  const lire = (nom: string) => JSON.parse(readFileSync(path.join(process.cwd(), "public/ville/catalogue", nom), "utf8"));
  const ids = new Set(Object.values(gamme).flatMap((m) => m.produits.map((p) => p.id)));
  for (const site of Object.values(lire("sites.json"))) for (const id of Object.keys(site as object)) ids.add(id); // les produits vedettes n'y sont que là
  for (const m of Object.values(gamme)) for (const id of m.deja) ids.add(id); // coffret vedette, sans fiche dans sites.json
  it("chaque description correspond à un produit du catalogue", () => {
    const { palettes, tubes, gloss, crayons } = lire("maquillage.json"), { produits, etiquettesBlanches } = lire("contenants.json");
    for (const groupe of [palettes, tubes, gloss, crayons, produits, etiquettesBlanches]) for (const id of Object.keys(groupe)) expect(ids.has(id), id).toBe(true);
  });
  it("chaque vraie face a son image, sa place dans la planche et un produit", async () => {
    const faces = lire("faces/faces.json") as Record<string, { ratio: number; vignette: number[]; fenetre?: number[]; contour?: number[][] }>;
    const dossier = path.join(process.cwd(), "public/ville/catalogue/faces"), planche = await sharp(path.join(dossier, "planche.webp")).metadata();
    const sources = JSON.parse(readFileSync(path.join(process.cwd(), "tools/ville/faces.json"), "utf8"));
    expect(Object.keys(faces)).toEqual(Object.keys(sources)); // un ajout dans la source impose de relancer faces.py
    const essayage = JSON.parse(readFileSync(path.join(process.cwd(), "public/essayage/catalogue.json"), "utf8")) as { produits: { id: string }[] };
    const permanents = new Set(essayage.produits.map((p) => p.id.replace(/-/g, ""))); // gamme permanente Jozz : « glowplus » pour glow-plus
    for (const [cle, f] of Object.entries(faces)) {
      expect(ids.has(cle.split("-")[0]) || permanents.has(cle), cle).toBe(true);
      const [x, y, l, h] = f.vignette, image = await sharp(path.join(dossier, `${cle}.webp`)).metadata();
      expect(x + l, cle).toBeLessThanOrEqual(planche.width!);
      expect(y + h, cle).toBeLessThanOrEqual(planche.height!);
      expect(image.height! / image.width!, cle).toBeCloseTo(f.ratio, 2);
    }
  });
  it("les photos copiées des quatre sites sont bien dans le jeu", () => {
    const sites: Record<string, Record<string, { photos?: string[] }>> = JSON.parse(readFileSync(path.join(process.cwd(), "public/ville/catalogue/sites.json"), "utf8"));
    for (const [marque, produits] of Object.entries(sites))
      for (const [id, p] of Object.entries(produits))
        for (const u of p.photos ?? []) expect(existsSync(path.join(process.cwd(), "public", u)), `${marque} ${id} ${u}`).toBe(true);
  });
  it("chaque produit de la gamme permanente Jozz a ses photos officielles", () => {
    const essayage = path.join(process.cwd(), "public/essayage"), json = (f: string) => JSON.parse(readFileSync(path.join(essayage, f), "utf8"));
    const photos: Record<string, string[]> = json("photos/index.json");
    for (const p of json("catalogue.json").produits as { id: string }[]) {
      expect(photos[p.id]?.length, p.id).toBeGreaterThan(0);
      for (const u of photos[p.id]) expect(readFileSync(path.join(process.cwd(), "public", u)).length, u).toBeGreaterThan(1000);
    }
  });
  it("toutes les palettes et tous les poudriers Jozz sont décrits, avec des teintes valides", () => {
    const { palettes } = lire("maquillage.json");
    for (const p of gamme.jozz.produits) if (/^(palette|poudrier)$/.test(p.forme)) expect(palettes[p.id]?.fards, p.nom).toMatch(/^#[\da-f]{6}[*+~]?(,#[\da-f]{6}[*+~]?)*$/i);
  });
});

describe("coffrets et cures", () => {
  type Coffret = { forme?: string; fond?: string; items?: unknown[][]; cure?: string[] };
  const coffrets: Record<string, Coffret> = JSON.parse(readFileSync(path.join(process.cwd(), "public/ville/catalogue/coffrets.json"), "utf8"));
  const code = readFileSync(path.join(process.cwd(), "public/ville/js/coffrets.js"), "utf8"), tous = new Map(Object.values(gamme).flatMap((m) => m.produits.map((p) => [p.id, p] as const)));
  it("chaque coffret du catalogue a son contenu, et chaque contenu existe", () => {
    for (const p of tous.values()) if (/^(coffret|cracker|pyramide|cure)/.test(p.forme)) expect(coffrets[p.id], p.nom).toBeDefined();
    for (const [id, c] of Object.entries(coffrets)) {
      expect(tous.has(id) || Object.values(gamme).some((m) => m.deja.includes(id)), id).toBe(true);
      expect((c.items ?? c.cure ?? []).length, id).toBeGreaterThan(0);
      for (const r of c.cure ?? []) expect(r.startsWith("@") || tous.has(r), `${id} : ${r}`).toBe(true);
      for (const [type, a] of c.items ?? []) { expect(code, `${id} : ${type}`).toMatch(new RegExp(`\\n    ${type}\\(`)); if (type === "ref" || type === "parfum") expect(tous.has(a as string), `${id} : ${a}`).toBe(true); }
    }
  });
});

describe("page des boutiques et produits", () => {
  it("présente les quatre marques, sans doublon, avec des liens vers leur site officiel", () => {
    const B = boutiquesVille();
    expect(B.map((b) => b.id).sort()).toEqual(Object.keys(gamme).sort());
    for (const b of B) {
      const liens = b.types.flatMap((t) => t.produits.map((p) => p.url));
      expect(new Set(liens).size).toBe(liens.length);
      expect(liens).toHaveLength(b.total);
      for (const u of liens) expect(new URL(u).hostname.replace(/^www\./, ""), u).toBe(new URL(b.url).hostname.replace(/^www\./, ""));
    }
  });
});

describe("pages des boutiques", () => {
  const B = boutiquesVille(), detail = (id: string, nom: string) => B.find((b) => b.id === id)!.types.flatMap((t) => t.produits).find((p) => p.nom === nom)?.detail;
  it("ont une adresse, un titre et une description uniques, à la bonne longueur", () => {
    for (const cle of ["slug", "titre", "description"] as const) expect(new Set(B.map((b) => b[cle])).size).toBe(4);
    for (const b of B) { expect(b.slug).toMatch(/^[a-z-]+$/); expect(b.titre.length, b.titre).toBeLessThanOrEqual(60); expect(b.description.length, b.nom).toBeLessThanOrEqual(160); }
  });
  it("sont toutes liées depuis la version sans JavaScript du jeu", () => {
    const jeu = readFileSync(path.join(process.cwd(), "public/ville/index.html"), "utf8");
    for (const b of B) expect(jeu).toContain(`href="${pageMarque(b)}"`);
  });
  it("donnent contenances, teintes et contenu des cures d'après le catalogue", () => {
    expect(detail("senteurs", "Vanille Chocolat")).toBe("15, 30 et 100 ml");
    expect(detail("jozz", "Velvet Divine Lipstick")).toBe("6 teintes");
    expect(detail("physiomins", "Cure Stop Grignotage")).toMatch(/^avec /);
    expect(detail("pureden", "Coffret Ma routine Aroma-Hydratante")).toMatch(/^avec Crème Riche Hydratante, .+ et Masque Hydratant Relaxant$/);
  });
});

describe("script de récupération", () => {
  it("nettoie les textes et les noms", () => {
    expect(texte("<p>L&rsquo;été &#8211; 20&nbsp;%</p><p>Doux</p>")).toBe("L'été – 20 %\nDoux");
    expect(nomPropre("Blush Stick &#8211; Blush Me Up !")).toBe("Blush Stick - Blush Me Up");
    expect(nomPropre("x".repeat(90))).toHaveLength(64);
  });
  it("devine une forme pour un produit inconnu", () => {
    expect(deviner("jozz", "Trousse Été").forme).toBe("trousse");
    expect(deviner("senteurs", "MONOÏ SOLEIL", "Nos brumes parfumées").forme).toBe("brume");
    expect(deviner("pureden", "Nouveau soin").forme).toBe("tubeS");
  });
  it("lit les deux types de site, garde l'ancien catalogue en cas de panne", async () => {
    let panne = false;
    const image = await sharp({ create: { width: 900, height: 900, channels: 3, background: "#c44" } }).png().toBuffer();
    const serveur = createServer((q, r) => {
      const envoyer = (o: unknown) => { r.setHeader("content-type", "application/json"); r.end(JSON.stringify(o)); };
      if (panne) { r.statusCode = 403; return r.end("bloqué"); }
      if (q.url === "/photo%20%C3%A9t%C3%A9.png") { r.setHeader("content-type", "image/png"); return r.end(image); }
      if (q.url!.startsWith("/wp-json")) return envoyer([{ id: 662, name: "Vanille Orientale", permalink: "https://x/y", prices: { price: "2100" }, variations: [{ attributes: [{ value: "15ml" }] }, { attributes: [{ value: "100ml" }] }], short_description: "<p>Doux</p>", categories: [], images: [{ src: `http://${q.headers.host}/photo été.png` }], is_in_stock: true }, { id: 99999, name: "Coffret Neuf", permalink: "https://x/n", prices: { price: "3900" }, categories: [], images: [] }, { id: 62747, name: "[QA MONITORING] NE PAS COMMANDER", prices: {} }]);
      const page = +new URL(q.url!, "http://a").searchParams.get("page")!;
      envoyer({ pagination: { pages_count: 2 }, products: [{ id_product: page === 1 ? 420 : 407, name: "Complexe &amp; co", price_amount: 59, url: "https://p", description_short: "" }] });
    });
    await new Promise<void>((ok) => serveur.listen(0, ok));
    const base = `http://localhost:${(serveur.address() as { port: number }).port}`, jeu = await mkdtemp(path.join(tmpdir(), "cat-")), sortie = path.join(jeu, "sortie");
    await mkdir(sortie); await copyFile(fichier, path.join(jeu, "gamme.json"));
    const sites = { senteurs: { nom: "LSG", base, type: "woocommerce" }, physiomins: { nom: "PHY", base, type: "prestashop", liste: "/l" } }, options = { photos: true, sortie, sites: sites as never, jeu };
    const { resultat } = await recuperer(["senteurs", "physiomins"], options);
    expect(resultat.senteurs["662"]).toMatchObject({ prix: 2100, apartir: true, formats: "15ml, 100ml", desc: "Doux" });
    expect(resultat.senteurs["99999"].nouveau.forme).toBe("coffret");
    expect(resultat.senteurs["62747"]).toBeUndefined();
    expect(Object.keys(resultat.physiomins).sort()).toEqual(["407", "420"]);
    expect(await readFile(path.join(sortie, "PHY", "produits.csv"), "utf8")).toContain("Complexe & co");
    expect(resultat.senteurs["662"].photos).toEqual(["/ville/catalogue/photos/senteurs/662-1.webp"]);
    expect((await sharp(path.join(jeu, "photos/senteurs/662-1.webp")).metadata()).width).toBe(700);
    panne = true;
    const apres = await recuperer(["senteurs"], options);
    expect(apres.echec).toBe(true);
    expect(apres.resultat.senteurs["662"].prix).toBe(2100);
    serveur.close();
  });
});
