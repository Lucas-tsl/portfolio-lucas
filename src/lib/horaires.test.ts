import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("worker.ts reconnaît chaque horaire de wrangler.jsonc", () => {
  const horaires: string[] = JSON.parse(/"crons": (\[[^\]]+\])/.exec(readFileSync("wrangler.jsonc", "utf8"))![1]);
  const worker = readFileSync("worker.ts", "utf8");
  const nommes = [...worker.matchAll(/^const (?:NUIT|LUNDI) = "([^"]+)"/gm)].map((m) => m[1]);
  expect(nommes).toHaveLength(2);
  for (const h of nommes) expect(horaires).toContain(h);
});
