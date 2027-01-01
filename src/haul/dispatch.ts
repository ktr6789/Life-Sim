import type { Load, Route } from "./routes";
import type { Haul } from "./state";

// What the driver knows before taking the contract.
const pitch: Record<Load, string> = {
  lift: "Nell has missed the last coach. There’s a cello case at her feet and no money for the fare.",
  cakes:
    "The top tier is still wet. The baker has written the names in icing twice already.",
  fish: "Your old deck boss has a buyer if the catch beats the boats from the north.",
  beds: "Vic is heading the other way. He won’t tell you what’s under the sheet.",
  convoy:
    "Vic wants every lorry across the toll road at noon. A week off the road will cost you.",
  tobacco: "The paperwork says loose tea. Bell is on the border tonight.",
  people:
    "Three adults need to cross the border without papers. One keeps checking the signal on his phone.",
  blind:
    "Double tape. Cash on delivery. The sender wants your word you won’t open it.",
  dogs: "Six muzzles hang from the latch. The dogs have no entry papers.",
  parts:
    "The mill has been silent for three weeks. Your bearings are the last parts they need.",
  thaw: "Half a house is waiting by the lake. The kitchen has to cross before the thaw.",
  clinic:
    "A clinic across the lake has a room full of medicine and a broken fridge.",
  payroll:
    "Your own firm has paid for express delivery. The penalty clause is in your handwriting.",
  mail: "The islands get one flight a month. The school wants you to wait for the replies.",
  stretcher: "An old man needs a hospital bed. He won’t go without his dog.",
  locust:
    "A dark line is moving down the valley. The school wants the windows shut before you start.",
  seed: "A farmer has sold the last of the cattle to seed the burnt hills.",
  hearts:
    "The transplant team is waiting. Ira has already put a flask beside your seat.",
  news: "A printer wants every copy in the capital before the first train.",
  choir:
    "A cancelled train has left forty singers and a tuning fork at the gate.",
  reroute:
    "A family is trying to get to a burial. The airline says you’ll pay for the extra stop.",
  jets: "A man who owns three newspapers wants a hot sandwich from another country.",
  maid: "The housekeeper has saved two months’ wages for the fare. Her boss owns the plane.",
};
export function dispatch(q: Haul, route: Route, load: Load) {
  if (route === "night" && q.answers.ira?.yes)
    return (
      "Ira’s old seat is taken by a pilot who asks why the locker has two names. " +
      pitch[load].replace("Ira has", "Someone has")
    );
  if (load === "convoy" && q.answers.vic?.yes)
    return "Vic trusts you after the hearing. He wants you at the head of the blockade.";
  return pitch[load];
}
export function delivery(q: Haul, load: Load, first: string) {
  const visits = q.runs.filter(
    (t) => t.load === load && t.result === "paid",
  ).length;
  if (visits === 1) return first;
  if (load === "cakes")
    return visits % 2
      ? "The baker sent you home with the spare roses. They melted into one pink lump."
      : "You recognised the two men. This time the cake was for their daughter.";
  if (load === "mail")
    return "The postmistress had marked your usual parking spot on the grass with two milk bottles.";
  if (load === "beds")
    return "Vic waved from the other lane. You both knew where the beds were going.";
  return (
    "Dot ticked off another run in your column. “That makes " +
    visits +
    " for this customer.”"
  );
}
