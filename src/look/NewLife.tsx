import { useState, type ReactNode } from "react";
import { Dices } from "lucide-react";
import { families } from "../birthright/state";
import { allowances, type Budget } from "../familyBudget";
import { start, type Life } from "../life";
import type { Gender } from "../persona/gender";
import { money, type Household } from "../relationships/shared";
import type { SiblingKind } from "../relationships/siblings";
import { mixStories } from "../storyMix";
import { Choices } from "./Choices";
import { Glyph } from "./Glyph";
import { LookFields } from "./LookFields";
import { genderChoices } from "./LookPicker";
import { Person } from "./Person";
import { guessLook, refit } from "./styles";

const draw = () => crypto.getRandomValues(new Uint32Array(1))[0];
const homes: Record<string, [picture: string, note: string]> = {
  random: ["star", "Usually ordinary"],
  ordinary: ["house-simple", "A street, a school"],
  old: ["castle-turret", "A trust and a hall"],
  royal: ["crown", "Duties from day one"],
  hard: ["coins", "Every dollar counts"],
  famous: ["film-slate", "Somebody’s always looking"],
};
const ages = [
  [8, "As a child"],
  [30, "Grown up"],
  [72, "Old"],
] as const;
// Everything you choose before you’re born. What happens after that is up to you.
export function NewLife({
  before,
  children,
  submit,
  begin,
}: {
  before: Life;
  // Anything to say about the life this replaces.
  children?: ReactNode;
  submit: string;
  begin: (life: Life, form: FormData) => void;
}) {
  const [seed] = useState(draw);
  const [gender, setGender] = useState<Gender>(seed % 2 ? "m" : "f");
  const [look, change] = useState(() => guessLook(seed, gender));
  const [turn, setTurn] = useState(0);
  const [age, setAge] = useState<number>(30);
  const [into, setInto] = useState("any");
  const [home, setHome] = useState("random");
  const [sibling, setSibling] = useState("only");
  const [budget, setBudget] = useState("steady");
  const [parents, setParents] = useState("both");
  return (
    <form
      className="new-life"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const name = String(form.get("name")).trim();
        if (!name) return;
        begin(
          {
            ...mixStories(
              start(
                seed,
                name,
                0,
                parents as Household,
                sibling === "only" ? undefined : (sibling as SiblingKind),
                budget as Budget,
              ),
              before.missing,
              home,
            ),
            look,
            gender,
            ...(into === "any" ? {} : { into: into as "f" | "m" }),
          },
          form,
        );
      }}
    >
      <div className="mirror">
        <Person life={{ seed, age, mood: 75 }} look={look} />
        <div className="mirror-tools">
          {ages.map(([at, label]) => (
            <button
              type="button"
              key={at}
              aria-pressed={age === at}
              onClick={() => setAge(at)}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            className="shuffle"
            onClick={() => {
              setTurn(turn + 1);
              change(
                guessLook(
                  draw() ^ (Math.imul(turn + 1, 2654435761) >>> 0),
                  gender,
                ),
              );
            }}
          >
            <Dices size={18} />
            New face
          </button>
        </div>
      </div>
      <div className="new-life-form">
        {children}
        <section className="card">
          <h4>
            <Glyph name="smiley" />
            You
          </h4>
          <label>
            Your name
            <input
              name="name"
              maxLength={30}
              required
              pattern=".*\S.*"
              autoComplete="off"
            />
          </label>
          <Choices
            legend="Gender"
            options={genderChoices}
            value={gender}
            pick={(id) => {
              setGender(id as Gender);
              change(refit(look, id as Gender, seed + turn));
            }}
          />
          <Choices
            legend="Who you’ll fall for"
            options={[
              { id: "any", label: "Anyone" },
              { id: "f", label: "Women" },
              { id: "m", label: "Men" },
            ]}
            value={into}
            pick={setInto}
          />
        </section>
        <section className="card">
          <h4>
            <Glyph name="scissors" />
            Looks
          </h4>
          <LookFields
            key={gender}
            look={look}
            gender={gender}
            change={change}
          />
        </section>
        <section className="card">
          <h4>
            <Glyph name="house-line" />
            Family
          </h4>
          <Choices
            legend="Family background"
            options={[
              ["random", "Surprise me"],
              ["ordinary", "Ordinary"],
              ...Object.entries(families),
            ].map(([id, label]) => ({
              id,
              label,
              picture: homes[id][0],
              note: homes[id][1],
            }))}
            value={home}
            pick={setHome}
          />
          <Choices
            legend="Who raises you?"
            options={[
              { id: "both", label: "Mum and Dad" },
              { id: "mum", label: "Just Mum" },
              { id: "dad", label: "Just Dad" },
              { id: "random", label: "Leave it to luck" },
            ]}
            value={parents}
            pick={setParents}
          />
          <Choices
            legend="Siblings"
            options={[
              { id: "only", label: "Only child" },
              { id: "older", label: "Older" },
              { id: "twin", label: "Twin" },
              { id: "younger", label: "Younger" },
            ]}
            value={sibling}
            pick={setSibling}
          />
          <Choices
            legend="Family extras per year from age 6"
            options={Object.entries(allowances).map(([id, amount]) => ({
              id,
              label: money(amount),
            }))}
            value={budget}
            pick={setBudget}
          />
        </section>
        <div className="begin">
          <button className="act">{submit}</button>
        </div>
      </div>
    </form>
  );
}
