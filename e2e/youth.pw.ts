import { expect, test } from "@playwright/test";
test("make a school plan by keyboard and resume at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("./");
  const press = async (name: string | RegExp) =>
    page
      .getByRole("button", { name, exact: typeof name === "string" })
      .press("Enter");
  for (const label of [
    "Start school at 5",
    "Decide",
    "Draw a treasure map together",
  ])
    await press(label);
  await expect(page.getByRole("main")).toContainText("You drew a winding map");
  await press("School");
  await press("Growing up");
  const panel = page.getByRole("dialog");
  await expect(panel).toHaveAccessibleName("Growing up");
  await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await press(/Draw up a quiet room/);
  const result = page.getByRole("main");
  await expect(result).toContainText(/quiet room|discussion about clocks/);
  await page.reload();
  await expect(result).toContainText(/quiet room|discussion about clocks/);
});
