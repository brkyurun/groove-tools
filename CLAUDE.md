# Groove Tools

Web app for guitar players. Free mode shows scale shapes for any 6 or 7-string tuning. Practice mode brings shapes back until they stick. Learn mode teaches scales, theory and strategies for improvising. The app is style-neutral on purpose: riffing styles and example riffs were tried and taken out, so don't add them without asking. Accounts are optional: a Cloudflare Worker keeps progress in step between devices. It's live at groove-tools.berkayurun.dev. Without an account, everything stays in the browser.

## Commands

- `pnpm dev` starts the app
- `pnpm test` runs all tests. `pnpm test:logic` (rules and sound, no page), `pnpm test:screens` and `pnpm test:server` (the Worker, on a real local database) are its parts and can run side by side
- `pnpm typecheck` checks types, `pnpm build` does types and bundle
- A push to `main` that passes the tests goes live by itself (`.github/workflows/release.yml`). `pnpm deploy:staging` updates the test copy (groove-tools-staging.berkayurun.dev), database first. The environment is picked while building, through `CLOUDFLARE_ENV`, never with `--env` on `wrangler deploy`

## Layout

- `src/theory/` music rules in plain TypeScript, no React. Shapes are always calculated from the tuning, never stored.
- `src/state/route.ts` decides which mode is open. Free mode has no `mode` in its address, so old links keep working.
- `src/state/facts.ts` (what a fact is), `synced.ts` (settings that follow an account) and `sync-messages.ts` are shared by the app and the Worker, so they use no React and no browser.
- `src/state/progress.ts` saves facts about what was finished and when, as one store for all screens. Totals are worked out from facts and never stored.
- `src/learn/` the course. Lessons are data in `chapters/`, made of `hear` (the shape played up and down), `why` (with optional `deeper` theory), `find`, `play` (looped over the metronome, to play along with), `check` (questions, at the end of a chapter) and `jam` (improvising over a metronome) steps; a new chapter should need no new code.
- `src/free/` Free mode.
- `src/practice/` Practice mode. `tasks.ts` picks what to do, `schedule.ts` decides when it comes back, `rewards.ts` works out EXP, levels and the week. All three are plain functions of saved facts and take the time and randomness as arguments. `Session.tsx` runs any list of tasks.
- `src/state/explorer.ts` turns a player's selection into everything the screen shows, and replaces choices that no longer exist.
- `src/state/url.ts` reads and writes links. People keep them, so existing parameter names and values must keep working.
- `src/state/storage.ts` saves personal settings and the last view in the browser. Everything read back is validated.
- `src/account/` keeps this browser in step with an account. `record.ts` remembers whose browser it is and what still has to be sent, `sync.ts` does the exchange, `account.ts` signs in, out and deletes, and holds the notices shown above the page.
- `worker/` the server: `start.ts` (what runs while starting), `index.ts` (what's open to requests), `auth.ts` (Better Auth, Google only), `sync.ts`. `migrations/` holds the database tables.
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
- Accounts stay optional. A guest's browser never contacts the server, and everything must keep working without one.
- What a browser holds belongs to one player. When somebody else signs in, ask first and never mix the two.
- `public/_headers` blocks scripts and connections from elsewhere. Changing the script in `index.html` needs its new code there, which a test gives. `public/privacy.html` must stay true: change it together with what's stored. Google shows the app's name because `public/about.html` explains the app and links to the privacy page, so keep both at these addresses. Every address given to Google must be under berkayurun.dev.
- `pnpm build` copies `.dev.vars` into `dist`. Never share that folder.
- The user in a request always comes from the session, never from what was sent. Migrations only add things, so an older version keeps working after going back.
- Facts may arrive from another device at any moment. Use `earnedSince`, not a difference between totals.
- A new kind of fact needs `FACT_KINDS` raised. Secrets go in `.dev.vars`, never in `wrangler.jsonc`: the repository is public.
- The free plan allows 10 ms of processing a request. Setting up Better Auth takes more, so it happens in `start.ts`. Measure with `wrangler tail` after changing sign-in or syncing.
- Request logs stay off in `wrangler.jsonc`: they'd keep visitors' internet addresses, which the privacy page rules out. Use `wrangler tail` to look live.
- `@cloudflare/vite-plugin` stays on version 1 while version 2's settings file is in beta.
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
