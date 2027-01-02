import type { Life } from "../life";
import { momentAt, moments } from "./moments";
import bad from "../sounds/bad.wav?inline";
import coins from "../sounds/coins.wav?inline";
import good from "../sounds/good.wav?inline";
import page from "../sounds/page.wav?inline";
import press from "../sounds/press.wav?inline";

// Kept inside the game’s own code, so they work offline. They play until you turn them off in Settings.
const files = { bad, coins, good, page, press };
export type Sound = keyof typeof files;

let on = true;
try {
  on = localStorage.getItem("years-sound") !== "off";
} catch {
  // Storage is blocked, so it’s on each time you open the game.
}
export const soundOn = () => on;
export function setSound(next: boolean) {
  on = next;
  try {
    localStorage.setItem("years-sound", next ? "on" : "off");
  } catch {
    // It still applies until the game closes.
  }
  if (next) play("good");
}

let speaker: AudioContext | undefined;
const ready = new Map<Sound, Promise<AudioBuffer>>();
const load = (out: AudioContext, name: Sound) => {
  const known = ready.get(name);
  if (known) return known;
  const bytes = Uint8Array.from(atob(files[name].split(",")[1]), (c) =>
    c.charCodeAt(0),
  );
  const made = out.decodeAudioData(bytes.buffer);
  ready.set(name, made);
  return made;
};
// A sound is never worth an error, so anything that goes wrong is silence.
export async function play(name: Sound, wait = 0) {
  if (!on) return;
  try {
    speaker ??= new AudioContext();
    if (speaker.state === "suspended") await speaker.resume();
    const source = speaker.createBufferSource();
    source.buffer = await load(speaker, name);
    source.connect(speaker.destination);
    source.start(speaker.currentTime + wait);
  } catch {
    // No speaker, or the browser said no.
  }
}

// What the last thing you did sounds like: a page for a birthday, then how it went.
export function soundsOf(was: Life, now: Life): Sound[] {
  if (was.seed !== now.seed || now.age < was.age) return [];
  if (now.age > was.age) {
    const kind = momentAt(now, now.age);
    return !kind
      ? ["page"]
      : ["page", moments[kind][1] === "loss" ? "bad" : "good"];
  }
  const felt =
    now.mood - was.mood + (now.skill - was.skill) + (now.fitness - was.fitness);
  if (Math.abs(felt) >= 3) return [felt > 0 ? "good" : "bad"];
  return now.cash > was.cash ? ["coins"] : [];
}
export const hear = (was: Life, now: Life) =>
  soundsOf(was, now).forEach((name, i) => void play(name, i * 0.45));
