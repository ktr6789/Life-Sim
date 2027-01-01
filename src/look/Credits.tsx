// Say who made every piece of art. Keep this in step with docs/art-credits.md.
const human = [
  {
    what: "Characters",
    who: "Drawn by hand by Pablo Stanley for Open Peeps",
    terms: "Public domain (CC0). Put together with DiceBear.",
    link: "https://www.openpeeps.com/",
  },
  {
    what: "Icons",
    who: "Lucide contributors, building on Feather by Cole Bemis",
    terms: "ISC and MIT licences",
    link: "https://lucide.dev/license",
  },
  {
    what: "Pictures beside activities",
    who: "Drawn by Helena Zhang and Tobias Fried for Phosphor",
    terms: "MIT licence",
    link: "https://phosphoricons.com/",
  },
  {
    what: "Sounds",
    who: "Made by Kenney, from Interface Sounds and RPG Audio",
    terms: "Public domain (CC0). Trimmed and made smaller.",
    link: "https://kenney.nl/assets/category:Audio",
  },
  {
    what: "Headings",
    who: "Bricolage Grotesque, a typeface by Mathieu Triay",
    terms: "SIL Open Font Licence",
    link: "https://fonts.google.com/specimen/Bricolage+Grotesque",
  },
  {
    what: "Text",
    who: "Atkinson Hyperlegible Next, a typeface by the Braille Institute",
    terms: "SIL Open Font Licence",
    link: "https://www.brailleinstitute.org/freefont/",
  },
];
export function Credits() {
  return (
    <>
      <h4>Made by people</h4>
      {human.map(({ what, who, terms, link }) => (
        <section className="credit" key={what}>
          <strong>{what}</strong>
          <p>{who}</p>
          <small>
            {terms} ·{" "}
            <a href={link} target="_blank" rel="noreferrer">
              Source
            </a>
          </small>
        </section>
      ))}
      <h4>Made with AI</h4>
      <section className="credit">
        <strong>Layout and colours</strong>
        <p>
          The arrangement of the screens and the colour for each part of a life.
          No pictures in the game are AI-generated.
        </p>
      </section>
    </>
  );
}
