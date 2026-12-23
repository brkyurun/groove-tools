# Groove Tools

Scale shapes across the guitar neck, worked out for your tuning.

Pick a key, a scale and a tuning, and see each shape with its notes. The shapes on either side stay faintly visible, so you learn how they connect and not only what each one looks like.

## What it does

- **12 scales:** major and minor pentatonic, blues, major, natural, harmonic and melodic minor, Dorian, Phrygian, Lydian, Mixolydian and Locrian
- **Shapes:** pentatonic boxes, CAGED positions, three notes per string, or the full 24-fret neck
- **Any six-string tuning:** ten presets, plus your own. Shapes are calculated for the tuning, because tunings like drop D and DADGAD change the shapes and not just the note names
- **Correct spelling:** F♯ major has an E♯, and keys like F♯ and G♭ can be written either way
- **Sound:** tap a note, or play a shape up and down with tempo, loop and a metronome click
- **Sharing:** every view has its own link, and can be saved as an image or printed
- **Also:** left-handed neck, light and dark themes, keyboard shortcuts, and it works offline once loaded

There are no accounts. Settings and custom tunings stay in your browser.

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
| `pnpm test` | Runs the tests |
| `pnpm build` | Checks types and builds the site into `dist` |
| `pnpm preview` | Serves the built site, including offline support |

`dist` is a plain static site and can be hosted anywhere that serves it from the root of a domain.

`CLAUDE.md` describes how the code is organised and the rules it follows.

## Licence

[AGPL-3.0](LICENSE). If you host a changed version, you need to offer its source to the people who use it. The Settings panel links to this repository for that reason. The [Gabarito](https://github.com/naipefoundry/gabarito) typeface is used under the SIL Open Font License.
