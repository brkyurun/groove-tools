# Groove Tools

Scale shapes across the guitar neck, worked out for your tuning, and practice that makes them stick and lessons in using them to improvise.

## Free mode

Pick a key, a scale and a tuning, and see each shape with its notes. The shapes on either side stay faintly visible, so you learn how they connect and not only what each one looks like.

- **12 scales:** major and minor pentatonic, blues, major, natural, harmonic and melodic minor, Dorian, Phrygian, Lydian, Mixolydian and Locrian
- **Shapes:** pentatonic boxes, CAGED positions, three notes per string, or the full 24-fret neck
- **Any 6 or 7-string tuning:** presets from standard to 7-string drop A, plus your own. Shapes are calculated for the tuning, because tunings like drop D and DADGAD change the shapes and not just the note names
- **Correct spelling:** F♯ major has an E♯, and keys like F♯ and G♭ can be written either way
- **Sound:** a retro game-music guitar. Tap a note, or play a shape up and down with tempo, loop and a metronome click
- **Sharing:** every view has its own link, and can be saved as an image or printed
- **Also:** left-handed neck, light and dark themes, keyboard shortcuts, and it works offline once loaded

## Practice mode

A session of about ten minutes: three things to find from memory, one route between two shapes, and a jam with one idea to try. Each part can also be opened by itself.

- **Recall:** the notes are hidden and you tap them back. What you remember returns after 1, 3, 7, 14 and 30 days, and what you miss returns the next day. New shapes arrive once you know the ones before
- **Connect shapes:** climb out of one shape and into the next, at a tempo that follows how it went last time
- **Jam room:** a metronome, any key and scale, with ideas when you want them
- **EXP and a weekly goal:** remembering something after a long break earns the most, and repeating it the same day earns little. A missed day costs nothing

## Learn mode

A ten-chapter setlist, of which the first five are written. Each lesson joins a scale, why it sounds the way it does, and a strategy for coming up with ideas. You hear the shape played up and down, find its notes on the neck, play it along with the app, then improvise over a metronome with one idea to try. Every chapter ends with a short check, which points back to anything worth another look. "Dig deeper" has more theory for the curious, and [every fact has its source](docs/lesson-facts.md). Everything matches your guitar, 6 or 7 strings, in any standard-type tuning.

There are no accounts. Settings, custom tunings and progress stay in your browser.

## Keyboard

| Key | Does |
|---|---|
| Space | Play or stop |
| ← → | Move to the shape on that side |
| − + | Slower or faster |
| L | Loop |
| C | Metronome click |
| N | Names, degrees or roots only |

Tab to the neck to move between single notes with the arrow keys, and press Enter to hear one. Shortcuts can be turned off in Settings.

## Development

Needs Node and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

| Command | Does |
|---|---|
| `pnpm test` | Runs all the tests |
| `pnpm test:logic`, `pnpm test:screens` | Run half of them each |
| `pnpm build` | Checks types and builds the site into `dist` |
| `pnpm preview` | Serves the built site, including offline support |

`dist` is a plain static site and can be hosted anywhere that serves it from the root of a domain.

`CLAUDE.md` describes how the code is organised and the rules it follows.

## Licence

[AGPL-3.0](LICENSE). If you host a changed version, you need to offer its source to the people who use it. The Settings panel links to this repository for that reason. The [Gabarito](https://github.com/naipefoundry/gabarito) typeface is used under the SIL Open Font License.
