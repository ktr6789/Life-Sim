import { expect, it } from "vitest";
import { bandPlan, playBand } from "../src/band";
import { start, type Life } from "../src/life";
import { tieYear } from "../src/ties";
import { pastimeFacts } from "../src/lateLife/pastimes";

const adult = (): Life => ({
  ...start(7, "Jo", 18),
  age: 30,
  cash: 9000,
  energy: 85,
  choice: null,
  log: [],
});

it("strains things at home once a year, however many pastimes there are", () => {
  const s = adult();
  s.people.friend.closeness = 50;
  for (let i = 0; i < 4; i++) tieYear(s, undefined, true);
  expect(s.people.friend.closeness).toBe(48);
  s.used = [];
  tieYear(s, undefined, true);
  expect(s.people.friend.closeness).toBe(46);
});

it("counts who is still in the van", () => {
  const s = adult();
  playBand(s, Object.keys(bandPlan(s).options)[0]);
  playBand(s, "band:tour");
  expect(s.log.at(-1)!.text).toContain("Moss’s van");
  expect(s.log.at(-1)!.text).toContain("Four people");
  s.age++;
  s.energy = 85;
  s.band!.mates.moss.gone = { age: 30, why: "left" };
  playBand(s, "band:tour");
  expect(s.log.at(-1)!.text).toContain("a borrowed van");
  expect(s.log.at(-1)!.text).toContain("Three people");
});

it("remembers pastimes in the obituary without listing them all", () => {
  const s = adult();
  expect(pastimeFacts(s)).toEqual([]);
  playBand(s, Object.keys(bandPlan(s).options)[0]);
  s.band!.hits = 1;
  s.boxing = { belts: 2 } as Life["boxing"];
  s.rescue = { homed: 40 } as Life["rescue"];
  s.terrace = { seasons: 30 } as Life["terrace"];
  expect(pastimeFacts(s)).toHaveLength(3);
});
