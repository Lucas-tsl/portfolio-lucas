import { describe, expect, it } from "vitest";
import { Debit, TRAITS, lireApparence, lireCode, lirePosition, lireProduit, lireSignal, modererMessage, modererPseudo } from "./regles";

describe("modererMessage", () => {
  const texte = (t: string) => modererMessage(t).texte;

  it("laisse passer les messages ordinaires, même proches d'un gros mot", () => {
    for (const t of ["Bonjour ! Un bon conseil pour un parfum ?", "La console est jolie", "Je suis à la fontaine 😀", "C'est un concours ?", "un habit en tissu", "J'ai acheté 3 savons à 12,50 €", "Rendez-vous à 18h30", "la pub est réputée", "Scunthorpe", "des retards de train et une pédale de vélo"])
      expect(texte(t)).toBe(t);
  });

  it("masque les injures, accents et chiffres compris", () => {
    expect(texte("quel connard celui-là")).toBe("quel *** celui-là");
    expect(texte("espèce d'enculé")).toBe("espèce d'***");
    expect(texte("c0nn4rd !")).toBe("*** !");
    expect(texte("sale con")).toBe("sale ***");
  });

  it("masque aussi les lettres séparées ou répétées", () => {
    expect(texte("c.o.n.n.a.r.d")).toBe("***");
    expect(texte("puuuute")).toBe("***");
  });

  it("retire liens, adresses et numéros", () => {
    expect(texte("va sur https://pirate.example/x?y=1 vite")).toBe("va sur [lien masqué] vite");
    expect(texte("discord.gg/abcd")).toBe("[lien masqué]");
    expect(texte("écris à jean.dupont@example.com")).toBe("écris à [adresse masquée]");
    expect(texte("mon numéro 06 12 34 56 78")).toBe("mon numéro [numéro masqué]");
  });

  it("refuse les propos haineux et les messages vides", () => {
    expect(modererMessage("heil hitler").refus).toBe("haine");
    expect(modererMessage("suicide toi").refus).toBe("haine");
    expect(modererMessage(" \u200b\n ").refus).toBe("vide");
    expect(modererMessage({ a: 1 }).refus).toBe("vide");
  });

  it("coupe à 200 caractères", () => expect(texte("ha ".repeat(200)).length).toBeLessThanOrEqual(200));
});

describe("modererPseudo", () => {
  it("garde un pseudo correct et retire le balisage", () => {
    expect(modererPseudo("Flocon42")).toBe("Flocon42");
    expect(modererPseudo("Élodie-R")).toBe("Élodie-R");
    expect(modererPseudo("<b>Zoé</b>")).toBe("bZoéb");
  });
  it("remplace injures, noms réservés et numéros", () => {
    for (const n of ["", "   ", "connard", "C.o.n.n.a.r.d", "Lucas Troteseil", "L u c a s", "Admin", "0612345678", null]) expect(modererPseudo(n)).toBe("Visiteur");
  });
  it("évite les doublons sans dépasser 16 caractères", () => {
    expect(modererPseudo("Zoé", new Set(["zoé"]))).toBe("Zoé 2");
    expect(modererPseudo("Zoé", new Set(["zoé", "zoé 2"]))).toBe("Zoé 3");
    expect(modererPseudo("abcdefghijklmnop", new Set(["abcdefghijklmnop"])).length).toBeLessThanOrEqual(16);
  });
});

describe("lecture des messages", () => {
  it("borne les positions et refuse ce qui n'est pas un nombre", () => {
    expect(lirePosition({ x: 999, z: -999, gy: 0.123, yaw: 7, seat: 1 })).toEqual({ x: 30, z: -30, gy: 0.12, yaw: 0.72, seat: 1 });
    expect(lirePosition({ x: "1", z: 0, gy: 0, yaw: 0 })).toBeNull();
    expect(lirePosition({ x: NaN, z: 0, gy: 0, yaw: 0 })).toBeNull();
  });
  it("valide l'apparence, le produit et le code de salon", () => {
    expect(lireApparence(TRAITS.map((n) => n - 1))).toHaveLength(TRAITS.length);
    expect(lireApparence(TRAITS.map((n) => n))).toBeNull();
    expect(lireApparence([1])).toBeNull();
    expect(lireProduit("jozz/gsatin-silk.3")).toBe("jozz/gsatin-silk.3");
    expect(lireProduit("jozz/r<script>")).toBeNull();
    expect(lireCode("abcdefgh12")).toBe("abcdefgh12");
    expect(lireCode("../../etc")).toBeNull();
  });
  it("ne relaie que les champs attendus d'une négociation vocale", () => {
    expect(lireSignal({ desc: { type: "offer", sdp: "v=0", piege: 1 } })).toEqual({ desc: { type: "offer", sdp: "v=0" } });
    expect(lireSignal({ desc: { type: "autre", sdp: "v=0" } })).toBeNull();
    expect(lireSignal({ piege: true })).toBeNull();
    expect(lireSignal({ fin: true })).toEqual({ fin: true });
  });
});

describe("Debit", () => {
  it("laisse passer une rafale puis limite", () => {
    const d = new Debit(3, 1);
    expect([1000, 1000, 1000, 1000].map((t) => d.prendre(t))).toEqual([true, true, true, false]);
    expect(d.prendre(2100)).toBe(true);
    expect(d.prendre(2150)).toBe(false);
  });
});
