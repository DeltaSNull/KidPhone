# Model handoff

Read SCHOOL_ROADMAP.md first, then AGENTS.md. Before changing code: fetch main, check open PRs and branches, and claim
the work under *Active batch*. Keep this file short: what's true now, the owner's decisions, how things are built, and
what's open. Each batch's full story lives in its PR and commit messages; the history at the end links them. (Condensed
on 2026-10-09 from a 6,400-word log; the old text is in git history.) Older batch entries and history are in
[docs/archive/handoff-history.md](docs/archive/handoff-history.md) and finished roadmap items in
[docs/archive/roadmap-done.md](docs/archive/roadmap-done.md) (moved 2026-12-11): read them only when a task needs the past.

## Active batch

- **R-57 Fixes from the 2026-12-11 review** (Claude, 2026-12-11, `claude/admiring-mendel-ffweeh`, [PR #51](https://github.com/DeltaSNull/KidPhone/pull/51)).
  An outside review's fix brief, 18 items, one commit each: the wake lock lets go after 3 idle minutes and at the break;
  bad saved data no longer stops the toy; a slow server answers from the cache after 3 s; Pixelify Sans is bundled
  (no Google Fonts call); PIN cooldowns and easy PINs refused; Settings relocks after a minute; the motion listener only
  runs while the camera looks; a failed sound is fetched again; a full phone makes room for a new picture (or says a
  plain "Click!"); the fox head's duplicate key; unused variables; ESLint in CI; this archive; browsers cached in every CI
  job. Item 16's Playwright upgrade (1.65.1 on ubuntu-26.04) followed in [PR #52](https://github.com/DeltaSNull/KidPhone/pull/52), with a
  sound fix it found (see Tests and CI). **Three items wait for the owner** (no change made): a PIN on by default (7), the commit email (17)
  and the 29 MB voice download (18). Story-narration's slow-clip check had a timing race (fixed; see History).

- **R-58 ABC Caterpillar and a red snake** (Claude, 2026-12-15, `claude/admiring-mendel-ffweeh`, [PR #55](https://github.com/DeltaSNull/KidPhone/pull/55)).
  Owner: "create a new app centered around the abcs. Also, add a red snake to the app where the animals request simple
  foods". A School card after ABC Snack for the alphabet's order (the one letters skill nothing practised): feed the
  caterpillar the next letter's leaf; each ABC-song line (A-G, H-K, L-P, Q-V, W-Z) ends in its tune and a butterfly.
  Snack Time's garden has a red snake that wants an egg (and hisses). Family check stays R-04.

- **R-59 Goodnight Barn** (Claude, 2026-12-17, `claude/admiring-mendel-ffweeh`). Owner: "Create a unique new game and
  publish fully". A Games card after Firefly Festival: four friends in a red barn's windows; the narrator asks "Put the
  cow to bed!", the right window gets a yawn, a blanket and the light out ("Goodnight, cow!"); a wrong one a soft
  uh-uh and the ask again, a glow after two; a sleeping friend only says shh. All asleep: stars, a lullaby, then the
  sun ("Tap the sun to wake up!") brings "Good morning, everyone!" and the next night's friends (farm, pets, forest).
  `GoodnightBarn` (before `CookieShop`), screen `#goodnight`, card `g-night`, BG `goodnight`; `epoch` cancels anything
  from a night that was left; registered with `QUIET`; stores nothing. Hook `__toyPhone.goodnight()`. Test
  tests/goodnight-barn.cjs (portrait, landscape with Reduce Motion, short phone), 32 new narrator clips. Family check
  pending (does a toddler get the name-to-window ask; is the night long enough?).
- **R-60 Bath Time** (Claude, 2026-12-19, `claude/admiring-mendel-ffweeh`). Owner: "My oldest son requested a bath time
  specific app". A Games card after Firefly Festival (before Goodnight Barn: the bath comes before bed). The whole bath,
  one step at a time, the next thing to use glowing: three turns of the faucet fill the tub, three squirts of bubbles,
  "In you go, Bear!", then four of "Wash the ears/nose/hands/tummy/toes!" (a wrong part: "That's the nose!" and the ask
  again, a glow after two; the right one gets suds), toy time (duck, boat, whale), two pours from the cup rinse, the
  plug drains, the towel, "All clean! Bath time is done!", and the next friend (bear, panda, koala). `BathTime` (before
  `GoodnightBarn`), screen `#bathtime`, card `g-bath`, BG `bath`; the room is one box (`--rw`) with everything placed in
  % of it, so a % padding there is of the room's width (the next-friend disc once drew empty). The body-part zones are
  transparent buttons over the friend (only live while washing; a hinted one shows a glow spot). `epoch` cancels a bath
  that was left; coming back starts that friend's bath over. Registered with `QUIET`; stores nothing. Hook
  `__toyPhone.bath()`. Test tests/bath-time.cjs (portrait, landscape with Reduce Motion, short phone), 24 new narrator
  clips. Family check pending (can the youngest find hands vs tummy; is the routine too long?).

- **R-61 Ta-Da Safari** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`). Owner: a brand-new app in the spirit of
  Snack Time, "a little more challenging", with a big variety of animals and foods, each with its sound, to show to the
  family. The first Games card: a balloon flies to one of six places (shuffled); one of its five animals hides in one of three spots
  and calls; found, fed, it does its trick and stays until the arrow; then "Who made that sound?" twice and a show.
  Thirty new animals (48x48, each with a second drawing for its trick), thirty foods, six backgrounds (`BG.tada(place)`),
  thirty synthesized calls in `FX` under the animals' own names, five replaced by Commons recordings (peacock, wolf,
  rooster, woodpecker, rattlesnake). `TaDa` (before `BathTime`), art `tdPic(k, trick)` and `tdFood(k)`, screen
  `#tadasafari`, classes and ids `tds-`/`#tds...` (`.td-` is Today's Adventure), card `g-tada`. Difficulty by how many were
  fed this visit (`level()`): three foods, three, four, four, then memory, two foods, four in turn. The tray under the scene
  is one place for whatever comes next: who was met here (and ? for the rest), the foods, the arrow, or the speaker.
  `speak()` waits for a long call to end before talking (`say()` alone waits at most 1.5 s). `epoch` cancels anything from
  a moment that was left. Registered with `QUIET`; stores nothing (the book's stars are in memory). Hooks
  `__toyPhone.tada()` and `tadaFed(n)` (as if n were fed). Test tests/tada-safari.cjs (a whole place in portrait,
  landscape with Reduce Motion, a short phone; `VIEW=390` runs one), 205 new narrator clips. To add an animal: a row in
  `ALL`, a drawing, a food, an `FX` sound with its `FX_TRIM`, then `make_voices.py`. Real donkey, dolphin and polar bear
  recordings (CC0) are on Commons; it refused the downloads that evening. Family check pending (is the hiding call
  easy enough to place; do the memory and two-food wishes come too soon?).

- **R-62 Polish review** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`). Owner: the toy says "S-H-H-H" for "shh";
  look over the whole app for things like that. All 3,378 clips transcribed and all 984 words checked against a
  pronunciation dictionary: a real hush for "Shh!", and Dino, Hooray, Use, buddies, tummies, iguana, pterodactyl and a
  dozen more said right (tools/voices/README.md, "Fixed pronunciations"; 90-odd clips re-recorded; the recorder now refuses a
  word it would spell out). Every screen looked at in portrait and sideways, on a usual and a small phone: the clothes list
  was squashed sideways (Weather Wardrobe), 123 Zoo's buttons covered the counting boxes, ABC Zoo's letter ran into its
  word, Train Tracks' row of trains ran off the bottom, Animal Delivery had sky under its grass and stars on its tree;
  story and demonstration pages sit in the middle sideways; `saShape` circles and triangles have even steps; the sunglasses look like
  sunglasses. Test tests/small-screens.cjs. Wording read through: no changes needed. A listen on a real phone is pending.

- **R-63 Look, don't jump** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`). Owner: the book and the maps invite
  jumping around, but seeing everyone at a glance is a joy, and hiding the buttons took that away. So: a step-by-step game's
  map or picker (Train Tracks, Cookie Shop, Animal Kitchen, Animal Doctor, Weather Wardrobe) is shown again but only for
  looking; games without levels (Ta-Da Safari, Snack Time) show whoever hasn't been met or fed as a shadow, and tapping one goes
  there, one trip at a time, then the game goes on through the rest until nobody is a shadow. In memory only: all shadows
  again when the toy is opened anew. In code: `lookOnly()` (`settings.stages !== 'pick'`), `mapFace(button, open, picture)`
  (the go-on arrow while a map is open), and in each picker `held`: the mode is parked, nothing is cancelled except the
  words and nudges, and `closeMap(true)` puts it back. Ta-Da: `trip`, `hiding(p)`, `complete()`, `page()` (its `solo` visits
  are gone); Snack Time: `full`, `again`, `trip`, `hungry(pl)`, `onward()`. Hook `tadaMeet(keys)`. Tests game-stages,
  tada-safari and snack-time. Match Up's three boards are only pictures of its progress, never buttons. Family check pending.

- **R-64 First Words** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`). Owner: a section of its own, beside Games and
  School, of apps that help with first words. Home icon `words` (`ART.appWords`; the section can be switched off in Custom
  like the others), menu `#wordsList`, screens `#sayit`, `#readygo`, `#morebubbles`, `#peekaboo` (class `fw`), one module
  `FirstWords` (before `GoodnightBarn`). Every round is: model the word, `hear()` (the child's turn: `WAIT` 4.5 s, `.fw-hear` glow, a tap
  ends it), `fun()`. Keep it that way: few words, many repeats, no question, no wrong answer, nothing stored, no microphone,
  and the wait must stay silent. `epoch` cancels a round that was left; `again()` starts it over after Settings or the
  background. Its lines are speaker `t` (the narrator at .76, `areaLines().words`): a one-word clip came out with a stray "uh" in
  front ("uh-ball"), so this speaker has a `lead` sentence that is cut off again (tools/voices/README.md). To add a word: a
  row in `SETS` (fours), then `make_voices.py`. Hook `__toyPhone.words()`. Test tests/first-words.cjs. (The other voices, at normal
  speed, only have a short natural voicing there: checked on eight words.) Open: family check (is the wait long enough; which words to add).
- **R-65 A second look at everything** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`). Owner: a complete review,
  down to new sprites and sounds. Every screen was looked at upright and sideways, opened and mid-play. **Sprites**
  redrawn: the two children on the player buttons (`PIX.kidA/kidB`), turtle, whale, beetle, cricket, dates, yoyo, clover,
  sausage, eucalyptus, fern, the bathtub and its faucet, Wild Tap's nest. **Sounds:** eight more animals are real
  recordings (pig, sheep, goat, bee, turkey, donkey, kookaburra, toucan); each cut was checked with a sound recognizer
  (YAMNet: "Pig .94", "Sheep .97"…) beside the old synthesized one. Tried and turned down: a real fox (a harsh scream),
  a bear (sounds like a cow), jaguar, camel, otter, squirrel, humpback (each unclear in two seconds); those stay
  synthesized. **Looks:** Doctor's, Wardrobe's and My Pet's walls fill the whole screen; Animal Delivery's grass runs
  under everything sideways; Doctor's map has bigger pictures in even rows; four clothes sit two by two; a small photo
  album shows big pictures and an opened photo is as big as fits; Wild Tap's animals are bigger sideways and the sound word no longer covers their faces.
  `make_sounds.py --only a,b` builds just those; add their lines to `sounds.json` and `CREDITS.md` by hand.
- **R-66 A calm Home that fits** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`). Owner: Home was overcrowded and ran
  off the screen on their phone (a 440x956 iPhone, the toy added to the home screen); fold Photos into Camera. **Why it was
  missed:** every test and screenshot gave the toy the whole display, but an installed app loses about 100px to the notch and
  home bar, and Home was sized from the display's height (`vh`). Now `#home` is a size container and `.icons` is sized in
  `cqw`/`cqh`; use those (or the box itself), never `vh`, for anything that must fit. Six icons, two across (three sideways),
  no friend in a spare place. **Photos** has no icon: `#lastShot` in Camera opens it, `#toCam` goes back; it stays a section
  of its own for a parent's Custom choices (Camera off, Photos on: the icon is the album; see `applyAccess`). `fillScreen()`
  (the strip iOS leaves at the bottom) looks again whenever the page's box changes, since the phone can report its status bar
  late; whether the strip is gone needs the owner's eye. A keyboard's focus box no longer shows after a finger (`.by-touch`).
  Test tests/home-screen.cjs: Home at 19 shapes and every screen with the bars taken off; run it for any new screen. **School's scenes:**
  Pattern Train is a steam engine on rails in a meadow (it rolls when the pattern is right), More Snacks a picnic, Sorting and
  Feelings are rooms (`PLACE`, `BG.meadow`, `BG.room`).
- **R-67 Ta-Da Safari grows to fifty** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`). Owner: it was a hit, expand it.
  Four new places of five (bug garden, river, mountains, dinosaur valley: the last uses Snack Time's Dino Land), twenty animals
  with a trick drawing each, twenty foods, twenty calls (the pelican is a recording; the rest are synthesized: Commons was overloaded
  that night. Worth fetching: `2006, Murmeldjur BHW 2006.ogg` for the marmot, a whooper swan, a moose), tricks `leap`, `climb`, `bonk` and bits `web`, `eggs`, `rocks`. A visit begins in
  one of `NEWEST`. From ten fed the wish can be `both`: two foods to remember. The book is a row of five per place (ten across
  sideways); on a short phone it scrolls under a solid border that holds the buttons, so its pages use `tapInScroll`.
  To add a place: `PLACES`, five rows in `ALL`, `BG.tada`, `tdHide`, `tdDraw`, `tdFoodDraw`, `FX`, `FX_TRIM`, `ALIKE`, then the
  voice tool; the narrator's names for four dinosaurs and foods are in make_voices.py's `FIXES`.
- **R-68 No band around the case; a hung download can't stop a publish** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`).
  Behind the notch and the home bar the page (`:root`) shows the case's own top and bottom colors, the ends of `BG.device`'s ramp:
  change them together (tests/home-screen.cjs compares the pixels). R-66's publish was cancelled because one CI machine hung
  while downloading WebKit until its job timed out, with every test green: `tools/ci/install-browser.sh` now gives each try three
  minutes, three times. After a merge, always confirm the deployment itself, not only the checks.
- **R-69 Ball Trail and Star Flight, made new** (Claude, 2026-12-22, `claude/admiring-mendel-ffweeh`). Owner: "Keep it up". A look
  at all 41 screens at the owner's phone shape: these two were the weakest (a small square field, half the screen empty,
  trees floating in the sky, a counter of tiny icons), and silent by default (their lines were in the "Opening apps" voice,
  which is off; now `find`, like the other games). `MotionGames` works in **units**: the field is `W` x `H`, its shorter side
  100, `--u` a unit in px; `measure()` on every start, `refit()` when the phone turns. `MAZES` are written along the long side
  (`a`) and over the short one (`b`), so each suits both ways up; `flips` mirrors them. `state().path` and `.walls` are what
  tests/motion-games.cjs follows: a new maze only needs a path with room (8 units) all the way, the test checks it. The
  animals at the stars come from `TaDa.animals()`. `SF_ART` holds Star Flight's moving sprites (two pictures each);
  `BG.bamboo` is new. The 8/10/12 foods stay (owner's feedback). **All scenes:** `Paper.flat()` lets the sky's last color run
  on under the hills (a thin blue strip used to show in their dips), and Train Tracks' scene fills the screen.

- **R-70 Shark Reef** (Gemini and Codex, 2026-12-26, `codex/shark-reef`, [PR #69](https://github.com/DeltaSNull/KidPhone/pull/69)).
  The twentieth Games card sits between Snack Time and Dino Buddies. In `SharkReef` (`#sharkreef`), hold to swim,
  tap a fish to chase it, steer with arrows or use tilt if already allowed. Rescue twelve friends across four dives.
  Sonar highlights remaining targets. Three taps on the glowing chest start a bubble party and reveal the next dive.
  The Reef Log pauses play. Only Pick any stage allows jumps. No progress storage or new permissions.
  Uses existing recordings in `areaLines().games`. Species-specific narration is optional.
  Chromium checked all four layouts in `tests/shark-reef.cjs` and both opening permission labels on main and this
  branch (Chromium builds 1248 and 1255). See the PR checks for lint, smoke, motion, navigation, Home, small screens
  and WebKit. The [main workflow](https://github.com/DeltaSNull/KidPhone/actions/workflows/deploy-pages.yml)
  gates the Pages release after merge. Physical tilt, sound and family play remain open under R-04, G-04 and T-09.

- **R-71 Turtle Tide and Octo Climb** (Claude, 2026-12-28, `claude/admiring-mendel-ffweeh`). Owner: a truly new sea animal game for
  the 3½-year-old, "sort of challenging but also very engaging", old ideas, pictures and sounds not needed; from five ideas they
  chose these two. Cards after Shark Reef. Both draw on one low-resolution canvas (`seaField`: 3 screen pixels to a cell,
  the short side about 125 cells; `.app.sea` is the bar and the stage), with their small sounds on a bus (`seaSounds`) so the narrator
  doesn't wait for sand and water. **`TurtleTide`** (`#turtletide`): `dug`, `solid` and `wet` are grids of cells; `flood()` runs the sea into
  dug cells a ring at a time, `launch()` sends a nest's turtles along `seek()`'s way through the water. `BEACHES` are written
  along (a) and across (b) the way to the sea, so each works both ways up and mirrored; after adding one, the test digs it.
  Turning the phone carries the digging over (`build(old)`). **`OctoClimb`** (`#octoclimb`): the body hangs from its newest arm on a
  spring (`move`), two arms hold at most and the last solid one never lets go, so there is no falling. `plan()` builds each climb from
  the bell down with every hold in reach (`REACH`); the test measures 240 of them. Hats, holds and the head are `OC_*` art.
  Register: `QUIET`, `lines()`. Nothing stored. Hooks `turtle()`, `turtleJump(i, mirror)`, `turtleWay(nest)`, `octo()`, `octoJump(i)`.
  Family check pending (does a 3-year-old see that the river must join up; is reach by reach fun or fiddly; the sounds by ear).

- **R-72 Puffer Puff, Whale Spout and Crab Castle** (Claude, 2026-12-29, `claude/admiring-mendel-ffweeh`). Owner: more games with
  new mechanics like R-71's; build the other three of the five ideas. Cards after Octo Climb. All three stand on **`seaGame(id, k, o)`**
  (before `PufferPuff`): stage, bar, frames, fingers (a `Map`: held means any finger is down), bits, the wave between levels (`flip()` calls
  `o.next()`, `start()`, `o.greet()`), `party()`, `QUIET`, and turning the phone (`o.build(true)` keeps what's done). A new game on it
  gives `build, tick, paint, down, up, key, first, next, greet, again, idle`. Turtle Tide and Octo Climb came before it and have their own.
  **`PufferPuff`** (`#pufferpuff`, `pp`): `puff()` grows through `SZ` and rests (`rest()`) at each size; `release()` asks the job (pop,
  plug, lift, boing) if it fits. `ppFish(tint, R, look)` draws the fish at every radius 8 to 24. **`WhaleSpout`** (`#whalespout`, `ws`): a rider
  is a spring over the spout (`step`, state 'ride'); how far it may swing is 14 cells plus some for every fall; `SEAS[].wob` 0 can't
  fall. Sides: the rider leaps when near the edge and high enough; clouds: `q.over`, then coming down. **`CrabCastle`** (`#crabcastle`,
  `cc`): `land()` decides stick, slide or splat; `strike()` is the tide (only `tides < 2` takes crooked pieces, |d| over .36 of the width
  below); `knock()` splashes it down. Nothing stored. Hooks `puffer() whale() crab()` and `...Jump(i)`. CI has a **part 6** for the sea games.
  Family check pending (holding and letting go at the right size; is the wobble fun or fiddly; the crab's speed; the sounds by ear).

- **R-73 A tidier menu, Firefly Festival put away, and games made better** (Claude, 2026-12-29, `claude/admiring-mendel-ffweeh`).
  From a cold-eyes review the owner asked for. The owner: put Firefly Festival away for now (too complicated for this age), then go
  ahead with the rest.
  **Menus:** `cardMenu(list, games, sets, face)` builds `GAME_SETS` and `SCHOOL_SETS` as `.gset` panels with a picture heading; a new game
  needs its card in `GAMES` and its id in one set. `fitMenu()` hides empty groups and widens a last card on its own. No player note on the
  cards. **Put away:** `SHELVED` (ids): no card, `appAllowed` says no, its lines are recorded but not saved for offline; its code, art
  and test stay. To bring one back: take it out of `SHELVED`, add its card and its id. **Switches:** Settings, Games, *Choose the
  games*: `access.off` (ids, in `toyphone.access`), at least one game stays on.
  **Keeps its place** while the toy is open, stores nothing: the five sea games, Match Up, Ball Trail, Star Flight (`kept`).
  **Match Up:** `BOARDS` 3, 4, 6, 8 pairs. **Cookie Shop:** bigger tools upright, two rows. **Goodnight Barn:** window, blanket (drag or
  tap), light, with no wait for the voice; other friends answer taps meanwhile. **Bath Time:** hold the faucet, rub with a sponge (or
  about five taps), a different friend each visit. **Dino Buddies:** `STEPS` warm, rock, crack for one or two players.
  **Ball Trail:** `GARDENS` and `dig()` carve a new maze each time; mushrooms push, `field.holes` is a tunnel the maze can't be solved
  without (`field.hop` is where the path jumps). After it the ball ignores a finger still resting on the first hole (`rest`).
  **Star Flight:** the same six animals and 8/10/12 foods, but each moves its own way (`PETS[].mv`, `drive()`) and its food comes its own
  way (`way`, `drift()`). Fixed on the way: cards must be in their list before `tapInScroll` is called, or scrolling opens them.
  **Puffer Puff** (the owner couldn't pop the top bubble): a "Big!" puff ran out of air before it, and a finger resting low sent the fish
  the wrong way. `target()` gives every puff a bubble (the one pointed at, else the nearest) and air enough to reach it.
  Test tests/menus.cjs (CI part 6); most game tests updated. 11 new narrator clips. Family check pending: are the
  tunnel and the monkey's vine easy to get; do rubbing and rocking read without words; is the menu easier to find things in?

- **R-74 Lobster Snip** (Claude, 2026-12-30, `claude/admiring-mendel-ffweeh`). Owner: a lobster game for the sea set, with new things
  to do like the latest ones. Card after Crab Castle, on `seaGame` like R-72's. **`LobsterSnip`** (`#lobstersnip`, `lb`): ropes are chains of
  points (`swing()`, fixed `STEP`; `pull` keeps their length), a baby is the last point. A swipe that crosses a rope, or a tap on it, asks the
  lobster to go there and `cut()`; one swipe takes one rope of a baby (`stroke`), and the bit inside a baby is the baby (a tap makes it swing).
  `LEVELS[].job`: drop, up (bubbles to the boat), pair and sort (two ropes; the one left swings it over a shell), ship and sail (the boat's rope,
  so timing), tri. `goal(b)` is its shell, `best()` the rope to snip now (hint, keys, test). A miss: a bubble takes it back up to new
  ropes. After two, a wrong rope only twangs (`stuck`), and the hand comes sooner. Party: a dancing line (`line`) and streamers.
  Nothing stored. Hooks `lobster()`, `lobsterJump(i)`. 41 new narrator clips. Family check pending (is "which one first?" found by
  trying; is waiting for the boat fun or fiddly; the sounds by ear).

- **R-75 Lantern Fish** (Claude, 2026-12-31, `claude/admiring-mendel-ffweeh`). Owner: another sea game, "beginning to end": built, tested
  and published without stopping for approval. Card after Lobster Snip, on `seaGame`. **`LanternFish`** (`#lanternfish`, `lf`): the scene is
  painted in full light, then `dark()` lays a sheet over it with holes (`lfHole(r)`) where something shines. The light (`lamp`) follows the
  finger, the fish trails it on a spring. `LEVELS[].job`: find, glow, fade (`left` seconds, more after each lapse), big (`rub()` collects
  points of the sprite in `seen`), shy (`pace` is the light's speed; the limit rises with every fright, `away`), ask (`bright` first,
  then `order[turn]`). Light on somebody fills `k0`, which hardly drains, so passing over often enough works too. Nothing stored.
  Hooks `lantern()`, `lanternJump(i)`. Family check pending (is the dark cozy or scary; does "slowly" land; the sounds by ear).

- **R-76 Old MacDonald** (Claude, 2027-01-01, `claude/admiring-mendel-ffweeh`). Owner: an Old MacDonald game where he sells farm animals, "add your
  own twist to make it work"; then, unhappy to have been asked for a go-ahead first: **when the owner asks for a game, build, test and publish it
  without stopping for approval.** First card of "Tap and move", on `seaGame`. **`OldMacDonald`** (`#oldmacdonald`, `om`): the finger leads `dog`, `run(a)`
  moves each animal away from it. For a wanted animal the way bends toward `front()` (the gate) and it slides along fences toward it; `since` (seconds
  since the order) bends it more, so chasing with a finger on the animal gets there as well. `LEVELS[]`: `pen`, `orders` (one truck each, one or two
  animals), `mud`, `pond`, `hay`, `ear` (a note instead of the picture until a miss, a hint or 14 s). `cust.st`: come, here, pay, bye. After the last truck
  `phase` 'soon' is the quiet farm, then `dance()`: `phrase()` plays the traditional tune, eight beats at a time, with a verse for each kind in `choir`
  (kept from level to level while the app is open). `seaGame` takes two new options: `sweep(t)` (the barn doors instead of the wave) and `fit(w, h)`
  (how many screen pixels a game pixel may cover, so short phones see enough field). Nothing stored. Hooks `farm()`, `farmJump(i)`. 52 new narrator
  clips. Family check pending (does "it runs from the dog" land; is the quiet farm funny or sad; the song and the animal sounds by ear).

- **R-77 Megalodon** (Claude, 2027-01-01, `claude/admiring-mendel-ffweeh`). Owner: "a megalodon themed app ... proceed with your best judgement". Last card of
  Sea, on `seaGame`. **`Megalodon`** (`#megalodon`, `md`; the prefix `mg` is Ball Trail's and Star Flight's): `part` goes mouth, time, dig, museum (the
  museum is the `party`). `teeth[]` sit along `arc(u)`, 0 to 4 above and 5 to 8 below; `wiggle(t, dir)` counts a change of direction or a tap, `pull(t)`
  takes it out into `drops[]`; `LEVELS[]`: `wob`, `need` (wiggles), `tug` (pulls), `hide` (nothing wobbles until it's touched), `sneeze`, `find` (a silly
  thing in the sand). `turnTime(dist)` winds `age` from 0 to 1, day and night never faster than about one turn in two seconds. `cover` is the sand:
  a picture that is rubbed out and squares of 4 that say what is open. `jaw` (a Set of tooth numbers) is kept while the app is open. `jaws(t)` is the
  bite between levels. Nothing stored. Hooks `meg()`, `megJump(i)`. 57 new narrator clips. Family check pending (does "wiggle" land; does he see
  that the fossil is the same tooth; is the sneeze funny or scary; the sounds by ear). Also: the first full run after publishing (R-76's) had one red
  check, Play Together's picture "94x94": the test measured while the screen was still zooming in; it waits for that now.

- Next candidates, in order: real recordings for the marmot, swan and grasshopper (R-67) when Commons lets us; physical checks with the family (R-04, G-04, T-09: VoiceOver, flight mode, listening,
  the corner Games button with a toddler), with Today's Adventure (R-52) and Play Together (R-53, R-54) in the trial.
  Sound Safari (P3-05) waits on T-04. Without the family, from the curriculum map's gaps (R-55): numerals as a game
  of their own, behind/in front in Animal Delivery, two-step directions away from the phone; ask the owner first.

## Owner's decisions in effect

- **Progress tracking is on hold** while the family tests: no profiles, skill records, Together attribution, migration
  or dashboard (P1-10 to P1-12, P2-01 to P2-09, P4-06 to P4-08, T-02, T-06). Store nothing about a child.
- **Letter sounds stay out of the lessons** until the owner says they sound right (T-04). Letter Path and ABC Snack ask
  by letter name only ("Which one starts with A?", "Puppy wants an S!"); the 26 sounds play only on the parent page.
- **Animal Delivery has no "on the box"** (on and in both looked like on top of the open box).
- **Numbers use the clear 8-bit digits everywhere** (Pixelify's 5 looked like S, 2 like 8): the display font routes
  every digit to an embedded Press Start 2P face, so nothing extra is needed for new numbers (R-19).
- **Parent PIN is optional, off by default** (P1-14). Restrictions work without it; Settings says a child can learn the
  clock hold when School only or Custom is on without a PIN.
- **Feelings Friends must not show the feeling before it's asked** (it became a matching game): a short story first,
  the face only after the answer (R-21).
- **Star Flight's long animal-food journey came from the owner's feedback** (PR #4: 8/10/12 foods per animal, six
  animals). Don't shorten it without asking; family testing (G-04) decides.
- **Firefly Festival is put away** (2026-12-29: too complicated for this age). Don't bring it back without asking (R-73).
- **Standing approval:** the owner allows publishing, merging and deploying changes that pass CI ("Always allow",
  "Proceed with what's necessary to make the changes live"). Ask before anything that would lose data or history.
- **Publish first, check after** (owner, 2027-01-01: yes, "as long as we don't end up with a backlog"). Play-test the change
  and run its own tests locally, merge, and it goes live after Lint (about a minute). The full run on main then tests what is
  live. **No backlog:** watch that run to its end and fix what it finds before the next release. A new push to main cancels
  the run before it, so wait for it unless the fix is urgent; cancel a merged PR's leftover run (it tests the same code).
- **Never:** a real call (`tel:` links), `alert()`/`confirm()`, the family's clips or photos in the repo, copies of
  Apple's iOS screens, icons or branding. Leave the old DeltaSNull/Claude repo alone.

## How it's built (what to keep consistent)

- One `index.html` (no build step) plus `assets/`, `sw.js` (offline) and `tests/`. Each app is a module with
  `enter`/`leave` called from `enterApp`/`leaveApp`, and `go()` navigates (it clears `later()` timers and the voice).
  Games: `WildTap`, `MatchUp`, `SplishSplash`, `HideSeek`, `Tracks` (Train Tracks), `CookieShop`, `Kitchen` (Animal Kitchen), `Doctor` (Animal Doctor), `Wardrobe` (Weather Wardrobe), `MyPet`, `SnackTime`, `SharkReef`, `TurtleTide`, `OctoClimb`, `PufferPuff`, `WhaleSpout`, `CrabCastle`, `LobsterSnip`, `LanternFish`, `Megalodon`, `OldMacDonald`, `DinoBuddies`, `PaintPals`, `MotionGames` (Ball Trail, Star Flight). School: `AbcZoo`,
  `NumZoo`, `LetterPath`, `AbcSnack`, `Caterpillar` (ABC Caterpillar), `NumSnack`, `DinoPicnic`, `Delivery`, `SchoolAdventures` (Sorting Station,
  Pattern Train, Story Time, Feelings Friends). Parent side: `ACCESS_GROUP`/`appAllowed` (a new app must be listed or it
  is blocked), settings, `PLAY` (play time). Test hooks are on `window.__toyPhone` (e.g. `adventure()`,
  `motionGames()`, `delivery()`, `dinos()`, `voiceMissing()`).
- **The kids can't read.** On their screens: pictures and short spoken lines (about ten words at most), picture buttons
  in the pixel frames (`--fr`) or discs (`--disc`), the berry speaker to hear it again, stars for progress, a gentle
  "uh-uh" plus a hint for a wrong answer and a glow after two, no timers and nothing to lose. Words are for the
  grown-up only (settings, the small "Together:" idea on School end screens).
- **Taps:** kid controls answer on touch-down (`tap()`); lists and cards use `tapInScroll()` (acts on lift; a scroll
  cancels it; a toddler may slide 36px, settings only 14px).
- **Look:** painted backgrounds come from `BG` painters registered in `BGS` (a section created later must register
  itself with `bgFor`/`bgWatch`); frames and discs are CSS variables; pixel sprites are `ART.*`, `schoolPic()` and
  `pixelPicture()`.
- **Voice:** every spoken line is listed by its module's `lines()` and recorded with Kokoro:
  `python3 tools/voices/make_voices.py --model kokoro-fp32.onnx --voices voices.npz` (see tools/voices/README.md; it
  records only what's new and prunes unused clips). Then `window.__toyPhone.voiceMissing()` must be empty. Voice areas
  `school` and `find` always speak; the others follow Settings ("Opening apps" is off by default).
- **Play Together:** `PlayTogether` (after `Today`), screen `#playtogether`, last in `SCHOOL`. Pages are data:
  `NAMES` and `COPY` (art, ask, tap line, sound, idea) plus the five special pages (in/out, one/more, turns, open,
  match), drawn by `draw()` and shuffled so a name and something else alternate. The picture's element gets the class
  `pt-<kind>`, so inner parts need other names (`.pt-pair`, not `.pt-match`). It has no `QUIET` entry on purpose (the grown-up
  leads), and a tap is ignored until its word has started (`say` waits for the sound before it).
- **My Pet:** `MyPet` (after `Wardrobe`), screen `#mypet`, card `g-pet` after Weather Wardrobe. `PETS` (animal, name,
  food, sound, mouth pixel) and four needs; `want(k)` shows the thought bubble, `start(k)` sets up the bowl (in
  `#mpFront`, in front of the pet, so the pet never hides a bite), tub, ball or bed, and `done(k, line)` says its own
  line and then, through `say`'s callback, "loves you" if it was the wish. Only one next wish is ever pending
  (`nextIn`), and it comes when `settled()`: not asleep or mid-animation, and a bowl or ball left untouched for 6 s
  doesn't block it (a toddler chaos run found the pet going quiet for good otherwise); `stop()` tidies everything and bumps `round` so a bite still flying from before doesn't count. It stores
  only `toyphone.pet` = `{a}`; there is deliberately no decay, sadness or score (the owner asked for a pet to care for,
  not a test). Registered with `QUIET` (a wish waits). Hooks `__toyPhone.pet()`, `petWish(k)`.
- **ABC Caterpillar:** `Caterpillar` (before `NumSnack`), screen `#caterpillar`, card `g-cat` after ABC Snack. `LINES`
  are the song's five lines; `start(i, hello)` → `next()` (the leaves from `deal()`) → `pick()` → `grow()` → at the
  line's end `song()` (notes from `ABC_SONG`, shared with ABC Zoo) → `butterfly()` → the next line not yet flown, or
  `finish()`. Each step that follows a line goes through `after(text, ms, fn)` (the voice's callback plus a backstop),
  and `epoch` cancels anything left over from a line that was left or jumped from. The first question waits for the
  hello (`intro`): `say` holds a line until the footsteps end, so asking at once cut the hello off unheard. `fit()`
  sizes the parts from layout sizes (the screen's zoom-in doesn't change them). Stores nothing. Registered with
  `QUIET`. Hooks `__toyPhone.caterpillar()`, `caterpillarJump(i)`.
- **Today's Adventure:** `Today` (before `AbcSnack`), screen `#today`, first in `SCHOOL`. A stop's game counts only
  when the path opened it (`Today.on(app)`); its win point calls `Today.done(app, ms)`, which goes back to the path
  (ABC Snack, 123 Snack, Dino Picnic after three fed; Delivery's `total()` is 3; Sorting/Pattern Train's rounds go
  through `Today.trim`). `returnToActivityMenu` sends a stop's School button to the path (`Today.owns`), and
  `enterApp` calls `Today.follow(name)`, which ends the adventure when the child leaves School. A new stop game needs
  those two calls and a line in `KINDS`/`NAME`/`DO`. Test hooks `today()`, `todayPlan(plan, doFor)`, `todayDone(app)`.
- **Game stages:** `settings.stages` is `'step'` (default) or `'pick'`; `renderStages()` puts `step-only` on `<html>`,
  and one CSS rule hides the controls that only skip ahead (`#adChallenge, #ffLevels, #cpLevels`). Maps and pickers stay,
  for looking: `lookOnly()` parks the game while one is open (R-63). A new game with a map or stage picker does the same (`held`), and makes sure step by
  step still reaches every stage by itself (Firefly's `last()` does this for its switch puzzles).
- **Settings tabs:** five `.spane` panels (`settingsAccess`, `settingsSound`, `settingsCamera`, `settingsSchool` for the
  Games tab, `settingsTools` for More), shown by `showTab(id)` from the `[data-settings-jump]` tabs; it reopens on
  `settingsTab`. A new row goes in the panel it belongs to; a folding part uses `.sfold` with an `aria-controls` button
  (Letter Path's `foldPath`). No volume setting: `TOY_VOL` is 1 and the phone's buttons do the rest.
- **Quiet reminder:** an activity that waits for an answer registers `QUIET.when(app, waiting, speakerButton)`; after
  15 s with no trusted touch and no voice it presses the speaker (twice at most until a touch; never behind Settings,
  the PIN, the getting-ready card, a call or the break). Kitchen, Doctor and Wardrobe have their own `nudge()` and aren't
  registered. Test hooks `__toyPhone.quiet()`, `quietAfter(ms)`.
- **Waiting on the voice:** anything that moves on after a line uses `say(text, who, area, then)` (then runs when the
  voice has really finished; hush cancels it), not a guess from `lineMs`. Leaving goes through `go()`, which clears
  `later()` timers, hushes and fades the screen's sounds (`fadeFx`).
- **Controls:** School games have the School button (`.sc-back`), regular games the Games button (`.game-back`), both
  the grid picture top left (tool row in two-player games); an arrow steps back one level; the berry speaker
  (`.lesson-replay`) repeats a spoken goal.
- **Offline:** `OFFLINE` saves into sw.js's cache by name (`toy-phone-v3`); renaming the cache in sw.js means renaming
  it in index.html too (tests/offline-ready.cjs checks), and deletes every voice a family saved: don't, unless they must
  go. New narrator lines belong in the right part of `areaLines()`. sw.js answers from the network, or from the cache
  after `WAIT` (3 s) or on an error; voice clips come from the cache first; only complete same-site answers are kept.
- **Saved data:** read objects and lists with `store.obj(k)` / `store.list(k)` (a wrong shape comes back empty) and
  check each field; start-up runs each loader in its own try, so one bad value can't stop the toy (R-57).
- **Display font:** Pixelify Sans 500/700 (latin) is embedded between `BEGIN/END BUNDLED DISPLAY FONT`;
  `node tools/embed-display-font.cjs` rebuilds it from @fontsource. The toy fetches nothing from other sites.
- **Grown-up timers:** the screen wake lock is taken on a touch and let go after `WAKE_IDLE` (3 min) without one and at
  the break; Settings closes after `SETTINGS_IDLE` (1 min) without a touch, unless an offline save is running. A wrong
  PIN three times closes the gate; every fifth miss waits 30 s, then 2 min, then 10 min (in `access`, capped on load).
- **Motion:** only a grown-up's tap asks Safari (the getting-ready card, *Move the phone*, *Tilt and touch*, Done);
  games never call `requestPermission`.

## Tests and CI

- CI (`.github/workflows/deploy-pages.yml`) runs the smoke test in portrait, landscape and short-Safari layouts, the
  WebKit iPhone smoke, and two Pages/offline jobs (Chromium and WebKit) that also run: text-legibility,
  parent-controls, break-preview, motion-games, school-activities, delivery-expanded, social-play, social-lifecycle,
  refinement, play-refinement, audio-return, phone-game-review, camera-peek and delivery, plus (R-24 to R-29)
  story-narration, accessibility, learning-rounds, audio-mix, stories-together, offline-ready and navigation (and
  later suites such as robustness, my-pet and caterpillar: the workflow file is the list). Main
  deploys only when all pass. audio-mix is a model of a phone speaker, not a listening test.
- 2026-12-08: the runner's Ubuntu package mirror timed out on every package, so `playwright install --with-deps webkit`
  took 51 minutes and longer and the WebKit jobs hit their limits before any test ran. Each job now sets apt's timeout to
  8 s before installing a browser (`99-quick-mirror`), so it moves on to the next mirror quickly.
- Settings tests: a control is only tappable on its tab, so tests open the tab first (smoke's `center`/`tapAll`
  helpers, parent-controls' and refinement's `tap` do it for every Settings control, the letters fold too). A test that
  jumps with a map or picker needs `stages:'pick'` in its settings.
- Test settings: newer Chromium (153 here) has `DeviceOrientationEvent.requestPermission` like Safari, so with tilt games
  or the moving pretend camera on (the defaults) the getting-ready card covers the toy. Suites set `tilt:'off'` and
  `look:'drag'` (or dismiss the card, as smoke and pages do). CI's Chromium doesn't have it yet. Settings values are
  checked on load: an unknown one (camera-peek and phone-game-review had `tilt:'touch'`) becomes the default.
- Deploy: on 2026-12-09 `deploy-pages` found no `github-pages` artifact a moment after the upload (GitHub's listing
  lagging). Re-running that failed job can't help: the first attempt's artifact stays, and `deploy-pages` refuses two
  ("Multiple artifacts named github-pages"). Start a fresh run instead: the next merge to main, or `workflow_dispatch`.
- pages.cjs: WebKit has closed during the second device's camera check (three deploys blocked); a browser exit now runs
  that device's checks again once in a fresh browser (2026-12-09).
- retry-crash.cjs (R-51): every browser test in the workflow is `node tests/retry-crash.cjs tests/<file>.cjs [--webkit]`.
  If the file fails, its output names an engine crash ("Target crashed", "Page crashed", "Target page, context or
  browser has been closed", "Browser has been closed", "browser has disconnected") and no check failed before it (no
  AssertionError, "FAIL" line or "check(s) failed"), the whole file runs once more. A failed check, any other error or
  a second crash still fails the step. Add new suites to the workflow the same way.
- The jobs run on `ubuntu-26.04` with Playwright 1.65.1 (Chromium 159, WebKit 27.2; PR #52, 2026-12-11). Before that,
  `ubuntu-24.04` and 1.56.1, which has no browsers for 26.04: when `ubuntu-latest` became 26.04 on 2026-11-21 every job
  failed in setup. The runner is named, not `ubuntu-latest`, so a new image can't break CI unannounced: move the runner
  and Playwright up together. Every browser job caches `~/.cache/ms-playwright` by OS, engine and package-lock.json.
- What the upgrade showed: motion-games measured Ball Trail's field during the screen's opening zoom (a CSS animation,
  on real time, not the test clock), so it now waits for `appIn` to finish. WebKit 27 starts a new AudioContext a
  moment after it's built, so a tap's click (a few ms after its touchend) read the engine just built as stuck and built
  a second; `wakeAudio` now counts an engine as stuck only at a touch 400 ms or more after its resume was tried.
  audio-return prints the engine's timeline when that check fails. WebKit 27 also starts a screen's own entrance (Animal
  Doctor's patient sliding in from the left) only after appIn, so navigation now waits for a screen's finite
  animations before checking that the Games button is clear, and names what it covers if it isn't; headless WebKit 27 can go
  over a second without drawing a frame (hide-seek's peek: one frame as it began, the next 1.4 s later, after it), so
  its animations seem to start late and a moving thing is rarely seen mid-way. hide-seek now pauses the peek at its
  middle, measures, and lets it play on. A test that measures something moving should seek or pause the animation, or
  wait for `finished`; not a fixed wait, and not `polling:'raf'` in WebKit. The same goes for a tap: today-adventure's
  `touch` now waits for `appIn` before measuring, because its delivery taps came 17-50 ms into Animal Delivery's zoom, and
  on main's first 1.65.1 run (Chromium) a spot measured that early was bare ground when the finger landed, so nothing
  was delivered and the test timed out (it also prints Delivery's state if a delivery never comes). delivery-expanded
  checked button sizes right after opening the screen, and WebKit was still mid-zoom (28-36 px, not 44): it waits too.
  To try a test against a late zoom in Chromium, pause each `appIn` at its `animationstart` and play it 0.5 s later
  (an init script); that reproduced delivery-expanded's failure, and the size-checking tests otherwise passed. Chromium 159 can be fetched from Chrome for Testing
  (storage.googleapis.com) and run with `executablePath`; WebKit only in CI.
- The Pages/offline suites run in six parts per engine side by side (`matrix.part`; about 18 minutes of WebKit tests
  each; two parts until 2026-12-22, which had grown to 45 minutes), with Playwright's browsers cached. On 2026-11-24 installing WebKit took 24 and 29 minutes in that job (a minute
  in the WebKit smoke job beside it) and ran the single 50-to-75-minute job out of time. A new suite goes in the lightest part.
- WebKit can't run in either model's container; CI is the WebKit check. Run the focused suites you touch plus the
  smoke test locally before pushing.
- Tests should tap the way kids do (`page.touchscreen.tap`), not only keyboard Enter or synthetic clicks.
- WebKit in CI has hung waiting for a reload's "load" event right after parent-controls' background/foreground check
  (runs #76 and #87, twice each). That test now taps once after coming back (rebuilding the parked sound) and its
  reloads wait for the page to commit and the toy to be ready; a late "load" is logged. Not reproducible here.
  WebKit's browser also died once in camera-peek's third layout (heavy pixel checks in one shared browser); each
  layout now gets its own browser.

## Open, not done

- Physical checks: real iPhone (Safari and home screen, Guided Access, sound after sleep, tilt grip) and a family
  playtest of the newer games (R-04, G-04, T-09). Nothing in the browser tests proves a child can use it.
- Much of the newer code is packed into long single lines; reformat a module when you next change it (T-01 also wants
  gradual extraction).

## History (newest first)

- 2026-12-15 R-58 ABC Caterpillar and a red snake (Claude; owner request; [PR #55](https://github.com/DeltaSNull/KidPhone/pull/55)):
  `Caterpillar` module, `#caterpillar` screen, `g-cat` card, the `cphead`/`cpseg`/`cpleaf`/`caterpillar` pictures;
  ABC Zoo's song notes moved to a shared `ABC_SONG`. Snack Time's garden gains `snake` (egg, `FX.hiss`, trimmed to the
  other calls' loudness), so 55 animals; it also reaches Train Tracks, Cookie Shop and More Snacks. 36 narrator lines
  recorded. New tests/caterpillar.cjs (CI part 1, both engines): the whole alphabet in portrait and in landscape step by
  step, a short phone, wrong leaves and the glow, jumps, leaving mid-bite, layout, nothing stored. It found the
  hello being cut off unheard (fixed above). snack-time and smoke count the snake and its hiss.
  Main's run then failed smoke's piano spread check, unrelated to R-58: the lion key (ROAR!) is random noise, -25.7 to
  -26.8 dB from run to run against a 5.5 dB limit; it is now 1.5 dB louder ([PR #56](https://github.com/DeltaSNull/KidPhone/pull/56)).
  Then (PR #57): on a short phone (375x667) the end's parade slid under the line buttons (the end panel centered its
  content with only 84px kept clear); it keeps 144px now, and the test plays the whole alphabet there too. quiet-reminder
  covers the caterpillar ("What comes after A?" again after a quiet while). Little letters checked by eye in both layouts.
  ABC Zoo on a small phone turned sideways (667x375): its big/little button sat under the School button (the tiles took
  their size from the height alone); the tiles now also shrink with the width, never under 44px. caterpillar.cjs checks
  ABC Zoo, ABC Snack and the caterpillar at that size. (Letter Path there: 55px stones, 9px apart; fine.)
- 2026-12-11 R-57 review fixes (Claude; [PR #51](https://github.com/DeltaSNull/KidPhone/pull/51)): items 1-6 and 8-16 of
  the fix brief, one commit each (16 only in part: the browser cache; the Playwright upgrade follows). New tests/robustness.cjs (wake lock, bad saved data, Settings relock, motion
  listener, a sound that fails once, the bundled font with every other site blocked; CI part 2, both engines);
  offline-ready (a 20 s server still opens in under 5 s), parent-controls (easy PINs, cooldowns),
  photo-call-lifecycle (full storage; now in WebKit too), text-legibility and accessibility (reference font injected,
  not fetched). `npm run lint` (tools/lint.cjs, eslint.config.cjs) and a Lint job. story-narration's slow-clip check
  counted a sample of the page left just before (WebKit, once on main too); it now reads only the book's own samples.
  In Playwright's WebKit on Linux the fake camera can't start (live captures stay Chromium-only) and the private
  session's photo database refuses picture files, so photo-call-lifecycle swaps in an in-memory store there and bounds
  each step. train-tracks waits for each tap to turn its piece (a slow runner dropped taps inside the mash guard).
  Local runs in Chromium; WebKit only in CI. Item 16's upgrade then came in [PR #52](https://github.com/DeltaSNull/KidPhone/pull/52):
  Playwright 1.65.1 on ubuntu-26.04, motion-games waits for the opening zoom, and one sound engine per tap back from
  the background (WebKit 27.2 built two; reproduced in Chromium with an engine that reads "suspended" for 30 ms), and
  navigation waits for Animal Doctor's patient to finish sliding in before measuring (WebKit 27.2 caught it mid-slide).
  Main's first run after it failed once in today-adventure (Chromium part 2), so Pages kept PR #51's build: the test
  tapped Animal Delivery's spot during the screen's zoom and missed. Its `touch` now waits for the zoom ([PR #53](https://github.com/DeltaSNull/KidPhone/pull/53)).
  Main's run for that then failed once in delivery-expanded (WebKit part 1: sizes measured mid-zoom); it waits for the zoom now.

- 2026-12-10 R-56 My Pet (Claude; owner request): `MyPet` module after `Wardrobe`, `#mypet` screen, `g-pet` card;
  34 narrator lines recorded. tests/my-pet.cjs (new; CI part 2) passes in Chromium in both layouts (four runs), and a
  minute of random taps and rubs in each layout gave no page errors and no stuck state;
  smoke, webkit, motion-games and navigation count sixteen games.
- 2026-12-10 R-55 curriculum map (Claude; P4-05): *Curriculum map* section in SCHOOL_ROADMAP.md, checked against the
  README's descriptions of each activity.
- 2026-12-10 R-54 Play Together open/closed and the same (Claude; P3-03): `OPEN`, `MATCH`, `SURPRISES`, `deal()`, a
  `boxShut` picture; 4 narrator lines recorded. tests/play-together.cjs passes in Chromium (both layouts, five runs).
- 2026-12-10 R-53 Play Together (Claude; P3-03): `PlayTogether` module and `#playtogether` screen, last on the School
  menu; 30 narrator lines recorded. tests/play-together.cjs passes in Chromium (both layouts).
- 2026-12-09 R-52 Today's Adventure (Claude; P3-01, P3-07, P3-08, I-01): `Today` module and `#today` screen; the card
  leads the School menu; hooks in AbcSnack, NumSnack, DinoPicnic, Delivery and SchoolAdventures; 15 narrator lines
  recorded. tests/today-adventure.cjs passes in Chromium (78 checks, both layouts).
- 2026-12-09 R-51 crash retry in CI (Claude): `tests/retry-crash.cjs` runs a browser test file once more when the engine
  crashed before any check failed; every test step in the workflow uses it. Checked with stand-in files (a crash then a
  pass runs twice and passes; a crash twice, a failed check then a crash, an assertion, another error: each fails at once).
- 2026-12-09 R-50 game stages and Settings tabs (Claude, owner: the skip buttons "defeat the progressive nature" of the games; "a parental setting ... turned off by default"; Settings "more intuitive and condensed ... open different sections like the abcs"; "the volume could be taken away entirely"). `stages` setting with `step-only` CSS; Firefly `last()` keeps lanterns going into switches step by step; Settings markup regrouped into five tab panels (rows unchanged inside, ids kept); `foldPath` for Letter Path's grid; `TOY_VOL` replaces `VOLS[settings.vol]` (and `renderMix`'s third argument is now a gain); new tests/game-stages.cjs.
- 2026-12-09 R-49 whole-toy review (Claude, owner: "a complete review ... really polish the app as a whole"). `QUIET` before `schoolTools` (which registers ABC Snack, 123 Snack and Dino Picnic itself); `QUIET.when` also in Letter Path (`.lp-ear` in a Hear/Find round), Delivery, SchoolAdventures (each activity's `phase === 'ask'`), Wild Tap (Find It), Cookie Shop, Train Tracks and Snack Time (bubble wiggle when its speaker is hidden). Delivery `spotAt(x, y)`: a ring, or the box/table/tree's nearest ring (`OWN`), for taps on `#adWorld` and drops. Hide and Seek `.hs-pal.tap` while it waits to hide. Train Tracks `.ct-station` tappable (bell). `PIX.earInk`. Codex's R-41 commits cherry-picked (e422864, 811d5d5, d85d475, 18e62ff). Tests: quiet-reminder (new; CI part 2), pages (exit retry), seven suites' settings.
- Earlier: [docs/archive/handoff-history.md](docs/archive/handoff-history.md).
