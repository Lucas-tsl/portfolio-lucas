import { describe, expect, it, vi } from "vitest";

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: vi.fn() }));
import { buildReport, parseEvents } from "./ville-stats";

describe("parseEvents (statistiques du jeu /ville)", () => {
  it("garde les événements valides envoyés par le jeu", () => {
    const events = parseEvents({
      events: [
        { kind: "session", brand: "", item: "", ms: 0 },
        { kind: "shop", brand: "Jozz Beauty", item: "", ms: 0 },
        { kind: "product", brand: "Physiomins", item: "Huile Silhouette · Coffret Mon Duo Anti-Cellulite", ms: 4200.6 },
        { kind: "panel", brand: "", item: "createur", ms: 0 },
        { kind: "buy", brand: "Les Senteurs Gourmandes", item: "Vanille Patchouli", ms: 0 },
        { kind: "link", brand: "Pur Eden", item: "Déo", ms: 0 },
      ],
    });
    expect(events).toHaveLength(6);
    expect(events[2].ms).toBe(4201);
  });

  it("rejette les marques inconnues, le texte libre et les types inconnus", () => {
    const events = parseEvents({
      events: [
        { kind: "shop", brand: "Inconnue", item: "" },
        { kind: "product", brand: "Jozz Beauty", item: "<script>alert(1)</script>" },
        { kind: "product", brand: "Jozz Beauty", item: "https://pub.example" },
        { kind: "admin", brand: "", item: "x" },
        { kind: "session", brand: "Jozz Beauty", item: "" },
        { kind: "buy", brand: "", item: "Vanille Patchouli" },
        { kind: "buy", brand: "Pur Eden", item: "" },
        "texte",
      ],
    });
    expect(events).toEqual([]);
  });

  it("borne la durée et le nombre d'événements", () => {
    const one = { kind: "product", brand: "Pur Eden", item: "Déo", ms: 99_999_999 };
    expect(parseEvents({ events: [one] })[0].ms).toBe(600_000);
    expect(parseEvents({ events: Array(200).fill(one) })).toHaveLength(50);
    expect(parseEvents(null)).toEqual([]);
    expect(parseEvents({ events: "x" })).toEqual([]);
  });
});

describe("buildReport (onglet Ville de /admin)", () => {
  const today = new Date("2026-12-12T15:00:00Z");
  const row = (day: string, kind: string, brand: string, item: string, count: number, ms = 0) => ({ day, kind, brand, item, count, ms });

  it("agrège par jour, par boutique et par produit, jours vides compris", () => {
    const r = buildReport(
      [
        row("2026-12-12", "session", "", "", 3),
        row("2026-12-10", "session", "", "", 2),
        row("2026-12-12", "shop", "Physiomins", "", 2),
        row("2026-12-12", "product", "Physiomins", "Gélules", 4, 20000),
        row("2026-12-11", "product", "Pur Eden", "Huile", 1, 3000),
        row("2026-12-12", "buy", "Physiomins", "Gélules", 1),
        row("2026-12-12", "link", "Physiomins", "Gélules", 1),
        row("2026-12-12", "panel", "", "tendances", 5),
        row("2026-11-01", "session", "", "", 99), // hors période : ignoré
      ],
      7,
      today
    );
    expect(r.daily).toHaveLength(7);
    expect(r.daily[0].day).toBe("2026-12-06");
    expect(r.daily[6]).toEqual({ day: "2026-12-12", sessions: 3, views: 4, clicks: 2 });
    expect(r.totals).toEqual({ sessions: 5, views: 5, inspectMs: 23000, buys: 1, links: 1, panels: 5, carts: 0, checkouts: 0, orders: 0 });
    expect(r.brands).toHaveLength(4);
    expect(r.brands[0]).toEqual({ brand: "Physiomins", visits: 2, views: 4, buys: 1, links: 1, inspectMs: 20000, carts: 0, orders: 0 });
    expect(r.products[0]).toEqual({ brand: "Physiomins", item: "Gélules", views: 4, buys: 1, links: 1, carts: 0, avgMs: 5000 });
    expect(r.panels).toEqual([{ item: "tendances", count: 5 }]);
  });

  it("renvoie un rapport vide mais complet sans données", () => {
    const r = buildReport([], 30, today);
    expect(r.daily).toHaveLength(30);
    expect(r.totals.sessions).toBe(0);
    expect(r.products).toEqual([]);
  });

  it("compte l'entonnoir du parcours d'achat simulé (panier, caisse, commande)", () => {
    const r = buildReport(
      [
        row("2026-12-12", "product", "Jozz Beauty", "Coffret 5 Vernis", 6, 6000),
        row("2026-12-12", "cart", "Jozz Beauty", "Coffret 5 Vernis", 3),
        row("2026-12-12", "checkout", "Jozz Beauty", "", 2),
        row("2026-12-12", "order", "Jozz Beauty", "", 1),
      ],
      7,
      today
    );
    expect(r.totals).toMatchObject({ views: 6, carts: 3, checkouts: 2, orders: 1 });
    expect(r.brands[0]).toMatchObject({ brand: "Jozz Beauty", carts: 3, orders: 1 });
    expect(r.products[0]).toMatchObject({ item: "Coffret 5 Vernis", views: 6, carts: 3 });
    expect(r.daily[6].clicks).toBe(0);
  });
});

describe("parseEvents : parcours d'achat simulé", () => {
  it("accepte panier, caisse et commande bien formés, rejette les autres", () => {
    const out = parseEvents({
      events: [
        { kind: "cart", brand: "Jozz Beauty", item: "Coffret 5 Vernis The Nail Edit" },
        { kind: "checkout", brand: "Jozz Beauty" },
        { kind: "order", brand: "Jozz Beauty", ms: 999 },
        { kind: "cart", brand: "Jozz Beauty" }, // panier sans produit
        { kind: "order", brand: "" }, // commande sans boutique
        { kind: "checkout", brand: "Jozz Beauty", item: "x" }, // caisse avec produit
      ],
    });
    expect(out.map((e) => e.kind)).toEqual(["cart", "checkout", "order"]);
    expect(out[2].ms).toBe(0);
  });
});
