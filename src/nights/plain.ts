import type { Life } from "../life";
import type { Who } from "./state";
import { nameOf } from "./who";

export const politeName = (s: Life, who: Who) => {
  const name = nameOf(s, who) ?? "Somebody";
  return name[0].toUpperCase() + name.slice(1);
};
