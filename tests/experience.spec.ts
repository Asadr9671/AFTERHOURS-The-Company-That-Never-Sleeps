import { test, expect } from "@playwright/test";
test("office cycle, floor selection, tools and booking", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "busywork",
  );
  await page.screenshot({
    path: "test-results/" + info.project.name + "-opening.png",
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Expand architectural view" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Enter experience" }).click();
  await page.getByRole("button", { name: "Pause experience" }).click();
  await expect(page.getByText("LIVE MODEL", {exact:true})).toBeVisible({timeout:20000});
  await page
    .getByRole("button", { name: "Explore services", exact: true })
    .click();
  await page.getByRole("button", { name: "Explore floor 4" }).click();
  await expect(
    page.getByText("Appointments & CRM", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/" + info.project.name + "-floor.png",
  });
  await page.getByRole("button", { name: "08:00 AM Morning report" }).click();
  await expect(page.getByText(/OVERNIGHT REPORT/)).toBeVisible();
  await page.getByRole("button", { name: "Run simulation" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Demo appointment prepared",
  );
  await page.getByRole("button", { name: "ROI calculator" }).click();
  await page.getByLabel("Tasks per week").fill("100");
  await expect(page.getByText("20 h", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Book a demo" }).first().click();
  await page.getByRole("button", { name: "Save demo request" }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await page.getByLabel("Your name").fill("Test Visitor");
  await page.getByLabel("Work email").fill("test@example.com");
  await page.getByRole("button", { name: "Save demo request" }).click();
  await expect(
    page.getByRole("heading", { name: "Request saved." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("reduced motion retains scene navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "09:00 PM System online" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "doesn't",
  );
  await expect(page.locator("canvas")).toHaveCount(0);
});
