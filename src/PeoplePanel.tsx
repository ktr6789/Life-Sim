import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { socialOptions } from "./people";
import { classAction, classStory } from "./secondary";
import { connectionActions, coParent } from "./relationships/connections";
import { siblingInfo, siblingActions } from "./relationships/siblings";
import { companion, petActions, petManner } from "./pets";
import { inbox } from "./relationships/inbox";
import {
  childActions,
  children,
  adoptionActions,
} from "./relationships/parenting";
import {
  grandchildActions,
  grandchildren,
} from "./relationships/grandchildren";
import { teenActions } from "./relationships/teenager";
import { portrait, raised } from "./raising";
import { likes } from "./relationships/bedroom";
import { bars } from "./relationships/flirting";
import { closeToPeer } from "./relationships/peer";
import { isEx } from "./relationships/romance";
import { pendingMoney, moneyMemory } from "./relationships/sharedMoney";
import { partnerRole } from "./relationships/commitment";
import {
  contacts,
  parentLabel,
  currentHousing,
  faraway,
  sharesHome,
  known,
  type Contact,
} from "./relationships/shared";
import { about } from "./look/about";
import { Face, looks } from "./look/Face";
import { Glyph } from "./look/Glyph";
import { Label } from "./look/Label";
import type { Life } from "./life";
import { contactUpdate, sharedMemories } from "./contactHistory";
import { canMeet, circleView, matesLabel } from "./friends";

type Props = {
  life: Life;
  buttons: (keys: string[], labels: Record<string, string>) => ReactNode;
  // Open on somebody in particular.
  start?: string;
};

function storyHint(life: Life, id: Contact) {
  if (id === "peer") return null;
  const options = socialOptions(life, id);
  if (id === "friend") {
    for (const key of [
      "friend:unpack",
      "friend:breakfast",
      "friend:housewarming",
    ])
      if (options[key] && !life.memories.includes(key)) return options[key];
  } else if (options[id + ":recipe"]) return "Recipe tin available";
  else if (options[id + ":arrange"]) return options[id + ":arrange"];
  return null;
}

export function PeoplePanel({ life, buttons, start = "" }: Props) {
  const [selected, select] = useState<Contact | null>(
    contacts.find((id) => id === start) ?? null,
  );
  const back = useRef<HTMLButtonElement>(null);
  const rows = useRef<Partial<Record<Contact, HTMLButtonElement | null>>>({});
  const previous = useRef<Contact | null>(null);
  useEffect(() => {
    if (selected) back.current?.focus();
    else if (previous.current) rows.current[previous.current]?.focus();
    previous.current = selected;
  }, [selected]);
  const role = (id: Contact) => {
    if (id === "mum" || id === "dad") return parentLabel(life, id);
    if (id === "friend")
      return currentHousing(life) === "share"
        ? "School friend · Flatmate"
        : "School friend";
    const commitment = partnerRole(life);
    if (commitment) return commitment;
    if (isEx(life))
      return closeToPeer(life) ? "Ex-partner and friend" : "Ex-partner";
    return life.dating
      ? "Partner"
      : closeToPeer(life)
        ? "Friend"
        : "Acquaintance";
  };
  const details = (id: Contact) => {
    if (id === "peer" && faraway(life)) return "Living abroad";
    if (id === "peer" && sharesHome(life)) return "Living together";
    if (id === "mum" || id === "dad") {
      const parent = life.people[id];
      if (life.age >= parent.lostAt) return "In memory";
      if (life.age < 18) return parent.strict ? "Cautious" : "Easygoing";
    }
    return life.people[id].trust < 45
      ? "Guarded"
      : life.people[id].closeness >= 75
        ? "Very close"
        : "";
  };

  const sibling = siblingInfo(life);

  const adoption = adoptionActions(life);
  const mail = inbox(life);
  const schoolmate = classStory(life);
  const project = classAction(life);
  const introductions = connectionActions(life);
  const animal = companion(life);
  const circle = circleView(life);
  if (!selected)
    return (
      <>
        {Object.keys(mail).length > 0 && (
          <section className="contact-update">
            <strong>Inbox</strong>
            {buttons(Object.keys(mail), mail)}
          </section>
        )}
        <div className="faces">
          {contacts
            .filter((id) => known(life, id))
            .map((id) => (
              <button
                className="row contact"
                key={id}
                ref={(el) => {
                  rows.current[id] = el;
                }}
                onClick={() => select(id)}
              >
                <Face
                  life={life}
                  name={life.people[id].name}
                  {...looks(life, id)}
                  warmth={life.people[id].closeness}
                />
                <span>
                  {life.people[id].name}
                  <small>
                    <Label
                      text={[role(id), details(id), storyHint(life, id)]
                        .filter(Boolean)
                        .join(" · ")}
                    />
                  </small>
                  <span className="close-bar" aria-hidden="true">
                    <i style={{ width: life.people[id].closeness + "%" }} />
                  </span>
                </span>
                <ArrowRight size={17} />
              </button>
            ))}
        </div>
        {Object.keys(introductions).length > 0 &&
          buttons(Object.keys(introductions), introductions)}
        {circle && (
          <section className="contact-update">
            <strong>Your circle</strong>
            {circle.friends.map((m) => (
              <div className="with-face" key={m.name}>
                <Face
                  life={life}
                  name={m.name}
                  age={life.age}
                  warmth={m.close ? 70 : 50}
                />
                <p>
                  {m.line}
                  {m.close ? " You’re close." : ""}
                </p>
              </div>
            ))}
            {circle.enemy && (
              <div className="with-face">
                <Face
                  life={life}
                  name={circle.enemy.name}
                  age={life.age}
                  warmth={10}
                />
                <p>
                  {circle.enemy.name} · Enemy. {circle.enemy.line}
                </p>
              </div>
            )}
            {canMeet(life) &&
              !life.choice &&
              buttons(["mates"], { mates: matesLabel(life) })}
          </section>
        )}
        {schoolmate && (
          <section className="contact-update">
            <strong>{schoolmate.title}</strong>
            <p>{schoolmate.detail}</p>
            {schoolmate.memories.map((line) => (
              <p key={line}>{line}</p>
            ))}
            {project && buttons(["classmates"], { classmates: project })}
          </section>
        )}
        {sibling && (
          <section className="contact-update">
            <div className="with-face">
              <Face
                life={life}
                name={sibling.name}
                age={sibling.age}
                warmth={sibling.bond}
                kin="family"
              />
              <strong>
                {sibling.name} · {sibling.role} · Age {sibling.age}
              </strong>
            </div>
            <p>
              {sibling.detail} Bond {sibling.bond}/100
              {life.sibling?.rift ? " · Fallen out" : ""}
            </p>
            {buttons(["sibling"], siblingActions(life))}
          </section>
        )}
        {animal && (
          <section className="contact-update">
            <div className="with-face">
              <span className="face">
                <Glyph name="paw-print" />
              </span>
              <strong>
                {animal.name} · Pet {animal.pet.kind}
              </strong>
            </div>
            <p>
              With you since age {animal.pet.arrival} · ${animal.monthly} a
              month
            </p>
            <p>{petManner(animal.pet)}.</p>
            {buttons(["petTime", "rehome"], petActions(life))}
          </section>
        )}
        {adoption.adopt && buttons(["adopt"], adoption)}
        {children(life).map((child) => {
          const family = childActions(life, child.id);
          Object.assign(family, teenActions(life, child));
          return (
            <section key={child.id} className="contact-update">
              <div className="with-face">
                {child.age >= 0 && (
                  <Face
                    life={life}
                    name={child.name}
                    age={child.age}
                    kin="family"
                  />
                )}
                <strong>
                  {child.name} ·{" "}
                  {child.age < 0
                    ? "Arriving next year"
                    : "Child · Age " + child.age}
                </strong>
              </div>
              {child.monthly > 0 && (
                <p>
                  {child.solo
                    ? "Sole parent"
                    : life.dating && coParent(life) === life.people.peer
                      ? "Raising together"
                      : child.maintenance
                        ? "Weekends and maintenance"
                        : child.primary
                          ? "Weekdays with you"
                          : "Equal care"}{" "}
                  · ${child.monthly} a month
                </p>
              )}
              {child.age >= 18 && <p>Chose {child.path} at 18.</p>}
              {raised(life, child.id) && (
                <p>{portrait(life, raised(life, child.id)!)}</p>
              )}
              {buttons(Object.keys(family), family)}
            </section>
          );
        })}
        {grandchildren(life).map((g) => {
          const visits = grandchildActions(life, g.id);
          return (
            <section key={g.id} className="contact-update">
              <div className="with-face">
                <Face life={life} name={g.name} age={g.age} kin="family" />
                <strong>
                  {g.name} · Grandchild · Age {g.age}
                </strong>
              </div>
              <p>{g.parent}’s child</p>
              {buttons(Object.keys(visits), visits)}
            </section>
          );
        })}
      </>
    );
  const person = life.people[selected];
  const choices = socialOptions(life, selected);
  const plan = selected === "peer" && pendingMoney(life);
  const memories = sharedMemories(life, selected);
  const update = contactUpdate(life, selected);
  const loving =
    selected === "friend" || selected === "peer" ? likes(life, selected) : "";
  return (
    <>
      <button ref={back} className="back" onClick={() => select(null)}>
        ← All people
      </button>
      <div className="portrait">
        <Face
          life={life}
          name={person.name}
          {...looks(life, selected)}
          warmth={person.closeness}
        />
        <strong>
          {person.name} · {role(selected)}
        </strong>
      </div>
      <p>{about(life, selected)}</p>
      <div className="bonds">
        {bars(life, selected).map(({ label, value }) => (
          <div className={"meter " + label.toLowerCase()} key={label}>
            <span>{label}</span> <b>{value}</b>
            <i style={{ width: value + "%" }} />
          </div>
        ))}
      </div>
      {loving && <p>Enjoys: {loving}.</p>}
      {plan && <p className="contact-update">{moneyMemory(plan)}</p>}
      {update && <p className="contact-update">{update}</p>}
      {memories.length > 0 && (
        <details className="memories" key={selected}>
          <summary>Shared memories</summary>
          <ul>
            {memories.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </details>
      )}
      {buttons(Object.keys(choices), choices)}
    </>
  );
}
