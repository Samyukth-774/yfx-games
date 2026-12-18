/* Word Quest Buddies: Remastered — game data + pure rules (no DOM).
   Worlds, words, buddy quotes, topic packs and the puzzle generator are carried over
   from Rashika's original game.js. Loaded by index.html before game.js, and by node for tests. */
(function (root) {
  'use strict';

  // --- Colourful Candy Palette for Found Words ---
  const WORD_COLORS = [
    '#ff6b6b',
    '#1dd1a1',
    '#5f27cd',
    '#ff9f43',
    '#00a8ff',
    '#f368e0',
    '#10ac84',
    '#ee5253',
  ];

  // --- Worlds & Fun Characters Data ---
  const WORLDS = [
    {
      id: 'jungle',
      pal: { g1: '#fdf3c4', g2: '#cdeeb5', g3: '#86cf8f', p: '#ff6b35', s: '#15a46e', t: '#ffc82c', b: '#ffd699' },
      dark: false,
      name: 'Jungle Safari',
      icon: '🌴',
      character: {
        id: 'toucan',
        name: 'Zuzu the Toucan',
        role: 'Jungle Explorer',
        quotes: {
          start: 'Squawk! Let’s spot all the wild jungle words hiding in the leaves!',
          found: [
            'Feather-tastic! You found {WORD}!',
            'Ooh, sharp jungle eyes! {WORD} is checked off!',
            'Squawk-a-doodle! {WORD} was hiding right there!',
          ],
          hint: 'Psst! Look at the glowing gold star ★ for {WORD} heading {DIR}!',
          oops: [
            'Whoa! Careful—that wasn’t a secret word! ({LIVES} left!)',
            'Squawk! Watch out for sneaky decoy letters! ({LIVES} left!)',
          ],
          win: 'Jungle Champion! Every single word found—let’s dance!',
          lose: 'Aw, feathers! Those sneaky vines got us. Want a rematch?',
        },
      },
      words: ['TIGER', 'MANGO', 'PARROT', 'JUNGLE', 'BANANA', 'MONKEY', 'SAFARI', 'TOUCAN'],
    },
    {
      id: 'space',
      pal: { g1: '#110c36', g2: '#2a1d6a', g3: '#5b3a9e', p: '#7c4dff', s: '#00bfa5', t: '#ffca28', b: '#cfc4ff' },
      dark: true,
      name: 'Cosmic Space',
      icon: '🚀',
      character: {
        id: 'alien',
        name: 'Blip the Alien',
        role: 'Galaxy Navigator',
        quotes: {
          start: 'Bloop-beep! Help me scan the star grid for space words!',
          found: [
            'Intergalactic! You beamed up {WORD}!',
            'All 3 of my eyes saw that—nice catch on {WORD}!',
            'Warp speed! {WORD} is locked in!',
          ],
          hint: 'Antenna ping! {WORD} starts at the gold star ★ going {DIR}!',
          oops: [
            'Zzzap! Asteroid alert—wrong guess! ({LIVES} left!)',
            'Bloop-oh! Not on our star chart! ({LIVES} left!)',
          ],
          win: 'Supernova Victory! You’re the brightest star in the galaxy!',
          lose: 'Out of fuel! Let’s recharge our 3 hearts and try again!',
        },
      },
      words: ['PLANET', 'ROCKET', 'GALAXY', 'COMET', 'METEOR', 'ORBIT', 'STAR', 'ALIEN'],
    },
    {
      id: 'bakery',
      pal: { g1: '#ffe6f0', g2: '#ffd6e5', g3: '#ffeccc', p: '#ff4f8b', s: '#ff9f43', t: '#54a0ff', b: '#ffc7dc' },
      dark: false,
      name: 'Sweet Bakery',
      icon: '🧁',
      character: {
        id: 'cat',
        name: 'Mochi the Chef Cat',
        role: 'Pastry Whisker',
        quotes: {
          start: 'Meow! Let’s bake up some sweet words before the timer dings!',
          found: [
            'Purr-fect! {WORD} tastes delicious!',
            'Sprinkles everywhere! You spotted {WORD}!',
            'Sweet scoop! {WORD} is fresh out of the oven!',
          ],
          hint: 'Whisker sniff! {WORD} starts at the gold star ★ going {DIR}!',
          oops: [
            'Me-ouch! Burnt a biscuit on that guess! ({LIVES} left!)',
            'Oopsie-daisy! That’s not on the menu! ({LIVES} left!)',
          ],
          win: 'Master Baker! Every treat found—cupcakes for everyone!',
          lose: 'Oh crumbs! Out of hearts, but the oven is still warm for Round 2!',
        },
      },
      words: ['DONUT', 'COOKIE', 'MUFFIN', 'CAKE', 'SUGAR', 'WAFFLE', 'BERRY', 'CREAM'],
    },
    {
      id: 'ocean',
      pal: { g1: '#b5f0ff', g2: '#4cbcef', g3: '#14609f', p: '#0095ff', s: '#ff6b81', t: '#ffd32a', b: '#aee4ff' },
      dark: true,
      name: 'Ocean Splash',
      icon: '🐙',
      character: {
        id: 'octopus',
        name: 'Bloop the Octopus',
        role: 'Reef Detective',
        quotes: {
          start: 'Blub-blub! All 8 of my arms are ready to cheer you on!',
          found: [
            'Splash-tacular! You reeled in {WORD}!',
            'High-eight! {WORD} was hiding by the coral!',
            'Bubble pop! {WORD} is in the treasure chest!',
          ],
          hint: 'Bubble clue! Check the gold star ★ for {WORD} heading {DIR}!',
          oops: [
            'Blub-uh-oh! That wasn’t a treasure word! ({LIVES} left!)',
            'Watch out for jellyfish decoys! ({LIVES} left!)',
          ],
          win: 'King of the Reef! You found every sunken word!',
          lose: 'Swept away by a wave! Hop back in with 3 fresh hearts!',
        },
      },
      words: ['CORAL', 'WHALE', 'SHARK', 'SHELL', 'PEARL', 'TURTLE', 'OCEAN', 'SQUID'],
    },
    {
      id: 'wizard',
      pal: { g1: '#1f1247', g2: '#55298c', g3: '#c46cb0', p: '#8c44ff', s: '#ff9f1c', t: '#2ec4b6', b: '#ddc1ff' },
      dark: true,
      name: 'Wizard Castle',
      icon: '🪄',
      character: {
        id: 'owl',
        name: 'Hooty the Owl Wizard',
        role: 'Keeper of Spells',
        quotes: {
          start: 'Hoo-hoo! Let’s decode the enchanted words in my spellbook!',
          found: [
            'Abracadabra! {WORD} sparkles with magic!',
            'Wise eyes indeed! You unlocked {WORD}!',
            'Hoo-ray! {WORD} joins the spellbook!',
          ],
          hint: 'My crystal ball shows {WORD} at the gold star ★ going {DIR}!',
          oops: [
            'Poof! That spell fizzled—wrong word! ({LIVES} left!)',
            'Careful, apprentice! Mind those tricky runes! ({LIVES} left!)',
          ],
          win: 'Grand Sorcerer! Your word magic is unstoppable!',
          lose: 'The potion bubbled over! Cast the spell again with 3 new hearts!',
        },
      },
      words: ['MAGIC', 'POTION', 'SPELL', 'DRAGON', 'WAND', 'CASTLE', 'CROWN', 'SCROLL'],
    },
  ];

  const DIFFICULTIES = {
    easy: {
      label: 'Easy',
      size: 9,
      dirs: [
        [0, 1],
        [1, 0],
        [1, 1],
      ],
    },
    normal: {
      label: 'Normal',
      size: 10,
      dirs: [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1],
        [-1, 1],
      ],
    },
    tricky: {
      label: 'Tricky',
      size: 12,
      dirs: [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ],
    },
  };

  const WORD_INFO = {
    // Jungle Safari
    TIGER: {
      category: 'Jungle Animal',
      meaning: 'A large, powerful wild cat with orange fur and dark black stripes.',
      fact: 'No two tigers have the exact same stripe pattern—they are as unique as human fingerprints!',
      sentence: 'The striped tiger crept silently through the tall jungle grass.',
      rhyme: 'It sounds a bit like "liger" or "hyper"!',
    },
    MANGO: {
      category: 'Tropical Fruit',
      meaning: 'A sweet, juicy tropical fruit with golden-orange flesh inside.',
      fact: 'Mangoes are related to cashews and pistachios, and people have grown them for over 4,000 years!',
      sentence: 'We sliced a ripe, sunny mango for an afternoon snack.',
      rhyme: 'It rhymes with "tango" and "fandango"!',
    },
    PARROT: {
      category: 'Tropical Bird',
      meaning: 'A brightly coloured bird with a curved beak that can mimic sounds and speech.',
      fact: 'Some parrots can learn hundreds of words and live for more than 50 years!',
      sentence: 'The rainbow parrot squawked a cheerful hello from the branch.',
      rhyme: 'It rhymes with "carrot"!',
    },
    JUNGLE: {
      category: 'Habitat',
      meaning: 'A thick, warm tropical forest packed with tall trees, vines, and wildlife.',
      fact: 'Tropical jungles cover less than 7% of Earth’s land, yet hold over half of all land species!',
      sentence: 'Explorers listened to tree frogs echoing across the misty jungle.',
      rhyme: 'It sounds close to "bungle"!',
    },
    BANANA: {
      category: 'Tropical Fruit',
      meaning: 'A curved yellow fruit with soft, sweet white flesh inside a peel.',
      fact: 'Botanically, bananas are actually berries—and they float in water!',
      sentence: 'Pip packed a sweet banana in his backpack for the trail.',
      rhyme: 'It rhymes with "bandana" and "cabana"!',
    },
    MONKEY: {
      category: 'Jungle Animal',
      meaning: 'An agile, clever mammal—usually with a long tail—that loves climbing trees.',
      fact: 'Spider monkeys can use their tails almost like a fifth hand to grab branches!',
      sentence: 'A playful monkey swung from vine to vine overhead.',
      rhyme: 'It rhymes with "chunky" and "funky"!',
    },
    SAFARI: {
      category: 'Adventure',
      meaning: 'An expedition or trip to spot and observe wild animals in nature.',
      fact: 'The word "safari" comes from Swahili, where it literally means "journey"!',
      sentence: 'We brought binoculars on our morning safari to spot elephants.',
      rhyme: 'It rhymes with "calamari" and "starry" (close)!',
    },
    TOUCAN: {
      category: 'Tropical Bird',
      meaning: 'A rainforest bird famous for its huge, colourful beak.',
      fact: 'Even though a toucan’s beak looks heavy, it’s actually hollow and super light—and helps cool the bird down!',
      sentence: 'Zuzu the toucan balanced a berry right on the tip of his beak.',
      rhyme: 'It rhymes with "pelican" (slant) or ends like "can"!',
    },

    // Cosmic Space
    PLANET: {
      category: 'Space Object',
      meaning: 'A large round world that orbits around a star, like Earth orbiting the Sun.',
      fact: 'Jupiter is so giant that more than 1,300 Earths could fit inside it!',
      sentence: 'Through the telescope, the ringed planet glowed like a golden marble.',
      rhyme: 'It sounds close to "granite"!',
    },
    ROCKET: {
      category: 'Spacecraft',
      meaning: 'A powerful cylindrical spacecraft propelled into space by burning fuel.',
      fact: 'To escape Earth’s gravity, a rocket must reach about 25,000 miles per hour!',
      sentence: 'Everyone counted down from ten before the silver rocket blasted off.',
      rhyme: 'It rhymes with "pocket" and "locket"!',
    },
    GALAXY: {
      category: 'Space System',
      meaning: 'A massive swirling family of billions of stars, gas, and dust held together by gravity.',
      fact: 'Our home galaxy, the Milky Way, has somewhere between 100 and 400 billion stars!',
      sentence: 'Astronomers photographed a spiral galaxy millions of light-years away.',
      rhyme: 'No exact rhyme, though it ends like "waxy"!',
    },
    COMET: {
      category: 'Space Object',
      meaning: 'An icy space traveler that grows a glowing tail when it passes near the Sun.',
      fact: 'Comets are often nicknamed "dirty snowballs" because they are made of ice, rock, and cosmic dust!',
      sentence: 'A bright comet streaked across the midnight sky with a shimmering tail.',
      rhyme: 'It rhymes with "vomit" (ew!) or sounds close to "bonnet"!',
    },
    METEOR: {
      category: 'Space Event',
      meaning: 'A streak of light in the night sky made when space rock burns up in Earth’s atmosphere.',
      fact: 'People call meteors "shooting stars," even though they are really tiny pieces of space dust and rock!',
      sentence: 'Make a wish—a blazing meteor just zipped past the Big Dipper!',
      rhyme: 'It sounds like "meatier"!',
    },
    ORBIT: {
      category: 'Space Motion',
      meaning: 'The curved path one object takes around another in space because of gravity.',
      fact: 'The International Space Station completes an entire orbit around Earth every 90 minutes!',
      sentence: 'The tiny weather satellite stayed in steady orbit high above the clouds.',
      rhyme: 'It sounds close to "absorb it"!',
    },
    STAR: {
      category: 'Space Object',
      meaning: 'A giant glowing ball of super-hot gas in space, just like our Sun.',
      fact: 'The hottest stars shine blue-white, while cooler stars glow orange or red!',
      sentence: 'One bright star twinkled right above the dark mountain peak.',
      rhyme: 'It rhymes with "jar", "car", and "far"!',
    },
    ALIEN: {
      category: 'Sci-Fi Character',
      meaning: 'A creature or traveler from another planet or world beyond Earth.',
      fact: 'Scientists who search for signs of life on other worlds work in a field called astrobiology!',
      sentence: 'Blip the friendly alien waved all three antennae at the telescope.',
      rhyme: 'It’s tricky to rhyme—maybe "chameleon" (slant)!',
    },

    // Sweet Bakery
    DONUT: {
      category: 'Sweet Pastry',
      meaning: 'A soft ring-shaped fried or baked pastry, often topped with glaze or sprinkles.',
      fact: 'The center hole helps the dough cook evenly all the way through without staying raw inside!',
      sentence: 'She picked a strawberry-frosted donut covered in rainbow sprinkles.',
      rhyme: 'It sounds close to "go nuts"!',
    },
    COOKIE: {
      category: 'Baked Treat',
      meaning: 'A small, flat, sweet baked snack—often crunchy on the edge and chewy inside.',
      fact: 'Chocolate chip cookies were invented by accident in 1938 when Ruth Wakefield chopped up a chocolate bar!',
      sentence: 'Warm smells drifted from the kitchen as each chocolate chip cookie cooled.',
      rhyme: 'It rhymes with "rookie" and "bookie"!',
    },
    MUFFIN: {
      category: 'Baked Treat',
      meaning: 'A small, dome-topped quick bread baked in a cup, often filled with fruit or nuts.',
      fact: 'Blueberry muffins are so popular in Minnesota that they are the official state muffin!',
      sentence: 'The golden blueberry muffin was still steaming when it came out of the tin.',
      rhyme: 'It rhymes with "puffin"!',
    },
    CAKE: {
      category: 'Dessert',
      meaning: 'A sweet, fluffy baked dessert made from flour, sugar, and eggs, often layered with frosting.',
      fact: 'The world’s largest birthday cake weighed over 128,000 pounds!',
      sentence: 'Mochi decorated the birthday cake with swirls of vanilla frosting.',
      rhyme: 'It rhymes with "bake", "lake", and "shake"!',
    },
    SUGAR: {
      category: 'Ingredient',
      meaning: 'Sweet crystals made from sugarcane or sugar beets used to sweeten food and drinks.',
      fact: 'Unlike most plants, sugarcane stores sweetness right inside its tall grassy stalks!',
      sentence: 'The baker dusted powdered sugar like snow over the warm pastries.',
      rhyme: 'It sounds close to "cougar"!',
    },
    WAFFLE: {
      category: 'Breakfast Treat',
      meaning: 'A crisp, golden batter cake cooked in a patterned iron that creates little squares.',
      fact: 'The first ice cream cone at the 1904 World’s Fair was rolled out of a warm waffle!',
      sentence: 'Maple syrup filled every tiny square of the crispy waffle.',
      rhyme: 'It sounds close to "awful" (only in sound, definitely not taste!) and "falafel"!',
    },
    BERRY: {
      category: 'Fruit',
      meaning: 'A small, juicy, colourful fruit—like a blueberry, raspberry, or blackberry.',
      fact: 'Strawberries wear their seeds on the outside—about 200 seeds on every single one!',
      sentence: 'Each tartlet was crowned with a bright red berry.',
      rhyme: 'It rhymes with "cherry", "merry", and "ferry"!',
    },
    CREAM: {
      category: 'Dairy / Topping',
      meaning: 'The rich, velvety layer of milk fat whipped into toppings, fillings, or ice cream.',
      fact: 'Whipping cold cream traps millions of tiny air bubbles, doubling its fluffiness!',
      sentence: 'A dollop of whipped cream sat right on top of the hot cocoa.',
      rhyme: 'It rhymes with "dream", "beam", and "team"!',
    },

    // Ocean Splash
    CORAL: {
      category: 'Ocean Life',
      meaning: 'Tiny sea animals that build colourful underwater reefs resembling branching rock gardens.',
      fact: 'Coral reefs look like plants or rocks, but they are actually colonies of living animals!',
      sentence: 'Neon fish darted between branches of pink and orange coral.',
      rhyme: 'It rhymes with "floral" and "choral"!',
    },
    WHALE: {
      category: 'Sea Mammal',
      meaning: 'A huge marine mammal that breathes air through a blowhole and swims across oceans.',
      fact: 'The blue whale is the largest animal ever known to live on Earth—even bigger than the biggest dinosaurs!',
      sentence: 'A humpback whale leaped out of the waves with a mighty splash.',
      rhyme: 'It rhymes with "tail", "sail", and "snail"!',
    },
    SHARK: {
      category: 'Ocean Fish',
      meaning: 'A sleek, fast ocean fish with cartilage instead of bones and rows of sharp teeth.',
      fact: 'Sharks have been swimming in Earth’s oceans for over 400 million years—older than trees!',
      sentence: 'The silver shark glided smoothly past the sunken shipwreck.',
      rhyme: 'It rhymes with "park", "spark", and "bark"!',
    },
    SHELL: {
      category: 'Ocean Treasure',
      meaning: 'A hard protective outer covering made by sea creatures like snails, clams, and crabs.',
      fact: 'Every spiral seashell grows outward in a neat mathematical pattern!',
      sentence: 'We found a shiny spiral shell resting in the wet sand.',
      rhyme: 'It rhymes with "bell", "well", and "spell"!',
    },
    PEARL: {
      category: 'Ocean Gem',
      meaning: 'A smooth, glowing gem formed inside oysters and other shelled mollusks.',
      fact: 'Oysters make pearls by wrapping tiny bits of grit in shimmering layers called nacre!',
      sentence: 'Inside the giant clam gleamed a round, iridescent pearl.',
      rhyme: 'It rhymes with "swirl", "twirl", and "curl"!',
    },
    TURTLE: {
      category: 'Reptile',
      meaning: 'A slow-walking or graceful-swimming reptile protected by a sturdy shell.',
      fact: 'Sea turtles can hold their breath for hours while sleeping underwater!',
      sentence: 'A green sea turtle paddled past the coral reef with calm strokes.',
      rhyme: 'It sounds close to "hurtle" and "myrtle"!',
    },
    OCEAN: {
      category: 'Body of Water',
      meaning: 'The vast, deep body of saltwater that covers most of our planet.',
      fact: 'More than 70% of Earth’s surface is covered by ocean water!',
      sentence: 'Cool breezes rolled across the sparkling blue ocean.',
      rhyme: 'It rhymes with "potion", "motion", and "lotion"!',
    },
    SQUID: {
      category: 'Sea Creature',
      meaning: 'A fast, soft-bodied sea animal with eight arms, two long tentacles, and big eyes.',
      fact: 'Squid have three hearts and squirt ink clouds to escape predators!',
      sentence: 'A glowing deep-sea squid zoomed backward like a little jet.',
      rhyme: 'It rhymes with "kid", "lid", and "hid"!',
    },

    // Wizard Castle
    MAGIC: {
      category: 'Fantasy Power',
      meaning: 'Mysterious power or enchanting tricks that seem to make the impossible happen.',
      fact: 'In ancient times, the word "magic" came from the "Magi," who were wise scholars of stars and nature!',
      sentence: 'Golden sparks swirled in the air as the spellbook opened by magic.',
      rhyme: 'It rhymes with "tragic"!',
    },
    POTION: {
      category: 'Wizard Brew',
      meaning: 'A bubbling magical drink brewed in a cauldron with special herbs or stardust.',
      fact: 'Purple cabbage juice actually changes colour like a real potion when you add lemon juice or baking soda!',
      sentence: 'Hooty stirred the glowing purple potion three times clockwise.',
      rhyme: 'It rhymes with "ocean" and "motion"!',
    },
    SPELL: {
      category: 'Enchantment',
      meaning: 'A set of magical words or chants spoken to cast an enchantment.',
      fact: '"Abracadabra" is one of the oldest magic words in history, appearing in texts nearly 2,000 years ago!',
      sentence: 'With one whispered spell, the pumpkins began floating like balloons.',
      rhyme: 'It rhymes with "bell", "shell", and "tell"!',
    },
    DRAGON: {
      category: 'Mythical Creature',
      meaning: 'A legendary winged reptile from stories that often breathes fire and guards treasure.',
      fact: 'Dragons appear in legends all around the world—from European castle tales to joyful Chinese New Year parades!',
      sentence: 'The friendly emerald dragon toasted marshmallows with a tiny puff of flame.',
      rhyme: 'It rhymes with "wagon"!',
    },
    WAND: {
      category: 'Wizard Tool',
      meaning: 'A slender magical stick or rod waved by a wizard or fairy to focus spells.',
      fact: 'Stage magicians started using wands partly to draw the audience’s eyes away from the secret trick!',
      sentence: 'A flick of the starry wand turned rain clouds into cotton candy.',
      rhyme: 'It rhymes with "pond" and "fond"!',
    },
    CASTLE: {
      category: 'Building',
      meaning: 'A grand stone fortress with tall towers, battlements, and sturdy walls.',
      fact: 'Many real medieval castles had spiral staircases built clockwise so defenders had more room to swing!',
      sentence: 'Lanterns twinkled along the high stone towers of the wizard castle.',
      rhyme: 'It rhymes with "hassle" and "tassel"!',
    },
    CROWN: {
      category: 'Royal Treasure',
      meaning: 'A jeweled circular headpiece worn by a king, queen, or champion.',
      fact: 'Some royal crowns in history were worn over velvet caps to cushion their heavy gold and gemstones!',
      sentence: 'The golden crown sparkled with rubies and sapphires.',
      rhyme: 'It rhymes with "town", "gown", and "clown"!',
    },
    SCROLL: {
      category: 'Ancient Document',
      meaning: 'A rolled-up sheet of parchment or paper used for writing ancient messages or spells.',
      fact: 'Before bound books were invented, entire libraries were filled with rolled scrolls!',
      sentence: 'Hooty unrolled a dusty parchment scroll tied with a crimson ribbon.',
      rhyme: 'It rhymes with "roll", "stroll", and "troll"!',
    },
  };

  // --- Curated Custom Topic Packs (Instant Offline + Rich Word Info) ---
  const CUSTOM_TOPIC_PACKS = [
    {
      name: 'Dinosaurs',
      icon: '🦖',
      charId: 'dino',
      charName: 'Rex the Dino',
      charRole: 'Fossil Finder',
      keywords: ['dino', 'dinosaur', 'dinosaurs', 'jurassic', 'trex', 'fossil', 'prehistoric'],
      palette: {
        g1: '#e6ffda',
        g2: '#fff4c9',
        g3: '#d8f3dc',
        p: '#2d936c',
        s: '#ff9f1c',
        t: '#ffd166',
        b: '#b7e4c7',
      },
      entries: [
        ['FOSSIL', 'Prehistoric Trace', 'The preserved remains or imprint of an ancient plant or animal in rock.', 'Some dinosaur footprints stayed preserved in stone for over 100 million years!', 'We spotted a spiral shell fossil embedded in the canyon stone.'],
        ['RAPTOR', 'Dinosaur', 'A fast, agile meat-eating dinosaur with sharp claws.', 'Many raptors actually had feathers covering their arms and tails!', 'The speedy raptor dashed across the prehistoric fern forest.'],
        ['VOLCANO', 'Earth Feature', 'A mountain opening where hot lava, ash, and steam erupt from deep underground.', 'Some volcanic ash clouds helped preserve ancient dinosaur habitats!', 'Smoke puffed from the distant volcano while the herd grazed below.'],
        ['FERN', 'Ancient Plant', 'A leafy green plant with feathery fronds that thrives in damp forests.', 'Ferns have existed on Earth since long before the first dinosaurs hatched!', 'Tall green ferns made a cozy hiding spot for baby dinos.'],
        ['SCALES', 'Body Covering', 'Small, tough, overlapping plates covering the skin of reptiles and fish.', 'Some dinosaurs had bumpy pebbly scales alongside colourful feathers!', 'The armored dinosaur’s tough scales gleamed in the sunlight.'],
        ['ROAR', 'Sound', 'A deep, booming sound made by a big wild animal.', 'Scientists study dinosaur skull shapes to guess what sounds they made!', 'A mighty roar echoed across the valley before lunchtime.'],
        ['CLAW', 'Body Part', 'A curved, pointed nail on the foot or hand of an animal.', 'Therizinosaurus had claws more than three feet long!', 'Each muddy dino footprint showed three sharp claw marks.'],
        ['BONES', 'Skeleton', 'The hard pieces inside a body that form the skeleton.', 'Museum scientists carefully brush rock dust off giant dinosaur bones!', 'Every fossilized bone helped complete the museum skeleton.'],
      ],
    },
    {
      name: 'Pirates',
      icon: '🏴‍☠️',
      charId: 'octopus',
      charName: 'Captain Bloop',
      charRole: 'Treasure Hunter',
      keywords: ['pirate', 'pirates', 'treasure', 'buccaneer', 'shipwreck', 'corsair'],
      palette: {
        g1: '#d8f3ff',
        g2: '#fff0c2',
        g3: '#ffd6e0',
        p: '#0077b6',
        s: '#ff9f1c',
        t: '#ffd166',
        b: '#ade8f4',
      },
      entries: [
        ['PIRATE', 'Sea Adventurer', 'A daring sailor from adventure tales who hunts for hidden treasure.', 'Real ships used signal flags called banners to send messages across waves!', 'The cheerful pirate unrolled an old map with a red X.'],
        ['SHIP', 'Vessel', 'A large seafaring boat with tall masts and billowing sails.', 'Old wooden sailing ships could carry hundreds of barrels of supplies!', 'Our sturdy ship bobbed gently over the turquoise waves.'],
        ['ANCHOR', 'Ship Gear', 'A heavy iron hook dropped into the sea to hold a ship in place.', 'Anchors grip the sandy seafloor so currents don’t drift the boat away!', 'Captain Bloop dropped the anchor right beside Coral Cove.'],
        ['GOLD', 'Treasure', 'A bright, shiny yellow metal prized for coins and jewelry.', 'Gold is so bendable that a single ounce can be beaten into a giant thin sheet!', 'Doubloons of gleaming gold sparkled inside the secret cave.'],
        ['CHEST', 'Container', 'A sturdy wooden box with a lock, often packed with treasure.', 'Old sea chests were reinforced with iron bands to survive rough storms!', 'Creaking open the heavy chest revealed maps and shiny pearls.'],
        ['PARROT', 'Tropical Bird', 'A colourful bird that loves perching near sailors and mimicking words.', 'Parrots have strong curved beaks perfect for cracking nuts!', 'The green parrot squawked, "Look near the palm tree!"'],
        ['ISLAND', 'Landform', 'A piece of land completely surrounded by water.', 'Some tropical islands were formed by underwater volcanoes rising up!', 'Palm trees swayed across the sunny desert island.'],
        ['COMPASS', 'Navigation Tool', 'A magnetized pointer tool that always helps travelers find north.', 'Sailors relied on compasses even under cloudy skies when stars were hidden!', 'Follow the compass needle east toward Skull Rock.'],
      ],
    },
    {
      name: 'Soccer',
      icon: '⚽',
      charId: 'toucan',
      charName: 'Coach Zuzu',
      charRole: 'Striker Captain',
      keywords: ['soccer', 'football', 'sport', 'sports', 'goal', 'worldcup', 'kick'],
      palette: {
        g1: '#d8f8e1',
        g2: '#fff7cc',
        g3: '#d8f3ff',
        p: '#15b77e',
        s: '#ff6b35',
        t: '#ffd43b',
        b: '#b7e4c7',
      },
      entries: [
        ['SOCCER', 'Team Sport', 'A fast-paced game where two teams kick a ball to score in the opponent’s net.', 'Over 250 million people play soccer around the world!', 'Everyone cheered when the weekend soccer match kicked off.'],
        ['GOAL', 'Score', 'When the ball crosses completely into the opponent’s net for a point.', 'The fastest official goal ever scored happened in under three seconds!', 'The crowd erupted as the curling shot sailed into the goal!'],
        ['STRIKER', 'Player Position', 'An attacking player whose main job is shooting and scoring goals.', 'Great strikers practice curving the ball with both feet!', 'Our striker sprinted past two defenders to take the shot.'],
        ['CLEATS', 'Footwear', 'Special athletic shoes with studs underneath for gripping grass.', 'Studded cleats help players turn sharply without slipping on wet turf!', 'Lace up your cleats before stepping onto the grass.'],
        ['TROPHY', 'Prize', 'A shiny cup or statue awarded to the champions of a tournament.', 'The famous World Cup trophy is made of solid 18-karat gold!', 'The winning team lifted the golden trophy high in celebration.'],
        ['PITCH', 'Field', 'The rectangular green grass field where a soccer match is played.', 'A standard championship pitch is roughly 100 meters long!', 'Fresh white lines sparkled across the emerald pitch.'],
        ['PASS', 'Play', 'Kicking or tapping the ball cleanly to a teammate.', 'Quick one-touch passing moves the ball faster than any sprinter!', 'A crisp pass set up the winning shot in the final minute.'],
        ['KEEPER', 'Player Position', 'The goalkeeper who guards the net and can use hands inside the box.', 'Keepers wear padded gloves to catch rockets at top speed!', 'The diving keeper tipped the ball just over the crossbar!'],
      ],
    },
    {
      name: 'Music',
      icon: '🎵',
      charId: 'cat',
      charName: 'DJ Mochi',
      charRole: 'Melody Maker',
      keywords: ['music', 'musical', 'band', 'song', 'songs', 'concert', 'guitar', 'piano', 'sing'],
      palette: {
        g1: '#ffe0f0',
        g2: '#e4d9ff',
        g3: '#fff3cc',
        p: '#e83e8c',
        s: '#7c4dff',
        t: '#ffbe0b',
        b: '#f3c6ff',
      },
      entries: [
        ['GUITAR', 'Instrument', 'A stringed instrument played by strumming or plucking with fingers or a pick.', 'Acoustic guitars use a hollow wooden body to amplify every note!', 'Warm guitar chords echoed around the campfire.'],
        ['PIANO', 'Instrument', 'A keyboard instrument whose black and white keys strike tuned strings inside.', 'A standard piano has 88 keys—52 white and 36 black!', 'Her fingers danced effortlessly across the grand piano keys.'],
        ['MELODY', 'Musical Tune', 'A catchy sequence of musical notes that forms the main tune of a song.', 'Humans remember melodies faster than plain spoken sentences!', 'Everyone hummed the cheerful melody long after the concert ended.'],
        ['DRUM', 'Percussion', 'A hollow instrument played by tapping or striking with sticks or hands.', 'Drums are among the oldest musical instruments ever invented!', 'A steady drum beat kept the whole marching band in step.'],
        ['RHYTHM', 'Beat Pattern', 'The repeating pulse and timing pattern that makes you want to tap your feet.', 'Even heartbeats follow a natural musical rhythm!', 'Clap along to the bouncy rhythm of the chorus.'],
        ['CHORD', 'Harmony', 'Three or more musical notes played together at the same time.', 'Major chords sound bright and happy, while minor chords sound moody!', 'One strummed chord kicked off the encore song.'],
        ['SINGER', 'Musician', 'Someone who performs melodies and lyrics with their voice.', 'Warming up with humming scales protects a singer’s vocal cords!', 'The lead singer hit the high note to roaring applause.'],
        ['STAGE', 'Venue', 'The raised platform where musicians and performers put on a show.', 'Concert stages use colorful spotlights synced to the beat!', 'Spotlights glowed across the stage as the band walked out.'],
      ],
    },
    {
      name: 'Pizza',
      icon: '🍕',
      charId: 'cat',
      charName: 'Chef Mochi',
      charRole: 'Pizza Master',
      keywords: ['pizza', 'food', 'cook', 'cooking', 'kitchen', 'italian', 'restaurant', 'dinner'],
      palette: {
        g1: '#fff0cc',
        g2: '#ffe0db',
        g3: '#e8fad8',
        p: '#e63946',
        s: '#f4a261',
        t: '#2a9d8f',
        b: '#ffd6ba',
      },
      entries: [
        ['PIZZA', 'Dish', 'A baked flatbread topped with rich sauce, melted cheese, and tasty toppings.', 'Modern Margherita pizza was named after Queen Margherita of Italy in 1889!', 'Hot, bubbly pizza arrived right on time for movie night.'],
        ['CHEESE', 'Topping', 'A creamy dairy food—like stretchy mozzarella—melted golden on top.', 'Mozzarella melts so smoothly because of its high moisture!', 'Gooey melted cheese stretched from every warm slice.'],
        ['CRUST', 'Bread Base', 'The crispy, chewy outer edge and bottom of a baked pizza.', 'Neapolitan pizza crusts puff up fast inside super-hot brick ovens!', 'The golden crust crunched softly on the very first bite.'],
        ['BASIL', 'Herb', 'A fragrant bright-green herb with sweet, peppery leaves.', 'Fresh basil leaves are added right at the end so their aroma stays bright!', 'Sweet green basil leaves crowned the red tomato sauce.'],
        ['SAUCE', 'Flavor Base', 'Savory crushed tomatoes simmered with herbs and olive oil.', 'San Marzano tomatoes are famous for making silky, sweet pizza sauce!', 'Chef Mochi swirled a ladle of tomato sauce across the dough.'],
        ['OVEN', 'Appliance', 'A hot chamber used for baking bread, pastries, and crispy pizzas.', 'Wood-fired pizza ovens can reach over 800 degrees Fahrenheit!', 'Peeking inside the glowing oven showed bubbles rising on the crust.'],
        ['SLICE', 'Portion', 'A triangular wedge cut neatly from a whole round pizza.', 'Folding a wide New York slice lengthwise keeps toppings from sliding!', 'Grab a hot slice before the whole tray disappears.'],
        ['GARLIC', 'Aromatic', 'A flavorful bulb clove that adds bold savory aroma to sauces and crusts.', 'Roasting garlic turns its sharp bite into sweet, buttery goodness!', 'Toasted garlic butter brushed the crust with delicious shine.'],
      ],
    },
    {
      name: 'Coding',
      icon: '💻',
      charId: 'robot',
      charName: 'Bolt the Bot',
      charRole: 'Code Buddy',
      keywords: ['code', 'coding', 'program', 'programming', 'tech', 'computer', 'robot', 'software', 'game', 'gaming'],
      palette: {
        g1: '#d8f3ff',
        g2: '#e2dcff',
        g3: '#d8fff0',
        p: '#2563eb',
        s: '#06b6d4',
        t: '#8b5cf6',
        b: '#bae6fd',
      },
      entries: [
        ['CODING', 'Skill', 'Writing step-by-step instructions that tell a computer what to do.', 'Every game, rocket launch, and phone app runs on coding!', 'Coding our own word puzzle took clever logic and creativity.'],
        ['ROBOT', 'Machine', 'A programmable machine that can sense its surroundings and perform tasks.', 'Mars rovers are robotic explorers driving millions of miles from Earth!', 'Bolt the friendly robot beeped happily when the code ran cleanly.'],
        ['SCREEN', 'Hardware', 'The glowing display where words, pictures, and games appear.', 'Screens blend red, green, and blue light to make millions of colours!', 'Bright colours lit up the screen as the level loaded.'],
        ['PIXEL', 'Graphics', 'One tiny square dot of colour in a digital image.', 'Early video games drew entire heroes out of just a handful of pixels!', 'Zooming way in reveals every individual pixel on the canvas.'],
        ['SERVER', 'Hardware', 'A powerful computer that stores data and shares websites across networks.', 'Data centers keep thousands of servers cool so the internet runs 24/7!', 'The game server delivered high scores in a split second.'],
        ['SCRIPT', 'Code File', 'A file containing instructions written in a programming language.', 'JavaScript powers interactive buttons and animations inside web pages!', 'One neat script generated the entire word grid automatically.'],
        ['DEBUG', 'Problem Solving', 'Finding and fixing mistakes ("bugs") in a computer program.', 'In 1947, engineers famously found an actual moth stuck inside a relay—debugging!', 'Check line by line to debug the tricky loop.'],
        ['LOGIC', 'Thinking', 'Clear step-by-step reasoning using rules like "if this, then that."', 'Boolean logic uses just TRUE and FALSE to power huge decisions!', 'Clean logic keeps every puzzle solvable and fair.'],
      ],
    },
    {
      name: 'Pets',
      icon: '🐾',
      charId: 'cat',
      charName: 'Mochi & Pals',
      charRole: 'Pet Caretaker',
      keywords: ['pet', 'pets', 'animal', 'animals', 'dog', 'dogs', 'puppy', 'cat', 'cats', 'farm'],
      palette: {
        g1: '#fff3d6',
        g2: '#ffe1ec',
        g3: '#dcfce7',
        p: '#f97316',
        s: '#ec4899',
        t: '#22c55e',
        b: '#fed7aa',
      },
      entries: [
        ['PUPPY', 'Young Pet', 'A playful young dog with floppy ears and boundless energy.', 'Puppies are born without teeth and sleep up to 18 hours a day!', 'The fluffy puppy chased a bouncing tennis ball across the yard.'],
        ['KITTEN', 'Young Pet', 'A tiny, curious young cat that loves pouncing on yarn and toys.', 'Kittens start purring when they are only a few days old!', 'A tiny striped kitten curled up in the sunny window.'],
        ['RABBIT', 'Small Pet', 'A soft furry mammal with long ears and strong hopping hind legs.', 'Happy rabbits sometimes leap and twist mid-air—it’s called a "binky"!', 'The snow-white rabbit twitched its pink nose at the carrot.'],
        ['HAMSTER', 'Small Pet', 'A tiny round rodent that loves running on wheels and stuffing cheeks.', 'A hamster’s stretchy cheek pouches can hold snacks half its body size!', 'Our golden hamster spun its exercise wheel all evening.'],
        ['PAWS', 'Body Part', 'Soft padded feet with toes on animals like dogs, cats, and bears.', 'Cat paw pads act like quiet shock absorbers for sneaky landings!', 'Muddy little paws left tiny stamps across the porch.'],
        ['COLLAR', 'Pet Gear', 'A comfortable strap worn around a pet’s neck for holding an ID tag.', 'Reflective collars help pets stay visible on evening walks!', 'A shiny silver bell jingled from the cat’s blue collar.'],
        ['FERRET', 'Small Pet', 'A long, slinky, super-playful furry pet related to weasels.', 'A group of ferrets is wonderfully called a "business"!', 'The curious ferret poked its nose out of the cozy tunnel.'],
        ['TURTLE', 'Reptile Pet', 'A calm shelled reptile that loves basking under a warm lamp.', 'A turtle’s shell is actually fused right onto its ribcage and spine!', 'The tiny painted turtle climbed onto its smooth basking rock.'],
      ],
    },
    {
      name: 'Nature',
      icon: '🌲',
      charId: 'toucan',
      charName: 'Ranger Zuzu',
      charRole: 'Trail Guide',
      keywords: ['nature', 'forest', 'weather', 'camping', 'mountain', 'mountains', 'outdoor', 'outdoors', 'hiking', 'earth'],
      palette: {
        g1: '#d8f3dc',
        g2: '#d8f3ff',
        g3: '#fff3cc',
        p: '#2d6a4f',
        s: '#0096c7',
        t: '#ffb703',
        b: '#b7e4c7',
      },
      entries: [
        ['FOREST', 'Ecosystem', 'A large area blanketed in tall trees, moss, and woodland creatures.', 'Forests absorb carbon dioxide and release fresh oxygen every day!', 'Sunlight filtered in golden beams through the tall forest canopy.'],
        ['RIVER', 'Waterway', 'A flowing natural stream of fresh water winding toward lakes or seas.', 'Rivers slowly carve deep valleys and canyons over thousands of years!', 'Clear mountain water rushed down the rocky river.'],
        ['SUMMIT', 'Landform', 'The very highest peak or top point of a mountain.', 'Climbers sign logbooks kept in weatherproof boxes at mountain summits!', 'From the windy summit, you could see five shimmering lakes below.'],
        ['CLOUD', 'Weather', 'A floating cluster of millions of tiny water droplets or ice crystals in the sky.', 'Even a fluffy white cumulus cloud can weigh as much as 100 elephants!', 'A giant marshmallow cloud drifted lazily above the valley.'],
        ['BREEZE', 'Weather', 'A gentle, refreshing flow of moving air.', 'Cool sea breezes blow inland during sunny afternoons!', 'A cool pine breeze rustled the tent flaps at dusk.'],
        ['PINE', 'Tree', 'An evergreen tree with needle leaves and woody cones.', 'Some bristlecone pine trees are over 4,800 years old!', 'Crisp pine needles carpeted the soft forest floor.'],
        ['TRAIL', 'Pathway', 'A marked footpath winding through woods, meadows, or hills.', 'Colored blazes painted on trees help hikers stay safely on the trail!', 'Follow the winding dirt trail past the wooden bridge.'],
        ['SUNSET', 'Sky Event', 'The colourful evening moment when the sun dips below the horizon.', 'Dust and air molecules scatter blue light away, leaving warm reds and golds!', 'Pink and orange ribbons painted the sky at sunset.'],
      ],
    },
    {
      name: 'Halloween',
      icon: '🎃',
      charId: 'owl',
      charName: 'Spooky Hooty',
      charRole: 'Midnight Guide',
      keywords: ['halloween', 'spooky', 'scary', 'ghost', 'monster', 'monsters', 'pumpkin', 'october'],
      palette: {
        g1: '#eeddff',
        g2: '#ffe4c4',
        g3: '#d8d4ff',
        p: '#ff6d00',
        s: '#7b2cbf',
        t: '#ffd166',
        b: '#ffbd80',
      },
      entries: [
        ['GHOST', 'Spooky Character', 'A friendly, floaty white sheet phantom from Halloween stories.', 'In classic cartoons, sheet ghosts say "Boo!" with two cut-out eyes!', 'A giggling ghost floated past the glowing jack-o’-lanterns.'],
        ['PUMPKIN', 'Autumn Squash', 'A big round orange squash carved into smiling lanterns each autumn.', 'Pumpkins are actually 90% water and grow on sprawling vines!', 'We carved a silly toothy grin into our giant porch pumpkin.'],
        ['WITCH', 'Story Character', 'A pointy-hatted spellcaster who flies on a broomstick in folk tales.', 'Wizard and witch stories often feature wise owls and black cats!', 'The friendly witch stirred sparkly cider in her black cauldron.'],
        ['SPOOKY', 'Adjective', 'Playfully eerie or mysterious—like creaking doors in haunted-house rides.', 'Minor-key organ music instantly makes any hallway sound spooky!', 'Fog swirled around the spooky—yet friendly—cardboard castle.'],
        ['CANDY', 'Sweet Treat', 'Sugary confections like lollipops, chocolates, and gummy bears.', 'Over 600 million pounds of candy are shared each Halloween season!', 'Every trick-or-treater’s bucket jingled with colorful candy.'],
        ['COBWEB', 'Decoration', 'Silky tangled spiderweb strands spun across attic corners.', 'Real spider silk is stronger by weight than steel!', 'Cotton cobwebs stretched cheerfully across the front porch railing.'],
        ['MOON', 'Night Sky', 'Earth’s glowing rocky neighbor shining silver in the night sky.', 'A full moon appears completely bright because the Sun lights up its whole front!', 'A huge harvest moon glowed behind the silhouetted owl.'],
        ['FANG', 'Feature', 'A long pointed tooth like those on playful bats or story vampires.', 'Fruit bats have sharp teeth too, even though they just love mangoes!', 'The paper bat showed two tiny white paper fangs.'],
      ],
    },
    {
      name: 'Art',
      icon: '🎨',
      charId: 'toucan',
      charName: 'Picasso Zuzu',
      charRole: 'Color Maestro',
      keywords: ['art', 'paint', 'painting', 'draw', 'drawing', 'sketch', 'color', 'colors', 'craft'],
      palette: {
        g1: '#ffe6f2',
        g2: '#e2f8ff',
        g3: '#fff7cc',
        p: '#ef476f',
        s: '#118ab2',
        t: '#ffd166',
        b: '#ffc6d9',
      },
      entries: [
        ['CANVAS', 'Art Surface', 'Sturdy woven cloth stretched over a wooden frame for painting.', 'Artists prime blank canvas with white gesso so paints shine brightly!', 'Bright rainbow swirls covered the fresh white canvas.'],
        ['BRUSH', 'Art Tool', 'A handle tipped with soft bristles used to sweep paint across paper.', 'Round brushes make fine lines while flat brushes fill big skies!', 'Dip the wide brush into sunny yellow paint.'],
        ['PALETTE', 'Art Tool', 'A smooth tray where an artist squeezes and mixes paint colours.', 'Red, yellow, and blue are classic pigment primaries mixed on palettes!', 'Dabs of magenta, teal, and gold lined the wooden palette.'],
        ['SKETCH', 'Drawing', 'A quick, loose pencil drawing used to plan out shapes and ideas.', 'Famous painters often draw dozens of quick sketches before starting!', 'She drew a light pencil sketch of the castle first.'],
        ['SHADE', 'Art Technique', 'Adding darker tones to show shadows and make flat shapes look 3D.', 'Cross-hatching uses tiny crisscrossing lines to build soft shade!', 'Careful shade beneath the apple made it pop off the page.'],
        ['PASTEL', 'Art Medium', 'Soft, chalky colour sticks—or light, gentle dreamy colours.', 'Oil pastels blend smoothly like creamy crayons on textured paper!', 'Soft pastel pinks and lavenders blended across the sky.'],
        ['EASEL', 'Stand', 'A tall wooden or metal stand that holds a painting upright while you work.', 'Field easels fold up flat so artists can paint outdoors!', 'The big canvas rested steadily on the studio easel.'],
        ['MURAL', 'Artwork', 'A giant painting created directly across an entire wall or ceiling.', 'Some city murals cover whole multi-story buildings in vibrant colour!', 'Students painted a cheerful underwater mural down the school hall.'],
      ],
    },
  ];

  // Register curated packs into WORD_INFO right away
  for (const pack of CUSTOM_TOPIC_PACKS) {
    for (const [word, category, meaning, fact, sentence] of pack.entries) {
      if (!WORD_INFO[word]) {
        WORD_INFO[word] = {
          category,
          meaning,
          fact,
          sentence,
          rhyme: `Ends with "-${word.slice(-2).toLowerCase()}"!`,
        };
      }
    }
  }

  function titleCase(str) {
    return str
      .trim()
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function pickThemeMeta(rawQuery) {
    const q = rawQuery.toLowerCase();
    const rules = [
      { test: /dino|fossil|jurassic|rex/, icon: '🦖', charId: 'dino', charName: 'Rex the Dino', role: 'Fossil Finder' },
      { test: /robot|code|tech|ai|cyber|computer|game/, icon: '🤖', charId: 'robot', charName: 'Bolt the Bot', role: 'Tech Buddy' },
      { test: /magic|wizard|spell|book|school|myth|dragon|knight|history/, icon: '🪄', charId: 'owl', charName: 'Hooty the Owl', role: 'Lore Keeper' },
      { test: /food|cook|bake|pizza|coffee|cake|fruit|tea|candy|ice/, icon: '🧁', charId: 'cat', charName: 'Chef Mochi', role: 'Flavor Buddy' },
      { test: /sea|ocean|water|fish|pirate|swim|river|lake|beach/, icon: '🐙', charId: 'octopus', charName: 'Bloop the Octopus', role: 'Splash Guide' },
      { test: /space|star|planet|moon|galaxy|astron|rocket|alien/, icon: '🛸', charId: 'alien', charName: 'Blip the Alien', role: 'Star Scout' },
    ];
    for (const rule of rules) {
      if (rule.test.test(q)) return rule;
    }
    const fallbacks = [
      { icon: '🌟', charId: 'toucan', charName: 'Zuzu the Explorer', role: 'Theme Guide' },
      { icon: '🎨', charId: 'dino', charName: 'Rex the Explorer', role: 'Word Scout' },
      { icon: '⚡', charId: 'robot', charName: 'Bolt the Explorer', role: 'Data Buddy' },
    ];
    return fallbacks[hashString(q) % fallbacks.length];
  }

  function buildDynamicPalette(seedText) {
    const h = hashString(seedText) % 360;
    const h2 = (h + 135) % 360;
    const h3 = (h + 245) % 360;
    return {
      g1: `hsl(${h}, 90%, 91%)`,
      g2: `hsl(${h2}, 85%, 90%)`,
      g3: `hsl(${h3}, 85%, 92%)`,
      p: `hsl(${h}, 82%, 52%)`,
      s: `hsl(${h2}, 75%, 42%)`,
      t: `hsl(${(h + 45) % 360}, 92%, 56%)`,
      b: `hsl(${h}, 75%, 82%)`,
    };
  }

  function findCuratedTopicMatch(query) {
    const lower = query.toLowerCase().trim();
    const tokens = lower.split(/\s+/).filter(Boolean);
    let best = null;
    let bestScore = 0;

    for (const pack of CUSTOM_TOPIC_PACKS) {
      let score = 0;
      if (pack.name.toLowerCase() === lower) score += 10;
      for (const kw of pack.keywords) {
        if (lower === kw) score += 10;
        else if (lower.includes(kw) || kw.includes(lower)) score += 5;
        for (const t of tokens) {
          if (t.length >= 3 && (kw === t || kw.includes(t) || t.includes(kw))) score += 3;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = pack;
      }
    }
    return bestScore >= 5 ? best : null;
  }

  function offlineFallbackWords(query, existingWords) {
    const chosen = new Set(existingWords);
    const tokens = query
      .toUpperCase()
      .split(/[^A-Z]+/)
      .filter((w) => w.length >= 4 && w.length <= 9);

    for (const t of tokens) {
      if (chosen.size >= 8) break;
      if (!chosen.has(t)) {
        chosen.add(t);
        if (!WORD_INFO[t]) {
          WORD_INFO[t] = {
            category: titleCase(query),
            meaning: `Your custom theme keyword "${t.toLowerCase()}"!`,
            fact: `"${t}" is a ${t.length}-letter word right from your theme prompt!`,
            sentence: `Let’s hunt for ${t.toLowerCase()} inside the letter grid!`,
            rhyme: `Ends with "-${t.slice(-2).toLowerCase()}"!`,
          };
        }
      }
    }

    // Fill any remaining slots from topic packs & worlds so we always have 8 playable words
    const pools = [
      ...CUSTOM_TOPIC_PACKS.flatMap((p) => p.entries.map((e) => e[0])),
      ...WORLDS.flatMap((w) => w.words),
    ];
    const startOffset = hashString(query) % pools.length;
    for (let i = 0; i < pools.length && chosen.size < 8; i++) {
      const candidate = pools[(startOffset + i) % pools.length];
      if (candidate.length >= 4 && candidate.length <= 9) {
        chosen.add(candidate);
      }
    }
    return Array.from(chosen).slice(0, 8);
  }

  // --- Direction Arrow Helper ---
  function getDirectionArrow(dr, dc) {
    const key = `${Math.sign(dr)},${Math.sign(dc)}`;
    const arrows = {
      '0,1': 'right →',
      '0,-1': 'left ←',
      '1,0': 'down ↓',
      '-1,0': 'up ↑',
      '1,1': 'down-right ↘',
      '1,-1': 'down-left ↙',
      '-1,1': 'up-right ↗',
      '-1,-1': 'up-left ↖',
    };
    return arrows[key] || 'across';
  }

  // --- Word Search Puzzle Generator ---
  function generatePuzzle(rawWords, size, dirs) {
    const words = rawWords
      .map((w) => w.toUpperCase())
      .sort((a, b) => b.length - a.length);

    for (let attempt = 0; attempt < 80; attempt++) {
      const grid = Array.from({ length: size }, () => Array(size).fill(''));
      const placements = [];
      let allPlaced = true;

      for (const word of words) {
        const candidates = [];
        for (const [dr, dc] of dirs) {
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              const endR = r + dr * (word.length - 1);
              const endC = c + dc * (word.length - 1);
              if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

              let fits = true;
              let overlaps = 0;
              const coords = [];
              for (let i = 0; i < word.length; i++) {
                const nr = r + dr * i;
                const nc = c + dc * i;
                const existing = grid[nr][nc];
                if (existing !== '' && existing !== word[i]) {
                  fits = false;
                  break;
                }
                if (existing === word[i]) overlaps++;
                coords.push({ r: nr, c: nc });
              }
              if (fits) {
                candidates.push({ word, dr, dc, coords, overlaps });
              }
            }
          }
        }

        if (candidates.length === 0) {
          allPlaced = false;
          break;
        }

        // Prefer overlapping placements slightly for nicer crossword-like weaves
        candidates.sort((a, b) => b.overlaps - a.overlaps);
        const topPool = candidates.slice(0, Math.max(1, Math.min(8, candidates.length)));
        const chosen = topPool[Math.floor(Math.random() * topPool.length)];
        chosen.coords.forEach(({ r, c }, idx) => {
          grid[r][c] = word[idx];
        });
        placements.push(chosen);
      }

      if (allPlaced) {
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (grid[r][c] === '') {
              grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
            }
          }
        }
        return { grid, placements, size };
      }
    }

    throw new Error('Could not generate valid word search puzzle');
  }

  // ===================================================================
  // Remaster: pure rules. Same numbers and behaviour as the original,
  // pulled out of the DOM code so node can test them.
  // ===================================================================
  const RULES = { lives: 3, startHints: 3, maxHints: 5, streakEvery: 3, lifeBonus: 150 };

  // Octant index (from atan2 / 45deg) -> [dr, dc]. Same snapping as the original computeLinePath.
  const DIRS8 = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];

  function cellKey(r, c) {
    return `${r},${c}`;
  }

  // How many steps from `start` along [dr, dc] stay on the board.
  function maxSteps(start, dr, dc, size) {
    const lim = (pos, d) => (d > 0 ? size - 1 - pos : d < 0 ? pos : Infinity);
    return Math.min(lim(start.r, dr), lim(start.c, dc));
  }

  function computeLinePath(start, end, size) {
    const dr = end.r - start.r;
    const dc = end.c - start.c;
    if (dr === 0 && dc === 0) return [{ r: start.r, c: start.c }];
    const octant = Math.round(Math.atan2(dr, dc) / (Math.PI / 4));
    const [stepR, stepC] = DIRS8[(octant + 8) % 8];
    const steps = Math.min(Math.max(Math.abs(dr), Math.abs(dc)), maxSteps(start, stepR, stepC, size));
    const path = [];
    for (let i = 0; i <= steps; i++) path.push({ r: start.r + stepR * i, c: start.c + stepC * i });
    return path;
  }

  // Drag snapping with a continuous end point, so the highlighter capsule can follow the finger
  // smoothly between cells. x/y are pointer coords in cell units (cell r,c spans c..c+1, r..r+1).
  function snapDrag(start, x, y, size) {
    const vx = x - (start.c + 0.5);
    const vy = y - (start.r + 0.5);
    if (Math.hypot(vx, vy) < 0.35) return { path: [{ r: start.r, c: start.c }], dr: 0, dc: 0, t: 0 };
    const [dr, dc] = DIRS8[(Math.round(Math.atan2(vy, vx) / (Math.PI / 4)) + 8) % 8];
    const t = Math.max(0, Math.min((vy * dr + vx * dc) / (dr * dr + dc * dc), maxSteps(start, dr, dc, size)));
    const path = [];
    for (let i = 0; i <= Math.round(t); i++) path.push({ r: start.r + dr * i, c: start.c + dc * i });
    return { path, dr, dc, t };
  }

  function makePuzzle(words, difficulty) {
    const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.easy;
    // ponytail: the original threw if a long custom word list didn't fit; grow the grid a little instead.
    for (let size = diff.size; size <= diff.size + 3; size++) {
      try {
        return generatePuzzle(words, size, diff.dirs);
      } catch (err) {
        // try a roomier grid
      }
    }
    throw new Error('Could not generate valid word search puzzle');
  }

  function newRound(world, difficulty) {
    return {
      world,
      difficulty,
      puzzle: makePuzzle(world.words, difficulty),
      lives: RULES.lives,
      hintsLeft: RULES.startHints,
      streak: 0,
      points: 0, // earned this round (the HUD shows banked score + this)
      lifeBonus: 0,
      found: new Map(), // word -> { color, coords }
      hinted: new Set(),
      hintCells: new Set(), // "r,c"
      over: false,
      won: false,
    };
  }

  function placementOf(round, word) {
    return round.puzzle.placements.find((p) => p.word === word) || null;
  }

  function wordLabel(round, word) {
    return round.found.has(word) ? word : `Mystery #${round.world.words.indexOf(word) + 1}`;
  }

  // A finished drag / two-tap selection. Mutates the round, returns what happened.
  function submitPath(round, path) {
    if (round.over || round.won || path.length < 2) return { type: 'ignored' };
    const selected = path.map(({ r, c }) => round.puzzle.grid[r][c]).join('');
    const reversed = selected.split('').reverse().join('');
    const word = round.world.words.find((w) => w === selected || w === reversed);

    if (word) {
      if (round.found.has(word)) return { type: 'repeat', word }; // re-finding is always safe
      const color = WORD_COLORS[round.found.size % WORD_COLORS.length];
      round.found.set(word, { color, coords: path });
      round.hinted.delete(word);
      const placement = placementOf(round, word);
      if (placement) placement.coords.forEach(({ r, c }) => round.hintCells.delete(cellKey(r, c)));

      round.streak += 1;
      const points = 100 + word.length * 15 + (round.streak - 1) * 20;
      round.points += points;

      // Every 3 clean finds in a row: +1 hint (up to the max)
      const bonusHint = round.streak % RULES.streakEvery === 0 && round.hintsLeft < RULES.maxHints;
      if (bonusHint) round.hintsLeft += 1;

      if (round.found.size === round.world.words.length) {
        round.won = true;
        round.lifeBonus = round.lives * RULES.lifeBonus;
        round.points += round.lifeBonus;
      }
      return { type: 'found', word, color, path, points, bonusHint, won: round.won, forward: selected === word };
    }

    round.lives = Math.max(0, round.lives - 1);
    round.streak = 0;
    if (round.lives === 0) round.over = true;
    return { type: 'wrong', lives: round.lives, lost: round.over };
  }

  // Lights the start of an unhinted word; if every word left is already hinted, lights both ends of one.
  function useHint(round) {
    if (round.hintsLeft <= 0 || round.over || round.won) return null;
    const unfound = round.puzzle.placements.filter((p) => !round.found.has(p.word));
    if (unfound.length === 0) return null;
    let target = unfound.find((p) => !round.hinted.has(p.word));
    const both = !target;
    if (both) target = unfound[0];

    round.hintsLeft -= 1;
    round.hinted.add(target.word);
    const cells = [target.coords[0]];
    if (both) cells.push(target.coords[target.coords.length - 1]);
    cells.forEach(({ r, c }) => round.hintCells.add(cellKey(r, c)));
    return { target, cells, both, dir: getDirectionArrow(target.dr, target.dc) };
  }

  function maskWordInText(text, word, hidden) {
    if (!hidden) return text;
    const upper = word.toUpperCase();
    const patterns = [`\\b${upper}[a-z’']*\\b`];
    if (upper.endsWith('Y')) patterns.push(`\\b${upper.slice(0, -1)}ie[a-z’']*\\b`);
    if (upper.endsWith('S')) patterns.push(`\\b${upper.slice(0, -1)}[a-z’']*\\b`);
    if (upper === 'VOLCANO') patterns.push('\\bvolcan[a-z]*\\b');
    if (upper === 'SHELL') patterns.push('\\b[a-z]*shell[a-z]*\\b');
    return text.replace(new RegExp(patterns.join('|'), 'gi'), 'this mystery word');
  }

  function getGridQuadrant(r, c, size) {
    const v = r < size / 3 ? 'top' : r >= (size * 2) / 3 ? 'bottom' : 'middle';
    const h = c < size / 3 ? 'left' : c >= (size * 2) / 3 ? 'right' : 'center';
    if (v === 'middle' && h === 'center') return 'dead center';
    return `${v}-${h}`;
  }

  // The buddy's "ask about a word" engine, ported from answerWordQuestion. Returns { text, mood }.
  function answerQuestion(round, askWord, rawQuestion, explicitIntent) {
    const world = round.world;
    const qText = (rawQuestion || '').trim();
    const lower = qText.toLowerCase();
    const targetWord = askWord || world.words[0];
    const label = wordLabel(round, targetWord);
    const isHidden = !round.found.has(targetWord);
    const mask = (t) => maskWordInText(t, targetWord, isHidden);

    // "Is it TIGER?" guesses about the selected mystery word
    const propertyWords = new Set([
      'diagonal', 'horizontal', 'vertical', 'across', 'down', 'up', 'left', 'right',
      'backward', 'backwards', 'reverse', 'long', 'short', 'hard', 'easy', 'hidden',
      'found', 'there', 'here', 'located', 'placed', 'spelled', 'written',
    ]);
    const guessMatch = qText.match(/\bis\s+(?:it|this|that|the\s+word)\s+([a-z]+)\b/i);
    if (guessMatch && !explicitIntent && !propertyWords.has(guessMatch[1].toLowerCase())) {
      const guess = guessMatch[1].toUpperCase();
      const yes = guess === targetWord;
      return {
        mood: yes ? 'excited' : 'hint',
        text: yes
          ? `🎉 Yes! ${label} IS "${guess}"! Now find it in the letter grid!`
          : `🤔 Nope, ${label} is not "${guess}"! Try asking for its meaning, vowels, or a fun fact.`,
      };
    }

    const info = WORD_INFO[targetWord] || {
      category: 'Word',
      meaning: `A ${targetWord.length}-letter word in ${world.name}.`,
      fact: `${targetWord} has ${targetWord.length} letters!`,
      sentence: `Can you spot ${targetWord} on the board?`,
      rhyme: 'Try sounding it out!',
    };
    const placement = placementOf(round, targetWord);
    const size = round.puzzle.size;
    const intent = explicitIntent || '';
    let reply = '';

    if (intent === 'meaning' || /\b(mean|meaning|define|definition|what is|explain|describe|category|type)\b/.test(lower)) {
      reply = `📖 ${label} (${info.category}): ${mask(info.meaning)}`;
    } else if (intent === 'fact' || /\b(fact|trivia|interesting|cool|tell me about|fun)\b/.test(lower)) {
      reply = `✨ Fun fact about ${label}: ${mask(info.fact)}`;
    } else if (intent === 'sentence' || /\b(sentence|example|use it|usage)\b/.test(lower)) {
      reply = `💬 Example: "${mask(info.sentence)}"`;
    } else if (/\b(rhyme|rhymes|sound like|sounds like)\b/.test(lower)) {
      reply = `🎵 ${label}: ${mask(info.rhyme)}`;
    } else if (/\b(cross|crosses|intersect|intersects|overlap|overlaps|share|touch)\b/.test(lower)) {
      if (placement) {
        const mine = new Set(placement.coords.map(({ r, c }) => cellKey(r, c)));
        const hits = [];
        for (const other of round.puzzle.placements) {
          if (other.word === targetWord) continue;
          const pt = other.coords.find(({ r, c }) => mine.has(cellKey(r, c)));
          if (pt) hits.push(`${wordLabel(round, other.word)} at "${round.puzzle.grid[pt.r][pt.c]}"`);
        }
        reply = hits.length
          ? `🔗 Yes! ${label} crosses ${hits.join(' and ')} on this board!`
          : `🔗 Nope! ${label} sits on its own without crossing other words on this grid.`;
      }
    } else if (
      /\b(have|has|contain|contains|include|includes)\b.*\b([a-z])\b/i.test(lower) ||
      /\bletter\s+([a-z])\b/i.test(lower)
    ) {
      const m =
        lower.match(/\b(?:have|has|contain|contains|include|includes)\b[^a-z]*?(?:an?\s+)?\b([a-z])\b/i) ||
        lower.match(/\bletter\s+([a-z])\b/i);
      const letter = m ? m[1].toUpperCase() : '';
      if (letter) {
        const count = targetWord.split('').filter((ch) => ch === letter).length;
        reply = count > 0
          ? `✅ Yes! ${label} has ${count} "${letter}"${count > 1 ? "'s" : ''}!`
          : `❌ Nope! There is no "${letter}" in ${label}.`;
      }
    } else if (
      intent === 'letters' ||
      (/\b(vowel|vowels|consonant|consonants|long|length|how many|letters|spell|start|begin|first|end|last)\b/.test(lower) &&
        !/\b(where|row|col|column|spot|locate|location)\b/.test(lower))
    ) {
      const letters = targetWord.split('');
      const vowels = letters.filter((ch) => 'AEIOU'.includes(ch));
      const uniqueVowels = [...new Set(vowels)];
      if (/\b(start|begin|first)\b/.test(lower) && !/\b(row|col|column|where)\b/.test(lower)) {
        reply = `🔤 ${label} starts with the letter "${targetWord[0]}" (${targetWord.length} letters total).`;
      } else if (/\b(end|last)\b/.test(lower) && !/\b(row|col|column|where)\b/.test(lower)) {
        reply = `🔤 ${label} ends with the letter "${targetWord[targetWord.length - 1]}"!`;
      } else if (/\b(vowel|vowels)\b/.test(lower)) {
        reply = `🔤 ${label} has ${vowels.length} vowel${vowels.length === 1 ? '' : 's'} (${uniqueVowels.join(', ')})!`;
      } else if (isHidden) {
        reply = `🔤 ${label} has ${targetWord.length} letters, ${vowels.length} vowels, and starts with "${targetWord[0]}"!`;
      } else {
        reply = `🔤 ${targetWord} has ${targetWord.length} letters (${vowels.length} vowels: ${uniqueVowels.join(', ')}), starting with "${targetWord[0]}" and ending with "${targetWord[targetWord.length - 1]}".`;
      }
    } else if (
      intent === 'direction' ||
      /\b(direction|way|horizontal|across|vertical|down|diagonal|slant|backward|backwards|reverse|up|left|right)\b/.test(lower)
    ) {
      if (placement) {
        const dirText = getDirectionArrow(placement.dr, placement.dc);
        const isDiag = placement.dr !== 0 && placement.dc !== 0;
        if (/\b(?:diagonal|slant)\b/.test(lower)) {
          reply = isDiag
            ? `🧭 Yes! ${label} is diagonal, heading ${dirText}!`
            : `🧭 Not diagonal! ${label} goes straight ${dirText}.`;
        } else if (/\b(?:horizontal|across)\b/.test(lower)) {
          reply = placement.dr === 0
            ? `🧭 Yes! ${label} is horizontal, heading ${dirText}!`
            : `🧭 Not horizontal! ${label} goes ${dirText}.`;
        } else if (/\bvertical\b/.test(lower)) {
          reply = placement.dc === 0
            ? `🧭 Yes! ${label} is vertical, heading ${dirText}!`
            : `🧭 Not vertical! ${label} goes ${dirText}.`;
        } else if (/\b(?:backward|backwards|reverse)\b/.test(lower)) {
          reply = placement.dr < 0 || placement.dc < 0
            ? `🧭 Careful! ${label} runs ${dirText} (reversed/up/left)!`
            : `🧭 Good news! ${label} runs forward (${dirText})!`;
        } else {
          reply = `🧭 ${label} goes ${dirText}!`;
        }
      }
    } else if (
      intent === 'where' ||
      /\b(where|row|col|column|line|spot|locate|location|find|area|quadrant|corner|top|bottom|left|right|middle|center|half)\b/.test(lower)
    ) {
      if (placement) {
        const start = placement.coords[0];
        const quad = getGridQuadrant(start.r, start.c, size);
        if (/\brow\b/.test(lower)) {
          reply = `📍 ${label} starts in Row ${start.r + 1} (in the ${quad} area)!`;
        } else if (/\b(?:col|column)\b/.test(lower)) {
          reply = `📍 ${label} starts in Column ${start.c + 1} (in the ${quad} area)!`;
        } else {
          reply = `📍 Look in the ${quad} area around Row ${start.r + 1}, Column ${start.c + 1} for ${label}!`;
        }
      }
    } else if (/\b(hint|clue|help)\b/.test(lower)) {
      reply = `💡 ${mask(info.meaning)} Need a glowing star ★ on the board? Tap the Hint button!`;
    }

    if (!reply) {
      reply = `🐾 ${label}: ${mask(info.meaning)} You can also ask me "Fun fact?", "Where is it?", "Direction?", "Does it cross a word?", or "Does it have an A?"!`;
    }
    return { text: reply, mood: 'hint' };
  }

  // Builds a playable world from a custom theme (same quotes as the original createCustomThemeWorld).
  function buildCustomWorld(id, title, meta, palette, words) {
    return {
      id,
      pal: palette,
      dark: false,
      name: title,
      icon: meta.icon,
      character: {
        id: meta.charId,
        name: meta.charName,
        role: meta.role,
        quotes: {
          start: `Woohoo! Welcome to "${title}"! Let’s find all 8 words together!`,
          found: [
            `Awesome ${title} find! You spotted {WORD}!`,
            'Sharp eyes! {WORD} is checked off!',
            `Boom! {WORD} belongs right in ${title}!`,
          ],
          hint: 'Look at the glowing gold star ★ for {WORD} heading {DIR}!',
          oops: [
            `Oops! That’s not a ${title} word! ({LIVES} left!)`,
            'Watch out for decoy letters! ({LIVES} left!)',
          ],
          win: `${title} Master! Every single word found!`,
          lose: `Out of hearts in ${title}! Ready for a rematch?`,
        },
      },
      words,
    };
  }

  const api = {
    WORD_COLORS, WORLDS, DIFFICULTIES, WORD_INFO, CUSTOM_TOPIC_PACKS, RULES, DIRS8,
    titleCase, hashString, pickThemeMeta, buildDynamicPalette, findCuratedTopicMatch, offlineFallbackWords,
    getDirectionArrow, generatePuzzle, makePuzzle, computeLinePath, snapDrag, cellKey,
    newRound, submitPath, useHint, wordLabel, placementOf, maskWordInText, getGridQuadrant, answerQuestion,
    buildCustomWorld,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WQB = api;
})(typeof window !== 'undefined' ? window : globalThis);
