import type { Life } from "../life";
import { read } from "../basketball";
import { basketballScenes } from "./basketballScenes";
import type { Scene } from "./types";

// The last possession of a 3x3 game, drawn the way the words describe it.
export const cupScene = (s: Life): Scene =>
  basketballScenes["cup" + read(s, s.basketball!)];
