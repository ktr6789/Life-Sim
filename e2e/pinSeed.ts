import type { Page } from "@playwright/test";

// New lives draw a random seed, so an uninvited scene could interrupt a scripted one.
// Seed 42 never has them.
export const pinSeed = (page: Page) =>
  page.context().addInitScript(() => {
    const random = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = ((array: ArrayBufferView) => {
      if (!(array instanceof Uint32Array) || array.length !== 1)
        return random(array as Uint8Array<ArrayBuffer>);
      array[0] = 42;
      return array;
    }) as typeof crypto.getRandomValues;
  });
