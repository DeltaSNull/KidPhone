# Finished roadmap items

Archived from SCHOOL_ROADMAP.md on 2026-12-11 so each session has less to read before it starts (review item 15).
Nothing here is open: the plan, the open items and the recent change log are in [SCHOOL_ROADMAP.md](../../SCHOOL_ROADMAP.md),
and what's true now is in [HANDOFF.md](../../HANDOFF.md).

## Owner-directed refinements, finished (R-01 to R-57)

R-19, 2026-10-08: owner reports the 24-photo counter resembling 84 and requests a full legibility review. Replace per-counter fixes with automatic clear numerals throughout shared typography, preserve pixel lettering/art, improve small supporting copy, inspect rendered portrait/landscape/short-phone screens and verify offline font availability. Regression/visual evidence and browser CI are recorded in HANDOFF.md and the branch PR.

PR #14's expansion (Delivery quantity/color/size, Ball Trail mazes, Star Flight journey, call hello game, Dino turns, Paint Pals extras, the four School activities) is released; its old "CI/release pending" notes below are superseded. The owner's standing publication/merge approval remains in effect.

- [x] **R-01 — Scroll-safe settings:** changes occur on a stationary finger lift; movement, cancellation or sheet scrolling cancels the change, including dynamic letter and voice controls. Normal child game taps retain their immediate response.

- [x] **R-02 — Settings navigation and keyboard:** Access/Sound/School/Tools shortcuts; reopening starts at the PIN row; keyboard and assistive activation through the shared helpers; selected settings announce their state; Settings focus, Tab wrapping and Escape; keyboard clock hold preserves the three-second threshold.

- [x] **R-03 — Visible controls and background cleanup:** round controls have a paper-button fallback; Delivery replay and restart have explicit colored buttons; background/pagehide cancels unfinished clock holds and narration; delayed prompts cannot restart narration while hidden.

- [x] **R-05 — Clear question replay:** visible, consistent speakers in ABC Snack, 123 Snack and Dino Picnic; replay the current prompt without changing the answer/progress; disabled during busy phases. **Implemented — `codex/play-refinement`; focused Chromium checks passed in three layouts. CI/release tracked in branch PR; existing recordings only.**

- [x] **R-06 — Clear quantity correction:** explicit take-one-back for independent counting; empty/busy state; Help count stays automatic; changed counting modes start an appropriate lesson; Dino snacks stay separated in later rounds. **Implemented — same branch; focused Chromium checks passed in three layouts. Old plate/box gestures retained; CI/release tracked in branch PR.**

- [x] **R-07 — Photo browsing:** position counter, descriptive labels, keyboard browsing/Escape/focus, covered gallery inert, scroll cancellation for inserted thumbnails. **Implemented — same branch; focused Chromium checks passed in three layouts. Existing touch/swipe and storage preserved; CI/release tracked in branch PR.**

- [x] **R-08 — Duck quack correction:** natural-pitch mallard recording and shared duck piano playback; versioned asset and updated source/license credit. **Implemented on `codex/duck-quack`; audio levels measured, browser/CI/release tracked in branch PR. Owner listening remains R-04.**

- [x] **R-09 — Piano duck consistency:** two short, tuned synthesized quacks to match the other animal keys; natural mallard recording preserved elsewhere. **Implemented on `codex/audio-return`; focused browser/CI and release results tracked in branch PR. Owner listening remains R-04.**

- [x] **R-10 — Background audio recovery:** retire stale graph on the next foreground sound/gesture, including running-but-silent and closed engines; preserve recordings/settings, discard hidden requests, cover pagehide/pageshow return. **Implemented on same branch; focused Chromium simulations passed, final validation and release tracked in PR. Physical iPhone output remains R-04.**

- [x] **R-11 — Centered Call button:** fixed icon size prevents an intrinsic grid row from overflowing the framed button. Call activation and image containment/centering verified in Chromium in portrait, landscape and Safari-bars layouts; WebKit and release tracked in the branch PR.

- [x] **R-12 — Cancel stale game animations:** Dino Buddies treats and Paint Pals drops are canceled on leaving, so old callbacks cannot alter hidden or resumed play. Leaving a completed Dino hatch settles its earned baby once and starts a fresh egg. Tests first reproduced each failure, then passed individually in Chromium in three layouts; combined suite, existing smoke, WebKit and release tracked in the branch PR.

- [x] **R-13 — Stable Dino egg wiggle:** the wiggle preserves the egg's −50% centering instead of jumping to zero translation. A browser check samples the actual animation through its duration; it failed before the fix. Final three-layout checks and release are tracked in the branch PR.

- [x] **R-14 — Animals actually hide:** clip pretend-camera animals behind their cover, fully hidden pauses and photographable pop-out pauses, consistent photo detection. **Implemented — `codex/camera-peek`; final focused Chromium checks passed in all three layouts, scene panels inspected. CI/release tracked in batch PR; physical phone timing stays R-04.**

- [x] **R-15 — Complete contact portraits:** keep animal sprites fully visible and crisp inside their badges; reserve circular photo cropping for family photos. Also correct the shared call portrait. **Implemented — `codex/contact-portraits`; one-off Chromium checks/screenshot review in three layouts; existing CI/release tracked in batch PR. Physical phone feedback remains R-04.**

- [x] **R-16 — Number and menu consistency:** same-sized 10 digits/tile in 123 Zoo; 123 Zoo immediately beside ABC Zoo. **Implemented on `codex/school-layout-break-preview`; one-off three-layout measurements and font-correct panels inspected; existing School smoke assertion updated. CI/release tracked in batch PR.**

- [x] **R-17 — Delivery ground:** visible CSS grass for the dynamically created garden layer, so tree/box/table rest on ground each round. **Implemented on same branch; three-layout panels and existing complete Delivery playthrough verified locally. CI/release tracked in batch PR.**

- [x] **R-18 — Parent timeout preview:** Try it speaks the heads-up then shows/speaks the owl break; Home returns to Settings at accessHome/sheet top. Preserve real session and grace, cancel timers on Home/background, retain actual break enforcement. **Implemented — same branch; initial CI exposed lost WebKit touch-return focus (next-frame restoration, final CI pending). Snack Time's existing fixed-delay smoke wait is replaced by bounded next-request/two-choice readiness (I-06/T-08); recording and app behavior unchanged; corrected portrait smoke and three-layout Chromium preview pass locally. Final focused Chromium preview suite passed all three layouts, including count-mode refresh during grace and real timeout enforcement afterward; independent review found no remaining issues. Off-mode recorded playback/layout checks passed. CI/release tracked in batch PR; physical iPhone listening/timing remains R-04.**

- [x] **R-19 — Whole-app text and number legibility:** Shared clear numerals cover plain/dynamic counters, School labels and lesson progress without manual markup; bundled original font/OFL notice keeps numerals available offline. Supporting text and full animal names use open letterforms; Settings explanations, contact names and Dino turn cues are at least 14px. Short-screen Games cards scroll with complete titles/player notes and cancel activation during scroll. Long optional family names wrap with enough row height for separate portraits; scrolling contacts remain individually reachable. **Implemented on `codex/text-legibility`; rendered counter regression failed before the fix, then passed in three Chromium layouts. Complete screenshot audit, browser CI and release are tracked in HANDOFF.md/branch PR. Physical iPhone feedback remains R-04.**

- [x] **R-20 — Kid-friendly pass (Claude, 2026-10-09):** after reviewing PRs #4–#15, the four new School activities were rebuilt for pre-readers (pictures and short spoken lines instead of paragraphs and word buttons; three framed picture answers shuffled each round; rounds varied each play; stars instead of "1 / 6"; automatic next round; hint glow after two misses), Sorting's "exactly the same" match is drawn exactly the same (it had been smaller), and the remaining word buttons for kids became picture discs (call hello game, Delivery's More, motion-game replay, Dino Buddies and Paint Pals extras). Game and School cards accept a slightly sliding toddler tap (settings still need a still finger); School only/Custom without a PIN now says a child can learn the clock hold. **Released with this batch's PR; new tests/school-activities.cjs (real taps, three layouts).**

- [x] **R-21 — Feelings Friends as stories (Claude, 2026-10-09):** owner feedback: with the friend's feeling face already on screen, the question was only a matching game. Now each friend gets a two-page picture story read aloud like Story Time, then "How does Owl feel?" with the friend and a "?" (no face); the face appears after the right answer, and a wrong one hears the story's key line again. Two stories per feeling, eight friends, one story per feeling each play in a new order. **Released with this batch's PR; tests/school-activities.cjs checks the story comes first and the face stays hidden.**

- [x] **R-22 — Story Time shelf, clearer help pictures (Claude, 2026-10-09):** owner feedback: the grown-up (four little faces) and big-breath (arrows) pictures in Feelings Friends weren't intuitive, and Story Time should offer more stories from a second menu. Feelings now shows a grown-up holding a child's hand and a face blowing a pinwheel. Story Time opens on a shelf of covers: *Duck's Garden* (its watering page now shows a water pail), *Owl and the Egg* and *Frog's Rainy Day*; the back arrow and the end screen's book button return to the shelf. Stories are data (`BOOKS`) with their pictures in `STORY_CARDS`, so more can follow. **Released with this batch's PR; tests/school-activities.cjs plays every story in portrait.**

- [x] **R-23 — Consistency pass (Claude, 2026-10-09):** owner feedback: the drum pads' drum and conga were quiet, and Sorting's "same size" didn't match what the kids saw; plus a review of the whole app. Drums: the drum and conga were mostly bass a phone can't play (15-25 dB under the cymbal through the compressor); redesigned to ring in the mids, all six pads now within ~2 dB. The animal piano's low keys (cow, lion, elephant, dog, frog) were ~12 dB under the xylophone; raised to within ~4 dB. Sorting: the target is drawn on an answer-sized card (it had been drawn bigger, so a small shape looked big), and "the same size" shows one shape three times. Pattern Train's big-and-small answers are drawn at the train cars' size. School answer pictures never stretch in non-square cards. Accuracy: the kitty in Snack Time eats fish (not milk; back to milk in R-30 at the family's request), the stegosaurus in Dino Picnic eats ferns like in Snack Time (not strawberries), and Feelings' unkind choice is a hand snatching a teddy (the open hand means "wave hello" in calls). Reviewed and fine: spoken grammar and plurals, animal facts, letter pictures, Delivery placements, counting pairings, layouts in three sizes (no stretched pictures). Left for the owner: a Games-back button (I-06). **Released with this batch's PR; smoke checks pad levels, school-activities checks the sizes.**

- [x] **R-24 — Story narration and replay (Claude, 2026-10-10):** owner review after PR #19: the speaker showed on story pages but did nothing there, and tapping the picture replayed the line without resetting the page-turn timer (a replay could be cut off mid-line; a slow clip too; pages turned in the background). Now a page turns a moment after its line has actually been heard (the voice engine reports the end; a clip that's still loading is waited for, up to 8 s, then the phone voice; audio that fails waits about as long as the line); the speaker and the picture both read the current page again and the page waits for that reading; repeated taps never stack voices; back, Home, Settings and the background stop it, and coming back reads the page again (or moves on from an answered round). **Released with this batch's PR; new tests/story-narration.cjs (replay early and late, mashing, a held-back clip, back, Home, background, an answered round in the background; portrait and landscape) failed six checks on the old build and passes now. Physical iPhone listening remains R-04.**

- [x] **R-25 — Accessibility and legibility review (Claude, 2026-10-10):** the parent-settings clock sat inside an `aria-hidden` status bar while being a focusable button; now the bar is exposed (only its icons are hidden) and the clock is named "Parent settings: hold for 3 seconds" (the three-second hold stays the gate; a quick tap still does nothing). Settings and the PIN screen make the rest of the screen inert (Home stays live like a phone's own button), Tab wraps, Escape closes and returns focus to the clock (cancelling the PIN used to leave focus on a hidden button), and the PIN screen announces how many digits are in. The existing digit correction was audited rather than duplicated: every number on the status clock, keypad and dialed number, call timer, photo counter, PIN keys, Settings values, School and Games menus was rendered and compared with the clear 8-bit digits in three layouts (portrait, landscape, 320 px). One real gap: the photo counter and camera zoom inherited bold, and the one-weight 8-bit font was faked bold (10% of pixels off); fixed. White labels on the green and red buttons (2.4:1) now carry the ink outline the other white labels use. Reduce Motion: looping animations play once instead of flickering, and the JavaScript snack/treat flights are instant. **Released with this batch's PR; new tests/accessibility.cjs (three layouts plus reduced motion). VoiceOver on a real iPhone remains R-04/P2-15.**

- [x] **R-26 — Learning shortcuts and stronger verification (Claude, 2026-10-10):** Pattern Train's big-and-small train always asked for small, with two big decoys, so the answer was simply the odd one out; now it has two answers (the same shape and color, one of each size) and either size can come next. Trains are four or five wagons long, so the "?" lands on different parts of the pattern, and the patterns come gently: a two-wagon pattern in colors, animals and sizes, then two-and-one, then three-wagon, each new kind introduced by a demonstration train whose wagons hop with their own notes ("Watch the train!", "A new train! Watch!"), then "Now you! What comes next?". Sorting's "same size" also has two answers now (it was the odd one out of three), with the answer cards kept at the picture's size. Over 300 generated plays no simple guess (first, last, most common, least common, or the wagon not on the train) is reliably right; a unique least-common wagon is right about half the time, which is the nature of short repeating patterns. Size rounds were measured by the drawn shapes (not their boxes) in 320x568, portrait and landscape and after turning the phone mid-round; this found Sorting's two-answer cards growing wider than the picture at 320 px (fixed) and the train's squares only 8 px wide on a small phone (now drawn to nearly fill each wagon, ~40% bigger). Audio, modelled through the toy's own output at all four volumes: no clipping even with every pad mashed at Loud, drums within 2.5 dB, piano keys within 4.4 dB, the three instruments within 3.3 dB, each volume step louder, the narrator 7.5–11 dB over a cheer; the xylophone's top bars were ~3 dB louder than its bottom ones and are now within 1 dB. **Released with this batch's PR; new tests/learning-rounds.cjs and tests/audio-mix.cjs. Listening on the family's iPhone remains R-04; family testing decides whether the demonstrations help (P4-09).**

- [x] **R-27 — Read-together stories and flexible feelings (Claude, 2026-10-10):** Story Time keeps its question-based play (the default) and adds **read together**, chosen with a picture button on the shelf: each page is read, then waits for a grown-up's arrow (a back arrow too), with replay from the speaker or the picture, a short written idea per page for the grown-up, and no questions. Feelings Friends: where several feelings were plausible (a friend going home, a balloon floating away, a tower knocked down), the second page now says how this friend reacts ("Duck's eyes fill with tears.", "Owl stomps and stomps!", "Cat hides and shakes."), so the feeling is worked out from the friend rather than implied for everyone; the end-screen idea adds that friends can feel different ways about the same thing. "What can help?" now has two kind answers that are both right (asking for a hug, a grown-up, a big breath) and grabbing a toy, which never is; a hug is asked for ("Chick can ask for a hug!"), not assumed. The face still appears only after the feeling is named. **Released with this batch's PR; new tests/stories-together.cjs (two layouts). Family testing decides whether the reactions make the question too easy (P3-09).**

- [x] **R-28 — Offline confidence (Claude, 2026-10-10):** the narrator warm-up fetched every narrator clip and silently ignored failures, and nothing told a parent whether the toy would work offline. Now the first-tap download saves only the parts switched on in App access (School only needs about 1,500 of 2,300 files), each file tried three times, straight into the service worker's cache; Settings → Offline shows progress, how many files failed with **Try again**, **Save everything** for the rest (the animals' own voices included), and says **Ready offline** only after looking up every needed file in the cache and finding the service worker installed. A file missing from the cache or no service worker means "not ready". **Released with this batch's PR; new tests/offline-ready.cjs (failed downloads retried, a deleted file noticed, no service worker, and a network-off reload reading a story from the saved clips in Chromium). A real flight-mode check on the family's iPhone remains R-04/T-09.**

- [x] **R-29 — Standardized navigation (Claude, 2026-10-10):** audited Games and School. School games each had a School button and (where they ask) a speaker; regular games had no way back to the Games menu except Home, Wild Tap used the same grid picture for "back one level", Snack Time's goal could only be heard again by tapping the thought bubble, Paint Pals' tool buttons were 48 px, and a cheer or roar kept ringing into the next screen after leaving. Now every game has a Games button in the same corner and picture as School's (in the tool row for the two-player games, off both play areas), arrows step back one level, Snack Time has the berry speaker when its wish is spoken (Animal names on), the tool buttons are 56 px, and leaving fades the screen's sounds. **Released with this batch's PR; new tests/navigation.cjs (portrait and landscape: placement against play areas and other controls; leaving each of 21 activities leaves no timers, voice, sounds, animations or animation frames). Whether the corner button tempts the toddler is for the family trial (R-04).**

- [x] **R-30 — Snack Time, expanded (Claude, 2026-10-11):** owner: the boy really likes Snack Time, and the cat should go with the milk like before. The kitty wants milk again (R-23's fish was for accuracy; the family's choice wins: it's how cats appear in picture books). Five more animals from the existing pictures: whale and shrimp, sloth and leaf (with its yawn), crab and fish (snapping claws), leopard and meat (growl), owl and fly (hoot): 36 in all. After the first four animals, about one in three asks for **two** of a countable food ("The eagle wants two fish!"): two in the bubble, the first right tap is a bite and "One more!", the second the meal; never two of milk, corn, grass and the like, so the counting is always of separate things. Every tenth animal, the ten fed so far march past in a **picnic parade** to a little tune (with Reduce Motion they stand in a still row); every other fifth keeps the cheer. Found on the way and fixed with R-29: in landscape the first food sat under the new Games button, and in two-player Dino Buddies at 390x664 the tool row sat over the green side (a child's tap there could leave the game; it now sits in the sand strip by the nest). **Released with this batch's PR; new tests/snack-time.cjs (portrait, and landscape with Reduce Motion: milk, the new animals, "two" rounds only for countable foods, parade, leaving mid-parade). Whether "two" is too hard at first is for the family (R-04).**

- [x] **R-31 — More Snacks, a School math game (Claude, 2026-10-31):** owner: one more School game, focused on math for a 3½-year-old. Counting (123 Zoo, 123 Snack), giving a number (Dino Picnic), sorting and patterns were covered; comparing quantities wasn't (P4-05). Two animals, each with a pile of 1–5 of its own snack: "Who has more snacks?" A wrong tap lines the piles up one next to one and the extra snacks glow ("Let's line them up!"): one-to-one matching, so the answer can be seen without counting, which is how children this age first check "more". A right tap gets a star, names who has more and shows the same line-up. One play gets gently harder (a demonstration, then gaps of three, two and one, tidy then scattered piles) and includes a round where the smaller pile is spread out and the bigger one bunched, so area isn't a shortcut; the side of the answer is random. No numbers on screen, nothing recorded about the child. **Released with this batch's PR; new tests/more-snacks.cjs (300 generated plays: never equal, always the larger right, the steps, left/right balance; real taps in three sizes: piles drawn as planned, inside their cards, never touching; the line-up on a miss, the glow on a second miss, the end). Next steps if the family likes it: "Which has fewer?" and "the same" once "more" is easy (P4-09 family trial).**

- [x] **R-32 — Snack Time, the journey (Claude, 2026-10-31):** owner: more animals and snacks, then "build this out as if it's an entire game in itself: a dozen more animals and even more snacks; don't reuse snacks for different animals"; of the shapes offered, the owner chose places to visit. Snack Time is now a picnic journey through seven places (farm, forest, garden, seaside, jungle, savanna, Dino Land), each with its own painted scenery and animals: 54 animals (18 new: bunny, mouse, squirrel, bear, pig, hedgehog, horse, sheep, goat, koala, fox, bee, camel, raccoon, snail, toucan, beaver, a little dragon), each with its own snack (33 new snacks; the shared fish, meat, leaves, shrimp, flies, ferns, grass and carrot became salmon, krill, clam, seaweed, squid, steak, ribs, sausage, ham, lettuce, pinecone, cricket, beetle, hay, sweet potato and others). Eleven new calls, levelled to the others. When a place's animals are all fed: a picnic parade, then a bus to the next place; a map button picks any place, with stars for places finished this visit (nothing saved, per the tracking hold). Offers never pair look-alike snacks. More Snacks borrows the animals with countable snacks. **Released with this batch's PR; tests/snack-time.cjs (54 unique snacks, pictures, calls, lines, the farm to the forest by bus, the map; portrait and landscape with Reduce Motion) and tests/more-snacks.cjs; the smoke test levels every call. Mouth spots, scenery and the map checked in screenshots in both orientations.**

- [x] **R-33 — Match Up, a memory game (Claude, 2026-11-04):** owner: a matching game for the 3½-year-old, the classic flip-two game (two the same stay up, two different turn back), starting 3x3, then 4x4, then 5x5 "for now". A regular game, second in the Games menu. 3x3 and 5x5 have an odd number of cells, so the middle one is a star that's always up (nobody's pair; a tap just twinkles). Animals from a pool of 20 with pictures that look different and calls that sound different, so a pair can be found by ear too; each flip plays the animal's call. Two that don't match stay up about 1.5 s (longer after a long call) and turn back by themselves, or at once when a third card is tapped (no waiting). A match glows and gets praise; the last one: confetti, "Hooray!", and the next board. After 5x5 it deals 5x5 again. Every opening starts at 3x3; nothing saved. Three small board pictures by the Games button show which board it is. Only existing narrator clips are used ("Find the same one!", "Just the same!", "Yes! Just the same!", "Yay!", "Wow!", "Hooray!"), so no new recordings were needed. **New tests/match-up.cjs (portrait, landscape with Reduce Motion, short Safari; all three boards and a second 5x5 with real taps). Whether 5x5 is too long for him is for the family (R-04).**

- [x] **R-34 — Every animal its own call (Claude, 2026-11-04):** owner: his son noticed that several animals make the same noise, like the horse and the zebra. In Snack Time 21 of the 54 animals shared a call with another (horse/zebra; bear/tiger/leopard; beaver/whale/octopus; parrot/toucan; crab/crocodile; eagle/pterodactyl; koala/long neck) or had none (bunny, snail, turtle, panda only got the "yum" jingle). Fourteen new synthesized calls, each from something the animal really does: the zebra barks ("kwa-ha"), the bear huffs and moans, the leopard "saws", the beaver slaps its tail, the whale sings, the octopus bloops, the toucan's bill clatters and it croaks, the crab's claws click, the pterodactyl flaps and caws lower than the eagle, the koala snores, the bunny thumps its feet, the snail slurps, the turtle knocks on its shell, the panda snaps bamboo. Levelled on the phone-speaker model with the others (within ~2 dB). The other games keep their sounds (Wild Tap's zebra still neighs; it has no horse). **tests/snack-time.cjs now checks that no two animals share a call and none is silent; the smoke test levels the new calls. How they sound on the real phone is for the family.**

- [x] **R-35 — Splish Splash, a bath game (Claude, 2026-11-06):** owner: his son asked for "an extra extra extra special game"; a new kind of game for the 3½-year-old, third in the Games menu. An animal walks up to a mud puddle ("Here comes the pig! Tap to jump in the mud!"; the pig always comes first); a tap and it jumps in (if nobody taps, it jumps by itself after a few seconds). Mud lands on it (drawn on the sprite's own 32x32 grid, so it stays pixel art). Rubbing it with a finger turns the mud into foam, with bubbles and squeaks; then "Bubbles! Now rinse them off!", and rubbing again rinses the foam away with water drops (a finger held still keeps the water running and spreading). Once three quarters are done the rest finishes itself. Clean: it shakes off the water, sparkles, makes its own call, gets praise ("Squeaky clean!"), and walks off into a row of five clean friends; the next animal comes. Five clean friends: a bubble party (the friends ride bubbles up the screen; tap to pop), then a new row. A rubber duck by the puddle squeaks when tapped. A hand shows how to rub for the first animal, and "Rub with your finger!" comes after nine quiet seconds. 20 animals, each with its own call. No timer, nothing to lose, nothing saved. New narrator lines recorded with Kokoro (60 clips). **New tests/splish-splash.cjs (portrait, landscape with Reduce Motion, short Safari: a full row of five baths and the party with real taps and rubs). How long a bath feels to him, and whether he finds the rub without the hand, is for the family (R-04).**

- [x] **R-36 — Hide and Seek (Claude, 2026-11-21):** owner: something new to show the 3½-year-old tonight. A new kind of game, fourth in the Games menu: an animal walks in ("Here comes the zebra!"), makes its call, "Watch!", and hides behind one of three bushes; the bushes then swap places slowly and he finds where it went ("Where is the Zebra?"). The first two rounds have no swaps (just remember), then one, two and three; the hiding bush is in the first swap three times in four. A wrong bush rustles (sometimes a butterfly flutters out), "Try again!", and after two misses the right one glows and the animal peeks over it; it also peeks and calls after eight quiet seconds. Right: it pops up with its call, a star, "Yes! You found the Zebra!". Five: "Hooray!"; ten: "Wow! Ten animals! You are a super explorer!", then four bushes. Ten animals (all different in a row of ten, each its own call). Every line is an existing recording (Wild Tap's Find It and Splish Splash), so nothing new was recorded. The swaps use element.animate, since the Reduce Motion stylesheet makes CSS motion instant (it also gives every property a 0.01 ms transition, so the swap distance comes from the bush places, not offsetLeft); with Reduce Motion they slide without hopping. **New tests/hide-seek.cjs (portrait: all ten and the eleventh with four bushes; landscape with Reduce Motion; short Safari; real taps); navigation, smoke, webkit and motion-games know the ninth card. Whether three swaps are too many for him is for the family (R-04).**

- [x] **R-37 — Train Tracks (Claude, 2026-11-24):** owner: a new app for the 3½-year-old, "sort of challenging"; Hide and Seek was too simple. A track puzzle, fifth in the Games menu: turn track pieces (tap: a quarter turn) until the rails join the engine to the station; the rails glow gold from the engine as far as they join up (a rising note each time the gold reaches further), so progress is visible piece by piece. Joined up: "All aboard! Choo choo!", the train follows the built route, picks up each animal by the track into its own car (with its call) and pulls into the station. The route must pass every passenger ("Wait! Someone needs a ride!" otherwise). A journey through Snack Time's seven places, four puzzles each: farm (a line of three, one piece to turn, a hand; then bends; then a first passenger), forest (decoy pieces), garden (fixed pieces among turnable ones, two passengers), seaside and jungle (full grids), savanna and Dino Land (6 x 5, three passengers, seven to nine bends). From the forest on, about one route piece in five starts right, so seeing which pieces need turning is part of it. After Dino Land: "You drove the train all the way! Wow!" and round again at the hardest. Hints: twelve taps that don't reach further, or twenty quiet seconds, make one wrong route piece glow ("Try turning this one!"). Map (stars this visit only; nothing saved) and berry speaker. Puzzles are generated (a random self-avoiding route with the plan's bends, passengers on it, then pieces turned out of place, re-shuffled if anything is joined already), so always solvable and never the same. 72 new narrator lines recorded with Kokoro: the model came from npm (Hugging Face is blocked in the cloud container) and re-recorded existing clips byte for byte first. **New tests/train-tracks.cjs (portrait: the first puzzle, all 28 generated, a passenger, the stuck hint, the hardest solved by taps, the lap, a whole place, the map; landscape with Reduce Motion; short Safari: the hardest at 50 px cells); navigation, smoke, webkit and motion-games know the tenth card. Whether Dino Land is too hard, and whether he finds the gold helpful, is for the family (R-04).**

- [x] **R-38 — Cookie Shop, and a Train Tracks fix (Claude, 2026-11-26):** owner: Train Tracks "occasionally" loaded completely blank after picking a place on the map, and "a completely new app for tomorrow ... do your best". The blank board: the map opened during the trip to the next place stopped the trip before it cancelled the board's slide-away animation (held at opacity 0, shifted left), so the new puzzle was drawn invisible; every new puzzle now cancels animations left on the board, and tests/train-tracks.cjs reproduces it (failed before, passes now). **Cookie Shop**, sixth in the Games menu, for the 3½-year-old: an animal customer thinks of a cookie (shown in its bubble and said aloud: "A pink star cookie! With three candies!"); make it from shapes, frostings, the candy jar (the arrow takes one back) and the sprinkle shaker, then serve. Right: munched, its call, a thank-you, a face in the row of five. Wrong: "Look at the shape!" / "Look at the color!" / "Count the candies!" / "Look at the sprinkles!", that tray glows, the cookie stays; after two tries the order grows big. Five stages: shapes (3 happy customers), frosting (3), candies 1-3 (4), sprinkles + square + five colours + plain, 0-5 candies (4), memory (the bubble closes after the order, a tap peeks). Cookie picker (stars this visit only), berry speaker. Orders are said as two recorded sentences put together at play time ("A pink star cookie!" + "With three candies!"), so 54 new lines cover every order. Found while testing and fixed: the opening words could finish after a quick serve and undo it (they now only move "order" to "make"), and a hint said while a sound played could be replaced by the rest of the order (serving now stops the opening words). **New tests/cookie-shop.cjs (portrait: every stage, wrong-shape/colour/candies/sprinkles hints, the big order, take-back, "Pick a shape first!", five happy customers, memory and peeking, the picker; landscape with Reduce Motion and short Safari: the fullest stage laid out and a cookie served); navigation, smoke, webkit and motion-games know the eleventh card. Whether the memory stage is too hard, and how the new lines sound, is for the family (R-04).**

- [x] **R-39 — Firefly Festival (Codex, 2026-11-27):** a new one-player game about predicting what a switch will do.
  Light all the lanterns in ten puzzles that build from single switches to overlapping pairs and a triple. Picture
  clues, spoken prompts, reversible moves, and a hint hand support independent play. The browser test plays the
  full journey in portrait and checks the largest board in four layouts. Release follows the branch CI.
  Difficulty and audio on the family's iPhone remain open under R-04.

- [x] **R-40 — Phone and game refinements (Codex, 2026-11-27):** merged in [PR #38](https://github.com/DeltaSNull/KidPhone/pull/38) on 2026-11-28 (ticked when archived, 2026-12-11).
  Cookie Shop uses a continuous “Mmm.” Firefly retains the board while the phone is open and can repeat both its goal
  and the advanced switch rule. App transitions originate at the tapped control. Keyboard focus enters Games and
  School activities and returns to their cards. Family listening and play remain under R-04.

- [x] **R-41 — KidPhone polish (Codex, 2026-11-28):** Offline readiness checks the recorded voice list and the current
  access settings. Music, School, Train Tracks and Cookie Shop support keyboard play and picker navigation. Train
  Tracks offers a hint during repeated attempts. Family audio stops with its call, and clearing Photos cancels
  unfinished captures. Implemented on `codex/kidphone-polish` with local regression checks and tracked for CI.
  Family device checks remain under R-04.

- [x] **R-42 — Firefly Festival first lights:** direct taps light dark lanterns. A firefly guides the first move,
  and six short rounds end without opening the switch puzzles. Switch puzzles are opt-in and show each switch's
  result. Added browser checks for the direct journey, switch previews, and returning to the simpler game.
  Family playtest remains under R-04.

- [x] **R-43 — Animal Kitchen (Claude, 2026-11-29):** owner: Cookie Shop "was a hit" and Firefly Festival "was not"; a new
  app about following a recipe, preparing dishes for animals, cooking. Seventh in the Games menu, after Cookie Shop. A
  hungry animal asks for a dish; a picture recipe card (food, food with a knife, cracked egg, spoon, stove/oven/pan/blender,
  the animal) shows the steps, the current one glowing, each said aloud. Shelf foods fly into the pot; chop (four taps on
  the board, the food in more pieces each time), crack (two taps), stir (rub round the bowl, or five taps), cook/bake/blend
  (the big button, a 2.8-second wait with its sounds, the ding), toppings, serve (the animal eats, calls, joins the row of
  five). Wrong food: "Oops! Look at the recipe!" and the card's step glows; two misses: the right food glows and is named;
  fifteen quiet seconds: the step again and the food glows. Twelve dishes in order, each adding a little: two foods and a
  stir; chopping; the stove and oven; counting ("Add four blueberries!", counted aloud with the existing "One!" to "Four!");
  then three where food steps are asked as "What goes in next?" so the card is the instruction. After the twelfth: "You
  cooked everything! What a chef!" and any dish after that. Dish picker (stars this visit only; nothing saved), berry
  speaker. New art (pot, bowl, blender, tray, pan, board, knife, spoon, oven, flame, tomato, egg, twelve dishes) drawn with
  `Pix`; customers and foods are Snack Time's. 63 new narrator lines (Kokoro from the npm shards); pocketsphinx scores them
  like existing narrator clips (0.39 vs 0.38 word error on a sample). **New tests/animal-kitchen.cjs (portrait: all twelve
  dishes with real taps, wrong foods and the hint, rubbing to stir, five happy customers, the quiet-time hint, the picker;
  landscape with Reduce Motion and short Safari: the fullest dishes laid out and cooked, nothing overlapping); navigation,
  smoke, webkit and motion-games know the thirteenth card. Whether the counting and "What goes in next?" dishes are the
  right stretch for him is for the family (R-04).**

- [x] **R-44 — Animal Kitchen: twelve more dishes (Claude, 2026-12-01):** owner: "add 12 more dishes". Twenty-four now,
  in tier order so the new ones come early, not after the first twelve: grape smoothie (fox; tier 1); cabbage salad
  (goat) and orange juice (gorilla; chopping); warm honey milk (kitty) and pea soup (duck; stove); banana bread
  (squirrel), cherry pie (raccoon), berry crumble (stegosaurus, two counts) and corn muffins (chick; counting); veggie
  noodles (elephant), an omelette (lion, two eggs) and pepper pizza (little dragon; "What goes in next?"). New foods on
  the shelf: cherries, raspberry, peanut, cabbage (Snack Time's pictures). New dish pictures: mug, banana bread, noodles,
  omelette, and new colours on the soup, salad, glass, pie, crumble, muffin and pizza pictures. The picker shows 4 x 6
  (6 x 4 sideways). 35 new narrator lines (pocketsphinx 0.35, like the rest). **tests/animal-kitchen.cjs plays all 24 in
  order (portrait), and jumps by dish id.**

- [x] **R-45 — Animal Doctor (Claude, 2026-12-05):** owner: "another 5 star award winning app". Pretend vet play, eighth in
  the Games menu: a Snack Time animal arrives sick; troubles show on it (germs, a scrape, red cheeks and sweat, a thorn,
  a runny nose, a rumbling tummy) and are said aloud; the child picks a tool and taps the animal (anywhere: the tool goes
  where it's needed, so the choice is the tool). Soap pops germs one by one; the bandage stays on; thermometer then three
  rubs of ice; tweezers, three wiggles; tissue, Achoo then wiped; X-ray shows the swallowed toy (ball, rubber duck, key,
  sock, block) and says what it is, then medicine and a burp sends it flying. The stethoscope is never wrong (heartbeat,
  hearts). Misses: "Hmm, not that one!", then "Try the ...!" and the tool glows; fifteen quiet seconds repeat the trouble
  and light its tool. Five stages: soap and bandage; + thermometer and ice; + tweezers and tissue; + X-ray and medicine;
  then "Now you are the doctor!": two or three troubles and "What does it need?". Worried face turns happy; row of five;
  stage picker (stars this visit only). New art drawn with `Pix`. 92 new clips (pocketsphinx 0.42; short exclamations
  are its usual misses). **New tests/animal-doctor.cjs (portrait: every stage and trouble, no tool, stethoscope, wrong
  tool and hint, five, quiet hint, picker; landscape with Reduce Motion and short Safari: the full tray, three troubles);
  navigation, smoke, webkit and motion-games know the fourteenth card. Whether the X-ray and the burp land, and whether
  the last stage is too much, is for the family (R-04).**

- [x] **R-46 — Animal Doctor polish** (Codex, 2026-12-06): first-patient tool and animal cues, a sore-paw X-ray and wrap,
  a toy after five patients, tap progress dots, single bandage placement, and a clipboard for the stage picker.
  Recorded prompts and focused browser coverage for the new flow. Family play stays R-04.

- [x] **R-47 — Animal Doctor speech clarity** (Codex, 2026-12-06). Reviewed all 43 prompts and their recorded sentences.
  Replaced seven unclear prompts, including the miss cue, with plain phrases. Automated transcription and browser playback checks
  cover the revised recordings.

- [x] **R-48 — Weather Wardrobe (Claude, 2026-12-08):** owner: "I like the style of the recent apps. Please create another
  unique game." Dress-up for the weather, ninth in the Games menu. One of Animal Doctor's twelve animals wants to play
  outside; the window shows (and the narrator says) the weather; the child taps things in the wardrobe. Raincoat, warm
  coat, boots and scarf are painted onto the animal's own pixels (shading kept, outline and eyes untouched), so they fit
  every animal; hats, sunglasses, the umbrella, the kite on its string and the swim ring sit on top at per-animal spots.
  A card shows what's still needed as grey shapes (question marks in the last stage). A thing that doesn't fit the
  weather flies on and tumbles off ("A raincoat? Silly!" "It's sunny!"); two misses: "Try the sun hat!" and it glows;
  fifteen quiet seconds: the weather again and the next thing glows. Dressed: "All ready! Let's go outside!", an outdoor
  scene for the weather (a swim in the sea, puddle jumping, a snowman built, the kite flying up), a face in the row of
  five. Stages: sun and rain (two things each, the first friend shows where to tap); snow; wind; "Now you choose!".
  80 new clips (pocketsphinx 0.40). **New tests/weather-wardrobe.cjs (portrait: every stage and weather, wrong things,
  the hint, already-on, five, the quiet hint, the picker, and every animal's painted clothes staying inside its outline;
  landscape with Reduce Motion and short Safari: the full wardrobe, two friends); navigation, smoke, webkit and
  motion-games know the fifteenth card. Whether "Silly!" lands and whether the question-mark stage is right for him is
  for the family (R-04).**
  Then played as a three-year-old would (owner: "pretend you're a child and you're playing it"): taps on the animal,
  the window and wrong things straight away, a palm-mash across the wardrobe. Fixed what that showed: wrong things no
  longer block the next taps (a second quick tap and a mash were being dropped, so the hint never came and a mash put
  nothing on); a tap on the window during the opening words plays the weather and wiggles it instead of cutting the
  words off; a tap on a grey shape on the card says "Try the sun hat!" and lights it in the wardrobe (question marks:
  "Look outside!"); outside lasts about three seconds longer and every tap there splashes, puffs snow or swoops the kite;
  the window's weather is unmistakable (grass and a flower, a puddle, snow lying, a tree bending in the wind, bigger rain,
  snow and leaves); clearer grey shapes; a bigger window and card; a one-line welcome.

- [x] **R-49 — A whole-toy review with fresh eyes (Claude, 2026-12-09):** owner: "a complete review of the Kid Phone
  app ... fixes that over time may have been needing to be done, accumulated based off of knowledge and things that
  we've done related to other apps ... really polish the app as a whole." Method: every screen in three layouts
  (screenshots, off-screen and overlapping controls, broken pictures, clipped text), a toddler-style chaos run of every
  game and School activity (random taps, palm mashes, pickers, leaving and coming back mid-animation, then 22 quiet
  seconds), a scan for big pictures with nothing listening to a tap, unnamed buttons, long lines, and the bug kinds the
  newer games taught us (stale timers after a round or picker, wrong answers that block, words cut off). No game threw
  an error or got stuck; every button has a name. Fixed:
  - **A quiet reminder everywhere a question waits** (`QUIET`): fifteen seconds with no touch and no voice and the
    question is asked again by its speaker button, twice at most until the next touch; never behind Settings, a call or
    the break. ABC Snack, 123 Snack, Dino Picnic, Letter Path, Animal Delivery, Sorting, Pattern Train, More Snacks, Story
    Time's questions, Feelings, Snack Time (a bubble wiggle when Animal names is off), Wild Tap's Find It, Cookie Shop,
    Train Tracks. Kitchen, Doctor and Wardrobe keep their own.
  - **Taps that did nothing:** Animal Delivery's box, table and tree count as their nearest spot ("Put the ball on the
    table!" and a child taps the table); Hide and Seek's animal calls when tapped while it waits to hide; Train Tracks'
    station rings a bell.
  - **Pictures that didn't show:** ABC Snack's thought bubble holds a red "listen" speaker (the white one vanished on the
    white bubble); the stars still to earn in School and on Delivery's route are grey, not near-invisible gold; Paint
    Pals' empty shelf shows a picture instead of a sentence.
  - **Codex's R-41 polish** (PR #39, open since November) carried onto current main with its tests.
  - **Tests and CI:** pages.cjs runs a device again once if WebKit itself closes (it blocked three deploys); nine
    suites set `tilt:'off'`/`look:'drag'` so newer Chromium's motion-permission API doesn't put the getting-ready card
    over the toy (two had `tilt:'touch'`, not a setting, which the toy turns back into tilt on). **New tests/quiet-reminder.cjs (the real fifteen seconds, two at most, a touch restarts, nothing behind
    Settings, every registered activity).** Whether the reminder feels like a nudge and not nagging is for the family (R-04).

- [x] **R-50 — Game stages as a grown-up setting; Settings in tabs (Claude, 2026-12-09):** owner: the buttons that
  jump to any stage undo the games' step-by-step build-up, so make them a parent setting that's off by default; make
  the parent settings more intuitive and condensed, with sections to open (the ABCs took up a huge part); and take the
  volume setting away, since the phone sets it.
  - **Game stages** (Settings > Games): *Step by step* (the default) hides Snack Time's and Train Tracks' maps, the
    Cookie Shop/Animal Kitchen/Animal Doctor/Weather Wardrobe pickers, Firefly Festival's Lanterns/Switches choice and
    Animal Delivery's shortcut to its harder rounds (still offered after a finished route). Firefly's lanterns now lead
    on to its switch puzzles step by step (before, the switches could only be reached with the choice). *Pick any
    stage* brings them all back. One class on the page (`step-only`), so a game's own code is unchanged.
  - **Settings in five tabs**, one shown at a time: Access (PIN, app access, play time, calls), Sound (silent switch,
    School sounds, voice), Camera, Games (game stages, tilt games, then School: ABC Snack, 123 Snack, Letter Path) and
    More (offline, photos, Try it). It reopens on the last tab used this visit; arrow keys move between tabs. Letter
    Path's 26 letters, their pages and *Start the path over* fold under **Every letter** (the "Learned: n of 26" line
    stays). The seven longest explanations are shorter. The longest tab is about a third of the old single sheet.
  - **No volume setting:** the toy plays at full level (the old *Loud*) and the phone's buttons set how loud it is;
    a saved volume is dropped. Modelled audio at that level: nothing clips, the instruments and the narrator stay balanced.
  - Tests: new tests/game-stages.cjs (both layouts, CI part 1); the eight game suites that use a map or picker set
    `stages:'pick'`; the Settings suites open a control's tab first (smoke's helpers do it for every tap);
    refinement's gesture checks use School sounds instead of Volume; audio-mix checks the one level. Family check
    (R-04): whether step by step feels right, and whether the full level is comfortable with the phone's buttons.

- [x] **R-51 — Crash retry in CI (Claude, 2026-12-09):** WebKit on the CI runners sometimes crashes a page or exits
  partway through a long test file ("Target crashed" in navigation.cjs; "Target page, context or browser has been
  closed" in pages.cjs), which stopped main from deploying twice in one day. Every browser test step now runs through
  `tests/retry-crash.cjs`: the file runs once more from the start only if the engine crashed and no check had failed;
  a failed check still fails at once. Nothing in the toy changes.

- [x] **R-52 — Today's Adventure (Claude, 2026-12-09; P3-01, P3-07, P3-08, I-01):** the plan's next item after the
  family checks. A card across the top of School strings three short School games: letters (ABC Snack), counting (123
  Snack or Dino Picnic), then thinking or directions (Sorting Station, Pattern Train or Animal Delivery), a different
  mix from the last one. A friend walks a path across a meadow; the stop to play glows and is named; a stop is three
  right answers in the game itself, then a star on the path. After three stars: the big star, "That's today's
  adventure!", and a picture and line for something to do away from the phone tied to one stop, with a written idea for
  the grown-up and Another adventure. A stop's School button goes back to the path; the card resumes an unfinished
  adventure; the same games from the list don't count; leaving School ends it. Nothing stored; 15 new narrator lines.
  Tests: tests/today-adventure.cjs (both layouts, CI part 2); smoke expects the card first; navigation checks leaving
  the path. Family check (R-04, P3-09): whether three stops and three answers a stop feel right.

- [x] **R-53 — Play Together (Claude, 2026-12-10; P3-03):** the next item in the plan. The last School card is for a
  toddler with a grown-up: one big picture at a time with its spoken line, a written idea for the grown-up under it,
  and arrows both ways; fourteen pictures in a new order each time. Eight to point at and name (duck, cow, dog, cat,
  frog, ball, apple, bus: "Where's the duck?", a tap quacks and says "Duck! Quack quack!"), three copy-me moves (clap,
  wave, stomp), in and out (a ball into a box and out), one and more (one to four apples, then one again), and taking
  turns (two children, "Your turn!", "My turn!"). No right or wrong, no stars, hints or quiet reminder, nothing stored;
  a tap waits until the word starts. 30 new narrator lines. Tests: tests/play-together.cjs (both layouts, CI part 1);
  smoke and Today's Adventure expect it last on the menu; navigation checks leaving it. Not built from the sketch:
  open/closed and familiar-object matching (added in R-54). Family check (R-04, P3-09): whether a toddler and grown-up
  use it together.

- [x] **R-54 — Play Together: open/closed and the same (Claude, 2026-12-10; rest of P3-03):** two more pages, so
  sixteen, a picture to name and then something else in turn. Open and closed: a taped box ("What's in the box?") opens
  on a surprise (a duck, chick, frog, bunny, star or ball, with its sound): "Open!", then "Closed!". The same: a
  picture to match above two choices, its twin and another; the other one is only named (its own sound and word,
  nothing wrong), the twin gets a cheer and "The same!", and a new picture to match comes. A new closed-box picture;
  four new narrator lines. tests/play-together.cjs covers both pages.

- [x] **R-56 — My Pet (Claude, 2026-12-10; owner request, not a School item):** owner: "My son wants an app where
  you sort of simulate having a pet. It doesn't have to be the stage one like the rest. Just a dog that you feed and
  care after. Maybe different animals." A Games card: pick a puppy, kitty, bunny or chick (the paw button picks
  again); it says what it wants, one thing at a time and never the same twice running (food, a bath, the ball, bed),
  and four picture buttons look after it: three bites to tap from a bowl, eight bubbles rubbed on then a rinse, three
  throws it fetches, and bed with night and z's until a tap or "Good morning!". What it wanted gets hearts and
  "Puppy loves you!"; stroking always makes hearts. Deliberately no hunger meters, no sad or sick pet, nothing that
  runs down while away, no score and no stages. Stores only which pet was picked (`toyphone.pet`). 34 narrator lines;
  tests/my-pet.cjs.

- [x] **R-57 — Fixes from the 2026-12-11 review (Claude, 2026-12-11):** an outside review's 18-item fix brief, one commit each in [PR #51](https://github.com/DeltaSNull/KidPhone/pull/51): wake lock released after 3 idle minutes and at the break; bad saved data can't stop the toy; a slow server answers from the cache after 3 s; Pixelify Sans bundled (no Google Fonts call); PIN cooldowns, easy PINs refused, the gate closes after three misses; Settings relocks after a minute; the motion listener only while the camera looks; a failed sound is fetched again; a full phone lets the oldest picture go or says a plain "Click!"; the fox head's duplicate key; unused variables; ESLint in CI; finished items moved to docs/archive; browsers cached in every CI job; then Playwright 1.65.1 on ubuntu-26.04 in [PR #52](https://github.com/DeltaSNull/KidPhone/pull/52), with the sound fix it found (one new engine per tap back from the background, not two), and follow-ups so today-adventure's taps and delivery-expanded's size check wait for a screen's zoom-in ([PR #53](https://github.com/DeltaSNull/KidPhone/pull/53) and after; main's runs on 1.65.1 caught each mid-zoom once). **Waiting for the owner, nothing changed:** a PIN on by default (item 7), the commit email (17), the 29 MB voice download (18). New tests/robustness.cjs; offline-ready, parent-controls, photo-call-lifecycle (now WebKit too), text-legibility and accessibility extended. Family check stays R-04.

## Change log, older entries

| Date | Change | Evidence |
| --- | --- | --- |
| 2026-12-08 | R-48 Weather Wardrobe: dress an animal for the weather in the window (sunny, rainy, snowy, windy), clothes painted onto its own pixels, then it plays outside; four stages; 80 new narrator clips. | `claude/admiring-mendel-ffweeh`; tests/weather-wardrobe.cjs |
| 2026-12-05 | R-45 Animal Doctor: treat sick animals with the right tool (germs, scrapes, fevers, thorns, runny noses, a swallowed toy found by X-ray and burped out); five stages; 92 new narrator clips. | `claude/admiring-mendel-ffweeh`; tests/animal-doctor.cjs |
| 2026-12-01 | R-44 Animal Kitchen: twelve more dishes (24 in all), four new foods, four new dish pictures; 35 new narrator lines. | `claude/admiring-mendel-ffweeh`; tests/animal-kitchen.cjs |
| 2026-11-29 | R-43 Animal Kitchen: follow a picture recipe to cook twelve dishes for Snack Time's animals (shelf foods, chop, crack, stir, stove, oven, pan, blender, toppings, serve), counting steps and picture-only steps; 63 new narrator lines. | `claude/admiring-mendel-ffweeh`; tests/animal-kitchen.cjs |
| 2026-11-28 | R-41 Offline readiness, picker and keyboard usability, Train Tracks hints, and call/photo lifecycle fixes. | `codex/kidphone-polish`; local race and browser regressions, CI follows. |
| 2026-11-27 | R-39 Firefly Festival: ten lantern puzzles, optional hints, and a firefly dance. | `codex/firefly-festival`; tests/firefly-festival.cjs, navigation, smoke, offline-ready |
| 2026-11-26 | R-38 Cookie Shop: make the customer's cookie (shape, frosting, candies, sprinkles; five stages to a memory stage), with spoken orders and targeted hints; Train Tracks no longer loads blank when the map is used mid-trip. | `claude/admiring-mendel-ffweeh`; tests/cookie-shop.cjs, tests/train-tracks.cjs |
| 2026-11-24 | R-37 Train Tracks: a track puzzle journey through seven places (28 generated puzzles, decoys, full grids, up to three passengers), gold progress glow, hints, map; 72 new narrator lines. | `claude/admiring-mendel-ffweeh`; tests/train-tracks.cjs |
| 2026-11-21 | R-36 Hide and Seek: an animal hides behind a bush, the bushes swap slowly, find it; peeks and a glow as hints; ten animals, then four bushes. | `claude/admiring-mendel-ffweeh`; tests/hide-seek.cjs |
| 2026-11-06 | R-35 Splish Splash: a bath game in Games: tap the animal into the mud, rub it into foam, rinse it, five clean friends make a bubble party. | `claude/splish-splash`; tests/splish-splash.cjs |
| 2026-11-04 | R-34 Every Snack Time animal its own call: 14 new calls replace shared ones (horse/zebra and seven more groups) and the silent four. | `claude/unique-calls`; tests/snack-time.cjs, smoke |
| 2026-11-04 | R-33 Match Up: a flip-two memory game in Games, 3x3 (with a star in the middle), then 4x4, then 5x5; every animal its own call. | `claude/match-up`; tests/match-up.cjs |
| 2026-10-31 | R-32 Snack Time journey: seven places with their own scenery, 54 animals with 54 unique snacks, parades and a bus between places, a map; More Snacks borrows the countable ones. | `claude/snack-friends`; tests/snack-time.cjs, tests/more-snacks.cjs |
| 2026-10-31 | R-31 More Snacks: a School math game comparing two small piles (who has more?), with a line-them-up hint, gentle steps and a spread-versus-bunched round. | `claude/more-snacks`; tests/more-snacks.cjs |
| 2026-10-11 | R-30 Snack Time: kitty and milk again, five more animals, "two, please" rounds for countable foods, a picnic parade every ten animals; Dino Buddies' tools moved off the green side. | `claude/snack-time`; tests/snack-time.cjs |
| 2026-10-10 | R-29 navigation: a Games button in every game, arrows for one level back, Snack Time speaker, 56 px tools, sounds fade on leaving; leaving 21 activities verified. | `claude/navigation`; tests/navigation.cjs |
| 2026-10-10 | R-28 offline readiness: switched-on apps download first with retries; Settings shows progress, Try again, Save everything, and "Ready offline" only after verifying the cache. | `claude/offline-ready`; tests/offline-ready.cjs |
| 2026-10-10 | R-27 read-together Story Time (grown-up turns the pages, no questions) and Feelings: each friend's own reaction, two kind helps both right, asking for a hug. | `claude/stories-feelings`; tests/stories-together.cjs |
| 2026-10-10 | R-26 learning shortcuts: two-answer size rounds where either size can be right, gentle Pattern Train with demonstrations, drawn-size checks after rotation, modelled audio at every volume (xylophone evened). | `claude/learning-shortcuts`; tests/learning-rounds.cjs, tests/audio-mix.cjs |
| 2026-10-10 | R-25 accessibility/legibility: parent clock reachable by assistive tech, dialogs keep focus, digit audit (photo counter fixed), button label contrast, reduced motion. | `claude/a11y-legibility`; tests/accessibility.cjs |
| 2026-10-10 | R-24 story narration: pages turn after their line is heard; replay re-reads the current page; nothing moves on in the background or after leaving. | `claude/story-narration`; tests/story-narration.cjs |
| 2026-10-09 | R-23 consistency pass: leveled drums and animal piano for a phone speaker; Sorting and Pattern Train sizes match what's shown; kitty eats fish, stegosaurus ferns; a distinct "grab" picture. | `claude/consistency-pass`; smoke and school-activities |
| 2026-10-09 | R-22 Story Time shelf (three stories; the water page is a pail) and clearer Feelings help pictures (a grown-up holding a child's hand, a face blowing a pinwheel), from owner feedback. | `claude/story-shelf`; tests/school-activities.cjs |
| 2026-10-09 | R-21 Feelings Friends as stories (owner feedback: the face on screen made it a matching game): a two-page story per friend, then name the feeling; the face appears only after. | `claude/feelings-stories`; tests/school-activities.cjs |
| 2026-10-09 | R-20 kid-friendly pass after reviewing PRs #4–#15: the four new School activities rebuilt for pre-readers, Sorting's exact match fixed, picture buttons for the remaining kid-facing word buttons, forgiving card taps, School-only-without-PIN note, handoff condensed. | `claude/kid-friendly-pass`; tests/school-activities.cjs |
| 2026-10-06 | Number/menu/Delivery ground polish R-16/R-17 and play-time preview R-18. | `codex/school-layout-break-preview`; [handoff](../../HANDOFF.md) |
| 2026-10-06 | Phone/game review R-11 to R-13; actionable app ideas I-01 to I-06 recorded as pending. | `codex/phone-game-review`; [handoff](../../HANDOFF.md) |
| 2026-10-06 | Piano sound consistency R-09 and background audio recovery R-10. | `codex/audio-return`; [handoff](../../HANDOFF.md) |
| 2026-10-05 | Learning controls and photo browsing refinement R-05 to R-07 underway. | `codex/play-refinement`; [handoff](../../HANDOFF.md) |
| 2026-10-05 | R-01 to R-03 released; all browser checks and deployment passed. | [PR #6](https://github.com/DeltaSNull/KidPhone/pull/6), main `6264166`, [run 37385286207](https://github.com/DeltaSNull/KidPhone/actions/runs/37385286207) |
| 2026-10-05 | Overall refinement R-01 to R-03: scroll-safe settings, quick navigation/keyboard access, visible round controls and background narration cleanup. Physical usability R-04 remains open. | `codex/app-refinement`; [handoff](../../HANDOFF.md); branch PR is authoritative for checks/release |
| 2026-10-05 | Optional PIN and expanded Animal Delivery released. | [PR #5](https://github.com/DeltaSNull/KidPhone/pull/5), main `f0b0658`, [passing deployment](https://github.com/DeltaSNull/KidPhone/actions/runs/37341705042) |
| 2026-10-04 | Codex progress review: 16/56 tasks complete, Animal Delivery partial, tracking/profile work deferred. Reconciled stale handoff/header text; next priority is untracked guided adventures and adult follow-through. No app code changed. | Main `962721c`; [passing test and deployment run](https://github.com/DeltaSNull/KidPhone/actions/runs/37251734648); [handoff](../../HANDOFF.md) |
| 2026-10-05 | Owner's feedback: the Letter Path uses letter names only until the sounds are right (T-04); Animal Delivery drops "on the box" (an open box made on and in look the same). | [Handoff](../../HANDOFF.md) |
| 2026-10-04 | Claude: Dino Picnic (P3-04) and Animal Delivery (P3-06); the School menu became a picture grid for seven games. | Smoke tests in three layouts; CI on main before deploying |
| 2026-10-04 | Owner's request: ABC Snack asks by letter name only until the letter sounds are right (T-04); the sounds stage and Sounds setting are removed. | [Handoff](../../HANDOFF.md) |
| 2026-10-04 | Claude: Play time (P1-08), School sounds and always-on lesson voice (P1-09), ABC Snack A to Z (P2-10), plain-ink letter checks (P2-11), Count myself 123 Snack with Help count kept (P2-13); P2-12 holds by design. | Smoke tests in three layouts and parent-controls tests pass locally; CI on main before deploying |
| 2026-10-04 | Progress tracking deferred while the toy is being tested (owner's decision): profiles, Together play, migration, the skill model and learning records, and the parent dashboard. Claude took P1-08, P1-09, P2-09, P2-10, P2-11 and P2-13. | [Handoff](../../HANDOFF.md) |
| 2026-10-04 | Parent access controls merged and deployed (P1-01 to P1-07, P1-13, T-05). Claude fixed the WebKit offline step of the parent-controls test, the last failing CI job. Real-iPhone checks (T-09) pending. | [PR #2](https://github.com/DeltaSNull/KidPhone/pull/2), [run 37212605934](https://github.com/DeltaSNull/KidPhone/actions/runs/37212605934), main run [#26](https://github.com/DeltaSNull/KidPhone/actions/runs/37218633269) |
| 2026-10-04 | Implemented parent access controls and shared Codex/Claude continuation workflow; integration and CI checks pending. | [Handoff](../../HANDOFF.md) |
| 2026-10-04 | Recorded the reviewed School roadmap and progress checklist. All implementation tasks remain open. | Baseline: `413fbb1`; this documentation commit |
