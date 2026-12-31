import { test, expect } from "@playwright/test";
test("book support after overtime and keep the appointment offline", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 640 });
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  for (const label of ["Skip to 18", "Choose your path", "Work at the café"])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  for (const label of ["Work", "Weekly hours", /50 hours ·/])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button(/^Turn \d+$/).click();
  await button(/Arun Das 19/).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Stress 2/10");
  await button("Emotional wellbeing").click();
  await expect(dialog).toHaveAccessibleName("Emotional wellbeing");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Book a free counselling/).press("Enter");
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await page.reload();
  await button(/^Turn \d+$/).click();
  await expect(page.getByRole("main")).toContainText(
    "talked with a counsellor",
  );
});
