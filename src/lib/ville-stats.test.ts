import { describe, expect, it, vi } from "vitest";

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: vi.fn() }));

import { aggregate, batchSchema } from "./ville-stats";

describe("ville-stats : validation des lots", () => {
  it("accepte un lot valide des quatre types d'événements", () => {
    const parsed = batchSchema.safeParse({
      events: [
        { kind: "session", brand: "" },
        { kind: "shop", brand: "Physiomince", item: "" },
        { kind: "product", brand: "Les Senteurs Gourmandes", item: "Vanille Noire", ms: 4200 },
        { kind: "panel", brand: "Les Senteurs Gourmandes", item: "notes" },
      ],
    });
    expect(parsed.success).toBe(true);
  });

  it("refuse une marque inconnue, un volet inconnu, du HTML ou un lot vide", () => {
    expect(batchSchema.safeParse({ events: [{ kind: "shop", brand: "Autre marque" }] }).success).toBe(false);
    expect(batchSchema.safeParse({ events: [{ kind: "panel", brand: "Pure Eden", item: "prix" }] }).success).toBe(false);
    expect(batchSchema.safeParse({ events: [{ kind: "product", brand: "Pure Eden", item: "<script>" }] }).success).toBe(false);
    expect(batchSchema.safeParse({ events: [] }).success).toBe(false);
  });

  it("refuse plus de 50 événements", () => {
    const events = Array.from({ length: 51 }, () => ({ kind: "session", brand: "" }));
    expect(batchSchema.safeParse({ events }).success).toBe(false);
  });
});

describe("ville-stats : agrégation", () => {
  it("regroupe les événements identiques et additionne les durées", () => {
    const { events } = batchSchema.parse({
      events: [
        { kind: "product", brand: "Les Senteurs Gourmandes", item: "Vanille Monoï", ms: 1000 },
        { kind: "product", brand: "Les Senteurs Gourmandes", item: "Vanille Monoï", ms: 2500 },
        { kind: "session", brand: "" },
      ],
    });
    const counters = aggregate(events);
    expect(counters).toHaveLength(2);
    expect(counters.find((c) => c.kind === "product")).toMatchObject({ count: 2, ms: 3500 });
  });

  it("plafonne une inspection à 10 minutes", () => {
    const { events } = batchSchema.parse({
      events: [{ kind: "product", brand: "Pure Eden", item: "Crème hydratante", ms: 99_999_999 }],
    });
    expect(aggregate(events)[0].ms).toBe(600_000);
  });
});
