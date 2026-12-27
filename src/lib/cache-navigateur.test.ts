import { describe, expect, it } from "vitest";
import { reverifier } from "./cache-navigateur";

const demande = (etag?: string) => new Request("https://exemple.fr/", { headers: etag ? { "if-none-match": etag } : {} });
const page = (cache: string) => new Response("page", { headers: { "cache-control": cache, etag: '"abc"', vary: "RSC" } });
const CONSTRUITE = "s-maxage=31536000, stale-while-revalidate=2592000";

describe("cache du navigateur", () => {
  it("fait revérifier une page construite d'avance", async () => {
    const r = reverifier(demande(), page(CONSTRUITE));
    expect(r.headers.get("cache-control")).toBe("public, max-age=0, must-revalidate");
    expect(r.headers.get("vary")).toBe("RSC");
    expect(await r.text()).toBe("page");
  });

  it("ne renvoie pas une page inchangée, même si l'étiquette a été affaiblie par la compression", async () => {
    for (const etag of ['"abc"', 'W/"abc"', '"x", W/"abc"']) {
      const r = reverifier(demande(etag), page(CONSTRUITE));
      expect(r.status).toBe(304);
      expect(await r.text()).toBe("");
    }
    expect(reverifier(demande('"ancienne"'), page(CONSTRUITE)).status).toBe(200);
  });

  it("ne touche pas aux pages privées", () => {
    const privee = page("private, no-store");
    expect(reverifier(demande('"abc"'), privee)).toBe(privee);
  });
});
