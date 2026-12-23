import { test, expect } from "@playwright/test";

test.describe("Projects", () => {
  test("projects listing page renders cards", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // At least one project card must be present
    const cards = page.locator("article");
    await expect(cards.first()).toBeVisible();
  });

  test("technology filter narrows the project list", async ({ page }) => {
    await page.goto("/projects");
    const filters = page.getByRole("complementary", { name: /filtrer les projets/i });
    const technology = filters.getByRole("combobox", { name: /technologie/i });
    await expect(technology).toBeVisible();

    const cards = page.locator("article");
    await expect(cards.first()).toBeVisible();
    const total = await cards.count();

    // Option 0 is "all technologies": pick the first real one
    await technology.selectOption({ index: 1 });
    await expect.poll(() => cards.count()).toBeLessThan(total);
    await expect(cards.first()).toBeVisible();

    await page.getByRole("button", { name: /réinitialiser les filtres/i }).click();
    await expect(cards).toHaveCount(total);
  });

  test("project detail page renders title and stack", async ({ page }) => {
    await page.goto("/projects/woocommerce-stories");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Stack section
    await expect(page.getByRole("heading", { name: /stack technique/i })).toBeVisible();
  });

  test("the city project page shows the hours worked", async ({ page }) => {
    await page.goto("/projects/ville-groupe-novi");
    const counter = page.getByRole("region", { name: /heures de travail sur le projet/i });
    await expect(counter).toBeVisible();
    await expect(counter.locator(".sr-only")).toHaveText(/\d+ h$/);
    // The animated number settles on the same value as the one read by screen readers
    const total = await counter.locator(".sr-only").innerText();
    await expect(counter.locator('span[aria-hidden="true"]')).toHaveText(total);
  });

  test("unknown project slug returns 404", async ({ page }) => {
    const response = await page.goto("/projects/projet-qui-nexiste-pas");
    expect(response?.status()).toBe(404);
  });
});
