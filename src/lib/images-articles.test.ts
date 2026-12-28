import fs from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/components/sections/markdown-reader";
import { tailleWebp, taillesDesImages } from "./images-articles";

const dossier = "content/blog";
const articles = fs.readdirSync(dossier).map((f) => fs.readFileSync(`${dossier}/${f}`, "utf8"));

describe("images des articles", () => {
  it("lit la même taille que sharp, avec ou sans perte et avec transparence", async () => {
    for (const [options, channels] of [[{}, 3], [{ lossless: true }, 3], [{}, 4]] as const) {
      const webp = await sharp({ create: { width: 321, height: 123, channels, background: { r: 9, g: 99, b: 9, alpha: 0.5 } } }).webp(options).toBuffer();
      expect(tailleWebp(webp)).toEqual({ width: 321, height: 123 });
    }
    expect(tailleWebp(Buffer.from("pas une image, mais assez longue pour l'en-tête"))).toBeNull();
  });

  it("trouve toutes les images locales des articles, chargées à l'approche et avec leur taille", () => {
    for (const body of articles) {
      const locales = [...body.matchAll(/\]\((\/images\/[^)]+)\)/g)].map((m) => m[1]);
      const tailles = taillesDesImages(body);
      expect(Object.keys(tailles).sort()).toEqual([...new Set(locales)].sort());
      const html = renderMarkdown(body, tailles);
      expect(html.match(/<img [^>]*loading="lazy" width="\d+" height="\d+"/g) ?? []).toHaveLength(locales.length);
    }
  });
});
