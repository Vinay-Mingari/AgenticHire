const { test, expect } = require("@playwright/test");

test("public login page renders", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Recruiter login" })).toBeVisible();
});

test("public signup page renders", async ({ page }) => {
  await page.goto("/signup");
  await expect(page.getByRole("heading", { name: "Create recruiter account" })).toBeVisible();
});
