import { expect, type Page, type BrowserContext } from "@playwright/test";
// `savings` carries the life on in a sandbox copy with that much cash, for plans a café wage won’t reach by 24.
export async function at24(
  page: Page,
  context: BrowserContext,
  savings?: number,
  path = "Work at the café",
) {
  await page.goto("./");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  const button = (name: string | RegExp) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const click = async (...names: (string | RegExp)[]) => {
    for (const name of names) await button(name).click();
  };
  const years = async (from: number, to: number) => {
    for (let age = from + 1; age <= to; age++) {
      await click(/^Turn \d+$/);
      await expect(button(new RegExp("Arun Das " + age + " "))).toBeVisible();
    }
  };
  await click("Skip to 18", "Choose your path", path);
  await years(18, 20);
  await click("Decide", "Help look for another place");
  await years(20, 23);
  await click("Decide", /Move with family/);
  await years(23, 24);
  if (savings) {
    await click("Settings", "Sandbox");
    await page.getByLabel("Sandbox name").fill("Savings");
    await click("Create sandbox copy");
    await expect(button(/Sandbox · Arun Das/)).toBeVisible();
    await click("Settings", "Sandbox");
    await page.getByLabel("Cash balance").fill(String(savings));
    await click("Apply sandbox changes");
    await expect(button("$" + savings.toLocaleString("en-US"))).toBeVisible();
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addStyleTag({ content: "html{font-size:200%}" });
  return { click, button };
}
