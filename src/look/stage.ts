// The interface ages with you. Every shade on the main screen comes from the hue.
// `colour` is the header’s shade of it, for the places CSS can’t reach.
export const stages = [
  {
    name: "First steps",
    from: 0,
    hue: 205,
    colour: "#134c52",
    shirt: "#8fd0f0",
  },
  { name: "Growing up", from: 12, hue: 355, colour: "#5d3646", shirt: "#ffb0d4" },
  {
    name: "Making a life",
    from: 18,
    hue: 250,
    colour: "#2b4662",
    shirt: "#a9d6f2",
  },
  {
    name: "The middle",
    from: 40,
    hue: 162,
    colour: "#234d3a",
    shirt: "#a8dcc0",
  },
  { name: "Late on", from: 60, hue: 325, colour: "#533955", shirt: "#f6bccb" },
] as const;
export const stageOf = (age: number) =>
  [...stages].reverse().find((stage) => age >= stage.from) ?? stages[0];
