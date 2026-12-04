import { test, expect } from "@playwright/test";
test("office cycle, floor selection, tools and booking", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "your inbox",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page.locator(".modelCanvas[data-ready=true] canvas"),
  ).toBeVisible({ timeout: 25000 });
  await page.screenshot({
    path: "test-results/" + info.project.name + "-opening.png",
  });
  await page.locator("canvas").click();
  await expect(page.locator(".floorButtons [aria-pressed=true]")).toHaveCount(
    1,
  );
  const scrollToChapter = async (n: number) => {
    await page.evaluate((n) => {
      const el = document.querySelector(".journey")!;
      window.scrollTo(
        0,
        ((el.getBoundingClientRect().height - innerHeight) * n) / 5,
      );
    }, n);
  };
  await scrollToChapter(2);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "switch off",
  );
  await expect
    .poll(() =>
      page
        .locator("video")
        .evaluate((el) => (el as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0.1);
  await scrollToChapter(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "hidden cost",
  );
  await scrollToChapter(4);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Always in motion",
  );
  await page.getByRole("button", { name: "Explore floor 4" }).click();
  await expect(
    page.getByText("Appointments & CRM", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/" + info.project.name + "-floor.png",
  });
  await page
    .getByRole("button", { name: "08:00 AM A better tomorrow" })
    .click();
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
  await page.getByRole("button", { name: "09:00 PM AI takes over" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "doesn't",
  );
  await expect(page.locator("canvas")).toHaveCount(0);
});
test("sunset matte and studio composition", async ({ page }, info) => {
  await page.goto("/");
  const film = page.locator(".sunsetFilm");
  await expect
    .poll(() =>
      film.evaluate((el) => Number.isFinite((el as HTMLVideoElement).duration)),
    )
    .toBe(true);
  for (const [label, position] of [
    ["afternoon", 1 + 269 / 360],
    ["dusk", 2 + 25 / 180],
  ] as const) {
    await page.evaluate((p) => {
      const story = document.querySelector(".journey")!;
      window.scrollTo(
        0,
        ((story.getBoundingClientRect().height - innerHeight) * p) / 5,
      );
    }, position);
    await expect
      .poll(() => film.evaluate((el) => getComputedStyle(el).opacity))
      .toBe("1");
    await expect
      .poll(() => film.evaluate((el) => !(el as HTMLVideoElement).seeking))
      .toBe(true);
    const size = await film.boundingBox();
    expect(Math.abs(size!.width - size!.height)).toBeLessThan(2);
    await page.screenshot({
      path: "test-results/" + info.project.name + "-" + label + ".png",
    });
  }
  await page.locator("#studio").evaluate((el) => el.scrollIntoView());
  await page.screenshot({
    path: "test-results/" + info.project.name + "-studio.png",
  });
  await page.getByRole("button", { name: "ROI calculator" }).click();
  await expect(page.getByText("weekly labor value")).toBeVisible();
});
