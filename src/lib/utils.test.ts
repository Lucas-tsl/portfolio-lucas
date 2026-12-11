import { describe, expect, it } from "vitest";
import { cn, formatDate, slugify, toDateTime } from "./utils";

describe("cn", () => {
  it("joins truthy strings", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("filters falsy values", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("returns empty string when all falsy", () => {
    expect(cn(false, null, undefined)).toBe("");
  });

  it("handles single class", () => {
    expect(cn("only")).toBe("only");
  });
});

describe("formatDate", () => {
  it("formats a ISO date string in French locale", () => {
    const result = formatDate("2024-01-15");
    expect(result).toMatch(/janvier/i);
    expect(result).toMatch(/2024/);
  });

  it("includes the day", () => {
    const result = formatDate("2024-03-05");
    expect(result).toMatch(/5/);
  });
});

describe("slugify", () => {
  it("lowercases input", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("removes accents", () => {
    expect(slugify("Développeur")).toBe("developpeur");
  });

  it("replaces spaces and special chars with hyphens", () => {
    expect(slugify("Next.js & TypeScript")).toBe("next-js-typescript");
  });

  it("strips leading and trailing hyphens", () => {
    expect(slugify("  hello  ")).toBe("hello");
  });

  it("collapses multiple hyphens", () => {
    expect(slugify("a   b")).toBe("a-b");
  });
});

describe("toDateTime", () => {
  it("convertit mois abrégés, mois complets et années seules", () => {
    expect(toDateTime("Oct 2024")).toBe("2024-10");
    expect(toDateTime("Fév 2025")).toBe("2025-02");
    expect(toDateTime("Décembre 2026")).toBe("2026-12");
    expect(toDateTime("Mai 2025")).toBe("2025-05");
    expect(toDateTime("2026")).toBe("2026");
  });
  it("renvoie undefined pour un libellé non reconnu", () => {
    expect(toDateTime("Phase 1")).toBeUndefined();
    expect(toDateTime("Été 2025")).toBeUndefined();
  });
});
