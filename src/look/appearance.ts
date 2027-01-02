// Kept in this browser, apart from any life. Storage can be blocked, so nothing here may throw.
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
export const themes = {
  dark: "Dark",
  light: "Light",
  device: "Match this device",
} as const;
export type Theme = keyof typeof themes;
export function theme(): Theme {
  const saved = read("years-theme");
  return saved && Object.hasOwn(themes, saved) ? (saved as Theme) : "dark";
}
export function setTheme(next: Theme) {
  try {
    localStorage.setItem("years-theme", next);
  } catch {
    // It still applies until the game closes.
  }
  applyTheme(next);
}
export function applyTheme(next = theme()) {
  document.documentElement.dataset.theme = next;
}
// Portrait is one column, like a phone. Landscape spreads your life, journal and menus side by side.
export const layouts = {
  portrait: "Portrait",
  landscape: "Landscape",
} as const;
export type Layout = keyof typeof layouts;
export const layout = (): Layout =>
  read("years-layout") === "landscape" ? "landscape" : "portrait";
export function setLayout(next: Layout) {
  try {
    localStorage.setItem("years-layout", next);
  } catch {
    // It still applies until the game closes.
  }
  applyLayout(next);
}
// One column doesn’t fit on a phone held sideways, so a short window is always landscape.
let chosen = layout();
const short = globalThis.matchMedia?.("(max-height: 500px)");
export function applyLayout(next = chosen) {
  chosen = next;
  document.documentElement.dataset.layout = short?.matches ? "landscape" : next;
}
short?.addEventListener("change", () => applyLayout());
// The opening screen shows once each time you open the game, and not after a reload.
export function showTitle() {
  try {
    // Browser tests start inside a life.
    if (read("years-title") === "off") return false;
    return !sessionStorage.getItem("years-opened");
  } catch {
    return true;
  }
}
export function titleSeen() {
  try {
    sessionStorage.setItem("years-opened", "1");
  } catch {
    // It’ll show again after a reload.
  }
}

// Five quick presses of the NSFW switch find the hidden mode. This device remembers.
const taps: number[] = [];
export function fiveTaps() {
  taps.push(Date.now());
  if (taps.length < 5) return false;
  return taps[taps.length - 1] - taps[taps.length - 5] < 15000;
}
export const frankFound = () => read("years-frank") === "found";
export function findFrank() {
  try {
    localStorage.setItem("years-frank", "found");
  } catch {
    // The switch still works for this life.
  }
}
