import { clamp } from "./relationships/shared";

const points = {
  study: 5,
  practice: 20,
  "weekend:teach": 10,
  "assignment:teach": 10,
};
type Training = keyof typeof points;

export function trainedSkill(skill: number, action: Training) {
  return clamp(skill + points[action]);
}

export function trainingLabel(skill: number, action: Training) {
  const gain = trainedSkill(skill, action) - skill;
  if (!gain) return "Skills at maximum";
  return "+" + gain + (gain === 1 ? " skill" : " skills");
}
