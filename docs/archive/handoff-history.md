# Handoff history

Archived from HANDOFF.md on 2026-12-11 so each session has less to read before it starts (review item 15).
Nothing here is current: what's true now, the owner's decisions and what's open are in [HANDOFF.md](../../HANDOFF.md).
Each batch is also told in full in its PR and commit messages.

## Batch entries, R-55 and earlier (newest first)

- **R-55 Curriculum map** (Claude, 2026-12-10, `claude/admiring-mendel-ffweeh`). P4-05: a table in the roadmap of
  which activities practise what, and what isn't covered yet (numerals past ten, two-step real-world directions, behind
  and in front; sounds and rhyme wait on T-04).

- **R-54 Play Together: open/closed and the same** (Claude, 2026-12-10, `claude/admiring-mendel-ffweeh`). The rest of
  P3-03: a taped box that opens on a surprise, and finding the same picture (the other one is only named). Sixteen
  pages, a name and then something else in turn.

- **R-53 Play Together** (Claude, 2026-12-10, merged in PR #49). The plan's next item (P3-03). The last
  School card, for a toddler with a grown-up: big pictures to name, copy-me moves, in/out, one to four apples and
  turn-taking, a written idea for the grown-up on each; no right or wrong, no reminders, nothing stored. Family check
  stays R-04/P3-09.

- **R-52 Today's Adventure** (Claude, 2026-12-09, `claude/admiring-mendel-ffweeh`). The plan's next item (P3-01,
  P3-07, P3-08, I-01). A card across the top of School: three short School games along a path (letters, counting,
  thinking or directions), a star for each, then "That's today's adventure!" and something to do away from the phone.
  Nothing stored. Family check stays R-04/P3-09. Merged in PR #48 with R-51.

- **R-51 Crash retry in CI** (Claude, 2026-12-09, `claude/admiring-mendel-ffweeh`). WebKit crashed partway through a
  test file twice in one day (navigation.cjs "Target crashed"; pages.cjs before), each time stopping main from
  deploying. Every CI browser test now runs through `tests/retry-crash.cjs`, which runs a file once more only when the
  engine crashed and no check had failed.

- **R-50 Game stages and Settings tabs** (Claude, 2026-12-09, merged in PR #47). Owner: the stage
  buttons undo the build-up, so a parent setting, off by default; Settings more intuitive and condensed, with sections
  to open; no volume setting (the phone sets it). Shipped: *Game stages* (Step by step / Pick any stage), Firefly's
  lanterns leading on to its switch puzzles, Settings in five tabs with Letter Path's letters folded, shorter
  explanations, Volume removed (full level). Family check stays R-04.

- **R-49 Whole-toy review** (Claude, 2026-12-09, merged in PR #46). Owner: review the whole app with fresh
  eyes and polish what the newer games taught us. A crawl of every screen in three layouts, a toddler-style chaos run of
  every activity, a scan for pictures that ignore a tap. Shipped: `QUIET` (the fifteen-second reminder for every
  activity that waits for an answer), Delivery/Hide and Seek/Train Tracks taps that did nothing, ABC Snack's invisible
  speaker, visible empty stars, Paint Pals' empty shelf as a picture, the WebKit-exit retry in pages.cjs, and test
  settings for newer Chromium. **Codex's R-41 (PR #39) is carried in** (its four commits, authorship kept, on current
  main with its tests passing); PR #39 can be closed now that #46 is merged. Family listening to the reminder stays R-04.

- **R-48 Weather Wardrobe** (Claude, 2026-12-08, `claude/admiring-mendel-ffweeh`). Dress-up for the weather. A child's-eye playtest
  followed (non-blocking wrong taps, the window and card answer taps, a longer tappable outside, clearer windows).

- **R-47 Animal Doctor speech clarity** (Codex, 2026-12-06, `codex/animal-doctor-voice`). Audited all 43 prompts and their
  recorded sentences. Replaced seven prompts with plain wording, including “Try another tool.” Children hear heartbeat and
  sneeze effects. A second miss names the tool directly. Re-recorded the affected lines and added a playback assertion to
  the Animal Doctor browser test. Family listening remains R-04.

- **R-46 Animal Doctor polish** (Codex, 2026-12-06, `codex/animal-doctor-polish`). The first patient coaches the soap tap
  and the patient tap. The sore paw gets an X-ray and a wrap, and a toy appears after five happy patients. Repeated treatments
  show progress dots, rapid taps place one bandage on a scrape, and a clipboard opens the stage picker. Tests exercise the
  guided start, progress, wrap, toy surprise, and rapid taps. Family play remains R-04.

- **R-45 Animal Doctor** (Claude, 2026-12-05, `claude/admiring-mendel-ffweeh`). Its merge also deploys R-44 (24 dishes): the
  last two deploys of main (PR #42 and PR #43 merges) were blocked only by WebKit test instability in CI part 1 (Firefly
  timing, fixed in #43; story-narration's slow-clip timing once; WebKit closing during pages.cjs's second-device camera
  check once, the crash its comment already mentions). Not investigated further yet.

- **R-44 Animal Kitchen: twelve more dishes** (Claude, 2026-12-01, `claude/admiring-mendel-ffweeh`), after R-43 (Animal
  Kitchen, merged in PR #41 and deployed 2026-11-29). Codex's PR #39 (R-41) is still open and touches index.html;
  merge whichever lands second carefully. Merged in PR #42. Then the deploy of PR #42 failed twice on test timing, not
  the game: Firefly Festival's "the lantern journey ends with a replay button" (second time on main) and an Animal
  Kitchen board tap. Both tests tapped the same control again before the page had handled the last tap, so on a busy
  CI machine two taps could reach the page inside the control's mash guard (110-120 ms) and the second was dropped.
  Both now wait for each tap to land, then 150 ms (PR after #42).

- **R-42 Firefly Festival first lights** (Codex, 2026-11-28, `codex/firefly-first-lights`). The default game uses
  large lanterns as the controls. The first firefly guides the first tap. Lights stay on across six short rounds,
  and the original linked puzzles are opt-in under Switches. Each switch previews the changed lanterns. Two
  recorded prompts cover direct taps and hints.

- **R-41 KidPhone polish** (Codex, 2026-11-27, `codex/kidphone-polish`). The offline check waits for the recordings
  list, retries stale or partial lists, and rechecks when available apps change. Music instruments respond to keyboard activation. School keeps focus
  as pages and choices change. Train Tracks gives a hint while a child is still trying, and both Train Tracks and
  Cookie Shop place their landscape pickers clear of the side controls. Phone and Photos guard asynchronous playback
  and writes when a call ends or the album is cleared. Chromium portrait smoke, game and School checks, and the
  delayed call/photo regressions passed locally. Offline readiness, Music audio recovery and Story Time passed
  in Chromium and WebKit. Follow CI before release. Real-device play stays R-04.

- **R-40 Phone and game refinements** (Codex, 2026-11-27, [PR #38](https://github.com/DeltaSNull/KidPhone/pull/38)).
  Cookie Shop's “Mmm, delicious!” uses one sustained hum. Firefly Festival resumes the current board when returning
  to the game and repeats the switch rule at higher difficulties. The phone opens apps from the visible launch
  control. Games and School move keyboard focus into the activity and back to its card. Pages tests run each
  device in a separate browser after WebKit exited during the second camera check in CI.

- **R-39 Firefly Festival** (Codex, 2026-11-27, `codex/firefly-festival`). Ten one-player puzzles with reversible
  lantern switches, three selectable difficulties and a firefly dance. Focused Chromium playthrough, voice manifest
  and four phone layouts verified. Navigation, motion games and offline-ready passed in Chromium. Follow the branch's CI before release. Family playtest stays R-04.

- Previous batches include **R-38** (Claude, 2026-11-26: Cookie Shop, and Train Tracks' blank-board fix), **R-37** (Claude, 2026-11-24: Train Tracks, a track puzzle journey), **R-36** (Claude, 2026-11-21: Hide and Seek, a find-where-it-went game), **R-35** (Claude, 2026-11-06: Splish Splash, a bath game), **R-34** (Claude, 2026-11-04: every Snack Time animal its own call), **R-33** (Claude, 2026-11-04: Match Up, a flip-two memory game: 3x3, 4x4, then 5x5), **R-32** (Claude, 2026-10-31: Snack Time as a whole game: 54 animals, 54 unique snacks, seven
  places), **R-31** (Claude, 2026-10-31: More Snacks, a School math game, at the owner's request), **R-30**
  (Claude, 2026-10-11: Snack Time expanded at the family's request) and **R-24 to R-29**
  (the usability and reliability pass after PR #19, one PR per batch; see History), each merged once CI passes in
  Chromium and WebKit.

## History, 2026-12-08 and earlier (newest first)

- 2026-12-08 R-48 Weather Wardrobe (Claude, owner: "another unique game" in the style of the recent apps). `Wardrobe` module after `Doctor`; `#wardrobe` section; pictures before the Firefly art: `wwItem[it]()` (ten things), `wwCloud`, `wwPuddle`, `wwSnowman`, `wwBall`, `wwRingOn` (the swim ring as worn), `wwWall`. `WW_SPOT[animal]` = nk neck, h forehead, e eye (`front` for two eyes), b tummy, p paw, cr coat radii. `wwDressed(a, worn)` paints raincoat/coat/boots/scarf onto the sprite's own pixels (`wwBase`): luminance picks the coat's dark/mid/light, pixels darker than 0.2 (outline, eyes) stay; `wwTop(a)` finds the head top for hats. `WW_OVER` items are overlays (`overlay(it)`). `STAGES[i]` = items in the wardrobe, `need[weather]`, scripted `order`, `secret` (question marks). Hooks `__toyPhone.wardrobe()`, `wardrobeJump(stage, weather)`, `wardrobeDress(a, items)`, `wardrobeLook(a, items)`, `wardrobeAnimals()`. 80 new clips. Tests: weather-wardrobe (new; CI part 1), navigation, smoke/webkit/motion-games (fifteen cards).
- 2026-12-05 R-45 Animal Doctor (Claude, owner: "another 5 star award winning app"). `Doctor` module after `Kitchen`; `#doctor` section; pictures before the Firefly art: `drTool[t]()` (nine tools), `drMark` (germ, scrape, band, thorn, drop, rumble, face), `DR_TOY` drawn with letters a/b/c so `drXrayView(toy)` can redraw them in bone white, `drSign`, `drWall`. `PAT[animal]` = where the mouth, nose, forehead, cheek, tummy, leg and paw are on each 32x32 sprite (twelve patients). `PROB[k]` = the tool for each step; `STAGES[i]` = tools, scripted first patients, then random from `pool` with one of `must`; `ask` (last stage) says "What does it need?" until a miss. A tool goes where it's needed wherever the patient is tapped; the patient takes one tap per 180 ms. Hooks `__toyPhone.doctor()`, `doctorJump(stage, troubles)`. 92 new clips. Tests: animal-doctor (new; CI part 1), navigation, smoke/webkit/motion-games (fourteen cards).
- 2026-12-01 R-44 Animal Kitchen, twelve more dishes (Claude, owner: "add 12 more dishes"). `RECIPES` is in tier order (the new ones interleaved). New `FOOD`: cherries, raspberry, peanut, cabbage; `ALIKE` widened. New `AK_DISH` shapes honeymilk (mug), bananabread, noodles, omelette; the rest reuse a draw function with a new palette (`Object.assign(AK_DISH, ...)` after the first twelve). `kitchenJump` takes an index or a dish id. Picker: `.st-map.ak-map` 4 columns (6 sideways). 35 new lines.
- 2026-11-29 R-43 Animal Kitchen (Claude, owner: "the cookie one was a hit but the firefly one was not ... following a recipe, preparing dishes for animals, cooking"). `Kitchen` module after `CookieShop`; `#kitchen` section; pictures before the Firefly art: `akArt()`, `AK_VESSEL[v]` = [back, front, palette] (food bits sit between them; `ZONE[v]` says where), `akFill(v, colour)`, `AK_DISH[kind]` = [draw(P, top), palette] (`top`: strawberries on the pancakes, honey on the porridge), `akTomato()`, `akEgg('whole'|'cracked'|'yolk')`, tools and icons. `RECIPES` = {who (a Snack Time animal), dish (as said), v (vessel), tier, steps [kind, food or appliance, count], mix (colour after stirring, or after the stove for a pot), out (finished dish)}. Step kinds: add, top, chop, crack (food from the shelf to the board, then taps), stir, heat (stove: the pot fills with `mix`; oven/pan/blender: the dish appears), serve. The pot's dish appears at the first `top` or `serve`. `SHELF[tier]` foods, decoys never in `ALIKE` with a needed food. Tier 5 add steps are said as "What goes in next?" until a miss. Lines come from `line(step, recipe, named)`; `lines()` lists both forms. Hooks `__toyPhone.kitchen()`, `kitchenJump(i)`. 63 new lines. Tests: animal-kitchen (new; CI part 2), navigation, smoke/webkit/motion-games (thirteen cards).
- 2026-11-28 R-41. The offline check distinguishes an incomplete recording list from an incomplete download.
  Train Tracks counts attempts against the furthest track lit and offers its hint on the twelfth attempt. The
  Train Tracks and Cookie Shop pickers reserve the left rail in landscape. School and Music keep keyboard play
  working within their screens. Family playback callbacks stay with the initiating call and state. Photo writes
  preserve existing files on failure and honor the parent's Clear Photos while a capture is finishing.
- 2026-11-27 R-40. The voice generator sends a written hum as contiguous /m/ phonemes and gives affected lines a new
  cache filename. Regular letter names keep their original clips. Firefly preserves its in-memory board on reentry
  and joins its two existing prompts when repeating the advanced rule. The Games and School activity cards share
  keyboard focus handling. The shared transition measures the opener before hiding its screen.
- 2026-11-27 R-39 Firefly Festival: `FireflyFestival` in `index.html`, with shape-coded switches and a bitmask for
  lit lanterns. Each starting pattern is a set of moves away from all-on. A backwards breadth-first search keeps the
  hint useful after experimentation. It appears in the first puzzle, on request, or after three turns without a new
  best distance. Narration uses six new Kokoro clips and follows the Games offline pack. Added
  `tests/firefly-festival.cjs` to CI; it plays the full progression and checks controls in four layouts.
- 2026-11-26 R-38 Cookie Shop and a Train Tracks fix (Claude, owner: the train board "occasionally loads completely blank" after picking a map place; "a completely new app for tomorrow"). Blank board: `puzzle()` now cancels `boardEl`'s animations (the trip's slide-away was held at its end when the map stopped the trip). `CookieShop` module after `Tracks`; `#cookies` section; pictures before `GAMES`: `ckCookie({shape, frost, candies, sprinkles})` (32x32: `ckShapes` masks, frosting = the dough eroded by 2 px, `CK_SLOTS` per shape for 1-5 candies, sprinkles inside), `ckJar()`, `ckShaker()`, `ckPlate()`. `STAGES[i]` = shapes, frost colours (`plain`: a no-frosting swatch), candies max, sprinkles, memory, `need` (happy customers to move on). Customers come from `SnackTime.places()`. Orders are said as two sentences (`first()` + `extra()`), each recorded alone (lineClips joins them), so `lines()` lists the pieces, not every combination. `next()` runs the opening words as a chain (`talk`, token `chain`; `serve()` bumps it and hushes, so a hint is heard); `go` only moves `order` to `make`. Hooks `__toyPhone.cookies()`, `cookiesJump(i)`. 54 new lines (Kokoro from the npm shards, as in R-37). Tests: cookie-shop (new; in CI's part 1), train-tracks (the mid-trip map), navigation, smoke/webkit/motion-games (eleven cards).
- 2026-11-24 R-37 Train Tracks (Claude, owner: a challenging new app for the 3½-year-old; Hide and Seek was "too simple"). `Tracks` module after `SnackTime` (which now exports `places()`: its PLACES with each place's animals and calls); `#tracks` section; pictures `ctPiece(kind, lit)`, `ctEngine()`, `ctCar()`, `ctStation()` before `GAMES`. Pieces are masks (N1 E2 S4 W8): a straight drawn east-west, a bend east-south, `q` quarter turns from there (CSS rotate, accumulating). `PLAN[place][level]` sets the grid (a x b, long side engine to station: left to right in landscape, top to bottom in portrait), bends, passengers, `rot` (that many route pieces turn) or `fixed` (a share don't), `decoy`/`full`. `make()` builds a route by randomized self-avoiding DFS (`route()`), puts passengers on it (not first/last, not adjacent), fills decoys, turns pieces out of place until `trace()` (engine to station, recording each piece's entry side) isn't done. The board grid has one extra cell before (engine) and after (station). `light()` marks the joined pieces gold; `go2()` rides with requestAnimationFrame along `samples()` (cell units, arcs for bends) and picks up passengers on the way; `leave()` cancels it. `step()` (line, then go on, with a fallback) as in Hide and Seek; taps work during the opening words. Hooks `__toyPhone.tracks()`, `tracksJump(place, level)`. 72 new lines: Kokoro model from npm shards (see tools/voices/README.md), verified byte for byte against existing clips. Tests: train-tracks (new), navigation, smoke/webkit/motion-games (ten cards).
- 2026-11-21 R-36 Hide and Seek (Claude, owner: something to show the 3½-year-old tonight). `HideSeek` module after `SplishSplash`; `#hideseek` section; `POOL` = [picture, name as Wild Tap says it, name as Splish Splash says it, FX call] (lines are only existing clips: "Here comes the x!", "Where is the X?", "Yes! You found the X!", "Watch!", "Try again!", "Look closely!", "Hooray!", the Wild Tap ten line). `mode`: arrive → hide → shuffle → seek → found → (party) → arrive. Bushes are buttons placed by `slot` (`left` from the slot, `--bw`/`--bh`/`--floor` on `.hs-stage`); the hider is a bush, so it moves with its bush. Swaps and the animal's moves are `element.animate` (Reduce Motion squashes CSS motion; the slide comes from slots, since that stylesheet's 0.01 ms transitions make offsetLeft stale); `leave()` cancels them, `settle()` clears the animal's held ones. Background `BG.hide`, bush art `hsBush()` (also on the card). Hooks `__toyPhone.hide()`, `hideCall(a)`. Tests: hide-seek (new), navigation, smoke/webkit/motion-games (nine cards). README now also lists Match Up and Splish Splash.
- 2026-11-06 R-35 Splish Splash (Claude, owner: his son asked for "an extra extra extra special game"). `SplishSplash` module after `MatchUp`; `#splish` section; `POOL` = [picture, spoken name, FX call] (keep calls distinct). `mode`: walk → jump (tap, or `jumpT` after the line) → scrub → turn → rinse → shine → walk, and party after five. Mud/foam live in `cover` (32x32, 1 = mud, 2 = foam) over the sprite's alpha `maskOf()`, drawn on `.ss-cover` (a 32x32 canvas over the picture); `rub()` works in sprite pixels with a radius in screen pixels; `DONE_AT` (.25 left) finishes the rest. Rinsing runs on `flowT` (an interval while a finger is down; `spread` grows with a still finger), cleared by `flow(false)` and `leave()`. Party bubbles `.ss-pb` keep their duration under Reduce Motion (like Wild Tap's). The rubber duck and puddle are drawn with `Pix` (`ssDuck()`, `--ss-puddle`). Voice: Kokoro ran on CT102 with pedalboard 0.9.22 (0.9.25's wheel hits an illegal instruction on the i5-8400T). Hooks `__toyPhone.splish()`, `splishCall(a)`. Tests: splish-splash (new), navigation, smoke/webkit/motion-games (eight cards).
- 2026-11-04 R-34 unique calls (Claude, owner: "several animals make the same noise, like the horse and zebra"). New FX after `fire`: zebra, grunt (bear), rasp (leopard), slap (beaver), song (whale), bloop (octopus), clack (toucan), pinch (crab), caw (pterodactyl), snore (koala), hop (bunny), slurp (snail), knock (turtle), bamboo (panda); trims in `FX_TRIM`. A new Snack Time animal needs a call no other animal uses (snack-time checks `state().calls`).
- 2026-11-04 R-33 Match Up (Claude, owner: a matching game for the 3½-year-old, flip two, 3x3 then 4x4 then 5x5). `MatchUp` module after `WildTap`; `#matchup` section; `POOL` = [picture, spoken name, FX call], each board picks its pairs from it (keep pictures and calls distinct when adding). Odd boards: the middle cell is `.mu-free` (star, always up). `flip()` / `cover()` / `win()`; a third tap covers a wrong pair at once. Faces are `.mu-face` frames turned with rotateY (5x5 uses thinner frames). Lines reuse existing clips only. Hooks `__toyPhone.match()` and `matchCall(a)`. Tests: match-up (new), navigation (leaving), smoke/webkit/motion-games (seven cards).
- 2026-10-31 R-32 Snack Time journey (Claude, owner: more animals and snacks, then "build this out as if it's an
  entire game... a dozen more animals and even more snacks; don't reuse snacks"; chose Places to visit). 54 animals in
  `PLACES` (farm 9, forest 10, garden 6, seaside 6, jungle 8, savanna 9, Dino Land 6), each `SNACKS` entry with its own
  food (`p` = place). 18 new animals and 33 new foods drawn with `Pix` shapes in `SCHOOL_PIX` (side on, facing left);
  `animalPic(a)` = `ART[a] || schoolPic(a)`. New calls (squeak, chitter, oink, sniff, baa, maa, yip, buzz, trill,
  grumble, fire) levelled on the phone-speaker model, in the smoke list. `deal()` prefers the place's foods and skips
  `LOOKALIKE` pairs. Journey: `visit()` paints `BG.place(k)` (props in `SCENERY`), the place's animals in a fresh order;
  when all are fed, `parade()` then `travel()` (the bus) to the next; `openMap()` shows `#stMap` cards (session-only
  `visited` stars; nothing saved). More Snacks takes `SnackTime.pals()` (countable snacks). Tests: snack-time (journey,
  unique snacks, offers, map), more-snacks; `__toyPhone.pic/snackPals`.
- 2026-10-31 R-31 More Snacks (Claude, owner: "one extra game in School, focused on math for a 3.5-year-old"):
  quantity comparison, the gap P4-05 named. A SchoolAdventures activity (`moresnacks`): `PALS` (10 Snack Time animals
  with countable foods), `moreRound([few, many], lay, pals)` with piles laid out from `DICE`/`BUNCH`/`SPREAD` or
  `scatter()`, `keep` (choices in the picture's order), `rows` = the line-up (`lineRows`, `.ml-extra` glow, a note per
  pair via `pairNotes`), shown on the first miss and on the right answer. Rounds: demonstration page, then gaps 3, 2,
  2, 1, trick (smaller spread, bigger bunched), 1. New tests/more-snacks.cjs (300 plans; three sizes).
- 2026-10-11 R-30 Snack Time (Claude, owner's request: "he really likes snack time", "the cat should be associated
  with the milk like before"): the kitty wants milk again (R-23 had changed it to fish for accuracy; the family's
  pick wins); whale, sloth, crab, leopard and owl join (36 animals, each with its mouth spot `m`); "two" rounds after
  4 fed, about 1 in 3, only for foods whose `w` isn't "some ..." (`asked`/`need`, `bite()` for the first, "One more!");
  every 10th fed a picnic parade (`parade()`: the ten sticker animals march across, `calm()` = a still row), every
  other 5th the old party. Also on the R-29 branch: Dino Buddies' tool row moved into the sand strip (`.db-mid`) since
  at 390x664 it sat over the green side and a kid's tap could leave the game; Snack Time's landscape foods start below
  the Games button. New tests/snack-time.cjs (portrait, and landscape with Reduce Motion).
- 2026-10-10 R-29 navigation (Claude): a `.game-back` Games button in every regular game (top left like School's
  `.sc-back`; in the tool row of Dino Buddies and Paint Pals so it's off both play areas; sticker rows make room);
  Wild Tap's inner back is an arrow (grid = Games menu); Snack Time got the berry speaker (`#stReplay`, shown when
  Animal names is on, since that's when it talks); Paint Pals' tool buttons 48 to 56 px. `go()` calls `fadeFx()`:
  the old effects bus fades after 0.15 s and is cut at 0.4 s, new sounds get a fresh bus. New tests/navigation.cjs
  (placement and leaving 21 activities: timers, voice, sounds, animations, animation frames, the faded bus).
- 2026-10-10 R-28 offline readiness (Claude): `OFFLINE` saves files straight into sw.js's cache (`toy-phone-v3`;
  the two names must match, tests/offline-ready.cjs checks): the page, voice.json, sounds and the voice clips of
  each switched-on part (`areaLines()` groups every narrator line by part; Phone adds the animals' voices), four at
  a time, three tries each. The warm-up after the first tap now saves only the switched-on parts (was every
  narrator clip), and only once the service worker is active (no Cache Storage writes in tests or plain copies). Settings → Offline: progress, Try again, Save everything, and "Ready offline" only after every file
  is found in the cache with the service worker installed. Escape now closes Settings from anywhere (focus could
  drop out when a button disabled itself).
- 2026-10-10 R-27 stories and feelings (Claude): Story Time's shelf has two mode buttons ("?" = questions, the
  default; grown-up and child = read together, `mode`, not saved). Reading together, pages are read and wait for
  the grown-up's arrows (`.sa-turns`), each with a written idea (`talk` in `BOOKS`), no questions. Feelings: every
  second page states the friend's own reaction; the help round accepts two kind answers (`rights`, `HELP_FOR` lists),
  "Duck can ask for a hug!" instead of assuming one. New tests/stories-together.cjs.
- 2026-10-10 R-26 learning shortcuts and verification (Claude): Pattern Train's size train asked for "small" every
  time with two big decoys; now two answers (same shape and color, one of each size) and either size can be next.
  Trains are 4 or 5 cars long; the order is AB colors, AB animals, AB sizes, AAB, ABC, each new kind after a
  demonstration train (`demoRound`: whole train, cars hop with notes; "Watch the train!", "A new train! Watch!",
  "Now you! What comes next?"). Sorting's "same size" has two answers (it was the odd one out of three); its two
  cards keep the three-card width (`.sa-sized`) so the drawn shapes still match the picture. The size train's squares
  nearly fill their wagons (`saShape(..., full)`). Xylophone taper made geometric (`.3 * .91 ** i`; the top bars
  were ~3 dB louder on a phone speaker). New test hooks `adventurePlan`, `adventureJump`, `renderMix`, `voiceFile`;
  new tests/learning-rounds.cjs and tests/audio-mix.cjs (modelled; physical listening is still R-04). Follow-up
  (PR #23, after CI showed run-to-run variance): the output got a safety curve after the compressor (`squash()` now
  returns `{in, out}`: linear to 0.85, never past 0.94), since eight quick claps at Loud could peak at 0.99; the
  test's spread limits match the smoke test's (some pads have a random noise layer).
- 2026-10-10 R-25 accessibility and legibility (Claude): the status bar is no longer `aria-hidden` (only its icons);
  the clock is "Parent settings: hold for 3 seconds" (the hold is still the gate); `shield()` makes the screen inert
  behind Settings and the PIN screen (Home stays live, like a phone's button); cancelling the PIN returns focus to
  the clock; the PIN screen announces "2 of 4 digits entered". Digit audit over every screen with numbers: one
  real problem, the photo counter and camera zoom inherited bold and the one-weight 8-bit font was faked bold
  (fixed with `font-weight:400`). White Done/Start/Delete labels (2.4:1 on green) got the ink outline. Reduced
  motion: CSS loops play once, `fly()` makes the JavaScript snack/treat flights instant. New tests/accessibility.cjs.
- 2026-10-10 R-24 story narration and replay (Claude): a story page turns a moment after its line has been heard,
  judged by the sound (`say(text, who, area, then)`: the last clip's end, the phone voice's end, a slow clip waited
  for up to 8 s, a line held for a stopped engine kept for the next tap); the speaker and the picture both re-read
  the current page and the page waits; leaving, Settings and the background stop it, and coming back re-reads the
  page or moves on from an answered round. New tests/story-narration.cjs (CI, Chromium and WebKit).
- 2026-10-09 R-23 consistency pass (Claude): drums and animal piano leveled for a phone speaker through the compressor
  (`renderPad` test hook; smoke checks the spread); Sorting's target on an answer-sized card and a one-shape "same size"
  round; Pattern Train's big-and-small answers at car size; no stretched answer pictures; kitty eats fish, stegosaurus
  ferns; Feelings' unkind choice is `schoolPic('grab')`, not the "wave" hand.
- 2026-10-09 R-22 Story Time shelf (Claude, [PR #18](https://github.com/DeltaSNull/KidPhone/pull/18)): Story Time
  opens on a shelf of covers; Duck's Garden (water pail page), Owl and the Egg, Frog's Rainy Day. Stories are data in
  `BOOKS`, pictures in `STORY_CARDS` (40x32, drawn with `Pix`). Feelings' help pictures: a grown-up holding a child's
  hand, a face blowing a pinwheel (`schoolPic('grownup')`, `schoolPic('blow')`).
- 2026-10-09 R-21 Feelings Friends as stories (Claude, [PR #17](https://github.com/DeltaSNull/KidPhone/pull/17)): a
  two-page story per friend (two per feeling, eight friends), then "How does Owl feel?" with the face hidden until it's
  named. New props in `saProp()`.
- 2026-10-09 R-20 kid-friendly pass (Claude, [PR #16](https://github.com/DeltaSNull/KidPhone/pull/16)):
  Sorting/Pattern Train/Story Time/Feelings rebuilt for pre-readers (pictures, short lines, three shuffled answers,
  varied rounds, stars, auto-advance), Sorting's exact match fixed, picture buttons for call missions, Delivery's
  More, motion replay and the Dino/Paint extras, forgiving card taps, School-only-without-PIN note, this handoff
  condensed. New tests/school-activities.cjs.
- 2026-10-08 R-19 legibility (Codex, [PR #15](https://github.com/DeltaSNull/KidPhone/pull/15)): clear digits
  everywhere via an embedded number font; readable settings text; contact names and short-screen menus.
- 2026-10-07 expansion (Codex, [PR #14](https://github.com/DeltaSNull/KidPhone/pull/14)): Delivery quantity/color/size
  rounds; Ball Trail mazes with a dotted route; Star Flight animal journey; call hello game; Dino Buddies turns; Paint
  Pals prompt and picture shelf; Sorting, Pattern Train, Story Time, Feelings (P4-01 to P4-04).
- 2026-10-06 (Codex): School layouts and play-time preview, R-16 to R-18 ([PR #13](https://github.com/DeltaSNull/KidPhone/pull/13));
  complete contact portraits, R-15 ([#12](https://github.com/DeltaSNull/KidPhone/pull/12)); pretend-camera animals hide
  behind cover, R-14 ([#11](https://github.com/DeltaSNull/KidPhone/pull/11)); centered Call button and stale game
  animations, R-11 to R-13 ([#10](https://github.com/DeltaSNull/KidPhone/pull/10)); sound back after the phone sleeps
  and a toy-style piano duck, R-09/R-10 ([#9](https://github.com/DeltaSNull/KidPhone/pull/9)); natural mallard quack,
  R-08 ([#8](https://github.com/DeltaSNull/KidPhone/pull/8), credited in assets/sounds/CREDITS.md).
- 2026-10-05 (Codex): question replay, take-one-back and photo browsing, R-05 to R-07 ([#7](https://github.com/DeltaSNull/KidPhone/pull/7));
  scroll-safe settings with shortcuts and keyboard support, R-01 to R-03 ([#6](https://github.com/DeltaSNull/KidPhone/pull/6));
  optional PIN and the nine-stop Delivery route, P1-14/P3-06 ([#5](https://github.com/DeltaSNull/KidPhone/pull/5));
  two-axis rolling ball and Star Flight stages, G-05/G-06 ([#4](https://github.com/DeltaSNull/KidPhone/pull/4)).
- 2026-10-05 motion games (Codex, then Claude, [PR #3](https://github.com/DeltaSNull/KidPhone/pull/3)): Ball Trail and
  Star Flight, the *Tilt games* setting, no permission prompts in front of the kids. Same day (Claude, on main): Letter
  Path by letter name, Delivery without "on the box", clear PIN digits, parent-test reload fix.
- 2026-10-04 (Claude, on main): Dino Picnic and Animal Delivery (P3-04, P3-06); play time, School sounds and Phase 2
  without tracking (P1-08, P1-09, P2-10, P2-11, P2-13); counting games. (Codex, [PR #2](https://github.com/DeltaSNull/KidPhone/pull/2)):
  parent PIN, School only, Custom, access enforcement (P1-01 to P1-07, P1-13, T-05).
