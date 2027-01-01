// Each offer is one season's contract. The rate includes fuel and wages.
export const loads = {
  lift: [
    "Give Nell a lift",
    "A girl of nineteen has a cello and a ticket for yesterday. She holds the cello upright all the way to the coast.",
    0,
  ],
  cakes: [
    "Wedding cakes",
    "You took the roundabouts at a walk. The two little men on top arrived holding hands.",
    200,
  ],
  fish: [
    "The first catch",
    "Your old deck boss paid extra to get the catch to auction. A crab rode back under the brake pedal.",
    1000,
  ],
  beds: [
    "An entire motel",
    "You took forty beds west. Vic came east with forty identical beds. Neither of you told the buyer.",
    0,
  ],
  convoy: [
    "Join Vic’s blockade",
    "You parked across the toll road over six months of unpaid wages. Vic let the district nurse through on his own bike.",
    -1200,
  ],
  tobacco: [
    "Untaxed tobacco",
    "Officer Bell asked for a light. You told her you’d given up.",
    4800,
  ],
  people: [
    "People without papers",
    "Three adults paid for a ride over the border. You stopped twice so a man could phone his mother. She wanted to hear the engine.",
    6000,
  ],
  blind: [
    "A sealed return load",
    "You agreed not to look. A week later Bell rang to ask whether the boxes had been warm.",
    3900,
  ],
  dogs: [
    "Smuggle racing dogs",
    "The buyer counted collars before he counted dogs. One still had a phone number on it.",
    4500,
  ],
  parts: [
    "Mill bearings",
    "The whole town came to watch a bearing turn. It meant the mill had a Monday shift again.",
    0,
  ],
  thaw: [
    "A house in sections",
    "You took a kitchen over the frozen lake. The owner met you with a kettle and asked where you wanted it plugged in.",
    1900,
  ],
  clinic: [
    "The clinic fridge",
    "A nurse came out on the ice in her socks to make sure you kept it upright.",
    0,
  ],
  payroll: [
    "Your firm’s backlog",
    "You recognised your own signature on the late fee. You made it with twelve minutes left.",
    2000,
  ],
  mail: [
    "Mail to the islands",
    "You delivered a sack of post. The replies came back in the same sack before you could take off.",
    0,
  ],
  stretcher: [
    "A patient and his dog",
    "The dog knew which airstrip was home. It sat up before the roofs came into view.",
    500,
  ],
  locust: [
    "The locust line",
    "You flew the length of the valley. Children at the school held up a sheet saying MISSED ONE.",
    1100,
  ],
  seed: [
    "Seed after the fires",
    "The first green shoots drew a map of your turns.",
    0,
  ],
  hearts: [
    "A donor heart",
    "The ambulance left before you shut down. Nobody at the hospital could tell you any more.",
    0,
  ],
  news: [
    "Tomorrow’s papers",
    "You flew a hundred thousand copies of a front page announcing the end of print.",
    1000,
  ],
  choir: [
    "A choir on standby",
    "The choir sang the safety briefing back to you in four parts.",
    0,
  ],
  reroute: [
    "Divert for a funeral",
    "You got twelve people to a burial. The airline sent you the fuel bill.",
    -1700,
  ],
  jets: [
    "A tycoon’s lunch",
    "He sent you back for the right mustard. His cook slipped a resignation letter under the lid.",
    3200,
  ],
  maid: [
    "Take his housekeeper home",
    "She booked a seat in her own name. Her old boss rang the tower eleven times.",
    -900,
  ],
} satisfies Record<string, [string, string, number]>;
export type Load = keyof typeof loads;
export const illicit: Load[] = ["tobacco", "people", "blind", "dogs"];
export const routes = {
  van: ["Coast road by van", 600, 2, 0, ["cakes", "lift", "fish"]],
  long: [
    "Cross the country",
    2400,
    2,
    1,
    [
      "beds",
      "parts",
      "convoy",
      "tobacco",
      "people",
      "blind",
      "dogs",
      "payroll",
    ],
  ],
  ice: ["Winter road across the lake", 1800, 5, 6, ["clinic", "thaw", "blind"]],
  bush: ["Island airstrips", 1200, 4, 2, ["mail", "stretcher"]],
  crop: ["Crop dusting", 900, 6, 4, ["seed", "locust"]],
  night: [
    "Night freight",
    3000,
    3,
    3,
    ["hearts", "news", "dogs", "blind", "payroll"],
  ],
  captain: ["Airline captain", 4200, 4, 1, ["choir", "reroute"]],
  jet: ["Private jets", 3000, 5, 2, ["jets", "maid", "people", "tobacco"]],
} satisfies Record<string, [string, number, number, number, Load[]]>;
export type Route = keyof typeof routes;
export const flying = (r: Route) => !["van", "long", "ice"].includes(r);
export const carries = (r: Route, l: Load) =>
  (routes[r][4] as Load[]).includes(l);
export const schedules = ["rest", "late", "fake"] as const;
export type Run = {
  age: number;
  route: Route;
  load: Load;
  hours: (typeof schedules)[number];
  result: "paid" | "caught" | "crash" | "death";
};
