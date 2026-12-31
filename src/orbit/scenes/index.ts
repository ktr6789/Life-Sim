import type { Scene } from "../context";
import { corps } from "./corps";
import { desks, home } from "./home";
import { ice } from "./ice";
import { later } from "./later";
import { pick } from "./pick";
import { up } from "./up";

export const scenes: Record<string, Scene> = {
  ...pick,
  ...corps,
  ...up,
  ...ice,
  ...home,
  ...desks,
  ...later,
};
