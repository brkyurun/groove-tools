# Groove Tools

Web app for guitar players: scale shapes on the neck, worked out for any six-string tuning. Static site, no accounts.

## Commands

- `pnpm dev` starts the app
- `pnpm test` runs the tests, `pnpm typecheck` checks types, `pnpm build` does types and bundle

## Layout

- `src/theory/` music rules in plain TypeScript, no React. Shapes are always calculated from the tuning, never stored.
- `src/state/explorer.ts` turns a player's selection into everything the screen shows, and replaces choices that no longer exist.
- `src/state/url.ts` reads and writes links. People keep them, so existing parameter names and values must keep working.
- `src/state/storage.ts` saves personal settings and the last view in the browser. Everything read back is validated.
- `src/audio/` `pluck.ts` and `click.ts` make the sounds, `scheduler.ts` decides when notes fall (pure arithmetic, no sound), `player.ts` joins them to Web Audio.
- `src/export/` image saving and the print layout. Saved images embed `tokens.css` and `neck.css` as text, so the neck must stay styled by those two files alone.
- `src/controls/` pickers, tuning editor, settings, playback controls and shape stepper.
- `src/neck/` the SVG neck. `geometry.ts` owns all positions, including left-handed mirroring.
- `src/styles/tokens.css` every colour, as light and dark pairs.

## Conventions

- Strings are indexed from the lowest (0) to the highest (5) and drawn with the highest at the top, as in tab.
- Pitches are MIDI numbers; pitch classes are 0 (C) to 11 (B).
- "CAGED" and its letters appear only when the gaps between strings match standard tuning. Otherwise the same system is called "Positions".
- A shape system is offered only if every shape in it spans 8 frets or fewer; otherwise the full neck is shown with a reason.
- Use `Picker` for lists, not a native select: browsers draw native lists at the size of the text that opens them.
- Sound is queued ahead on the audio clock. Never time notes with `setTimeout`. Plucks must stay within 4 cents of true pitch, and their overtones must fade fast or they sound like a harpsichord.
- Single-key shortcuts live in `useShortcuts.ts` and are listed in Settings from the same table. They must never take a key from a focused control.
- Roots must differ from other notes in form as well as colour.
- Text contrast is at least 4.5:1; dots outside the shape are at least 3:1 against the page and neighbour areas.
