// The interface ages with you.
export const stages = [
  { name: "First steps", from: 0, colour: "#25719f", shirt: "#8fd0f0" },
  { name: "Growing up", from: 12, colour: "#a83a72", shirt: "#ffb0d4" },
  { name: "Making a life", from: 18, colour: "#14594c", shirt: "#8fdcc4" },
  { name: "The middle", from: 40, colour: "#3f4fa0", shirt: "#b9c3ff" },
  { name: "Late on", from: 60, colour: "#7d3550", shirt: "#f6bccb" },
] as const;
export const stageOf = (age: number) =>
  [...stages].reverse().find((stage) => age >= stage.from) ?? stages[0];
