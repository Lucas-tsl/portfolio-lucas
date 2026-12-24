import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "../app/api/ville-vignette/[id]/route";
import { creerVideos, lecteur, minutes, refVideo, vignette } from "../../public/ville/js/videos.js";

const lire = (f: string) => JSON.parse(readFileSync(path.join(process.cwd(), f), "utf8"));
type Video = { id: string; marque: string; source: string; titre: string; duree: number; format: string; produits: string[]; fichier?: string };
const donnees: { comptes: Record<string, { youtube: string; instagram: string }>; videos: Video[] } = lire("public/ville/catalogue/videos.json");
const sites = lire("public/ville/catalogue/sites.json"), jozz: { id: string }[] = lire("public/essayage/catalogue.json").produits;
const marques = ["senteurs", "physiomins", "jozz", "pureden"];

describe("vidéos des fiches produit", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("le relais des vignettes ne sert que les vidéos du catalogue", async () => {
    const appel = vi.fn(async () => new Response("img", { headers: { "content-type": "image/jpeg" } }));
    vi.stubGlobal("fetch", appel);
    const lireVignette = (id: string) => GET(new Request("http://localhost" + vignette({ id })), { params: Promise.resolve({ id }) });
    expect((await lireVignette("kSoUBuS2PgY")).status).toBe(200);
    expect(appel).toHaveBeenCalledWith("https://i.ytimg.com/vi/kSoUBuS2PgY/frame0.jpg", expect.anything());
    expect((await lireVignette("dQw4w9WgXcQ")).status).toBe(404);
    expect(appel).toHaveBeenCalledTimes(1);
    appel.mockResolvedValueOnce(new Response(null, { status: 500 }));
    expect((await lireVignette("kSoUBuS2PgY")).status).toBe(502);
  });

  it("chaque vidéo est complète, unique et rattachée à des produits qui existent", () => {
    expect(new Set(donnees.videos.map((v) => v.id)).size).toBe(donnees.videos.length);
    for (const v of donnees.videos) {
      expect(marques).toContain(v.marque);
      expect(["vertical", "horizontal"]).toContain(v.format);
      expect(v.titre.length).toBeGreaterThan(3);
      expect(v.duree).toBeGreaterThan(0);
      if (v.source === "youtube") expect(v.id).toMatch(/^[\w-]{11}$/);
      else expect(v.fichier).toMatch(/^https:\/\/.+\.mp4$/);
      const inconnus = v.produits.filter((r) => !(r in sites[v.marque] || /^\*[0-2]$/.test(r) || (v.marque === "jozz" && jozz.some((p) => `g:${p.id}` === r))));
      expect(inconnus, v.titre).toEqual([]);
    }
    for (const m of marques) expect(donnees.comptes[m].youtube).toMatch(/^https:\/\/www\.youtube\.com\/@/);
  });

  it("les deux politiques de sécurité autorisent le lecteur et les sites des extraits", () => {
    const hotes = new Set(donnees.videos.flatMap((v) => (v.fichier ? [new URL(v.fichier).origin] : [])));
    const regles = [readFileSync("next.config.ts", "utf8").split("const villeCsp")[1].split("].join")[0], readFileSync("public/_headers", "utf8").split("/ville/*")[1].split("/essayage/*")[0]];
    for (const regle of regles) {
      const media = /media-src ([^;"]+)/.exec(regle)?.[1] ?? "", cadre = /frame-src ([^;"]+)/.exec(regle)?.[1] ?? "";
      for (const h of hotes) expect(media.split(" ")).toContain(h);
      expect(cadre.split(" ")).toEqual(["'self'", new URL(lecteur({ id: "x" })).origin]);
    }
  });

  it("montre d'abord la vidéo qui ne parle que du produit, et les extraits en dernier", async () => {
    const V = creerVideos({ donnees, galerie: { addEventListener() {} }, cadre: null, vignettes: null, pied: null }), marque = { id: "senteurs", products: [{ name: "Vanille Patchouli" }] };
    await V.pret;
    const L: Video[] = V.pour(marque, { ref: "699", name: "Prune Jasmin" });
    expect(L[0].produits).toEqual(["699"]);
    expect(L.at(-1)?.source).toBe("site");
    expect(V.pour(marque, { name: "Vanille Patchouli" })).toHaveLength(1);
    expect(V.pour(marque, { ref: "inconnu", name: "Rien" })).toEqual([]);
    expect(refVideo({ products: [] }, { gid: "satin-silk", name: "Satin Silk" })).toBe("g:satin-silk");
    expect(minutes(119)).toBe("1:59");
  });
});
