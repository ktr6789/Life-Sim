# Art credits

Who made every picture, icon and typeface in the game. Players see the same list in **Settings → Art credits**, from [Credits.tsx](../src/look/Credits.tsx). Update both together. The owner prefers art made by people (D140).

| Art | Made by | Human or AI | Licence | Source |
| --- | --- | --- | --- | --- |
| Characters, including the app icon | Pablo Stanley, *Open Peeps* | Human, drawn by hand | CC0 1.0 | [openpeeps.com](https://www.openpeeps.com/), through [DiceBear](https://www.dicebear.com/styles/open-peeps/) (MIT code) |
| Pictures beside activities, and on each screen | Helena Zhang and Tobias Fried, *Phosphor* | Human | MIT | [phosphoricons.com](https://phosphoricons.com/) |
| Icons | Lucide contributors, with work from Feather by Cole Bemis | Human | ISC and MIT | [lucide.dev](https://lucide.dev/license) |
| Sounds: press, birthday, good news, bad news and coins ([files](../src/sounds)) | Kenney, *Interface Sounds* 1.0 and *RPG Audio* | Human | CC0 1.0 | [Interface Sounds](https://kenney.nl/assets/interface-sounds) and [RPG Audio](https://kenney.nl/assets/rpg-audio), through the copies by [Calinou](https://github.com/Calinou/kenney-interface-sounds) and [Boyquotes](https://github.com/Boyquotes/kenney-rpg-audio-for-godot). Trimmed, and made into small mono files |
| Bricolage Grotesque (headings) | Mathieu Triay | Human | SIL OFL 1.1 | [Google Fonts](https://fonts.google.com/specimen/Bricolage+Grotesque) |
| Atkinson Hyperlegible Next (text) | Braille Institute | Human | SIL OFL 1.1 | [Braille Institute](https://www.brailleinstitute.org/freefont/) |
| Layout and colours, including the green behind the app icon | Claude | AI | Part of this project | [style.css](../src/style.css), [stage.ts](../src/look/stage.ts) |

There are no AI-generated pictures. The build copies the licences into `licenses.txt`.

## Adding art

1. Look for human work under CC0, CC BY, OFL, MIT or a similar licence that allows commercial use.
2. Check the licence at the source, not on a search page.
3. Add a row here and in `Credits.tsx`. Include the licence text in the build if it asks for that.
4. If nothing suitable exists, AI art is allowed. Mark it as AI in both places.
