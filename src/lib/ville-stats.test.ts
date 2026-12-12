import { describe, expect, it, vi } from "vitest";

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: vi.fn() }));
import { parseEvents } from "./ville-stats";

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
