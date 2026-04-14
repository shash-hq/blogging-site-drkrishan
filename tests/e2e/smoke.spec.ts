import { expect, test } from "@playwright/test";

test("homepage and archive render", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Dr. Krishan Kumar" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Explore archive/i }),
  ).toBeVisible();

  await page.goto("/works");

  await expect(
    page.getByRole("heading", {
      name: "An archive across scholarly and public forms.",
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Why Coalitions Still Matter"),
  ).toBeVisible();
});
