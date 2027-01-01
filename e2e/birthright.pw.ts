import { expect, test } from "@playwright/test";
import { pinSeed } from "./pinSeed";
test("choose a royal birth and perform a duty by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await pinSeed(page);
  await page.goto("./");
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  await button("Settings").press("Enter");
  await button("New life").press("Enter");
  await page.getByLabel("Your name").fill("Jo");
  const background = page.getByRole("group", { name: "Family background" });
  const first = background.getByRole("radio").first();
  await expect(first).toBeChecked();
  await first.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowDown");
  await expect(
    background.getByRole("radio", { name: /Royalty/ }),
  ).toBeChecked();
  await button("Start this life").press("Enter");
  await expect(page.getByRole("main")).toContainText("royal house of Orra");
  await button("Skip to 18").press("Enter");
  await button("Choose your path").press("Enter");
  await button("Train as an electrician").press("Enter");
  await expect(button(/Jo 18 .*Apprentice electrician/)).toBeVisible();
  await page.reload();
  await page.addStyleTag({ content: "html{font-size:200%}" });
  await button("Things to do").press("Enter");
  await button(/Born into it.*Royalty/).press("Enter");
  const panel = page.getByRole("dialog");
  await expect(panel).toHaveAccessibleName("Royalty");
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await button(/Open the ferry season/).press("Enter");
  await expect(page.getByRole("main")).toContainText("You cut the ribbon");
});
