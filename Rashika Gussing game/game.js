(() => {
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
      themeClass: 'theme-jungle',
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
      themeClass: 'theme-space',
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
      themeClass: 'theme-bakery',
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
      themeClass: 'theme-ocean',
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
      themeClass: 'theme-wizard',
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

  function applyWorldPalette(palette) {
    const root = document.body.style;
    const props = [
      ['--bg-grad-1', palette?.g1],
      ['--bg-grad-2', palette?.g2],
      ['--bg-grad-3', palette?.g3],
      ['--accent-primary', palette?.p],
      ['--accent-secondary', palette?.s],
      ['--accent-tertiary', palette?.t],
      ['--card-border', palette?.b],
    ];
    for (const [k, v] of props) {
      if (v) root.setProperty(k, v);
      else root.removeProperty(k);
    }
  }

  async function fetchDatamuseWords(query, themeTitle) {
    const collected = [];
    const seen = new Set();
    const endpoints = [
      `https://api.datamuse.com/words?ml=${encodeURIComponent(query)}&md=d&max=55`,
      `https://api.datamuse.com/words?topics=${encodeURIComponent(query)}&md=d&max=45`,
    ];

    for (const url of endpoints) {
      if (collected.length >= 10) break;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3200);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) continue;
        const data = await res.json();
        for (const item of data) {
          if (!item || typeof item.word !== 'string') continue;
          const clean = item.word.toUpperCase();
          if (!/^[A-Z]{4,9}$/.test(clean)) continue;
          if (seen.has(clean)) continue;
          seen.add(clean);

          let def = '';
          if (Array.isArray(item.defs) && item.defs.length > 0) {
            def = item.defs[0].replace(/^[a-z]+\t/i, '').trim();
            if (def) def = def.charAt(0).toUpperCase() + def.slice(1) + (def.endsWith('.') ? '' : '.');
          }
          collected.push({ word: clean, def });
        }
      } catch {
        // Ignore network/offline errors and fall back smoothly
      } finally {
        clearTimeout(timer);
      }
    }

    // Prioritize words that came with a real definition
    collected.sort((a, b) => Number(Boolean(b.def)) - Number(Boolean(a.def)));
    const picked = collected.slice(0, 8);

    for (const { word, def } of picked) {
      if (!WORD_INFO[word]) {
        WORD_INFO[word] = {
          category: themeTitle,
          meaning: def || `A ${word.length}-letter word closely linked to ${themeTitle}.`,
          fact: `"${word}" has ${word.length} letters and fits right into the ${themeTitle} theme!`,
          sentence: `We spotted "${word.toLowerCase()}" while exploring our ${themeTitle} puzzle.`,
          rhyme: `It ends with the "-${word.slice(-3).toLowerCase()}" sound!`,
        };
      }
    }
    return picked.map((x) => x.word);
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

  async function createCustomThemeWorld(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    const title = titleCase(trimmed);
    const customId = `custom-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    // If user already created this exact custom world, jump to it or refresh its puzzle
    const existingIdx = WORLDS.findIndex((w) => w.id === customId);
    if (existingIdx !== -1) {
      state.worldIndex = existingIdx;
      startRound(!state.won);
      return;
    }

    el.customThemeBtn.disabled = true;
    const prevBtnText = el.customThemeBtn.textContent;
    el.customThemeBtn.textContent = '⏳ Building...';

    try {
      const curated = findCuratedTopicMatch(trimmed);
      let words = [];
      let meta = pickThemeMeta(trimmed);
      let palette = buildDynamicPalette(trimmed);
      let displayTitle = title;

      if (curated) {
        words = curated.entries.map((e) => e[0]);
        meta = {
          icon: curated.icon,
          charId: curated.charId,
          charName: curated.charName,
          role: curated.charRole,
        };
        palette = curated.palette;
        displayTitle = curated.name;
      } else {
        const apiWords = await fetchDatamuseWords(trimmed, title);
        words = apiWords.length >= 8 ? apiWords.slice(0, 8) : offlineFallbackWords(trimmed, apiWords);
      }

      const newWorld = {
        id: customId,
        themeClass: 'theme-custom',
        customPalette: palette,
        name: displayTitle,
        icon: meta.icon,
        character: {
          id: meta.charId,
          name: meta.charName,
          role: meta.role,
          quotes: {
            start: `Woohoo! Welcome to "${displayTitle}"! Let’s find all 8 words together!`,
            found: [
              `Awesome ${displayTitle} find! You spotted {WORD}!`,
              `Sharp eyes! {WORD} is checked off!`,
              `Boom! {WORD} belongs right in ${displayTitle}!`,
            ],
            hint: `Look at the glowing gold star ★ for {WORD} heading {DIR}!`,
            oops: [
              `Oops! That’s not a ${displayTitle} word! ({LIVES} left!)`,
              `Watch out for decoy letters! ({LIVES} left!)`,
            ],
            win: `${displayTitle} Master! Every single word found!`,
            lose: `Out of hearts in ${displayTitle}! Ready for a rematch?`,
          },
        },
        words,
      };

      WORLDS.push(newWorld);
      state.worldIndex = WORLDS.length - 1;
      startRound(!state.won);
    } finally {
      el.customThemeBtn.disabled = false;
      el.customThemeBtn.textContent = prevBtnText;
    }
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

  // --- Custom Expressive SVG Characters ---
  function renderCharacterSVG(charId, mood = 'happy') {
    const isSurprised = mood === 'oops';
    const isSad = mood === 'sad';
    const isExcited = mood === 'excited' || mood === 'celebrate';
    const isHint = mood === 'hint';

    const eyeMarkup = (cx1, cx2, cy, r = 5.5, color = '#1f1b38') => {
      if (isExcited) {
        return `
          <path d="M${cx1 - 5} ${cy + 1} Q${cx1} ${cy - 7} ${cx1 + 5} ${cy + 1}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M${cx2 - 5} ${cy + 1} Q${cx2} ${cy - 7} ${cx2 + 5} ${cy + 1}" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
        `;
      }
      if (isSad) {
        return `
          <path d="M${cx1 - 5} ${cy - 1} Q${cx1} ${cy + 5} ${cx1 + 5} ${cy - 1}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
          <path d="M${cx2 - 5} ${cy - 1} Q${cx2} ${cy + 5} ${cx2 + 5} ${cy - 1}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
        `;
      }
      if (isHint) {
        return `
          <circle cx="${cx1}" cy="${cy}" r="${r}" fill="${color}"/>
          <circle cx="${cx1 - 1.5}" cy="${cy - 1.5}" r="2" fill="#fff"/>
          <path d="M${cx2 - 5} ${cy} Q${cx2} ${cy - 5} ${cx2 + 5} ${cy}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
        `;
      }
      const eyeR = isSurprised ? r + 2 : r;
      return `
        <circle cx="${cx1}" cy="${cy}" r="${eyeR}" fill="#fff" stroke="${color}" stroke-width="2"/>
        <circle cx="${cx1}" cy="${cy}" r="${isSurprised ? 3 : r - 1.5}" fill="${color}"/>
        <circle cx="${cx1 - 1.5}" cy="${cy - 1.8}" r="1.8" fill="#fff"/>
        <circle cx="${cx2}" cy="${cy}" r="${eyeR}" fill="#fff" stroke="${color}" stroke-width="2"/>
        <circle cx="${cx2}" cy="${cy}" r="${isSurprised ? 3 : r - 1.5}" fill="${color}"/>
        <circle cx="${cx2 - 1.5}" cy="${cy - 1.8}" r="1.8" fill="#fff"/>
      `;
    };

    const sweatDrop = isSurprised
      ? `<path d="M96 24 C101 32, 102 39, 96 42 C90 39, 91 32, 96 24 Z" fill="#4cc9f0" stroke="#0077b6" stroke-width="1.5"/>`
      : '';

    const sparkles = isExcited
      ? `<text x="10" y="24" font-size="14" fill="#ffb703">✦</text><text x="94" y="26" font-size="14" fill="#ff4f8b">★</text>`
      : '';

    switch (charId) {
      case 'toucan':
        return `
          <svg viewBox="0 0 120 120" aria-hidden="true">
            ${sparkles}
            <!-- Jungle leaf crown -->
            <path d="M52 20 C42 6, 62 4, 62 18 Z" fill="#2ec4b6"/>
            <path d="M62 18 C68 5, 84 10, 72 22 Z" fill="#15b77e"/>
            <!-- Body -->
            <ellipse cx="56" cy="74" rx="29" ry="33" fill="#262247"/>
            <!-- Sunny Chest -->
            <ellipse cx="58" cy="70" rx="20" ry="22" fill="#ffd43b"/>
            <!-- Wing -->
            <ellipse cx="34" cy="78" rx="10" ry="18" transform="rotate(14 34 78)" fill="#181530"/>
            <!-- Rainbow Beak -->
            <path d="M70 46 C98 42, 111 55, 106 67 C94 69, 76 66, 68 62 Z" fill="#ff9f1c" stroke="#262247" stroke-width="2"/>
            <path d="M88 47 C99 48, 108 56, 106 65 C99 66, 92 65, 88 64 Z" fill="#ff4d6d"/>
            <path d="M100 52 C106 55, 108 60, 106 65 L100 65 Z" fill="#2ec4b6"/>
            <!-- Eyes & Cheeks -->
            ${eyeMarkup(49, 66, 48, 5)}
            <circle cx="43" cy="57" r="4" fill="#ff8fa3" opacity="0.7"/>
            <!-- Feet -->
            <path d="M46 105 L42 113 M50 105 L50 113 M64 105 L62 113 M68 105 L71 113" stroke="#ff9f1c" stroke-width="3.5" stroke-linecap="round"/>
            ${sweatDrop}
          </svg>`;

      case 'alien':
        return `
          <svg viewBox="0 0 120 120" aria-hidden="true">
            ${sparkles}
            <!-- Antenna -->
            <path d="M60 28 L60 14" stroke="#00bfa5" stroke-width="4" stroke-linecap="round"/>
            <circle cx="60" cy="11" r="7" fill="#ffd43b" stroke="#00bfa5" stroke-width="2"/>
            <!-- Arms -->
            <path d="M27 72 Q15 62 18 52" fill="none" stroke="#38d9a9" stroke-width="7" stroke-linecap="round"/>
            <path d="M93 72 Q105 62 102 52" fill="none" stroke="#38d9a9" stroke-width="7" stroke-linecap="round"/>
            <!-- Body / Head -->
            <ellipse cx="60" cy="68" rx="34" ry="38" fill="#63e6be" stroke="#12b886" stroke-width="2.5"/>
            <!-- Belly badge -->
            <ellipse cx="60" cy="86" rx="18" ry="13" fill="#c3fae8"/>
            <polygon points="60,78 63,84 69,84 64,88 66,94 60,90 54,94 56,88 51,84 57,84" fill="#7c4dff"/>
            <!-- 3 Cute Eyes -->
            ${eyeMarkup(45, 75, 53, 5.5)}
            <circle cx="60" cy="40" r="${isSurprised ? 6.5 : 5}" fill="#fff" stroke="#1f1b38" stroke-width="2"/>
            <circle cx="60" cy="40" r="2.8" fill="#1f1b38"/>
            <!-- Mouth -->
            ${
              isSurprised
                ? '<circle cx="60" cy="68" r="5" fill="#1f1b38"/>'
                : isSad
                ? '<path d="M51 70 Q60 63 69 70" fill="none" stroke="#1f1b38" stroke-width="3" stroke-linecap="round"/>'
                : '<path d="M49 64 Q60 74 71 64" fill="none" stroke="#1f1b38" stroke-width="3" stroke-linecap="round"/>'
            }
            ${sweatDrop}
          </svg>`;

      case 'cat':
        return `
          <svg viewBox="0 0 120 120" aria-hidden="true">
            ${sparkles}
            <!-- Cat Ears -->
            <polygon points="31,48 25,22 50,35" fill="#ff8fab" stroke="#ff4f8b" stroke-width="2"/>
            <polygon points="89,48 95,22 70,35" fill="#ff8fab" stroke="#ff4f8b" stroke-width="2"/>
            <!-- Chef Hat -->
            <path d="M40 34 C32 22, 46 12, 60 15 C74 12, 88 22, 80 34 Z" fill="#ffffff" stroke="#ffc2d4" stroke-width="2"/>
            <rect x="42" y="31" width="36" height="8" rx="3" fill="#ffffff" stroke="#ffc2d4" stroke-width="2"/>
            <circle cx="60" cy="12" r="5" fill="#ff4f8b"/>
            <!-- Head & Body -->
            <ellipse cx="60" cy="73" rx="32" ry="33" fill="#ffb3c6" stroke="#ff4f8b" stroke-width="2.2"/>
            <ellipse cx="60" cy="86" rx="18" ry="15" fill="#ffe5ec"/>
            <!-- Eyes & Whiskers -->
            ${eyeMarkup(46, 74, 58, 5)}
            <circle cx="38" cy="66" r="4.5" fill="#ff758f" opacity="0.65"/>
            <circle cx="82" cy="66" r="4.5" fill="#ff758f" opacity="0.65"/>
            <polygon points="60,64 56,60 64,60" fill="#ff4f8b"/>
            <path d="M24 62 L38 64 M24 69 L38 68 M96 62 L82 64 M96 69 L82 68" stroke="#9d4edd" stroke-width="2" stroke-linecap="round"/>
            ${
              isSurprised
                ? '<circle cx="60" cy="72" r="4.5" fill="#590d22"/>'
                : isSad
                ? '<path d="M53 74 Q60 68 67 74" fill="none" stroke="#590d22" stroke-width="2.8" stroke-linecap="round"/>'
                : '<path d="M52 67 Q56 73 60 68 Q64 73 68 67" fill="none" stroke="#590d22" stroke-width="2.8" stroke-linecap="round"/>'
            }
            ${sweatDrop}
          </svg>`;

      case 'octopus':
        return `
          <svg viewBox="0 0 120 120" aria-hidden="true">
            ${sparkles}
            <!-- Tentacles -->
            <path d="M32 84 C20 92, 22 106, 33 106 C41 106, 40 94, 46 92" fill="#ff6b81" stroke="#ee5253" stroke-width="2"/>
            <path d="M46 90 C44 102, 48 112, 55 110 C60 108, 58 96, 60 92" fill="#ff6b81" stroke="#ee5253" stroke-width="2"/>
            <path d="M62 92 C63 103, 68 112, 74 109 C80 106, 75 95, 76 90" fill="#ff6b81" stroke="#ee5253" stroke-width="2"/>
            <path d="M77 88 C86 96, 86 108, 95 104 C102 100, 95 88, 86 82" fill="#ff6b81" stroke="#ee5253" stroke-width="2"/>
            <!-- Head -->
            <ellipse cx="60" cy="58" rx="33" ry="34" fill="#ff758f" stroke="#ee5253" stroke-width="2.2"/>
            <!-- Swim Goggles on forehead -->
            <rect x="33" y="30" width="24" height="14" rx="7" fill="#72efdd" stroke="#0095ff" stroke-width="3"/>
            <rect x="63" y="30" width="24" height="14" rx="7" fill="#72efdd" stroke="#0095ff" stroke-width="3"/>
            <line x1="57" y1="37" x2="63" y2="37" stroke="#0095ff" stroke-width="3"/>
            <!-- Eyes & Smile -->
            ${eyeMarkup(46, 74, 60, 5.2)}
            <circle cx="37" cy="68" r="4.5" fill="#ffb3c1" opacity="0.8"/>
            <circle cx="83" cy="68" r="4.5" fill="#ffb3c1" opacity="0.8"/>
            ${
              isSurprised
                ? '<circle cx="60" cy="74" r="5" fill="#590d22"/>'
                : isSad
                ? '<path d="M51 77 Q60 70 69 77" fill="none" stroke="#590d22" stroke-width="3" stroke-linecap="round"/>'
                : '<path d="M50 71 Q60 80 70 71" fill="none" stroke="#590d22" stroke-width="3" stroke-linecap="round"/>'
            }
            ${sweatDrop}
          </svg>`;

      case 'dino':
      return `
        <svg viewBox="0 0 120 120" aria-hidden="true">
          ${sparkles}
          <!-- Spikes -->
          <polygon points="36,34 44,22 50,32" fill="#ff9f1c"/>
          <polygon points="48,29 58,17 64,29" fill="#ff9f1c"/>
          <polygon points="62,30 72,20 75,33" fill="#ff9f1c"/>
          <!-- Tail -->
          <path d="M34 86 Q14 82 18 66 Q26 74 38 74 Z" fill="#38b000"/>
          <!-- Body & Head -->
          <ellipse cx="59" cy="78" rx="28" ry="28" fill="#52b788" stroke="#2d6a4f" stroke-width="2.2"/>
          <ellipse cx="64" cy="48" rx="26" ry="22" fill="#74c69d" stroke="#2d6a4f" stroke-width="2.2"/>
          <!-- Belly -->
          <ellipse cx="63" cy="83" rx="16" ry="18" fill="#d8f3dc"/>
          <!-- Eyes & Cheeks -->
          ${eyeMarkup(53, 74, 45, 4.8)}
          <circle cx="44" cy="54" r="4" fill="#ff8fa3" opacity="0.7"/>
          <circle cx="82" cy="54" r="4" fill="#ff8fa3" opacity="0.7"/>
          <!-- Smile / Teeth -->
          ${
            isSurprised
              ? '<circle cx="64" cy="59" r="4.5" fill="#1b4332"/>'
              : isSad
              ? '<path d="M54 61 Q64 55 74 61" fill="none" stroke="#1b4332" stroke-width="2.8" stroke-linecap="round"/>'
              : '<path d="M52 55 Q64 65 76 55" fill="none" stroke="#1b4332" stroke-width="2.8" stroke-linecap="round"/><polygon points="58,58 61,63 64,58" fill="#fff"/><polygon points="66,58 69,63 72,58" fill="#fff"/>'
          }
          ${sweatDrop}
        </svg>`;

    case 'robot':
      return `
        <svg viewBox="0 0 120 120" aria-hidden="true">
          ${sparkles}
          <!-- Antenna -->
          <line x1="60" y1="28" x2="60" y2="14" stroke="#4cc9f0" stroke-width="4" stroke-linecap="round"/>
          <circle cx="60" cy="12" r="6" fill="#ffd166" stroke="#3a86ff" stroke-width="2"/>
          <!-- Ears -->
          <rect x="20" y="45" width="9" height="20" rx="4" fill="#ffbe0b" stroke="#3a86ff" stroke-width="2"/>
          <rect x="91" y="45" width="9" height="20" rx="4" fill="#ffbe0b" stroke="#3a86ff" stroke-width="2"/>
          <!-- Head -->
          <rect x="28" y="28" width="64" height="48" rx="14" fill="#90e0ef" stroke="#0077b6" stroke-width="2.5"/>
          <rect x="35" y="35" width="50" height="24" rx="8" fill="#03045e"/>
          <!-- Screen Eyes -->
          ${eyeMarkup(47, 73, 47, 5, '#4cc9f0')}
          <!-- Robot Smile -->
          ${
            isSurprised
              ? '<circle cx="60" cy="67" r="4.5" fill="#03045e"/>'
              : isSad
              ? '<path d="M48 69 Q60 62 72 69" fill="none" stroke="#03045e" stroke-width="3" stroke-linecap="round"/>'
              : '<rect x="44" y="63" width="32" height="7" rx="3.5" fill="#ffffff" stroke="#0077b6" stroke-width="1.8"/>'
          }
          <!-- Body -->
          <rect x="36" y="79" width="48" height="28" rx="10" fill="#48cae4" stroke="#0077b6" stroke-width="2.2"/>
          <circle cx="60" cy="93" r="7" fill="#ff4f8b" stroke="#ffffff" stroke-width="2"/>
          ${sweatDrop}
        </svg>`;

    case 'owl':
      default:
        return `
          <svg viewBox="0 0 120 120" aria-hidden="true">
            ${sparkles}
            <!-- Body -->
            <ellipse cx="60" cy="72" rx="31" ry="34" fill="#7b2cbf" stroke="#5a189a" stroke-width="2.2"/>
            <!-- Belly -->
            <ellipse cx="60" cy="83" rx="19" ry="20" fill="#ffd166"/>
            <!-- Wings -->
            <ellipse cx="29" cy="76" rx="9" ry="18" transform="rotate(14 29 76)" fill="#5a189a"/>
            <ellipse cx="91" cy="76" rx="9" ry="18" transform="rotate(-14 91 76)" fill="#5a189a"/>
            <!-- Wizard Hat -->
            <polygon points="36,42 60,6 84,42" fill="#3c096c" stroke="#ffbe0b" stroke-width="2"/>
            <ellipse cx="60" cy="42" rx="32" ry="6" fill="#5a189a" stroke="#ffbe0b" stroke-width="2"/>
            <text x="54" y="30" font-size="12" fill="#ffbe0b">★</text>
            <!-- Glasses -->
            <circle cx="46" cy="58" r="11" fill="#fff8e7" stroke="#ff9f1c" stroke-width="3"/>
            <circle cx="74" cy="58" r="11" fill="#fff8e7" stroke="#ff9f1c" stroke-width="3"/>
            <line x1="57" y1="58" x2="63" y2="58" stroke="#ff9f1c" stroke-width="3"/>
            ${eyeMarkup(46, 74, 58, 4.8)}
            <!-- Beak -->
            <polygon points="60,71 55,63 65,63" fill="#ff9f1c" stroke="#e85d04" stroke-width="1.5"/>
            ${sweatDrop}
          </svg>`;
    }
  }

  // --- Lightweight Web Audio Sound Effects ---
  const SoundFX = (() => {
    let ctx = null;
    let enabled = true;

    function getCtx() {
      if (!enabled) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function tone(freq, duration, type = 'sine', gain = 0.08, delay = 0) {
      const audio = getCtx();
      if (!audio) return;
      const now = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      vol.gain.setValueAtTime(0.001, now);
      vol.gain.exponentialRampToValueAtTime(gain, now + 0.015);
      vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(vol);
      vol.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      isEnabled: () => enabled,
      toggle: () => {
        enabled = !enabled;
        return enabled;
      },
      tick: (step = 0) => tone(420 + step * 30, 0.06, 'triangle', 0.045),
      found: () => {
        tone(523.25, 0.14, 'triangle', 0.09, 0);
        tone(659.25, 0.14, 'triangle', 0.09, 0.07);
        tone(783.99, 0.22, 'triangle', 0.1, 0.14);
      },
      hint: () => {
        tone(698.46, 0.12, 'sine', 0.08, 0);
        tone(880, 0.22, 'sine', 0.08, 0.09);
      },
      oops: () => {
        tone(260, 0.16, 'sawtooth', 0.06, 0);
        tone(185, 0.24, 'sawtooth', 0.06, 0.11);
      },
      win: () => {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => tone(n, 0.24, 'triangle', 0.09, i * 0.09));
      },
      lose: () => {
        tone(330, 0.22, 'triangle', 0.08, 0);
        tone(293.66, 0.22, 'triangle', 0.08, 0.16);
        tone(246.94, 0.35, 'triangle', 0.08, 0.32);
      },
    };
  })();

  // --- Confetti Engine ---
  const Confetti = (() => {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    let pieces = [];
    let rafId = null;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    function burst(count = 110) {
      const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ff9f1c'];
      for (let i = 0; i < count; i++) {
        pieces.push({
          x: canvas.width * (0.2 + Math.random() * 0.6),
          y: canvas.height * 0.35,
          vx: (Math.random() - 0.5) * 11,
          vy: -Math.random() * 10 - 3,
          size: 6 + Math.random() * 7,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          life: 110 + Math.random() * 45,
        });
      }
      if (!rafId) loop();
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces = pieces.filter((p) => p.life > 0);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vRot;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (pieces.length > 0) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    return { burst };
  })();

  // --- Word Search Puzzle Generator ---
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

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

  // --- Game State ---
  const state = {
    worldIndex: 0,
    difficulty: 'easy',
    score: 0,
    roundStartScore: 0,
    lives: 3,
    maxLives: 3,
    hintsLeft: 3,
    maxHints: 5,
    streak: 0,
    completedWorlds: new Set(),
    puzzle: null,
    foundWords: new Map(), // word -> { color, coords }
    hintedWords: new Set(),
    hintGlowCells: new Set(), // "r,c"
    cellFoundColors: new Map(), // "r,c" -> color
    selectedAskWord: null,
    mysteryMode: true,
    isDragging: false,
    dragStart: null,
    didDragMove: false,
    clickAnchor: null,
    currentPath: [],
    gameOver: false,
    won: false,
  };

  // --- DOM Elements ---
  const el = {
    worldsList: document.getElementById('worlds-list'),
    diffButtons: document.querySelectorAll('.diff-btn'),
    heartsRow: document.getElementById('hearts-row'),
    scoreValue: document.getElementById('score-value'),
    soundToggle: document.getElementById('sound-toggle'),
    helpBtn: document.getElementById('help-btn'),
    worldTag: document.getElementById('world-tag'),
    streakBadge: document.getElementById('streak-badge'),
    characterAvatar: document.getElementById('character-avatar'),
    characterQuote: document.getElementById('character-quote'),
    characterName: document.getElementById('character-name'),
    characterRole: document.getElementById('character-role'),
    hintBtn: document.getElementById('hint-btn'),
    hintsLeftLabel: document.getElementById('hints-left-label'),
    hintCountBadge: document.getElementById('hint-count-badge'),
    newPuzzleBtn: document.getElementById('new-puzzle-btn'),
    customThemeForm: document.getElementById('custom-theme-form'),
    customThemeInput: document.getElementById('custom-theme-input'),
    customThemeBtn: document.getElementById('custom-theme-btn'),
    themeIdeas: document.getElementById('theme-ideas'),
    askWordSelect: document.getElementById('ask-word-select'),
    quickQuestions: document.getElementById('quick-questions'),
    askForm: document.getElementById('ask-form'),
    askInput: document.getElementById('ask-input'),
    askReply: document.getElementById('ask-reply'),
    wordsHeading: document.getElementById('words-heading'),
    wordsProgress: document.getElementById('words-progress'),
    wordBank: document.getElementById('word-bank'),
    selectionPreview: document.getElementById('selection-preview'),
    gridFrame: document.getElementById('grid-frame'),
    wordGrid: document.getElementById('word-grid'),
    modalBackdrop: document.getElementById('modal-backdrop'),
    modalCharacter: document.getElementById('modal-character'),
    modalTitle: document.getElementById('modal-title'),
    modalMessage: document.getElementById('modal-message'),
    modalStats: document.getElementById('modal-stats'),
    modalActions: document.getElementById('modal-actions'),
  };

  const cellElements = [];
  let moodTimer = null;

  function currentWorld() {
    return WORLDS[state.worldIndex];
  }

  function coordKey(r, c) {
    return `${r},${c}`;
  }

  function setCharacterMood(mood, text, autoReset = true) {
    const world = currentWorld();
    el.characterAvatar.dataset.mood = mood;
    el.characterAvatar.innerHTML = renderCharacterSVG(world.character.id, mood);
    if (text) {
      el.characterQuote.textContent = text;
    }
    if (moodTimer) clearTimeout(moodTimer);
    if (autoReset && mood !== 'happy' && mood !== 'sad' && mood !== 'celebrate') {
      moodTimer = setTimeout(() => {
        if (!state.gameOver && !state.won) {
          el.characterAvatar.dataset.mood = 'happy';
          el.characterAvatar.innerHTML = renderCharacterSVG(world.character.id, 'happy');
        }
      }, 1700);
    }
  }

  function renderWorldsBar() {
    el.worldsList.innerHTML = '';
    WORLDS.forEach((world, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `world-pill${idx === state.worldIndex ? ' active' : ''}`;
      const doneBadge = state.completedWorlds.has(world.id)
        ? '<span class="world-done-check" title="World Completed">✓</span>'
        : '';
      btn.innerHTML = `<span>${world.icon}</span><span>${world.name}</span>${doneBadge}`;
      btn.addEventListener('click', () => {
        if (idx !== state.worldIndex) {
          state.worldIndex = idx;
          startRound(!state.won);
        }
      });
      el.worldsList.appendChild(btn);
    });
  }

  function renderHearts(brokenIndex = -1) {
    const hearts = el.heartsRow.querySelectorAll('.heart');
    hearts.forEach((heartEl, idx) => {
      heartEl.classList.remove('alive', 'lost', 'breaking');
      if (idx < state.lives) {
        heartEl.classList.add('alive');
        heartEl.textContent = '❤️';
      } else if (idx === brokenIndex) {
        heartEl.classList.add('breaking');
        heartEl.textContent = '💔';
        setTimeout(() => {
          heartEl.classList.remove('breaking');
          heartEl.classList.add('lost');
          heartEl.textContent = '🖤';
        }, 550);
      } else {
        heartEl.classList.add('lost');
        heartEl.textContent = '🖤';
      }
    });
  }

  function updateHUD() {
    el.scoreValue.textContent = state.score;
    el.streakBadge.textContent = `🔥 Streak: ${state.streak}`;
    el.hintCountBadge.textContent = state.hintsLeft;
    el.hintsLeftLabel.textContent =
      state.hintsLeft === 1 ? '1 hint left' : `${state.hintsLeft} hints left`;
    el.hintBtn.disabled = state.hintsLeft <= 0 || state.gameOver || state.won;
    el.wordsProgress.textContent = `${state.foundWords.size} / ${currentWorld().words.length}`;
  }

  function getWordLabel(word, index) {
    if (!state.mysteryMode || state.foundWords.has(word)) {
      return word;
    }
    return `❓ #${index + 1} (${word.length})`;
  }

  function syncAskSelector() {
    const world = currentWorld();
    if (!state.selectedAskWord || !world.words.includes(state.selectedAskWord)) {
      state.selectedAskWord =
        world.words.find((w) => !state.foundWords.has(w)) || world.words[0];
    }

    el.askWordSelect.innerHTML = '';
    world.words.forEach((word, idx) => {
      const opt = document.createElement('option');
      opt.value = word;
      const foundSuffix = state.foundWords.has(word) ? ' ✓' : '';
      opt.textContent = `${getWordLabel(word, idx)}${foundSuffix}`;
      el.askWordSelect.appendChild(opt);
    });
    el.askWordSelect.value = state.selectedAskWord;
  }

  function renderWordBank() {
    const world = currentWorld();
    el.wordBank.innerHTML = '';
    world.words.forEach((word, idx) => {
      const li = document.createElement('li');
      li.className = 'word-chip';
      li.textContent = getWordLabel(word, idx);
      li.title = 'Click to select this word for questions';
      if (state.foundWords.has(word)) {
        const info = state.foundWords.get(word);
        li.classList.add('found');
        li.style.background = info.color;
      } else if (state.hintedWords.has(word)) {
        li.classList.add('hinted');
        li.textContent = `★ ${getWordLabel(word, idx)}`;
      }
      if (state.selectedAskWord === word) {
        li.classList.add('selected-ask');
      }
      li.addEventListener('click', () => {
        state.selectedAskWord = word;
        syncAskSelector();
        renderWordBank();
        const label = getWordLabel(word, idx);
        el.askReply.textContent = `Selected ${label}! Tap a quick question above or type your own below.`;
      });
      el.wordBank.appendChild(li);
    });
  }

  function maskWordInText(text, word) {
    if (!state.mysteryMode || state.foundWords.has(word)) return text;
    const upper = word.toUpperCase();
    const patterns = [`\\b${upper}[a-z’']*\\b`];
    if (upper.endsWith('Y')) {
      patterns.push(`\\b${upper.slice(0, -1)}ie[a-z’']*\\b`);
    }
    if (upper.endsWith('S')) {
      patterns.push(`\\b${upper.slice(0, -1)}[a-z’']*\\b`);
    }
    if (upper === 'VOLCANO') patterns.push('\\bvolcan[a-z]*\\b');
    if (upper === 'SHELL') patterns.push('\\b[a-z]*shell[a-z]*\\b');
    const re = new RegExp(patterns.join('|'), 'gi');
    return text.replace(re, 'this mystery word');
  }

  function getPlacementInfo(word) {
    return state.puzzle.placements.find((p) => p.word === word) || null;
  }

  function getGridQuadrant(r, c, size) {
    const v = r < size / 3 ? 'top' : r >= (size * 2) / 3 ? 'bottom' : 'middle';
    const h = c < size / 3 ? 'left' : c >= (size * 2) / 3 ? 'right' : 'center';
    if (v === 'middle' && h === 'center') return 'dead center';
    return `${v}-${h}`;
  }

  function answerWordQuestion(rawQuestion, explicitIntent = null) {
    const world = currentWorld();
    const qText = (rawQuestion || '').trim();
    const lower = qText.toLowerCase();

    // In Mystery Mode, handle direct "Is it <guess>?" questions without leaking other slots
    const propertyWords = new Set([
      'diagonal', 'horizontal', 'vertical', 'across', 'down', 'up', 'left', 'right',
      'backward', 'backwards', 'reverse', 'long', 'short', 'hard', 'easy', 'hidden',
      'found', 'there', 'here', 'located', 'placed', 'spelled', 'written',
    ]);
    const guessMatch = qText.match(/\bis\s+(?:it|this|that|the\s+word)\s+([a-z]+)\b/i);
    if (
      state.mysteryMode &&
      guessMatch &&
      !explicitIntent &&
      !propertyWords.has(guessMatch[1].toLowerCase())
    ) {
      const guess = guessMatch[1].toUpperCase();
      const activeWord = state.selectedAskWord || world.words[0];
      const activeIdx = world.words.indexOf(activeWord);
      const activeLabel = getWordLabel(activeWord, activeIdx);
      const reply =
        guess === activeWord
          ? `🎉 Yes! ${activeLabel} IS "${guess}"! Now find it in the letter grid!`
          : `🤔 Nope, ${activeLabel} is not "${guess}"! Try asking for its meaning, vowels, or a fun fact.`;
      SoundFX.hint();
      el.askReply.textContent = reply;
      setCharacterMood(guess === activeWord ? 'excited' : 'hint', reply);
      return;
    }

    // Detect if the user explicitly named a word from this world in their question
    let targetWord = null;
    if (!explicitIntent && qText && !state.mysteryMode) {
      targetWord = world.words.find((w) =>
        new RegExp(`\\b${w.toLowerCase()}\\b`, 'i').test(qText)
      );
    }
    if (!targetWord) {
      targetWord = state.selectedAskWord || world.words[0];
    } else {
      state.selectedAskWord = targetWord;
      syncAskSelector();
      renderWordBank();
    }

    const wordIdx = world.words.indexOf(targetWord);
    const displayLabel = getWordLabel(targetWord, wordIdx);
    const isHidden = state.mysteryMode && !state.foundWords.has(targetWord);
    const info = WORD_INFO[targetWord] || {
      category: 'Word',
      meaning: `A ${targetWord.length}-letter word in ${world.name}.`,
      fact: `${targetWord} has ${targetWord.length} letters!`,
      sentence: `Can you spot ${targetWord} on the board?`,
      rhyme: 'Try sounding it out!',
    };
    const placement = getPlacementInfo(targetWord);
    const size = state.puzzle.size;

    let reply = '';
    const intent = explicitIntent || '';

    // 1. Meaning / Definition / Category
    if (
      intent === 'meaning' ||
      /\b(mean|meaning|define|definition|what is|explain|describe|category|type)\b/.test(lower)
    ) {
      const meaning = maskWordInText(info.meaning, targetWord);
      reply = `📖 ${displayLabel} (${info.category}): ${meaning}`;
    }
    // 2. Fun Fact / Trivia
    else if (
      intent === 'fact' ||
      /\b(fact|trivia|interesting|cool|tell me about|fun)\b/.test(lower)
    ) {
      const fact = maskWordInText(info.fact, targetWord);
      reply = `✨ Fun fact about ${displayLabel}: ${fact}`;
    }
    // 3. Example Sentence
    else if (
      intent === 'sentence' ||
      /\b(sentence|example|use it|usage)\b/.test(lower)
    ) {
      const sentence = maskWordInText(info.sentence, targetWord);
      reply = `💬 Example: "${sentence}"`;
    }
    // 4. Rhyme
    else if (/\b(rhyme|rhymes|sound like|sounds like)\b/.test(lower)) {
      reply = `🎵 ${displayLabel}: ${maskWordInText(info.rhyme, targetWord)}`;
    }
    // 5. Intersections / Crosses another word
    else if (/\b(cross|crosses|intersect|intersects|overlap|overlaps|share|touch)\b/.test(lower)) {
      if (placement) {
        const myCoords = new Set(placement.coords.map(({ r, c }) => coordKey(r, c)));
        const hits = [];
        for (const other of state.puzzle.placements) {
          if (other.word === targetWord) continue;
          for (const pt of other.coords) {
            if (myCoords.has(coordKey(pt.r, pt.c))) {
              const otherIdx = world.words.indexOf(other.word);
              const otherName = getWordLabel(other.word, otherIdx);
              hits.push(`${otherName} at "${state.puzzle.grid[pt.r][pt.c]}"`);
              break;
            }
          }
        }
        reply =
          hits.length > 0
            ? `🔗 Yes! ${displayLabel} crosses ${hits.join(' and ')} on this board!`
            : `🔗 Nope! ${displayLabel} sits on its own without crossing other words on this grid.`;
      }
    }
    // 6. Specific letter check ("does it have an A?", "contains R?")
    else if (
      /\b(have|has|contain|contains|include|includes)\b.*\b([a-z])\b/i.test(lower) ||
      /\bletter\s+([a-z])\b/i.test(lower)
    ) {
      const m =
        lower.match(/\b(?:have|has|contain|contains|include|includes)\b[^a-z]*?(?:an?\s+)?\b([a-z])\b/i) ||
        lower.match(/\bletter\s+([a-z])\b/i);
      const letter = m ? m[1].toUpperCase() : '';
      if (letter) {
        const count = targetWord.split('').filter((ch) => ch === letter).length;
        reply =
          count > 0
            ? `✅ Yes! ${displayLabel} has ${count} "${letter}"${count > 1 ? "'s" : ''}!`
            : `❌ Nope! There is no "${letter}" in ${displayLabel}.`;
      }
    }
    // 7. Vowels / Consonants / Length / First & Last Letters
    else if (
      intent === 'letters' ||
      (/\b(vowel|vowels|consonant|consonants|long|length|how many|letters|spell|start|begin|first|end|last)\b/.test(
        lower
      ) &&
        !/\b(where|row|col|column|spot|locate|location)\b/.test(lower))
    ) {
      const letters = targetWord.split('');
      const vowels = letters.filter((ch) => 'AEIOU'.includes(ch));
      const uniqueVowels = [...new Set(vowels)];
      if (/\b(start|begin|first)\b/.test(lower) && !/\b(row|col|column|where)\b/.test(lower)) {
        reply = `🔤 ${displayLabel} starts with the letter "${targetWord[0]}" (${targetWord.length} letters total).`;
      } else if (/\b(end|last)\b/.test(lower) && !/\b(row|col|column|where)\b/.test(lower)) {
        reply = `🔤 ${displayLabel} ends with the letter "${targetWord[targetWord.length - 1]}"!`;
      } else if (/\b(vowel|vowels)\b/.test(lower)) {
        reply = `🔤 ${displayLabel} has ${vowels.length} vowel${vowels.length === 1 ? '' : 's'} (${uniqueVowels.join(', ')})!`;
      } else if (isHidden) {
        reply = `🔤 ${displayLabel} has ${targetWord.length} letters, ${vowels.length} vowels, and starts with "${targetWord[0]}"!`;
      } else {
        reply = `🔤 ${targetWord} has ${targetWord.length} letters (${vowels.length} vowels: ${uniqueVowels.join(', ')}), starting with "${targetWord[0]}" and ending with "${targetWord[targetWord.length - 1]}".`;
      }
    }
    // 8. Direction / Orientation
    else if (
      intent === 'direction' ||
      /\b(direction|way|horizontal|across|vertical|down|diagonal|slant|backward|backwards|reverse|up|left|right)\b/.test(
        lower
      )
    ) {
      if (placement) {
        const dirText = getDirectionArrow(placement.dr, placement.dc);
        const isDiag = placement.dr !== 0 && placement.dc !== 0;
        const isHoriz = placement.dr === 0;
        const isVert = placement.dc === 0;
        if (/\bdiagonal|slant\b/.test(lower)) {
          reply = isDiag
            ? `🧭 Yes! ${displayLabel} is diagonal, heading ${dirText}!`
            : `🧭 Not diagonal! ${displayLabel} goes straight ${dirText}.`;
        } else if (/\bhorizontal|across\b/.test(lower)) {
          reply = isHoriz
            ? `🧭 Yes! ${displayLabel} is horizontal, heading ${dirText}!`
            : `🧭 Not horizontal! ${displayLabel} goes ${dirText}.`;
        } else if (/\bvertical\b/.test(lower)) {
          reply = isVert
            ? `🧭 Yes! ${displayLabel} is vertical, heading ${dirText}!`
            : `🧭 Not vertical! ${displayLabel} goes ${dirText}.`;
        } else if (/\bbackward|backwards|reverse\b/.test(lower)) {
          const isBackwards = placement.dr < 0 || placement.dc < 0;
          reply = isBackwards
            ? `🧭 Careful! ${displayLabel} runs ${dirText} (reversed/up/left)!`
            : `🧭 Good news! ${displayLabel} runs forward (${dirText})!`;
        } else {
          reply = `🧭 ${displayLabel} goes ${dirText}!`;
        }
      }
    }
    // 9. Location / Row / Column / Where
    else if (
      intent === 'where' ||
      /\b(where|row|col|column|line|spot|locate|location|find|area|quadrant|corner|top|bottom|left|right|middle|center|half)\b/.test(
        lower
      )
    ) {
      if (placement) {
        const start = placement.coords[0];
        const quad = getGridQuadrant(start.r, start.c, size);
        if (/\brow\b/.test(lower)) {
          reply = `📍 ${displayLabel} starts in Row ${start.r + 1} (in the ${quad} area)!`;
        } else if (/\bcol|column\b/.test(lower)) {
          reply = `📍 ${displayLabel} starts in Column ${start.c + 1} (in the ${quad} area)!`;
        } else {
          reply = `📍 Look in the ${quad} area around Row ${start.r + 1}, Column ${start.c + 1} for ${displayLabel}!`;
        }
      }
    }
    // 10. Hint request
    else if (/\b(hint|clue|help)\b/.test(lower)) {
      reply = `💡 ${maskWordInText(info.meaning, targetWord)} Need a glowing star ★ on the board? Hit the "Use Hint" button!`;
    }

    // Fallback: friendly combined summary + question ideas
    if (!reply) {
      const meaning = maskWordInText(info.meaning, targetWord);
      reply = `🐾 ${displayLabel}: ${meaning} You can also ask me "Fun fact?", "Where is it?", "Direction?", "Does it cross a word?", or "Does it have an A?"!`;
    }

    SoundFX.hint();
    el.askReply.textContent = reply;
    setCharacterMood('hint', reply);
  }

  function renderGrid() {
    const { grid, size } = state.puzzle;
    el.wordGrid.innerHTML = '';
    el.wordGrid.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
    cellElements.length = 0;

    for (let r = 0; r < size; r++) {
      const rowCells = [];
      for (let c = 0; c < size; c++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'grid-cell';
        cell.textContent = grid[r][c];
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', `Row ${r + 1} Column ${c + 1} letter ${grid[r][c]}`);
        el.wordGrid.appendChild(cell);
        rowCells.push(cell);
      }
      cellElements.push(rowCells);
    }
  }

  function refreshCellVisuals() {
    const selectedSet = new Set(state.currentPath.map(({ r, c }) => coordKey(r, c)));
    const anchorKey = state.clickAnchor ? coordKey(state.clickAnchor.r, state.clickAnchor.c) : null;

    for (let r = 0; r < state.puzzle.size; r++) {
      for (let c = 0; c < state.puzzle.size; c++) {
        const key = coordKey(r, c);
        const cellEl = cellElements[r][c];
        cellEl.classList.remove('selecting', 'anchor-cell', 'hint-glow', 'found');
        cellEl.style.background = '';

        if (state.cellFoundColors.has(key)) {
          cellEl.classList.add('found');
          cellEl.style.background = state.cellFoundColors.get(key);
        }

        if (state.hintGlowCells.has(key) && !state.cellFoundColors.has(key)) {
          cellEl.classList.add('hint-glow');
        }

        if (anchorKey === key) {
          cellEl.classList.add('anchor-cell');
        }

        if (selectedSet.has(key)) {
          cellEl.classList.add('selecting');
          cellEl.style.background = '';
        }
      }
    }
  }

  function updateSelectionPreview(path) {
    if (!path || path.length === 0) {
      if (state.clickAnchor) {
        const letter = state.puzzle.grid[state.clickAnchor.r][state.clickAnchor.c];
        el.selectionPreview.innerHTML = `<span>${letter} → click end letter</span>`;
      } else {
        el.selectionPreview.innerHTML =
          '<span class="preview-placeholder">Drag across letters (or click start &amp; end)</span>';
      }
      return;
    }
    const letters = path.map(({ r, c }) => state.puzzle.grid[r][c]).join(' ');
    el.selectionPreview.textContent = letters;
  }

  // --- Snapped 8-Direction Straight Line Calculation ---
  function computeLinePath(start, end) {
    const dr = end.r - start.r;
    const dc = end.c - start.c;
    if (dr === 0 && dc === 0) return [{ r: start.r, c: start.c }];

    const absR = Math.abs(dr);
    const absC = Math.abs(dc);
    let stepR = 0;
    let stepC = 0;
    let steps = 0;

    // Snap to closest of horizontal, vertical, or 45-degree diagonal
    const angle = Math.atan2(dr, dc); // -PI to PI
    const octant = Math.round(angle / (Math.PI / 4));
    const dirMap = {
      0: [0, 1],
      1: [1, 1],
      2: [1, 0],
      3: [1, -1],
      4: [0, -1],
      '-4': [0, -1],
      '-3': [-1, -1],
      '-2': [-1, 0],
      '-1': [-1, 1],
    };
    [stepR, stepC] = dirMap[octant] || [0, 1];
    steps = Math.max(absR, absC);

    const path = [];
    for (let i = 0; i <= steps; i++) {
      const nr = start.r + stepR * i;
      const nc = start.c + stepC * i;
      if (nr < 0 || nr >= state.puzzle.size || nc < 0 || nc >= state.puzzle.size) break;
      path.push({ r: nr, c: nc });
    }
    return path;
  }

  function submitSelection(path) {
    if (state.gameOver || state.won || path.length < 2) return;

    const selectedStr = path.map(({ r, c }) => state.puzzle.grid[r][c]).join('');
    const reversedStr = selectedStr.split('').reverse().join('');
    const world = currentWorld();

    // Check if matches any target word (forward or reverse)
    const matchedWord = world.words.find(
      (w) => w === selectedStr || w === reversedStr
    );

    if (matchedWord) {
      if (state.foundWords.has(matchedWord)) {
        // Already found — friendly reminder, no life lost!
        setCharacterMood('happy', `You already found ${matchedWord}! Keep hunting!`);
        return;
      }

      // Word Found!
      const color = WORD_COLORS[state.foundWords.size % WORD_COLORS.length];
      state.foundWords.set(matchedWord, { color, coords: path });
      state.hintedWords.delete(matchedWord);

      // Clear any hint glow on this word's placement coordinates
      const placement = state.puzzle.placements.find((p) => p.word === matchedWord);
      if (placement) {
        placement.coords.forEach(({ r, c }) => state.hintGlowCells.delete(coordKey(r, c)));
      }

      path.forEach(({ r, c }) => {
        state.cellFoundColors.set(coordKey(r, c), color);
        const cellEl = cellElements[r][c];
        cellEl.classList.remove('found-pop');
        void cellEl.offsetWidth;
        cellEl.classList.add('found-pop');
      });

      state.streak += 1;
      const wordPoints = 100 + matchedWord.length * 15 + (state.streak - 1) * 20;
      state.score += wordPoints;

      let quotePool = world.character.quotes.found;
      let quote = quotePool[Math.floor(Math.random() * quotePool.length)].replace(
        '{WORD}',
        matchedWord
      );

      // Streak bonus: every 3 clean finds in a row awards +1 Hint (up to maxHints)
      if (state.streak > 0 && state.streak % 3 === 0 && state.hintsLeft < state.maxHints) {
        state.hintsLeft += 1;
        quote = `🔥 ${state.streak}-word streak! You earned +1 Bonus Hint! (${matchedWord} found!)`;
      }

      SoundFX.found();
      setCharacterMood('excited', quote);
      if (state.selectedAskWord === matchedWord) {
        state.selectedAskWord = null;
      }
      syncAskSelector();
      renderWordBank();
      refreshCellVisuals();
      updateHUD();

      // Check Win
      if (state.foundWords.size === world.words.length) {
        handleWin();
      }
      return;
    }

    // Wrong Guess -> Lose 1 of 3 Lives!
    handleWrongGuess(path);
  }

  function handleWrongGuess(path) {
    state.lives = Math.max(0, state.lives - 1);
    const lostHeartIndex = state.lives;
    state.streak = 0;

    SoundFX.oops();
    renderHearts(lostHeartIndex);
    updateHUD();

    // Shake board & flash wrong cells
    el.gridFrame.classList.remove('shake');
    void el.gridFrame.offsetWidth;
    el.gridFrame.classList.add('shake');

    path.forEach(({ r, c }) => {
      const cellEl = cellElements[r][c];
      cellEl.classList.add('wrong-flash');
      setTimeout(() => cellEl.classList.remove('wrong-flash'), 450);
    });

    const world = currentWorld();
    const livesText = state.lives === 1 ? '1 life' : `${state.lives} lives`;
    const oopsPool = world.character.quotes.oops;
    const msg = oopsPool[Math.floor(Math.random() * oopsPool.length)].replace(
      '{LIVES}',
      livesText
    );

    if (state.lives <= 0) {
      handleGameOver();
    } else {
      setCharacterMood('oops', msg);
    }
  }

  function useHint() {
    if (state.hintsLeft <= 0 || state.gameOver || state.won) return;
    const world = currentWorld();
    const unfound = state.puzzle.placements.filter((p) => !state.foundWords.has(p.word));
    if (unfound.length === 0) return;

    // Prefer an unhinted word first; if all remaining are already hinted, pick the first unfound to reveal its end cell too
    let target = unfound.find((p) => !state.hintedWords.has(p.word));
    let revealEndToo = false;
    if (!target) {
      target = unfound[0];
      revealEndToo = true;
    }

    state.hintsLeft -= 1;
    state.hintedWords.add(target.word);

    const startCell = target.coords[0];
    state.hintGlowCells.add(coordKey(startCell.r, startCell.c));
    if (revealEndToo) {
      const endCell = target.coords[target.coords.length - 1];
      state.hintGlowCells.add(coordKey(endCell.r, endCell.c));
    }

    const dirLabel = getDirectionArrow(target.dr, target.dc);
    const targetLabel = getWordLabel(target.word, world.words.indexOf(target.word));
    const quote = revealEndToo
      ? `Extra sparkle! Look between the two gold stars ★ for ${targetLabel} (${dirLabel})!`
      : world.character.quotes.hint
          .replace('{WORD}', targetLabel)
          .replace('{DIR}', dirLabel);

    SoundFX.hint();
    setCharacterMood('hint', quote);
    renderWordBank();
    refreshCellVisuals();
    updateHUD();
  }

  function handleWin() {
    state.won = true;
    const world = currentWorld();
    state.completedWorlds.add(world.id);
    const lifeBonus = state.lives * 150;
    state.score += lifeBonus;
    updateHUD();
    renderWorldsBar();

    SoundFX.win();
    Confetti.burst(130);
    setCharacterMood('celebrate', world.character.quotes.win, false);

    const nextIndex = (state.worldIndex + 1) % WORLDS.length;
    const nextWorld = WORLDS[nextIndex];

    showModal({
      mood: 'celebrate',
      title: `${world.icon} ${world.name} Complete!`,
      message: world.character.quotes.win,
      stats: [
        `⭐ Score: ${state.score}`,
        `❤️ Life Bonus: +${lifeBonus}`,
        `💡 Hints Left: ${state.hintsLeft}`,
      ],
      actions: [
        {
          label: `Next: ${nextWorld.icon} ${nextWorld.name}`,
          primary: true,
          onClick: () => {
            closeModal();
            state.worldIndex = nextIndex;
            startRound();
          },
        },
        {
          label: 'Play Again',
          primary: false,
          onClick: () => {
            closeModal();
            startRound();
          },
        },
      ],
    });
  }

  function handleGameOver() {
    state.gameOver = true;
    const world = currentWorld();
    SoundFX.lose();
    setCharacterMood('sad', world.character.quotes.lose, false);

    showModal({
      mood: 'sad',
      title: '💔 Out of Hearts!',
      message: world.character.quotes.lose,
      stats: [
        `🔍 Found: ${state.foundWords.size} / ${world.words.length}`,
        `⭐ Score: ${state.score}`,
      ],
      actions: [
        {
          label: '🔄 Try Again (3 ❤️)',
          primary: true,
          onClick: () => {
            closeModal();
            startRound(true);
          },
        },
        {
          label: 'Switch World',
          primary: false,
          onClick: () => {
            closeModal();
            state.worldIndex = (state.worldIndex + 1) % WORLDS.length;
            startRound(true);
          },
        },
      ],
    });
  }

  function showHelpModal() {
    const world = currentWorld();
    showModal({
      mood: 'happy',
      title: 'How to Play',
      message: `Team up with ${world.character.name} and find all ${world.words.length} hidden words!`,
      customHtml: `
        <ul class="help-list">
          <li>🖱️ <strong>Select Words:</strong> Drag across letters in a straight line (or click the first letter, then click the last letter).</li>
          <li>❤️ <strong>Only 3 Lives:</strong> Selecting 2+ letters that aren’t on the word list costs 1 heart! Re-dragging a found word is always safe.</li>
          <li>💡 <strong>Use Hints:</strong> Stuck? Click <strong>Use Hint</strong> to light up a word’s starting star ★ and direction without losing a life!</li>
          <li>💬 <strong>Ask Questions:</strong> Pick any mystery slot and ask about its meaning, fun facts, vowels, crossings, or where it hides to figure out the word yourself!</li>
          <li>🎨 <strong>Any Theme:</strong> Type any topic you want (like Dinosaurs, Chess, Coffee, or Volcanoes) in the <strong>Any Theme</strong> bar to generate a custom puzzle, colours, and buddy!</li>
          <li>🔥 <strong>Streak Bonus:</strong> Find 3 words in a row without mistakes to earn <strong>+1 Bonus Hint</strong>!</li>
        </ul>
      `,
      actions: [
        {
          label: 'Got It, Let’s Play!',
          primary: true,
          onClick: closeModal,
        },
      ],
    });
  }

  function showModal({ mood, title, message, stats = [], customHtml = '', actions = [] }) {
    const world = currentWorld();
    el.modalCharacter.innerHTML = renderCharacterSVG(world.character.id, mood);
    el.modalTitle.textContent = title;
    el.modalMessage.textContent = message;

    if (customHtml) {
      el.modalStats.innerHTML = customHtml;
    } else {
      el.modalStats.innerHTML = stats
        .map((s) => `<span class="modal-stat-chip">${s}</span>`)
        .join('');
    }

    el.modalActions.innerHTML = '';
    actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `modal-btn ${act.primary ? 'primary' : 'secondary'}`;
      btn.textContent = act.label;
      btn.addEventListener('click', act.onClick);
      el.modalActions.appendChild(btn);
    });

    el.modalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    el.modalBackdrop.classList.add('hidden');
  }

  // --- Start / Reset Round ---
  function startRound(revertRoundScore = false) {
    if (revertRoundScore) {
      state.score = state.roundStartScore;
    } else {
      state.roundStartScore = state.score;
    }
    const world = currentWorld();
    const diff = DIFFICULTIES[state.difficulty];

    // Switch world theme on body
    document.body.className = world.themeClass;
    applyWorldPalette(world.customPalette || null);

    state.lives = state.maxLives;
    state.hintsLeft = 3;
    state.streak = 0;
    state.foundWords.clear();
    state.hintedWords.clear();
    state.hintGlowCells.clear();
    state.cellFoundColors.clear();
    state.isDragging = false;
    state.dragStart = null;
    state.didDragMove = false;
    state.clickAnchor = null;
    state.currentPath = [];
    state.gameOver = false;
    state.won = false;

    state.puzzle = generatePuzzle(world.words, diff.size, diff.dirs);

    el.worldTag.textContent = `${world.icon} ${world.name}`;
    el.characterName.textContent = world.character.name;
    el.characterRole.textContent = world.character.role;

    renderWorldsBar();
    renderHearts();
    renderGrid();
    syncAskSelector();
    renderWordBank();
    updateSelectionPreview([]);
    updateHUD();
    el.askReply.textContent =
      '🕵️ Words below are hidden! Click any mystery slot and ask questions to find each word yourself!';
    el.wordsHeading.textContent = 'Mystery Words';
    setCharacterMood('happy', world.character.quotes.start, false);
  }

  // --- Pointer Events for Smooth Drag & Two-Click Selection ---
  function getCellFromTarget(target) {
    const cellEl = target && target.closest ? target.closest('.grid-cell') : null;
    if (!cellEl) return null;
    return {
      r: Number(cellEl.dataset.r),
      c: Number(cellEl.dataset.c),
    };
  }

  el.wordGrid.addEventListener('pointerdown', (e) => {
    if (state.gameOver || state.won) return;
    const cell = getCellFromTarget(e.target);
    if (!cell) return;
    e.preventDefault();

    // If user already clicked an anchor cell, clicking another cell completes the two-click selection!
    if (state.clickAnchor) {
      if (state.clickAnchor.r === cell.r && state.clickAnchor.c === cell.c) {
        state.clickAnchor = null;
        state.currentPath = [];
        updateSelectionPreview([]);
        refreshCellVisuals();
        return;
      }
      const line = computeLinePath(state.clickAnchor, cell);
      state.clickAnchor = null;
      state.currentPath = [];
      updateSelectionPreview([]);
      refreshCellVisuals();
      submitSelection(line);
      return;
    }

    state.isDragging = true;
    state.dragStart = cell;
    state.didDragMove = false;
    state.currentPath = [cell];
    SoundFX.tick(0);
    updateSelectionPreview(state.currentPath);
    refreshCellVisuals();
  });

  window.addEventListener('pointermove', (e) => {
    if (!state.isDragging || !state.dragStart) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const cell = getCellFromTarget(hit);
    if (!cell) return;

    if (cell.r !== state.dragStart.r || cell.c !== state.dragStart.c) {
      state.didDragMove = true;
    }

    const nextPath = computeLinePath(state.dragStart, cell);
    if (nextPath.length !== state.currentPath.length ||
        nextPath[nextPath.length - 1].r !== state.currentPath[state.currentPath.length - 1]?.r ||
        nextPath[nextPath.length - 1].c !== state.currentPath[state.currentPath.length - 1]?.c) {
      state.currentPath = nextPath;
      SoundFX.tick(Math.min(8, nextPath.length));
      updateSelectionPreview(nextPath);
      refreshCellVisuals();
    }
  });

  window.addEventListener('pointerup', () => {
    if (!state.isDragging) return;
    const path = state.currentPath.slice();
    const dragged = state.didDragMove;
    const startCell = state.dragStart;

    state.isDragging = false;
    state.dragStart = null;
    state.didDragMove = false;
    state.currentPath = [];

    if (dragged && path.length >= 2) {
      updateSelectionPreview([]);
      refreshCellVisuals();
      submitSelection(path);
    } else if (!dragged && startCell) {
      // Single click: set anchor for two-click selection mode
      state.clickAnchor = startCell;
      updateSelectionPreview([]);
      refreshCellVisuals();
    } else {
      updateSelectionPreview([]);
      refreshCellVisuals();
    }
  });

  // --- Controls ---
  el.diffButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const diff = btn.dataset.diff;
      if (diff === state.difficulty) return;
      state.difficulty = diff;
      el.diffButtons.forEach((b) => b.classList.toggle('active', b.dataset.diff === diff));
      startRound(!state.won);
    });
  });

  el.hintBtn.addEventListener('click', useHint);
  el.newPuzzleBtn.addEventListener('click', () => startRound(!state.won));
  el.helpBtn.addEventListener('click', showHelpModal);

  el.customThemeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = el.customThemeInput.value.trim();
    if (!val) return;
    createCustomThemeWorld(val);
    el.customThemeInput.value = '';
  });

  el.themeIdeas.addEventListener('click', (e) => {
    const chip = e.target.closest('.idea-chip');
    if (!chip) return;
    const theme = chip.dataset.theme;
    el.customThemeInput.value = '';
    createCustomThemeWorld(theme);
  });

  el.askWordSelect.addEventListener('change', (e) => {
    state.selectedAskWord = e.target.value;
    renderWordBank();
    const idx = currentWorld().words.indexOf(state.selectedAskWord);
    el.askReply.textContent = `Ready! Ask me anything about ${getWordLabel(state.selectedAskWord, idx)}.`;
  });

  el.quickQuestions.addEventListener('click', (e) => {
    const chip = e.target.closest('.q-chip');
    if (!chip) return;
    answerWordQuestion('', chip.dataset.q);
  });

  el.askForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = el.askInput.value.trim();
    if (!q) return;
    answerWordQuestion(q);
    el.askInput.value = '';
  });

  el.soundToggle.addEventListener('click', () => {
    const on = SoundFX.toggle();
    el.soundToggle.textContent = on ? '🔊' : '🔇';
    el.soundToggle.setAttribute('aria-pressed', String(on));
  });

  el.modalBackdrop.addEventListener('click', (e) => {
    if (e.target === el.modalBackdrop && !state.gameOver && !state.won) {
      closeModal();
    }
  });

  // Boot the game!
  startRound();
})();
