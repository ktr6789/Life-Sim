import { test, expect } from "@playwright/test";
test("set a priority, resume a shared hobby offline and check the profile", async ({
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
  for (const label of [
    "Things to do",
    "Interests and values",
    /Prioritise Connection/,
  ])
    await button(label).click();
  await expect(button(/^Turn \d+$/)).toBeFocused();
  for (const label of [/Arun/, "Interests and values", "Go birdwatching"])
    await button(label).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName("Birdwatching");
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Decide").press("Enter");
  await expect(button("Close")).toBeFocused();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Invite Maya/).press("Enter");
  await expect(button(/^Turn \d+$/)).toBeFocused();
  await button(/^Turn \d+$/).click();
  await button(/Arun.*19/).click();
  await expect(dialog).toContainText("1 fulfilling year");
  await expect(dialog).toContainText("Outdoors");
});
