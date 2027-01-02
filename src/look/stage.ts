// The interface ages with you.
export const stages = [
  { name: "First steps", from: 0, colour: "#0b6f85", shirt: "#8fd0f0" },
  { name: "Growing up", from: 12, colour: "#b0266a", shirt: "#ffb0d4" },
  { name: "Making a life", from: 18, colour: "#2546c4", shirt: "#b9c8ff" },
  { name: "The middle", from: 40, colour: "#6a3093", shirt: "#dcc2f2" },
  { name: "Late on", from: 60, colour: "#8a2846", shirt: "#f6bccb" },
] as const;
export const stageOf = (age: number) =>
  [...stages].reverse().find((stage) => age >= stage.from) ?? stages[0];
