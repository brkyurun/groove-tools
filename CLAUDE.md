# Groove Tools

Web app for guitar players. Free mode shows scale shapes for any 6 or 7-string tuning. Practice mode brings shapes back until they stick. Learn mode teaches scales, theory and strategies for improvising. The app is style-neutral on purpose: riffing styles and example riffs were tried and taken out, so don't add them without asking. Static site, no accounts.

## Commands

- `pnpm dev` starts the app
- `pnpm test` runs all tests. `pnpm test:logic` (rules and sound, no page) and `pnpm test:screens` are its two halves and can run side by side
- `pnpm typecheck` checks types, `pnpm build` does types and bundle

## Layout

- `src/theory/` music rules in plain TypeScript, no React. Shapes are always calculated from the tuning, never stored.
- `src/state/route.ts` decides which mode is open. Free mode has no `mode` in its address, so old links keep working.
- `src/state/progress.ts` saves facts about what was finished and when. Totals are worked out from facts and never stored.
- `src/learn/` the course. Lessons are data in `chapters/`, made of `hear` (the shape played up and down), `why` (with optional `deeper` theory), `find`, `play` (looped over the metronome, to play along with), `check` (questions, at the end of a chapter) and `jam` (improvising over a metronome) steps; a new chapter should need no new code.
- `src/free/` Free mode.
- `src/practice/` Practice mode. `tasks.ts` picks what to do, `schedule.ts` decides when it comes back, `rewards.ts` works out EXP, levels and the week. All three are plain functions of saved facts and take the time and randomness as arguments. `Session.tsx` runs any list of tasks.
- `src/state/explorer.ts` turns a player's selection into everything the screen shows, and replaces choices that no longer exist.
- `src/state/url.ts` reads and writes links. People keep them, so existing parameter names and values must keep working.
- `src/state/storage.ts` saves personal settings and the last view in the browser. Everything read back is validated.
- `src/audio/` `guitar.ts` and `click.ts` make the sounds. `scheduler.ts`, `metronome.ts` and `groups.ts` decide when things fall (pure arithmetic, no sound), `player.ts` joins them to Web Audio.
- `src/export/` image saving and the print layout. Saved images embed `tokens.css` and `neck.css` as text, so the neck must stay styled by those two files alone.
- `src/controls/` pickers, tuning editor, settings, playback controls and shape stepper.
- `src/neck/` the SVG neck. `geometry.ts` owns all positions, including left-handed mirroring.
- `src/styles/tokens.css` every colour, as light and dark pairs.

## Conventions

- Strings are indexed from the lowest (0) up and drawn with the highest at the top, as in tab.
- Pitches are MIDI numbers; pitch classes are 0 (C) to 11 (B).
- "CAGED" and its letters appear only on six strings with the same gaps as standard tuning. Otherwise the same system is called "Positions".
- A shape system is offered only if every shape in it spans 8 frets or fewer; otherwise the full neck is shown with a reason.
- Use `Picker` for lists, not a native select: browsers draw native lists at the size of the text that opens them.
- Sound is queued ahead on the audio clock. Never time notes with `setTimeout`. Guitar notes must stay within 4 cents of true pitch.
- The whole app has one retro game-music sound, in the spirit of Old School RuneScape: coarse waves and a plain fade, built from scratch. Never use samples from the game.
- Improvising is over a metronome only. A backing with drums and a repeating root got in the player's way and was taken out.
- Single-key shortcuts live in `useShortcuts.ts` and are listed in Settings from the same table. They must never take a key from a focused control.
- A player's own rating may change what comes back and how fast, never how much EXP it earns. Recall is graded by the app.
- Save settings through `prefer`, which writes only what changed, so open tabs don't undo each other.
- Every factual statement in a lesson has a line in `docs/lesson-facts.md`, copied word for word, with a source somebody has read, or "Calculated". Word anything else as an opinion ("many people", "often"). A test compares the two.
- A lesson teaches one new idea in five steps or fewer, with about 160 words outside `deeper`. Lessons may never rely on something said only in `deeper`, and checks never ask about it.
- A check never blocks anyone. A chapter opens once the last lesson before the previous chapter's check is finished, and never locks again. New lessons go before that last one.
- Lesson text uses {1}, {b3} and so on for note names. Lesson, recall, route and prompt ids are saved in progress and must not change meaning.
- Hover styles go inside `@media (hover: hover)`, or they stick after a tap on phones.
- The player hands the sound back a few seconds after the last note. Leaving it on keeps a phone's own music paused.
- Safari 18 draws an image before its embedded font has loaded. `image.ts` checks for the title and retries, so keep that check in step with the layout.
- Phones matter as much as desktops here. After changing layout, check 320 px wide, and a phone on its side.
- Roots must differ from other notes in form as well as colour.
- Text contrast is at least 4.5:1; dots outside the shape are at least 3:1 against the page and neighbour areas.
