# KidPhone

**Play it:** https://deltasnull.github.io/KidPhone/

A pretend phone for a 1.5-year-old and a 3.5-year-old, made to run on Dad's iPhone in Safari under
Guided Access. It's one self-contained `index.html` (vanilla JS, no build step), drawn entirely in pixel art, with six apps on its Home screen:

- **Phone**: animal and dinosaur contacts, a keypad with real touch-tones, and outgoing calls (ringback, then the
  animal answers, makes its call and chats every ~6 seconds until hang-up). Animals also call in every
  1–3 minutes while the kids are on the home screen. During a call, the waving-hand button starts a little hello game:
  the animal asks the child to say hello, then wave, then say bye bye, each answered with one big picture button
  (a smile, a hand, a heart; the berry speaker repeats the animal). It can never place a real call: there are no `tel:`
  links, and phone-number detection is turned off.
- **Camera**: a pretend safari camera, a pixel-art world (savanna, jungle, dino valley) that goes all the way round.
  **Move the phone to look around** (see [Look around](#look-around)): turn to see the rest of the world, tip the phone
  up for the sky and down for the ground. Dragging works too, and is all there is where the phone shares no motion.
  The shutter flashes, clicks and saves a small pixel-art PNG, and (if a parent turns it on) the voice says what's in
  the shot. Each scene has two hidden animals to find. 1×/2× zoom, and the last-photo thumbnail opens Photos.
  It also has **the phone's real camera** (see [The real camera](#the-real-camera)): photos with fun looks, and selfies in
  pixel-art animal costumes. A parent can switch it to pretend only.
- **Photos** (inside Camera: tap the little picture beside the shutter; the camera button goes back): the kids' pictures, newest first. Big arrows and swipe, and (if a parent turns it on) the voice names the animals.
  A selfie in a costume makes that animal's sound when it comes up.
  Starts with 4 sample photos. Keeps the newest 60. There's no delete button for kids.
- **Music**: a pentatonic xylophone, drum pads, an animal piano (every key is an animal sound in tune), and
  4 songs with a dancing animal: Twinkle Twinkle, Old MacDonald, The Wheels on the Bus, If You're Happy and You Know It.
  The pads are leveled for a phone's own speaker, through the toy's compressor: the six drums within about 2 dB of each
  other (the drum and the conga ring in the mids, since a phone can't play their old deep booms), and the animal piano
  near the xylophone (the smoke test keeps them there).
- **Games**: a controller icon that opens a game picker: 28 games in five groups, each a colored panel with a picture on
  top (*Sea*, *Taking care*, *Food*, *Find and solve*, *Tap and move*), two cards across, or four with the phone on its
  side. A grown-up can take any game off the menu (Settings, Games, *Choose the games*). Coming back to a game goes on where
  the child was, until the toy is closed. A game for 1 or 2 players asks first, with two big buttons: one kid, or two
  kids. The last choice glows.
  - *Ball Trail* (1 player): roll a ball through a hedge garden to the star ("Roll the ball to the star!"). The garden fills
    the screen, upright or sideways. Five mazes, each a little more to think about, dug anew every time: a first easy one,
    one with mushrooms that bounce the ball away (boing!), one that can only be solved through a tunnel ("A tunnel! In you go!":
    down one hole, up out of the other), a winding one, and one with everything. Stepping stones show the way in the first three;
    after that only when the star hasn't been reached for a while. A hedge just stops the ball (with a boop). At the star a
    surprise pops out: one of Ta-Da Safari's fifty animals, with its sound and its name ("It's a platypus!"); a tap shows its
    trick. It moves into one of the five boxes, and the next maze starts by itself; at the end all five are there. A shaded
    pixel sphere rolls its surface in both directions, only for actual movement (not while pushing against a hedge).
  - *Star Flight* (1 player): six animals, each in a place of its own: a parrot over the pine woods (blueberries), a puppy in
    the park (bones), an eagle in the mountains (fish), a monkey in the jungle (bananas), a butterfly among tall flowers
    (flowers) and a panda in a bamboo grove (bamboo). Each one gets about in its own way, so each is a new thing to do: the
    parrot flies where the finger is; the puppy runs, and jumps when the finger is up high; the eagle glides on by itself
    over a lake where fish leap out; the monkey swings on a vine; the butterfly flutters from flower to flower as they open;
    the panda climbs, and hops from stalk to stalk. 8, 10 and 12 matching foods, with faster falls, sideways drift and other animals' food
    appearing later. The narrator says who wants what (the speaker button says it again), a big card shows it with all six
    animals in a row, and the foods still to catch are the only thing on top. The wrong food gets a gentle cue without
    costing anything. No scores or difficulty are saved, so reopening starts gently.
    Both steer the same two ways: hold a finger on the field and the ball or parrot heads for it, or tip the phone.
    Tilt works once a grown-up has allowed motion (the getting-ready card, or *Tilt games* in settings); the games never
    ask Safari themselves, so no question pops up during play. Tilt counts from how the phone is held when a round
    starts, and again whenever a finger lets go, so any comfortable grip works, and it turns with the screen. There are
    no words on the kids' screen, no timer and nothing to lose, and only the Games button in the corner, off the field.
    The animal faces the way it moves.
  - *Ta-Da Safari* (1 player): a balloon flies to one of ten places (the bug garden, the river, the
    mountains, the dinosaur valley, the jungle, the ocean, the ice, the desert, the farm hills, the night woods). "Listen! Who is hiding?": a call comes from one of three hiding places, and
    out bursts one of fifty animals, most of them in no other game, each with its own sound and its own silly food ("It's a
    walrus! The walrus wants a popsicle!"). The right food gets its surprise trick: "Ta-da! It plays its tummy like a
    drum!" The animal then stays to be shown off (tap it to see the trick again) until the green arrow. It grows a little
    harder: three foods, then four, then a wish to remember (tap the bubble to peek) and two foods at once, and later two foods to remember. After a
    place's five animals, "Who made that sound?" twice, and a show with all five. The book button has all fifty at any
    time, a row for each place, shadows until they've been met. Tapping a shadow flies to where it hides (one trip at a time: meet that one
    first), and the safari goes on from there until nobody is a shadow ("Wow! You found all fifty animals!"); tapping
    one already met says its name and plays its sound, there in the book. A tap on the balloon lands it at once. A wrong answer only gets a
    soft "uh-uh"; no timer, nothing to lose, and nothing is saved (the book fills until the toy is closed, then it's all shadows again).
  - *Wild Tap Safari* (1 player): Safari, Zoo and Dino sound boards, Find It, egg hatching and bubble popping.
    Inside, an arrow steps back to the Wild Tap menu.
  - *Match Up* (1 player): the flip-two memory game. Two the same stay up, two different turn back. Three pairs to start
    with, then four (with a star in the middle), six and eight; every animal makes its own call as it turns over.
  - *Splish Splash* (1 player): an animal jumps in a mud puddle; rub it into foam, rinse it clean, and five clean friends
    make a bubble party.
  - *Hide and Seek* (1 player): "Here comes the zebra!" An animal walks in, makes its call (tap it and it calls again), "Watch!", and hides behind one
    of three bushes. The first two rounds the bushes stay put; then they swap places, slowly (one swap, then two, then
    three), and the child finds where it went: "Where is the Zebra?" The right bush: the animal pops up with its call, a
    star along the top, and "Yes! You found the Zebra!". A wrong bush only rustles (sometimes a butterfly flutters out)
    and "Try again!"; after two misses the right bush glows and the animal peeks out, and it peeks by itself after a
    while too. Five found is a little party; ten is "Wow! Ten animals! You are a super explorer!", and then four bushes.
    Ten animals, all different, each with its own call; no timer, nothing to lose, nothing saved. With Reduce Motion the
    bushes still slide (the swaps are the game) but don't hop.
  - *Train Tracks* (1 player): a track puzzle with real thinking in it, for the 3½-year-old. A grid of track pieces lies
    between the engine and the station; a tap turns a piece on a wooden plate a quarter (pieces without a plate stay put).
    The rails glow gold from the engine as far as they join up, so every right turn shows. Joined all the way: "All
    aboard! Choo choo!", and the train chugs along the very route that was built, picks up each animal waiting by the
    track into its own car, and pulls into the station (praise, a step lit along the top). A route that misses an animal:
    "Wait! Someone needs a ride!" and the animal waves. It's a journey through Snack Time's seven places, four puzzles
    each, getting harder: a line of three with one piece to turn (a hand shows where), then bends, then decoy pieces that
    lead nowhere, then a full grid where every piece turns and some are already right, one, two, then three passengers,
    up to a 6 x 5 grid with long twisty routes. Four puzzles finish a place ("Off to the forest!"); after Dino Land, "You
    drove the train all the way! Wow!" and round again at the hardest. Stuck (twelve taps that don't help, or twenty
    quiet seconds): one wrong piece of the route glows ("Try turning this one!"). The map shows every place (stars on the
    ones finished this visit; with Game stages on Pick any stage, a tap goes there); the berry speaker says the goal again. Puzzles are made fresh each time, always solvable;
    no timer, nothing to lose, nothing saved.
  - *Cookie Shop* (1 player): an animal comes to the counter thinking of a cookie, and the narrator says the order ("A pink
    star cookie! With three candies!"). The child makes it: taps a shape, a frosting, the candy jar once per candy (the
    arrow takes one back), the sprinkle shaker, then the green check to serve. Just right: the customer munches it, makes
    its call, says thank you, and takes a place in the row of happy customers (five: "Five happy customers! Hooray!").
    Not quite: it shakes its head and says what to look at ("Look at the shape!", "Look at the color!", "Count the
    candies!", "Look at the sprinkles!"), that row of tools glows, and the cookie stays to be fixed; after two tries the
    order grows big beside it. Five stages, each adding one thing: three shapes; then three frostings ("Now with
    frosting!"); then one to three candies; then sprinkles, a square, five colours and plain, up to five candies; then
    memory ("Now remember the cookie!"): the bubble closes once the order has been said, and a tap peeks. The cookie button
    shows every stage (stars on the ones done this visit); the berry speaker says the order again. Serving before the
    narrator has finished stops the talking, so the customer's answer is heard. No timer, nothing to lose, nothing saved.
  - *Animal Kitchen* (1 player): a hungry animal comes to the kitchen ("The bunny wants carrot soup!") and a picture
    recipe card shows each step: a food to put in, a food with a knife to chop, the egg to crack, the spoon, the stove,
    oven, pan or blender, and the animal to serve. The step to do now glows on the card and the narrator says it ("Add the
    peas!"). Foods come from the shelf and fly into the pot; chopping is tapping the food on the board until it's in
    pieces, cracking is two taps on the egg, stirring is rubbing round the bowl (or tapping it), and cooking, baking or
    blending is a tap on the big button and a short wait for the ding. Then the dish goes to the animal: it eats, makes its
    call, and takes a place in the row of happy customers. A wrong food: "Oops! Look at the recipe!" and the step on the
    card glows; after two tries the right food glows and is named. Twenty-four dishes that grow step by step: mixing and
    blending (fruit salad, watermelon and grape smoothies), then chopping (garden salad, cabbage salad, orange juice), the
    stove and oven (carrot soup, apple crumble, honey porridge, warm honey milk, pea soup), counting ("Add four
    blueberries!": strawberry pancakes, blueberry muffins, a mango smoothie, banana bread, cherry pie, berry crumble, corn
    muffins), and six where the narrator only asks "What goes in next?" so the card is what tells you (cheese pizza,
    pumpkin pie, fish stew, veggie noodles, an omelette, pepper pizza). The dish button shows
    every dish (stars on the ones made this visit); the berry speaker says the step again. No timer, nothing to lose,
    nothing saved.
  - *Animal Doctor* (1 player): pick a tool, then tap anywhere on the animal. The first patient highlights the soap
    and then the animal, with a spoken prompt for each tap. Care for germs, scrapes, fevers, thorns, runny noses and
    sore paws. Progress dots count repeated touches with the ice pack, tweezers and tissue. The stethoscope plays a
    heartbeat, and the X-ray shows a paw before it gets a wrap. After five happy patients, a toy pops up. The clipboard
    shows every stage's tools and the berry speaker repeats the current clue. Five stages build up to two or three troubles at once.
  - *Weather Wardrobe* (1 player): an animal wants to play outside ("The puppy wants to play outside!"). Look out of the
    window: sunny, raining, snowing or windy, said aloud too. Tap things in the wardrobe to dress it: a sun hat,
    sunglasses and a swim ring for the sun; a raincoat, boots and an umbrella for the rain; a warm hat, a scarf, a warm
    coat (and boots) for the snow; a kite and a scarf for the wind. Coats, boots and the scarf are painted onto the
    animal's own pixels, so they fit every shape. The card beside the window shows what's still needed as grey shapes.
    Something that doesn't fit jumps on and falls off ("Sunglasses? Silly!" "It's snowing!"); after two, the next thing
    glows and is named. Dressed: "All ready! Let's go outside!" and it plays outside (a swim in the sea, puddle jumping, a
    snowman, the kite flying up), then joins the row of happy friends. Four stages: sun and rain; snow; wind; then the card
    shows only question marks and the window is the clue ("Now you choose!"). The first friend shows where to tap. A button
    to see every stage's weather, berry speaker; no timer, nothing to lose, nothing saved.
  - *My Pet* (1 player): a pet of your own to look after. The first time, pick one: a puppy, a kitty, a bunny or a
    chick ("Pick a pet!"); the paw button picks again. It lives in a little room and, now and then, a thought bubble
    and its voice say what it wants ("Puppy is hungry!", "...wants a bath!", "...wants to play!", "...is sleepy!").
    Four picture buttons answer it: food (a bowl of three bones, fish, carrots or corn to tap, each flying to its
    mouth), a bath (rub it to make eight bubbles, then a rinse), a ball (throw it three times; it runs and brings it
    back) and bed (the room goes dark, z's float up; a tap wakes it, or it wakes by itself: "Good morning!"). Doing
    what it wanted gets hearts and "Puppy loves you!"; anything else is fine too, and stroking it makes hearts any
    time. It never gets sad or ill, nothing runs down while you're away, and there is no score. Only which pet you
    picked is kept. No stages.
  - **Getting around, the same everywhere**: every game has a Games button (the four-colored grid, top left, or in the
    tool row of the two-player games, never on a play area) back to the Games menu, as every School game has its
    School button; an arrow steps back one level (Wild Tap's screens, Story Time's shelf); the berry speaker says the
    goal again wherever there is a spoken goal (Snack Time's appears when *Animal names* is on, since that's when it
    talks); Home is always Home. Leaving a game stops it: its timers, voice and animations, and its sounds fade out
    instead of ringing on into the next screen.
  - *Bath Time* (1 player): the whole bath, step by step: hold the faucet until the tub is full, add bubbles, "In you go, Bear!", rub
    the part the narrator names with a sponge ("Wash the toes!"; taps work too, a few of them), toy time with a duck, a boat and a whale, rinse with the cup, pull the plug,
    and the towel. Then the next friend: a bear, a panda and a koala take turns, and each visit starts with a different one.
  - *Goodnight Barn* (1 player): put the barn's four friends to bed by name ("Put the cow to bed!"); each one yawns,
    then the child pulls its blanket up and turns off its light (no step waits for the voice); then the stars, a lullaby, and the sun wakes everyone for a new night.
  - *Snack Time* (1 player): a picnic journey through seven places, each with its own scenery and hungry animals. A
    hungry animal walks in, thinking of a food in a thought bubble. Tap that food on the picnic blanket and it flies into
    the animal's mouth: munching, the animal's call, hearts and a sticker, then the next animal walks in. Two foods to
    choose from at first, three after a few animals, mostly from that place, never two that look alike. A wrong food only
    gets a gentle head shake, and after two tries the right food glows, so there's no way to lose. Once a few animals are
    fed, about one in three asks for two ("The goat wants two cabbages!"): the bubble shows two, the first one is a bite and
    "One more!", the second the meal; only ever two of something you can count (never two milk). Every fifth animal is a
    little party. When everyone at a place is fed, they all march past in a picnic parade ("Everyone on the farm is
    full!"; with Reduce Motion they stand in a row), then a bus drives on to the next place ("Off to the forest!"). The map
    button beside the Games button shows every place as a picture card with everyone who lives there, shadows until
    they're fed ("Where shall we go?"). Tapping a place with shadows goes there (one trip at a time: feed someone first),
    and the journey goes on from it until nobody is a shadow; the button closes the map again, and the same animal is
    still hungry. A star marks the places finished (nothing is saved). The bubble shows the food, so the game works with the voice off (with Animal
    names on, it also says "The panda wants some bamboo!").
    54 animals, every one with its own snack, none shared:
    - Farm: cow and grass, pig and pumpkin, chick and corn, duck and peas, horse and oats, sheep and clover, goat and
      cabbage, puppy and bone, kitty and milk (the family's pick).
    - Forest: bear and honey, squirrel and acorn, fox and grapes, hedgehog and worm, owl and beetle, bunny and carrot,
      mouse and cheese, beaver and stick, raccoon and cherries, koala and eucalyptus.
    - Garden: bee and sunflower, butterfly and flower, snail and cucumber, turtle and strawberry, frog and fly, lizard and
      cricket.
    - Seaside: penguin and fish, whale and krill, crab and seaweed, octopus and clam, flamingo and shrimp, eagle and salmon.
    - Jungle: monkey and banana, parrot and blueberry, toucan and mango, gorilla and orange, sloth and lettuce, panda and
      bamboo, tiger and ribs, crocodile and sausage.
    - Savanna: lion and steak, giraffe and leaf, zebra and hay, elephant and peanut, rhino and apple, hippo and
      watermelon, leopard and meat, camel and dates, kangaroo and sweet potato.
    - Dino Land: T. rex and ham, long neck and pinecone, triceratops and fern, stegosaurus and raspberry, pterodactyl and
      squid, and a little dragon who wants a hot pepper.
  - *Shark Reef* (1 player): Four underwater adventures, from a sunny reef to the prehistoric sea.
    Hold a finger on the water, tap a fish to chase it, use the arrow keys or tip the phone when tilt is enabled.
    There are no walls, no timer and nothing to lose. Pop wobbling bubbles to rescue 12 ocean friends (*dolphin, pufferfish,
    jellyfish, seahorse, walrus, narwhal, seal, whale, octopus, crab, turtle, penguin*) who swim behind your shark in a
    pod parade, chomp shimmering reef fish and golden dart-fish counted out loud, brush past swaying kelp, bounce on
    jellyfish, open the clam for extra bubbles, and tap the **Sonar** fin button to send out a glowing ring that highlights
    the fish and brings friends closer. Once everyone is rescued and the fish are munched, three taps open the sunken treasure chest for a
    poppable bubble party and a green arrow to the next zone and shark: *Sunny Reef* (Reef Shark), *Kelp Forest*
    (Hammerhead), *Glow Deep* (Whale Shark), and *Ancient Sea* (prehistoric Megalodon with stone arches and ammonites).
    The Reef Log button beside Games shows all four sharks. Friends appear as silhouettes until rescued.
    Browse the log in step-by-step mode or jump to a dive with *Pick any stage*. Progress lasts until the page reloads.
  - *Turtle Tide* (1 player): baby turtles hatch at the top of a beach, and their mama waits in the sea. Dig a river in the
    sand with a finger ("Dig a river to the sea!"): as soon as it joins the sea the water rushes up it, into the nest, and
    floats the turtles home, counted as they arrive ("Three turtles!"). It can be dug from either end; where there's a gap the
    water stops and waits. Eight beaches grow step by step: a short dig, then round rocks and driftwood (which can't be dug),
    a zigzag, two nests, three nests, by day, at sunset and at night, each mirrored half of the time; then they come round
    again in a new order. Glints in the sand hide a seashell, a coin, a toy car. A crab hops out of the way ("Snip snip!").
    A hand and paw prints show a way on the first beach and after a quiet while. The green arrow brings a big wave that
    washes the sand smooth for the next beach. No timer, nothing to lose, nothing saved.
  - *Octo Climb* (1 player): a stretchy octopus climbs a sunken ship to ring the bell in the crow's nest. Pull an arm to a
    hold, or tap the hold: pop! It sticks, the wobbly body springs after it and turns the hold's color ("Purple!"). Too far,
    and the arm only stretches and snaps back ("Try a closer one!"). It never falls: the last arm always holds. On the way, six
    silly hats (a boot, a teapot, a sock) pile up on its head, and at the top it juggles them. Six climbs, each longer: then
    holds that swing on ropes, slippery ones that let go after a moment, and both. Holds are placed anew every time, always in
    reach of the last. Tap a porthole and someone peeks out. No timer, nothing to lose, nothing saved.
  - *Puffer Puff* (1 player): hold a finger down and a pufferfish blows up in three steps ("Big! Bigger! Biggest!"); let go and
    it zooms about like a loose balloon, with a very rude noise. Four kinds of jobs, nine to start with and then more in a new
    order: pop the bubbles (it goes for the one the finger points at, or else the nearest, and always gets there), plug a leaky pipe with the right size, push up the lid of a treasure chest and hold it while a
    rubber duck or a toothbrush floats out, bounce a friend up to a ledge. It rests at each size, so there is time to let go. The
    wrong size only says so ("Too small! Puff up bigger!"). No timer, nothing to lose, nothing saved.
  - *Whale Spout* (1 player): a whale's water spout is an elevator. Hold a finger up in the sky: the whale swims under it and the
    spout lifts a wobbling penguin, seal, duck or polar bear, who leaps onto the iceberg or the boat when it's near. A cloud is
    different: up through it, then let go and land on top. Swung about too fast, a rider falls off with a splash and climbs back
    on (never on the first sea, and less easily after every fall). Later two ride at once. Eight seas, then more; balloons to pop
    on the way; a fountain and a rainbow at the end. No timer, nothing to lose, nothing saved.
  - *Crab Castle* (1 player): a crab walks along a log with a bucket of wet sand; tap to drop it on the castle. It lands with a
    squish, the castle jiggles, and someone moves in ("A frog moved in!"). Off the edge it goes splat, and there is always more.
    After the flag the tide comes: a crooked piece is washed off, with what's on it, to be stacked again (the second tide takes
    nothing). A castle that stood is splashed down with taps, and everybody hops out. Six castles, taller and quicker, then more.
    After two misses the crab slows down. No timer, nothing to lose, nothing saved.
  - *Lobster Snip* (1 player): baby lobsters dangle on real, swinging ropes. Swipe across a rope (or tap it) and the big lobster
    darts there: snip! The baby drops into the shell below. Eight levels: ropes to snip; bubbles tied to the sea floor, which go
    up to a boat; two ropes ("Which one first?": the one that is left swings the baby over its shell); a boat that sails to and
    fro, so it's best to wait; then the same with blue, purple and yellow shells, and three ropes at once. One swipe snips one
    rope of a baby. Beside the shell it only bounces, and a bubble brings it back up on new ropes. A bell or a trumpet can be
    snipped down as well. At the end everybody dances in a line, and there are streamers to snip. No timer, nothing to lose,
    nothing saved.
  - *Lantern Fish* (1 player): a dark sea, and a little anglerfish whose light goes where the finger goes. Eight levels: friends
    asleep in the dark (their eyes blink) wake up in the light; flowers glow and each plays its note; something big is sleeping, and
    rubbing the light over it shows piece by piece what it is; shy eels only come out for a slow light, or one that rests; a good
    look first, then "Good night, lights!" and "Find the snail!" by heart; and flowers that go to sleep again. Then the lights come
    on for a disco. No timer, nothing to lose, nothing saved.
  - *Megalodon* (1 player): be the dentist of a shark so big that only its face fits on the screen. Wiggle a wobbly tooth from side
    to side (or tap it) until it's loose, then pull: pop! A new one grows in, as a real shark's do, and the old one sinks into the
    sand. Draw circles and the sun flies round: "A hundred years! A thousand years! A million years!" The sea goes down, a mammoth
    walks by, a castle comes and goes, until somebody is at the beach. Brush the sand away, and there is the same tooth, now a
    fossil. It goes back into its own place in the museum's jaw, which bites when it's tapped and is full after six visits. Eight
    checkups, then more: two or three teeth, teeth that need more than one tug, teeth that don't show they are wobbly and have to be
    touched (the others ring like little bells), and a sneeze: "Fingers out!", or get slimed and wipe it off. A sock, a bone or a
    spoon may be in the sand too. No timer, nothing to lose, nothing saved.
  - *Old MacDonald* (1 player): market day on the farm. A customer (Grandma, a pirate, a king, an astronaut, a firefighter) backs a
    truck up to the gate, beep beep, and asks for an animal by its sound ("I want the one that says moo!"). The finger leads a
    sheepdog, and the animals run away from it: get behind the cow and chase it into the truck. Each is different: the horse
    races, the pig stops to roll in the mud, the goat jumps the hay, three chicks follow the hen, the duck swims. The wrong one is
    sent back ("Oops, that's the pig!"). Then the coins, counted one by one into the piggy bank. When the last truck is gone the
    farm is quiet and Old MacDonald is sad, until everybody comes back for a barn dance: the song gets a verse for every kind
    of animal sold so far. Eight market days, then more; from the fifth on the customer's bubble shows only a note, so the sound
    has to be heard. An animal that is wanted leans toward the gate, more so as time goes by, so plain chasing works too. No
    timer, nothing to lose, nothing saved.
  - *Dino Buddies* (1 or 2 players): the split-screen game for both boys. Every tap on either half flies a treat into one
    shared egg until it's warm; then the egg is rocked ("Rock the egg! Side to side!": swing a finger, or tap), then cracked open
    with taps, a crack at a time. With 1 player, one big dino fills the screen and every step is shorter.
    The hatched family is remembered between visits. In the sand strip by the nest, off both kids' sides: the Games
    button, the berry speaker that repeats the goal, and the two-kids disc turns on taking turns (each side lights up when it's that child's turn).
  - *Paint Pals* (1 or 2 players): split screen again, with a coloring page of an animal on each half. Rubbing a finger over it
    paints it in its real colors, each half with its own notes on one shared scale, so two kids painting at once still
    sounds like music. Tapping beside the picture flings a blob of paint onto it, so the little one can tap instead of
    rub. When a picture is nearly painted it finishes itself and the animal calls out. When both are done, the two
    animals dance and call to each other, go up on the shelf in the middle (remembered between visits), and a new pair
    arrives: lion and giraffe, puppy and kitty, monkey and parrot, cow and chick, T. rex and long neck, and seven more.
    With 1 player, one big coloring page fills the screen and the same animals come one at a time. Picture discs beside
    the pages (in the wood strip sideways): the berry speaker, a circle (an idea: paint in circles) and the picture
    frame, which opens the finished pictures (the brush goes back to painting).

  **A quiet reminder** (every game and School activity that waits for an answer): when nothing has been touched and
  nothing said for fifteen seconds, it asks its question again, just as the berry speaker would (the same words and
  wiggle), at most twice until the next touch, so a phone left on the table doesn't keep talking. Snack Time with
  *Animal names* off only wiggles the thought bubble. Animal Kitchen, Animal Doctor and Weather Wardrobe have their own
  version that also lights the next thing to tap. Never behind Settings, a call or the break screen.

- **School**: learning games, made for a home-school morning. Letters are drawn in a school-print pixel alphabet (circles
  and sticks, the way children learn to write them: one-story a and g, a crossed t, a tailed q), each letter always in
  its own color; numbers are drawn the same way. The School menu has *Today's Adventure* across the top, then its
  games as picture cards in four groups (*Letters*, *Numbers*, *Thinking*, *Stories and feelings*; two across, four in
  landscape), with *Play Together* for a toddler and a grown-up at the end. A grid button in each game goes back to the School menu.
  - *Today's Adventure* (the card across the top): three short School games in a row, with a beginning, a path and an
    end. A friend (a kangaroo, penguin, monkey, frog, owl or panda) walks across a meadow to each stop: letters first
    (ABC Snack), then counting (123 Snack or Dino Picnic), then thinking or directions (Sorting Station, Pattern Train or
    Animal Delivery), a different mix from the last one. The stop to play glows and the voice names it ("First stop:
    letter snacks!"); a tap on another stop just points to the right one. A stop is three right answers in the game
    itself (three animals fed, three deliveries, Sorting's or Pattern Train's first three questions), then it's back to
    the path for a star on that stop. After the third, the friend reaches the big star: "That's today's adventure!",
    then a picture and a line for something to do away from the phone that goes with one of the stops ("Now find three
    toys!", "Now put a toy under the table!", "Now clap, stomp, clap, stomp!"), with a written idea for the grown-up
    and a button for another adventure. A stop's grid button goes back to the path, and that stop is still next; the
    card picks an unfinished adventure up where it was; the same games opened from the list don't count, and leaving
    School ends it. Nothing is stored.
  - *ABC Zoo* (first of the games): all 26 letters, little letters first. Tap one to see it little and big, with a word
    and picture for it; the picture makes its sound, then the voice says "L is for lion!" Tap the big letters to hear
    the letter again, or the picture for its word. A button switches the board to capitals and back, and the song
    button plays the ABC song (the Twinkle Twinkle tune) with each letter lighting up in time. Words: apple, butterfly,
    cat, dog, elephant, frog, gorilla, hippo, iguana, jellyfish, kangaroo, lion, monkey, note, octopus, penguin, queen,
    rhino, star, tiger, umbrella, volcano, whale, fox ("X is in fox!"), yo-yo, zebra.
  - *Letter Path*: the letters one at a time, a to z. A trail of 26 stepping stones, little letters first; the next one
    bounces with an owl beside it, and each one opens when the one before is done. A lesson is four short steps, shown
    as four dots at the top:
    1. *Meet*: the little letter big, its capital beside it, and its word: "This is a. A is for apple!" Tap the
       letters for its name, the picture for the word.
    2. *Trace*: the letter on writing lines. Follow the star along each stroke, in the order and direction children are
       taught to write it (round letters start at the top right and go counter-clockwise; b and p go down the stick, then
       back up and around). The ink only moves forward along the stroke, so a scribble can't skip ahead; left alone for a
       moment, a ghost star shows the way.
    3. *Hear*: "Which one starts with A?" Three pictures: the lesson's word, then a second word where there is one
       (alligator, bus, cow, duck, egg, fish, gift, hand, igloo, jam, kite, leaf, moon, nest, panda, rocket, sun,
       turtle, van, watermelon). Look-alike starts (p and b, m and n, the vowels; c, k and q) are never asked against
       each other. For x it's "Which one ends with X?" (fox, box).
    4. *Find*: "Which one is a?" Three letters, with ones learned before mixed in; c, k and q and mirror letters (b and
       d, p and q) are never side by side.
    A wrong tap is answered by name ("Van starts with V!", "That's t!") and asked again; after two tries the right
    one glows. A lesson ends with one to three stars (three for no wrong taps); the best is kept, and any lesson done
    can be done again.
    For now the lessons use letter names only: the letter sounds (each cut by the voice tool from the narrator saying a
    word, see [`tools/voices/`](tools/voices/README.md)) aren't right yet, so they're only on each letter's parent
    page, to check them.
  - *ABC Snack*: Snack Time with letter cookies. After the first "feed the animals" line, each animal just asks:
    "Puppy wants an S!" Its thought bubble shows an ear, never the letter, so the child has to know it (tap the bubble
    to hear it again). It grows with the child: big letters, then (after eight right on the first try in a row) mostly
    little letters ("Frog wants a little b!"); three misses in a row steps back. It always asks by the letter's name,
    never its sound (the letter sounds stay in the Letter Path's lessons). Letters come a few at a
    time, A to Z like the Letter Path (A to F first); a new group joins once most of the current ones are known. After
    the first few animals, now and then every cookie's letter is drawn in plain ink, so the child goes by the letter's
    shape rather than its color (Find in the Letter Path does the same in its last round). A wrong cookie is
    never a loss: a head shake, the voice names the cookie that was tapped ("That's N!") and asks again, and after two
    tries the right one glows. Look-alikes (b and d, p and q) stay apart until the child knows most letters. A right
    cookie gets a crunch and "Yum!"
  - *123 Zoo*: the numbers 1 to 10 in the same pixel print. Tap one and that many animals hop into a ten-frame (two
    rows of five, the way early math shows a number: seven is "five and two more"), each counted out loud ("One! Two!
    Three!"), then "Three zebras!" and they all call. One lion, two elephants, three zebras, four penguins, five frogs,
    six ducks, seven monkeys, eight butterflies, nine chicks, ten fish. Tap the frame to count again; the 10 button
    counts ten stars ("Count to ten!") and cheers.
  - *123 Snack*: an animal walks in thinking of a number: "Puppy wants three bones!" Under it, empty boxes (five, or
    ten once it asks for more than five), a basket of its food and a green check. Each tap on the basket drops one snack
    into the next box, counted out loud and numbered; tapping the boxes takes the last one back. The child taps the
    check when it's right: the animal eats them all ("Yum! Three bones!") and earns a sticker. Too few or too many is
    said gently ("Two is not enough!", "Four is too many!") and asked again; after two tries the boxes it wants glow.
    With the parent setting *Help count*, there are exactly as many boxes as it wants and it eats as soon as they're
    full (for a toddler, or to teach counting first). Up to three for the first three animals, then up to five, and up
    to ten after ten. Monkey and bananas, penguin and fish, puppy and bones, giraffe and
    leaves, turtle and strawberries, parrot and blueberries, frog and flies, elephant and peanuts, kangaroo and carrots,
    gorilla and oranges, rhino and apples.
  - *Dino Picnic*: a dinosaur wants a number of snacks ("T rex wants three drumsticks!", the number in its bubble).
    More snacks than it wants lie scattered on the picnic blanket; tap them onto its plate, where they land in a jumble
    (no boxes to read the number from), so the child counts the snacks themselves. Tap the plate to put the last one
    back, and the green check to feed it: "Yum! Three drumsticks!" Too few or too many is said gently, and after two
    tries rings on the plate show how many. One to three for the first three dinos, then up to five. T rex and
    drumsticks, long neck and leaves, triceratops and ferns, stegosaurus and ferns too, pterodactyl and fish. With
    *Help count* the rings are there from the start and the dino eats as soon as they're filled.
  - *More Snacks* (early math, made for about age 3½): two animals, each with a little pile of its own snack, one to
    five of them. "Who has more snacks?" Tap the animal with more. A wrong tap lines the two piles up, one next to one,
    and the extra snacks glow ("Let's line them up!"), so the answer can be seen without counting; a second wrong tap
    makes the right card glow. A right tap gets a star, "Yes! The puppy has more!", and the same line-up. It starts by
    showing the line-up once, then gets gently harder: piles three apart, then two, then one; tidy piles like dice
    first, then scattered ones, and one round where the smaller pile is spread out and the bigger one bunched up, so
    it's the number that counts, not how much room the pile takes. Never two the same number. Six stars, then an idea
    for snack time at home. Snack Time's animals whose snacks you can count take turns (every snack its own).
  - *Animal Delivery*: a nine-stop route for vocabulary and following directions. The voice says "Put the apple
    under the tree!" A single object starts the route; after three deliveries the child chooses the requested object
    from three parcels, then drags it or taps its destination (the ring, or the box, table or tree itself). In the box/on the table come first, then under the table,
    then under the tree/next to the box in a mirrored garden. The speaker replays the instruction. Wrong objects and
    destinations get gentle feedback and hints after two tries. Nine stars show route progress, followed by a present
    and a play button for another route. No carrier animal sits beside the pickup. Objects: apple, banana, present,
    star, egg and ball. After the route, the balls button starts harder deliveries: how many, which color, which size
    ("Put two red balls next to the box!"), taking one back with the yellow arrow and checking with the green tick.
    Nothing is saved as learning evidence.
  - *Sorting Station*: "Find the same one!", then one the same color, the same shape, the same size, and a rule switch
    at the end: the same picture sorted first by shape, then by color ("Now find one the same color!"). Shapes are
    squares, circles and triangles in four colors, big or small, different each play. The picture to match sits on a
    card exactly the size of the answer cards, so big and small look the same there as in the answers; "the same
    size" shows the same shape twice, one big and one small (two answers, so the answer is never just the odd one
    out), and the one in the picture's color is the wrong size.
  - *Pattern Train*: a bus pulls four or five wagons and a glowing "?" wagon: "What comes next?" It gets harder
    gently: first a whole demonstration train goes by, each wagon hopping with its own note ("Watch the train!"), then
    "Now you!" with a two-wagon pattern in colors, then animals, then big and small (two answers, and either size can
    be next); then a two-and-one pattern and a three-wagon pattern, each after its own demonstration ("A new train!
    Watch!"). The train is four or five wagons long, so the "?" falls on a different part of the pattern each play.
    A right answer makes the wagons bounce in a little tune. Afterwards the kids can make their own train from colors
    and a duck.
  - *Story Time*: opens on a shelf of stories, each cover a friend and the story's last picture ("Pick a story!").
    Tapping one reads its three picture pages aloud, then asks picture questions about it, including what happened
    first and last; a wrong picture gets the page read again. *Duck's Garden* (Duck plants a seed, waters it from a
    pail, a sprout comes up), *Owl and the Egg* (an egg in a nest cracks and a chick comes out) and *Frog's Rainy Day*
    (gray clouds, rain, a rainbow). A page turns by itself a moment after its line has been heard (the toy waits for
    the voice itself, so a slow download never cuts a page short); the berry speaker or a tap on the picture reads the
    page again from the start, and the page waits for that reading. Leaving, the background or Settings stop the
    story where it is; back in front, the page is read again before it turns. The back arrow returns to the shelf,
    and so does the book button at the end. Two buttons at the top of the shelf choose how to read: the "?" (stories
    and questions, as above, the default) or the grown-up and child (**read together**): each page is read and then
    waits for a grown-up's green arrow (a back arrow returns a page), with no questions; the speaker or the picture
    reads it again, and each page shows a short idea for the grown-up ("Make the rain sounds together: drip, drop,
    splash!"). The choice isn't saved.
    New stories are a few lines of data in `BOOKS` plus their pictures in `STORY_CARDS`.
  - *Feelings Friends*: a two-page picture story about a friend, read aloud like Story Time ("Owl builds a tall
    tower." "Chick knocks it down! Owl stomps and stomps!"), then "How does Owl feel?" with three faces to choose from
    (happy, sad, mad, scared). The second page always says how this friend reacts (tears, stomping, hiding), so the
    feeling comes from the friend, not from the event alone: another friend might feel differently. The friend's face stays hidden until the feeling is named, so it's worked out from what happened rather
    than matched; then the face appears. For the hard feelings, what helps comes next, with two kind answers that are both
    right and one that never is: asking for a hug (a heart: "Duck can ask for a hug!"), a big breath (a face blowing a
    pinwheel) or a grown-up (a grown-up holding a child's hand), but never grabbing the toy (a hand snatching a teddy). There are two
    stories for each feeling, each about a different friend (a present, a party; a friend going home, a balloon
    floating away; a tower knocked down, a picture scribbled on; thunder, a crocodile), and each play tells one per
    feeling in a new order. These four work like the other School games: nothing to read, the question as a big
    picture and a short spoken line (the berry speaker repeats it), three framed picture answers in a new order every
    time, stars along the top, a gentle "uh-uh" and a hint for a wrong one and a glow after two, and the next round
    coming by itself after a cheer. The end screen has play again and one idea for doing it together away from the
    phone.
  - *Play Together* (the last card): for a toddler with a grown-up beside them. One big picture at a time, with its
    line spoken when it shows and a short idea for the grown-up written underneath; the arrows turn the pictures both
    ways, in a new order each time, a picture to name and then something else. Animals and things to point at and name
    ("Where's the duck?", and a tap says "Duck! Quack quack!" after the quack), copy-me moves (clap, wave, stomp), a
    ball that goes in and out of a box, apples from one up to four ("More apples!"), two children taking turns ("Your
    turn!", "My turn!"), a taped box that opens on a surprise ("Open!", "Closed!"), and find the same one (two pictures
    under a third: the other one is just named, its twin gets "The same!" and a new picture comes). There's no right or
    wrong: no stars, hints or quiet reminders, nothing stored. A tap waits for the word to start, so fast tapping still
    hears it.
  - Parents get a page in settings: every Letter Path letter with its stars (tap one to hear its sound and lesson
    line, see its words and how to say the sound), In order or All open, and starting the path over; and ABC Snack's
    stage and the letters it has seen the child know, with a way to fix it at big letters, little letters or sounds.
- **First Words**: four small apps for saying first words together, for the youngest and a grown-up side by side. Each is one
  short routine, always the same: hear the word, slowly, then a quiet wait of about four and a half seconds with a soft
  glow (the child's turn: a word, a sound, a wave, a look or a tap), then the fun part, whether or not anything was said,
  with the word once more. There are no questions, no wrong answers and no score; nothing is stored, and the microphone is
  never used. A line at the bottom of each screen tells the grown-up what to do.
  - *Say It*: one big picture at a time ("Ball!" ... "Ball!" ... wait ... "Ball! Bounce, bounce!"). Four words, each twice, then
    the next four: animal sounds (moo, baa, woof, quack), play (ball, pop, beep, boat), everyday words (up, hi, bye-bye, uh-oh),
    food (milk, banana, cookie, apple) and home (baby, shoe, book, night-night). Tapping the picture says it again; the green
    arrow goes on.
  - *Ready, Set, Go!*: "Ready." "Set." and then the wait: a sound or a tap is "Go!" (or it goes by itself) and the car, ball,
    rocket or boat is off. "Again?" waits for a tap.
  - *More Bubbles*: five big bubbles to pop ("Pop!"), "All gone!", "More?" and the wait before more come.
  - *Peekaboo*: "Where's the dog?", the wait, then the quilt drops: "Peekaboo! Hi, dog!" Eight friends take turns.

## School roadmap and progress

Track the learning improvements in [School learning roadmap](SCHOOL_ROADMAP.md).
For a Codex/Claude handoff or a request to “continue,” read [HANDOFF.md](HANDOFF.md) and [AGENTS.md](AGENTS.md) before editing.
The checklist covers parental controls, School-only mode, separate child profiles, meaningful
learning progress, guided lessons, new activities, and verification.

| Phase | Planned work |
| --- | --- |
| 1 | Parent PIN, app restrictions, School-only mode, play time, School sounds (child profiles on hold) |
| 2 | Improvements to existing learning activities (skill tracking on hold) |
| 3 | Today's Adventure, Dino Picnic, Sound Safari, and Animal Delivery |
| 4 | Sorting, stories, patterns, feelings, and useful parent summaries |

Implementation status and completion evidence are maintained in the roadmap. Check off tasks
there as they are implemented and verified.

## Animal voices

Most animals are **real recordings** from [Wikimedia Commons](https://commons.wikimedia.org/), all public domain, CC0,
CC BY or CC BY-SA, credited in [`assets/sounds/CREDITS.md`](assets/sounds/CREDITS.md). Each is cut to its best call
and levelled by [`tools/sounds/`](tools/sounds/README.md). The dinosaurs, which nobody has recorded, are designed the
way film sound designers do it: real animals slowed down and layered. Animals with no good free recording keep a
synthesized call, and so does the copy with no sound files. Those are modeled on the real animals: a buzzing "vocal
cord" source shaped by throat and mouth resonances, with the real call's pitch swoops, growl and breath, under about
2 seconds, and the animal finishes its call before it talks.

**Made for the phone's own speaker.** A phone speaker plays almost nothing below 300 Hz, so a deep sound that's
loud on headphones can vanish on the phone (measured through a model of that speaker, the old dinosaur footsteps lost
33 dB, a real lion's roar 9 dB, a slowed-down T. rex 13 dB). Every sound, recorded or synthesized, is now judged the way
that speaker plays it: deep sounds carry their weight in the mids (a knock in a footstep, harmonics in a hum, less
bass and more presence in the roars), and every animal call is levelled to the same loudness on the phone, within
about 1 dB of each other, and never a blast on headphones. A soft limiter rounds off peaks, so nothing clips.

| Animal | Its call |
| --- | --- |
| Lion | a male lion roaring (recording) |
| Elephant | an elephant trumpeting (recording) |
| Giraffe | a soft "mmm" hum (giraffes really hum), then munching (synthesized) |
| Zebra | a horse's whinny (recording) |
| Monkey | a chimpanzee's pant-hoot building up into two screams (recording) |
| Penguin | an African penguin's bray, twice: haw haw (recording) |
| Hippo | a wheeze-honk: a squeaky in-breath, then rhythmic honks (synthesized) |
| T. rex | a lion's roar slowed down, an alligator's bellow under it and a low elephant trumpet (designed) |
| Long neck | a gentle "hoooom", then two big footsteps (synthesized) |
| Triceratops | two nose snorts and a grunt (synthesized) |
| Stegosaurus | an alligator's grunt, slowed down, then two footsteps (designed) |
| Pterodactyl | a red-tailed hawk's scream, a little slower and lower (recording) |

The camera scenes, Wild Tap and the games use the same sounds, plus recordings of a tiger's growl (also the leopard),
a macaw, a frog, an owl (sped up: a great horned owl hoots too deep for a phone speaker), a cow, a pig, a sheep, a goat,
a bee, a dog, a cat, a duck, chicks (also the baby dinosaur) and a splash, and synthesized gorilla chest beats, a rhino's snort, a sloth and more.
Ta-Da Safari's fifty animals each have a sound: the peacock, the wolves, the rooster, the woodpecker, the rattlesnake,
the donkey, the turkey, the kookaburra, the toucan and the pelican are recordings, the others are synthesized (some made up: nobody knows what a jellyfish says).

## The voice

Everything the toy says is recorded ahead of time with natural-sounding neural voices (Kokoro, an open
text-to-speech model) rather than read out by the phone's built-in speech voice. A narrator does the prompts and
games, and every animal on the phone has its own voice:

| Who | Voice | Talking speed |
| --- | --- | --- |
| Narrator | American woman (`af_heart`) | 0.93 |
| Lion | American man (`am_michael`) | 0.92 |
| Elephant | British man (`bm_george`) | 0.9 |
| Giraffe | American woman (`af_bella`) | 0.94 |
| Zebra | American woman (`af_sarah`) | 1 |
| Monkey | American man (`am_puck`) | 1.06 |
| Penguin | British woman (`bf_emma`) | 1.03 |
| Hippo | American man (`am_echo`) | 0.94 |
| T. rex | American man (`am_onyx`) | 0.9 |
| Long neck | British man (`bm_fable`) | 0.88 |
| Triceratops | American woman (`af_kore`) | 0.98 |
| Stegosaurus | American woman (`af_aoede`) | 0.96 |
| Pterodactyl | American woman (`af_nova`) | 1.02 |

- **Calls** sound like calls: the animal's voice goes through a gentle phone-line filter, and the phone itself
  ("Calling Lion!", "Lion is calling you! Ring ring!") speaks in the narrator's voice.
- **Made for the phone's speaker**: a phone's own speaker plays almost nothing below 300 Hz, and some voices carry
  more down there than others, so every clip is voiced for it (a little less bass, a little more clarity around
  3 kHz) and levelled by how loud that speaker plays it: every character comes out at the same loudness, 3 dB over the
  animal calls. Clips play through the same sound engine as the animals, so they follow the phone's volume buttons and
  never cut them off.
- **Offline**: clips are small MP3s (`assets/voice/`, about 17 MB in all). After the first tap (with the offline helper,
  the service worker, installed), the clips of the parts of the toy switched on in App access download in the background (a few at a time, each tried three times) into the
  offline cache. **Settings → Offline** says how far it got, offers **Try again** for files that didn't come through,
  **Save everything** for the rest, and says **Ready offline** only after looking up every needed file in the cache
  (with the service worker installed).
- **Family names** (a contact you add) have no recording, so those lines use the phone's own voice when the silent
  switch setting is off, and are skipped when it's on (the phone's voice would silence the sound effects).

[`tools/voices/`](tools/voices/README.md) records them. It reads every line from `index.html`, so new lines get
recorded the next time it runs, and `npm test` fails if any line the toy can say has no recording.

**Your own recordings** (from the zoo, say) can replace any sound: drop them in `assets/sounds/` and list them in
`sounds.json`. See [`assets/sounds/README.md`](assets/sounds/README.md).

The big yellow home button is always in the same spot and always goes home. The talking voice speaks only where a parent
turns it on in settings (phone calls and Wild Tap's Find It to start with), every tap answers
on `pointerdown` with sound and motion, there are no failure states, and two kids can tap at once.

![Portrait screens](screenshots/portrait.jpg)
![Landscape screens](screenshots/landscape.jpg)

## Look around

The pretend camera follows the phone (settings: **Pretend camera: Move the phone / Drag only**, Move the phone by
default). Each world is a full circle: 3,200 world units is one turn, the right edge joins the left with no seam, and
more sky (deepening to blue overhead, with high clouds; in the jungle, more treetops) and more ground (pebbles and
tufts) carry on above and below for looking up and down.

- **How it maps**: turning the phone turns the scene by the same angle, and tipping it up or down looks up or down, up
  to 80 degrees. The picture spans about 85 degrees across, like a wide phone camera, so a full turn is about four
  screens. Held upright, the picture shows the horizon high up and the animals below it. The picture doesn't roll when
  the phone tilts sideways: pixel art never rotates.
- **Dragging still steers**: a drag adds a turn; a drag up or down drifts back to where the phone points.
- **Laid flat** (on a table or a lap), the phone goes back to plain dragging and the usual view, so a toddler doesn't
  just see the ground. Lifted again, it follows the phone from where the picture is.
- **Permission**: iPhone asks once before a website can use motion, and only as a finger lifts at the end of a tap
  (asking as it touches down, which is when the toy's buttons answer, gets a silent no). The toy only asks from a
  parent's tap: Start on the getting-ready card, or in settings *Move the phone* (the camera), *Tilt and touch* (the
  tilt games), or *Done* while motion is still off. One yes covers both. When the toy opens, Safari quietly reuses an
  earlier yes. The settings notes say whether motion is working now; if Safari has forgotten (it may after it's
  closed), tap *Move the phone* or *Tilt and touch* again. In Guided Access, leave **Motion** on
  in its Options. Android phones share motion without asking.
- Taps on animals, hidden animals and photos all work across the join and while the phone moves.

## The real camera

On from the start alongside the pretend camera (settings: **Camera: Pretend / Real / Both**, Both by default; Pretend
turns it off). It's laid out like a phone camera, in the
toy's own pixel style: a big live picture, the shutter under it, and along the bottom the last photo, the modes and a
flip button. With **Both**, the modes are the pretend safari, Photo and Selfie; with **Real**, just Photo and Selfie.

- **Photo**: the back camera. 1×, 2× and 3× buttons sit on the bottom edge of the picture (the camera's own zoom where
  the phone offers it, otherwise the picture is enlarged). Swipe across the picture to change the look:
  Normal, Pixel, Comic, Rainbow, Mirror, Sunny, Ocean, Black and white, Upside down. A tap shows a focus square.
- **Selfie**: the front camera, shown as a mirror. A strip of round bubbles runs through the shutter ring, like the
  lens strip in Snapchat: slide it, tap a bubble, or swipe across the picture. The one in the ring is on. First come
  the costumes, pixel-art animal heads with a hole for the face: lion, T. rex, elephant (trunk hat and floppy ears),
  giraffe, monkey, zebra and stegosaurus. Each one makes its animal's sound when it goes on. Then the same looks as
  Photo mode.
- **The photo is what the kids saw**: the same code draws the live picture and the saved photo (look and costume
  included), at 640 pixels on the long side, saved as a JPEG.
- **Privacy**: photos stay on the phone, in Safari's storage for this page (IndexedDB), and never go anywhere. The site
  has no server. Clear photos (settings) deletes them, and so does clearing Safari's website data.
- **Only while it's on screen**: the camera runs only while the Camera app is open, and stops when the kids leave it,
  the phone locks or the toy goes to the background (the green camera dot goes away). It asks for pictures only, never
  the microphone: on an iPhone, using the microphone moves all sound to the earpiece.
- **Permission**: Safari asks the first time Photo or Selfie opens (the Camera starts on the pretend safari, so it
  doesn't ask until then). Choosing Real or Both in settings asks right then, so the question comes while a parent is
  holding the phone. To stop Safari asking again: tap the page menu (**aA**) next to the web
  address, then **Website Settings › Camera › Allow**. If the camera is refused or missing, the pretend camera shows
  instead, and settings say what happened and how to allow it.

## Pixel art

Every picture is pixel art placed one pixel at a time: no emoji, no vector drawings, no photos except your family's.

- **Sprites** live in `index.html` as text, in the `PIX` block: a palette, then one row of letters per row of pixels.
  Each letter is a color and `.` is see-through. Edit a row, reload, and the picture changes everywhere.
  There are 100: 37 animals and dinosaurs (32×32, facing left), 7 little 16×16 animals for far away in the camera,
  32 things and treats (Snack Time's foods and Paint Pals' brush among them), the 5 app icons, 18 buttons, checkmarks,
  player badges and status-bar icons, and the toy's own home-screen icon.
  `npm run sprites` draws them all on one sheet:

  ![Every sprite](screenshots/sprites.png)

- **The camera world** is painted on a grid of 640×200 pixels (5 world units per pixel), sky and ground in flat
  bands with a little ordered dither where they meet, and joins round at its ends (the hills rise a whole number of
  times per lap, the clouds drift round, and props near the join are drawn on both sides). Trees, ponds, rocks, palms and the volcano are painted with the
  same tools as the sprites (shapes, then shading and an outline), and the scene is scaled up with hard edges. Animals are
  drawn at whole-number sizes and never rotated: they walk, hop and peek, and sway by shuffling one pixel.
- **Buttons, cards and backgrounds** are pixel pictures too, painted by the script on a 3-CSS-pixel grid: frames with
  notched corners for every button (CSS `border-image` stretches the middle), round pixel buttons, and a background for
  each screen painted to fit it and repainted when the screen changes size.
- **Fonts**: [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) for words and
  [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) for numbers (its 3, 5 and * are easy to tell apart).
  Both are bundled into `index.html` (`tools/embed-display-font.cjs`, `tools/embed-number-font.cjs`, from the
  `@fontsource` packages; licenses in `assets/fonts/`), so the toy asks no other site for anything.
- **Photos** are saved at one pixel per art pixel and shown scaled up with hard edges, so they stay sharp and small.

## Put it on the phone

1. **Put it online over HTTPS.** Pick one:
   - **GitHub Pages (public, easiest):** the workflow in `.github/workflows/deploy-pages.yml` publishes the toy
     whenever it changes on `main`, at **https://deltasnull.github.io/KidPhone/**. One-time setup in the repository on GitHub:
     **Settings → Pages → Build and deployment → Source: GitHub Actions**. On a free GitHub plan the repository must
     be public for Pages to work (Settings → General → Danger Zone → Change visibility). To publish by hand:
     Actions → *Deploy to GitHub Pages* → **Run workflow**. Only the toy is published: no tests, tools or
     `assets/family/`. Anyone with the link can open it, so family contacts don't work there.
   - **Your own server (private, needed for family contacts):** any static file server works (Caddy, nginx, a NAS
     web server). Upload `index.html`, `manifest.webmanifest`, `sw.js`, `icons/` and `assets/` (with
     `assets/family/` if you add family contacts).

   Every link in the page is relative, so it works at a domain's root or in a subfolder like `/KidPhone/`.
2. On the iPhone, open the URL in Safari, then **Share → Add to Home Screen**. Opened from that icon, it runs full screen
   with no Safari bars, and it keeps working offline once loaded (the service worker caches it). Before a trip, open
   Settings and check that **Offline** says **Ready offline** (or tap Save everything while on Wi-Fi).
3. **Guided Access**: Settings → Accessibility → Guided Access → on, and set a passcode. Open Toy Phone, then
   triple-click the side button to start. Triple-click and enter the passcode to leave.
4. **Silent switch**: with the parent setting *Sound when the phone is on silent* on (the default), the toy plays even
   when the ring/silent switch is set to silent. Turn it off to have the toy follow the switch like other web pages.

Home-screen apps keep their own storage, so photos taken there don't show up in Safari's copy, and the reverse.
Opened from the home screen, iOS lays the page out as if the status bar still took its own space, yet draws it from the
top of the screen, which would leave a status-bar-high strip empty at the bottom; the toy notices and fills the screen.
Either way, Home sizes its icons from the room it really has, so all six always fit.

## Parent settings

Hold the clock in the top-left corner for **3 seconds**. If **Parent PIN** is On, enter it to open settings. A quick tap only wiggles the clock. Settings is in five tabs along the top, one shown at a time: **Access** (PIN, app access, play time, calls), **Sound** (silent switch, School sounds, voice), **Camera**, **Games** (game stages, which games are on the menu, tilt games, and School's ABC Snack, 123 Snack and Letter Path) and **More** (offline, photos, Try it). It opens on the last tab used since the toy started; the arrow keys move between tabs. With a keyboard, focus the clock and hold Enter or Space; with VoiceOver it's announced as "Parent settings: hold for 3 seconds" (double-tap and hold). While Settings or the PIN screen is open, the rest of the screen is out of reach, Escape closes it and focus returns to the clock; the PIN screen tells a screen reader how many digits are in. With **Reduce Motion** on, animations play once and flying snacks and treats jump straight to where they go.

### App access and parent PIN

- **School only:** launches directly into School; Home returns there. Phone, incoming calls, Games (including nested games), Camera, Photos, and Music are unavailable.
- **Custom:** choose which sections are available: the six on Home, and Photos on its own (with Camera off and Photos on, Home's camera icon becomes the album). At least one must remain available. Disabled sections are hidden and blocked at navigation entry points.
- **Full phone:** everything is available, preserving the original experience.
- **Parent PIN** is the first settings row and defaults to **Off**. School only and Custom work with just the hidden clock hold. Turn the switch **On** to create and confirm a four-digit PIN; **Change PIN** appears while protection is on. Canceling setup leaves it off.
- Turn PIN protection **Off** inside unlocked settings to stop being asked. App restrictions remain in place. Its salted digest is kept locally so turning it back on can reuse the same PIN; turning it off clears failed-attempt delays. Existing configured PINs stay enabled when upgrading, until a parent switches them off.
- Camera permissions are not requested while Camera is disabled, and motion only for what's allowed: the pretend camera (Camera allowed, *Move the phone*) or the tilt games (Games allowed, *Tilt and touch*). Neither is asked for in School only. Disabling Camera stops its stream; disabling Phone ends an active call.
- Access choices and the PIN digest are saved locally. Closing/reopening and offline use preserve them. Safari and the home-screen app can have separate storage, so configure each copy you use.
- Five incorrect PIN attempts cause a 30-second delay that survives reloading. Leaving settings, pressing Home, or backgrounding the app closes the parent session.
- The PIN is a child-facing settings gate, not device security. Continue using **Guided Access** to keep the child inside ToyPhone.

**Forgotten PIN:** there is no child-accessible bypass. If a parent has access to browser developer tools, removing only the local storage key `toyphone.access` resets the PIN and app policy while preserving other ToyPhone data. Otherwise, removing this site's browser/app website data resets the PIN **and also deletes locally stored progress and photos**. Recovery returns the app to Full phone; configure restrictions again before handing it over. The app cannot recover a forgotten PIN.

### Play time

- **Off** (the default), **15 min**, **30 min** or **1 hour**. When the time is up, the voice says "Almost time for a break!" and a little moon shows in the status bar; the child can finish what they're doing. The session ends as they leave it (or at a menu, or after two minutes): a sleepy owl under the moon covers the toy with "Time for a break! See you soon!" The home button doesn't get past it and no calls come in.
- Only a grown-up starts more play: hold the clock (and enter the PIN, if set), then **Start a new session**, a longer limit, or Off. The break screen stays until then, even if the toy is closed and opened again.
- Only time with the toy on screen counts (not settings, not the phone asleep), and each day starts fresh.
- **Try it → Play-time preview** demonstrates the heads-up and owl without changing the real session. Press Home to return to parent settings at the Home screen (School in School-only mode). This also works when the limit is Off; Home exits only the preview, not a real break.

**Not planned for now:** child profiles and progress tracking are on hold while the toy is being tested. See [the roadmap](SCHOOL_ROADMAP.md) and [current handoff](HANDOFF.md).


**Getting ready**: when the toy opens and Safari still needs an OK for something it's set to use (motion for *Move the
phone* or the tilt games, the camera for Real or Both), a card asks a grown-up for one tap before handing it over: **Start** runs Safari's
questions one after another (tap Allow on each), **Not now** skips them. Safari only asks about motion during a tap, so
this is the one moment it can be asked without the kids seeing it. Nothing to ask (allowed before since Safari opened, or
turned off in settings): no card.

- Incoming calls on/off
- No volume setting: the toy plays at full level and the phone's own volume buttons set how loud it is
- Sound when the phone is on silent (on by default)
- **Game stages**: Step by step (the default) or Pick any stage. Step by step, the games that build up (Train Tracks,
  Snack Time, Cookie Shop, Animal Kitchen, Animal Doctor, Weather Wardrobe) start easy and move on
  by themselves, and Animal Delivery offers its harder rounds
  only after a finished route. Their map and picture buttons are for looking: every place, cookie, dish, tool or weather at
  a glance, a tap only hops, and the green arrow goes back to the very same moment. Snack Time, which has no levels, lets
  a place with shadows be picked. Pick any stage lets the maps and pickers jump
- **Games menu**: *Choose the games* unfolds a switch for each game. Off: its card leaves the menu and it can't be opened;
  nothing it remembers is lost. At least one stays on (to hide them all, use Access, Custom)
- **ABC Snack**: Grows (the default), or fixed at Big letters or Little letters, with the current stage and the
  letters the child knows (picked right by name on the first try three times)
- **123 Snack**: Count myself (the default: the child decides how many and taps the check) or Help count (the boxes
  show how many)
- **School sounds**: On (the default), Quieter or Off: animal sounds, crunches and cheers in the School games. The lesson
  voice always speaks, so a question the child has to listen to never goes silent
- **Letter Path**: In order (the default: each letter opens when the one before is done) or All open, and how many are
  learned; **Every letter** unfolds every letter with its stars, and a page for each letter: its words, how to say its sound, *Hear the sound* and *Hear the words*.
  *Start the path over* clears the stars, with a confirm step
- **Camera**: Both (the default: the pretend safari plus the phone's camera), Real (the phone's camera only) or
  Pretend (no real camera), with a note on whether the camera is allowed and how to allow it
- **Pretend camera**: Move the phone (the default: the scenes follow the phone; tapping it is what lets Safari ask
  about motion) or Drag only, with a note on whether motion is working
- **Tilt games**: Tilt and touch (the default: Shark Reef, Ball Trail and Star Flight steer by tipping the phone as well as by a
  finger; tapping it is what lets Safari ask about motion) or Touch only, with a note on whether motion is working
- **Voice**: a checkbox for each place the talking voice can speak. Animal sounds and music always play (in School, as
  *School sounds* says). School and Wild Tap's Find It ask their questions out loud, so those two are always on.

  | Checkbox | What the voice says | Starts |
  | --- | --- | --- |
  | Phone calls | The animals talk when you call them and when they call you | on (a call is the animal talking) |
  | Wild Tap: Find It | "Where is the giraffe?" | always on (the game is the question) |
  | Opening apps | "Hi buddy!", "Phone! Who do you want to call?", "Tap the egg!" | off |
  | Animal names | The animal's name after its sound, Wild Tap facts, hatched babies, what each Snack Time animal wants, finished paintings | off |
  | Camera and Photos | The animals in view and in each picture | off |
  | School | Letters, sounds, words and counting in the School games | always on (the games ask out loud) |
  | Keypad numbers | Each number pressed | off |
  | Music | Instrument and song names | off |

- Clear photos, with a confirm step built into the page
- Ring now and Test sound, for checking the phone
- Whether the sound engine is running, whether the recorded voice loaded, and how many family contacts loaded

## Family contacts

Contacts with a real photo and recorded voice clips ("Hi buddy, it's Daddy!"). See
[`assets/family/README.md`](assets/family/README.md). That folder is git-ignored apart from its README and example,
so private voices and faces stay on your server.

## Check on the real iPhone

The automated test runs in Chromium, so these need a person and the phone:

- [ ] Sound plays on the very first tap
- [ ] The animal calls, drums and ringtones play, and keep playing after the voice talks
- [ ] With the ring/silent switch on silent, the animals and the voice still play (the setting is on by default)
- [ ] The voices sound right: the narrator, and each animal on a call (they were checked here by transcribing every
      clip with a speech recognizer, not by ear)
- [ ] The animal calls sound right on the phone's speaker. They were checked here with spectrograms, not by ear
- [ ] Guided Access session: nothing leads out of the page
- [ ] Portrait and landscape
- [ ] Two kids tapping at once
- [ ] Shark Reef, Ball Trail and Star Flight on a real iPhone: steer by tilt after allowing motion on the getting-ready card (and after tapping Tilt and touch in settings), held at a comfortable angle, in both landscapes, after lock/unlock, and with Guided Access Motion on; with motion denied and with Touch only, a finger still steers. Try with Camera disabled and Games allowed. Watch whether the children can steer comfortably and whether the speed suits them.
- [ ] The real camera (settings: Camera: Both): Safari's question comes when you pick it, Allow sticks, the back and
      front cameras show, the costumes line up with a face at arm's length, photos save and survive a reload, and the
      animal sounds keep playing while the camera is on
- [ ] The camera turns off (the green dot goes away) when you go home, lock the phone or switch apps
- [ ] Look around (settings: Pretend camera: Move the phone; Safari asks, tap Allow): turning and tipping the phone
      moves the scenes the same way, a full turn comes back round, laying the phone flat goes back to dragging, and it
      still works in Guided Access with Motion on. Then close Safari, open the toy again and see whether it still moves
      without asking (the settings note says)
- [ ] The letter names in School sound right ("Puppy wants an S!", "That's Q!", "A is for apple!"). The voice model is given
      each letter's name as exact phonemes (respelling made "A" sound like "eye"), and a speech recognizer heard them,
      but listen once
- [ ] The 26 letter sounds (settings, Letter Path, tap a letter, *Hear the sound*): each is cut from a word and was
      checked by measurement and on a spectrogram, never by ear. Hisses (s, f) should be a clean hiss, puffs (p, t, k,
      h) short with no "uh", held sounds (m, n, l, r, v, z) steady
- [ ] Tracing on the phone: the star follows a finger along each stroke, and a scribble doesn't count
- [ ] Play time (settings: 15 min): when it's up, the moon shows and the voice gives the heads-up; leaving the game
      brings the sleepy owl; the clock hold (and PIN) gets a grown-up to *Start a new session*
- [ ] School sounds Off: the School games are quiet except the voice, and the other apps still make their sounds
- [ ] The quiet reminder: leave a School game or Snack Time alone and the question comes again after fifteen seconds,
      twice at most; it should feel like a nudge, not nagging
- [ ] 123 Snack, Count myself: adding, taking back and the green check feel right for the 3-year-old; Help count for the toddler
- [ ] Listen to *If You're Happy and You Know It*. Its melody was written from memory, so check it by ear
      (notes live in the `SONGS` list in `index.html`)

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The whole toy (HTML, CSS and JS in one file) |
| `manifest.webmanifest`, `icons/` | Add to Home Screen name and icons (PNGs made from the `appIcon` sprite) |
| `sw.js` | Offline cache: network first, so updates show up on the next launch (the saved copy answers after 3 s on a slow connection) |
| `assets/family/` | Private family contacts (see its README) |
| `assets/sounds/` | Optional real animal recordings (see its README) |
| `assets/voice/` | The recorded voice: one MP3 per line, and `voice.json` listing them |
| `tools/voices/` | Records the voice (see its README) |
| `tests/smoke.cjs` | Playwright smoke test |
| `tests/pages.cjs` | GitHub Pages check: builds the site like the workflow, serves it under `/KidPhone/` and opens it as an iPhone and an Android phone |
| `tools/lint.cjs`, `eslint.config.cjs` | `npm run lint`: ESLint on index.html's script and sw.js (duplicate keys, unused variables, undefined names) |
| `tools/embed-display-font.cjs` | Rebuilds the embedded Pixelify Sans block from @fontsource |
| `docs/archive/` | Finished roadmap items and older handoff entries |
| `tests/retry-crash.cjs` | Runs a test file once more if the browser engine crashed before any check failed (CI runs every browser test through it) |
| `.github/workflows/deploy-pages.yml` | Publishes the toy to GitHub Pages |
| `tools/make-icons.cjs` | Makes the home-screen icon PNGs from the `appIcon` sprite |
| `tools/sprite-sheet.cjs` | Draws every sprite on one sheet (`screenshots/sprites.png`) |
| `tools/make-artifact.cjs` | Builds the claude.ai artifact version (no PWA bits) |

## Develop and test

```sh
npm install        # Playwright, ESLint and the two pixel fonts
npm run lint       # ESLint: duplicate keys, unused variables, undefined names (CI runs it first)
npm test           # iPhone portrait 390×844, landscape 844×390, and 390×664 (Safari with bars)
node tests/shark-reef.cjs # four phone layouts, Reef Log, rescue, chest and celebration
node tests/turtle-tide.cjs # Turtle Tide: every beach dug to the sea both ways round, gaps, rocks, finds, two nests, turning the phone, three layouts
node tests/octo-climb.cjs # Octo Climb: 240 climbs in reach all the way, taps and pulls, too far, slippery, hats, every climb to the bell, three layouts
node tests/sea-games.cjs # Puffer Puff, Whale Spout, Crab Castle, Lobster Snip, Lantern Fish, Megalodon and Old MacDonald (or name one: puffer, whale, crab, lobster, lantern, meg, farm): every level played to its end, wrong sizes, falls, splats, tides and ropes, turning the phone, keys, three layouts side by side
npm run test:motion # Shark Reef, Ball Trail and Star Flight: finger and tilt steering, hedges, star slots, rounds, motion permission, Touch only, three layouts
npm run test:motion:webkit # the same motion checks in WebKit
npm run test:parents # parent PIN, restrictions, camera/call shutdown, and offline persistence
npm run test:delivery # object/location choices, nine-stop route, mirrored garden, and cleanup
npm run test:parents:webkit # the same policy checks in WebKit (live camera tested in Chromium)
npm run test:pages # the published site, served from a /KidPhone/ subfolder like GitHub Pages
node tests/school-activities.cjs # Sorting, Pattern Train, Story Time, Feelings: real taps, no words on screen, fresh order, hints, stars, end screens
node tests/more-snacks.cjs       # More Snacks: 1-5 never equal, gentle steps, no left/right shortcut, piles drawn right, line-up on a miss, three sizes
node tests/story-narration.cjs   # story pages turn after the voice ends; replay early/late, mashing, a slow clip, back, Home, background
node tests/text-legibility.cjs   # clear digits everywhere, readable settings text
node tests/accessibility.cjs     # parent entry for assistive tech, dialog focus, every number's font/size/clipping, reduced motion
node tests/learning-rounds.cjs   # Pattern Train/Sorting: no shortcut answers over 300 plays, gentle order with demonstrations, drawn sizes in 3 layouts and after rotating
node tests/audio-mix.cjs         # modelled: pads, rapid taps, overlaps, voice with effects at the toy's full level: no clipping, balance (not a substitute for listening on the phone)
node tests/my-pet.cjs            # My Pet: the card, picking a pet (kept), each wish answered with real taps (bites, bubbles, three throws, bed and waking), switching mid-way, the speaker, swapping pets, leaving tidies up
node tests/play-together.cjs     # Play Together: the last card, a new order, every kind of picture tapped (name, copy-me, in/out, one to four apples, turns, open/closed, the same), the arrows both ways, no stars or reminders, nothing stored
node tests/today-adventure.cjs   # Today's Adventure: the card first, the path, each kind of stop won in its game, the School button back to the path, the ending and its away-from-the-phone line, resuming, nothing stored
node tests/menus.cjs             # the grouped Games and School menus, a switch for each game, coming back to a game goes on where he was
node tests/game-stages.cjs       # Game stages: step by step by default (maps and pickers only for looking), Pick any stage; Settings' tabs, the letters fold, no volume
node tests/stories-together.cjs  # Story Time read-together (pages wait for the arrow, no questions) and Feelings' reactions and two right helps
node tests/offline-ready.cjs     # Settings' offline status: switched-on apps first, retries and Try again, Save everything, verified before "Ready offline"
node tests/navigation.cjs        # every game's Games button (on screen, off the play areas), replay buttons, and leaving every activity stops timers/voice/sound/animation
node tests/snack-time.cjs        # Snack Time journey: 54 animals with 54 unique snacks, offers without look-alikes, "two" rounds, the farm parade and bus to the forest, the map (and Reduce Motion)
node tests/social-play.cjs       # call hello game, Dino turns, Paint Pals extras and interruptions
node tests/robustness.cjs        # wake lock let go, bad saved data, Settings relock, motion listener, a sound that fails once, the bundled font with every other site blocked
node tests/home-screen.cjs         # Home and every other screen in an installed app's smaller room; Photos inside Camera
node tests/photo-call-lifecycle.cjs # late family audio after Hang Up, clearing Photos mid-capture, full storage
# also: refinement, play-refinement, audio-return, phone-game-review, camera-peek, break-preview, delivery-expanded
# (each takes --webkit; CI runs them all in Chromium and WebKit)
npm run sprites    # draws every sprite on screenshots/sprites.png
npm run icons      # after editing the appIcon sprite
npm run artifact   # writes dist/artifact.html
```

The test taps every button on every screen, places and hangs up calls, takes photos, plays every instrument and a song,
plays every Wild Tap screen, hatches a Dino Buddies egg with two fingers at once, feeds Snack Time animals (wrong food
first), paints both Paint Pals pictures with two fingers at once until the pair goes up on the shelf, plays Dino Buddies
and Paint Pals again as 1 player, opens parent settings
with a 3-second hold, mashes 250 random touches (some two-handed), then checks the home button still gets home. It also
renders all 24 animal calls offline to check each is audible, under 2.5 seconds and not clipping, and it fails on any
console error. It also turns on the real camera, with Chromium's fake camera standing in, and checks both cameras,
zoom, looks, the costume strip, saved photos, that the camera stops off screen and that a refused camera falls back
to the pretend one. Orientation readings stand in for a moving phone: the pretend camera has to follow a 45 degree
turn exactly, come back round after a full turn, look up into the sky, go back to dragging when laid flat, and stop
following with Drag only; a stand-in for Safari's motion question grants it only during a finished tap, as an iPhone
does. Screenshots go to `tests/screenshots/`.

## Notes

- Pretend photos are stored in `localStorage` as small pixel-art PNGs (a few KB each, one pixel per art pixel); real camera
  photos are JPEGs (about 50 KB) in IndexedDB. If the phone runs out of room, the oldest photo is dropped first. Clearing Safari's website data deletes them. The sample photos from an older version are swapped
  for pixel ones the first time this version runs; photos the kids took are kept.
- **Sound on iPhone.** The phone's built-in speech voice and Safari's `playback` audio session (which plays through the
  silent switch) don't mix: each spoken sentence takes the speaker away from the sound effects and Safari never gives
  it back. That's why the voice is recorded clips played by the toy's own sound engine. With the silent-switch setting
  on, the session is `playback` and the built-in speech voice is never used. With it off, the session is `ambient`
  (everything follows the switch) and the speech voice may fill in for a family name. If iOS pauses the sound engine
  anyway (a phone call, Siri), sounds asked for meanwhile are held and play on the next touch, and an engine that won't
  restart is replaced. The voice waits for a sound to finish rather than talking over it.
- A call nobody hangs up says goodbye by itself after 3 minutes (`CALL_MAX_MS`), so a forgotten phone doesn't chat all afternoon.
- In portrait, the 8 xylophone bars and 8 piano keys are about 66px tall but span the full width, the ABC Zoo
  letters are about 53px (43px on a small iPhone with Safari's bars, where they go seven to a row so the big letter and
  its picture still fit above them), the 123 Zoo numbers about 65px, and the Letter Path stones about 68px (47px with Safari's bars showing; 26 share the screen, so the whole path shows
  without scrolling). Every other kid control is 80px or more.
- With five app icons, the three animals on the home-screen hill only show on tall portrait screens (800px or more).
- Every picture is a pixel sprite in `index.html`, so the toy looks the same on every phone, and walking animals always face the way they walk. The test fails if an emoji or an SVG sneaks back in, or if a sprite has uneven rows or a letter with no color.
- The real camera needs the toy's own https address (GitHub Pages or your own server). Anywhere it can't reach a camera
  (the claude.ai preview, a plain `file://` copy), the pretend camera shows instead.
