import type { Life } from "../life";
import { isEx } from "../relationships/romance";
import type { Contact } from "../relationships/shared";

// Who somebody is to you, in two or three sentences. Only says what the numbers and facts bear out.
export function about(s: Life, id: Contact): string {
  const p = s.people[id];
  const name = p.name;
  const parent = id === "mum" || id === "dad" ? s.people[id] : null;
  if (parent && s.age >= parent.lostAt) {
    const years = s.age - parent.lostAt;
    return `${name} died ${years < 1 ? "this year" : years === 1 ? "last year" : years + " years ago"}. ${
      p.closeness >= 60
        ? "You still go to tell them things."
        : "There were things that neither of you got round to saying."
    }`;
  }
  const lines: string[] = [];
  if (parent)
    lines.push(
      s.age < 18
        ? parent.strict
          ? `${name} likes to know where you are, who with and when you’ll be back.`
          : `${name} lets you find things out for yourself, and has the plasters ready.`
        : parent.strict
          ? `${name} still asks if you’ve got a coat.`
          : `${name} has never once told you what to do, and has a way of not saying it.`,
    );
  else if (id === "friend")
    lines.push(
      s.lineage
        ? `${name} knew you before any of this.`
        : `You’ve known ${name} since school.`,
    );
  else
    lines.push(
      s.dating
        ? `You and ${name} are together.`
        : isEx(s)
          ? `You and ${name} used to be together.`
          : `You and ${name} know each other a bit.`,
    );
  const close = p.closeness,
    trust = p.trust;
  lines.push(
    close >= 75
      ? trust >= 60
        ? "There isn’t much you couldn’t say to them."
        : "You’re close, and they’re being careful with you all the same."
      : close >= 45
        ? trust >= 60
          ? "You get on, and they’d take your word for most things."
          : trust >= 40
            ? "You get on. There are subjects that you both walk round."
            : "You get on, as long as nobody mentions it."
        : trust >= 60
          ? `${name} trusts you. You don’t see enough of each other.`
          : trust >= 40
            ? "You’ve drifted. It wouldn’t take much to put right."
            : "It’s cold between you, and you both know why.",
  );
  return lines.join(" ");
}
