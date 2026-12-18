/* ==========================================================================
   SHADE SEEKER (YFX Remastered): board colours, hints, characters,
   challenge codes, scoring and the match engine. No DOM in this file.
   The colour maths, hint text, characters and rules are Naga Sloka's
   original, copied as-is; only the engine's storage calls moved to game.js.
   ========================================================================== */

(function (global) {
  'use strict';

  const ROWS = 15; // 15 shades per colour (A through O)
  const COLS = 24; // 24 vibrant hue families (1 through 24)
  const ROW_LABELS = 'ABCDEFGHIJKLMNO'.split('');

  // Carefully tuned 24 hue families around the full spectrum with Pop Culture Cues
  // Each hue has 5 shade bands:
  //   0: rows 0-2  (Whisper / Airy Tint)
  //   1: rows 3-5  (Pastel / Luminous)
  //   2: rows 6-9  (Vibrant / Pure Core)
  //   3: rows 10-12 (Rich / Jewel)
  //   4: rows 13-14 (Deep / Midnight)
  const HUE_FAMILIES = [
    {
      name: 'Ruby Red',
      hue: 356,
      temp: 'Warm',
      family: 'Red',
      bandCues: [
        ['Jigglypuff Blush', 'Hello Kitty Bow (Light)', 'Rose Quartz (Steven Universe)'],
        ['Kirby Puff', 'Strawberry Shortcake Hat', 'Pink Diamond'],
        ['Spider-Man Suit', 'Mario Cap', 'Deadpool Mask'],
        ['Scarlet Witch Crown', 'The Flash Bolt', 'Gryffindor Scarf'],
        ['Darth Vader Saber', 'Stranger Things Logo', 'Vampire Diaries Velvet']
      ]
    },
    {
      name: 'Vermilion',
      hue: 9,
      temp: 'Warm',
      family: 'Red-Orange',
      bandCues: [
        ['Anya Forger Hair', 'Peach Cream (Mario)', 'Mewtwo Glow'],
        ['Finding Nemo Coral', 'Ponyo Dress', 'Patrick Starfish'],
        ['Iron Man Armor', 'Charmander Tail', 'Lightning McQueen'],
        ['Akira Bike', 'Kratos Tattoo', 'Daredevil Suit'],
        ['Mordor Lava', 'Sith Holocron', 'Hellboy Coat']
      ]
    },
    {
      name: 'Tangerine',
      hue: 22,
      temp: 'Warm',
      family: 'Orange',
      bandCues: [
        ['Tatooine Morning', 'BB-8 Accent', 'Peaches (Jack Black)'],
        ['Garfield Fur', 'Tigger Stripes', 'Orange Yoshi'],
        ['Naruto Jumpsuit', 'Dragon Ball Z Gi', 'Velma Sweater'],
        ['Charizard Wings', 'Kenny Parka (South Park)', 'Lorax Mustache'],
        ['Dune Arrakis Dusk', 'Chewbacca Fur', 'Groot Bark']
      ]
    },
    {
      name: 'Terracotta',
      hue: 31,
      temp: 'Warm',
      family: 'Warm Amber',
      bandCues: [
        ['Baby Yoda Tunic', 'Luke Skywalker Sand', 'Cinnamoroll Biscuit'],
        ['Scooby-Doo Collar', 'Wall-E Rust', 'Simba Cub'],
        ['Dune Spice Sand', 'Woody Hat (Toy Story)', 'Indiana Jones Jacket'],
        ['Chewbacca Bandolier', 'Hobbit Door Wood', 'Willy Wonka Chocolate'],
        ['Darth Maul Shadow', 'Black Panther Vibranium Dust', 'Coffee at Central Perk']
      ]
    },
    {
      name: 'Marigold',
      hue: 40,
      temp: 'Warm',
      family: 'Gold-Orange',
      bandCues: [
        ['Butterbeer Foam', 'Tangled Lantern Glow', 'Winnie the Pooh Honey'],
        ['C-3PO Plating', 'Charlie Brown Shirt', 'Simpsons Donut Glaze'],
        ['Wolverine Suit', 'Iron Fist Glow', 'Golden Snitch'],
        ['Thanos Infinity Gauntlet', 'Triforce Gold', 'Oscar Statue'],
        ['Smaug Treasure Cave', 'Pirates Doubloon', 'Indiana Jones Idol']
      ]
    },
    {
      name: 'Sunburst Lemon',
      hue: 50,
      temp: 'Warm',
      family: 'Yellow',
      bandCues: [
        ['Belle Ballroom Dress', 'Tweety Bird Glow', 'Sailor Moon Hair'],
        ['Big Bird Feathers', 'Homer Simpson Skin', 'Pac-Man Ghost'],
        ['Pikachu Cheeks', 'SpongeBob SquarePants', 'Minion Overalls'],
        ['Kill Bill Tracksuit', 'Bumblebee (Transformers)', 'Arthur Sweater'],
        ['Batman Belt Brass', 'Hufflepuff Scarf', 'Jurassic Park Jeep']
      ]
    },
    {
      name: 'Chartreuse',
      hue: 66,
      temp: 'Warm-Fresh',
      family: 'Yellow-Green',
      bandCues: [
        ['Tinkerbell Dust', 'Yoda Lightsaber Glow', 'Froppy Tint'],
        ['Brat Album Cover', 'Shrek Ears', 'Mike Wazowski'],
        ['Ben 10 Omnitrix', 'Buttercup (Powerpuff)', 'Slimer (Ghostbusters)'],
        ['Grinch Fur', 'Kermit the Frog', 'Ninja Turtles Shell'],
        ['Matrix Code Rain', 'Swamp of Dagobah', 'Creeper Shadow (Minecraft)']
      ]
    },
    {
      name: 'Spring Lime',
      hue: 86,
      temp: 'Fresh',
      family: 'Lime Green',
      bandCues: [
        ['Grogu Mint', 'Bulbasaur Belly', 'Tinkerbell Wing'],
        ['Yoshi Egg Spots', 'Rex (Toy Story)', 'Shego Spark'],
        ['Green Goblin Bomb', 'Zim (Invader Zim)', 'Xbox Neon'],
        ['Hulk Skin', 'Pickle Rick', 'Teenage Mutant Ninja Bandana'],
        ['Slytherin Dungeon', 'Maleficent Flame', 'Poison Ivy Vine']
      ]
    },
    {
      name: 'Meadow Green',
      hue: 114,
      temp: 'Cool-Fresh',
      family: 'Green',
      bandCues: [
        ['Totoro Leaf', 'Animal Crossing Grass', 'Frodo Cloak Tint'],
        ['Luigi Cap', 'Yoshi Green', 'Buttercup Dress'],
        ['Link Tunic (Zelda)', 'Green Lantern Ring', 'Minecraft Creeper'],
        ['Emerald City (Wicked)', 'Loki Cape', 'Robin Hood Tunic'],
        ['Forbidden Forest', 'Doctor Doom Cloak', 'Green Arrow Hood']
      ]
    },
    {
      name: 'Emerald',
      hue: 142,
      temp: 'Cool',
      family: 'Emerald Green',
      bandCues: [
        ['Sailor Jupiter Spark', 'Wicked Playbill Glow', 'Tiana Lilypad'],
        ['Starbucks Cup', 'Rayquaza Glow', 'Jade (Mortal Kombat)'],
        ['Chaos Emerald (Sonic)', 'Wizard of Oz Curtains', 'Voldemort Avada Glow'],
        ['Slytherin Crest', 'Loki Horns Gold-Green', 'Master Chief Visor'],
        ['Kryptonite Shadow', 'Gatsby Green Light', 'Cthulhu Deep']
      ]
    },
    {
      name: 'Spearmint',
      hue: 162,
      temp: 'Cool',
      family: 'Mint-Teal',
      bandCues: [
        ['Tiffany Box (Breakfast at Tiffany’s)', 'Cinnamoroll Sky', 'Bulbasaur Bulb'],
        ['Hatsune Miku Hair', 'BMO (Adventure Time)', 'Mint Oreo (Stranger Things)'],
        ['Perry the Platypus', 'Squidward Tentacles', 'Jake & Finn Sea'],
        ['Zora Armor (Zelda)', 'Baja Blast (Taco Bell)', 'Atlantis Crystal'],
        ['Deep Sea Kraken', 'Jack Sparrow Lagoon', 'Davy Jones Locker']
      ]
    },
    {
      name: 'Lagoon Teal',
      hue: 178,
      temp: 'Cool',
      family: 'Teal',
      bandCues: [
        ['Moana Ocean Mist', 'Elsa Frost Breath', 'Squirtle Tail'],
        ['Jasmine Outfit (Aladdin)', 'Miku Twin-Tails', 'Tron Lightcycle'],
        ['Aqua (Kingdom Hearts)', 'Sub-Zero Ice', 'Avatar Pandoran Sea'],
        ['Squid Game Tracksuit', 'Percy Jackson Riptide', 'Dory Fins'],
        ['Abyssal Godzilla Glow', 'Darkwing Teal', '20,000 Leagues Deep']
      ]
    },
    {
      name: 'Cyan Splash',
      hue: 192,
      temp: 'Cool',
      family: 'Cyan',
      bandCues: [
        ['Elsa Ice Palace', 'Cinderella Slipper', 'Blue-Eyes White Dragon'],
        ['Aang Arrow Glow (Avatar)', 'Joy Hair (Inside Out)', 'Bubblegum Ice Pop'],
        ['Mega Man Blaster', 'Squirtle Shell', 'Tron Disc'],
        ['TARDIS Blue (Doctor Who)', 'Stitch Fur', 'Aladdin Genie'],
        ['Titanic Iceberg Night', 'Subnautica Trench', 'Night King Eyes']
      ]
    },
    {
      name: 'Sky Cerulean',
      hue: 205,
      temp: 'Cool',
      family: 'Sky Blue',
      bandCues: [
        ['Cinderella Gown', 'Toy Story Wallpaper', 'Cloud Strife Eyes'],
        ['Bubbles (Powerpuff)', 'Sora Sky', 'Doraemon Coat'],
        ['Thomas the Tank Engine', 'Smurf Skin', 'Gumball Watterson'],
        ['Captain America Shield', 'Mario Overalls', 'R2-D2 Stripes'],
        ['Batman 1989 Night', 'Ravenclaw Scarf', 'Corpse Bride Moonlight']
      ]
    },
    {
      name: 'Azure Blue',
      hue: 218,
      temp: 'Cool',
      family: 'Blue',
      bandCues: [
        ['Sailor Mercury Bubble', 'Snorlax Belly', 'Frozen Mist'],
        ['Stitch Ears', 'Cookie Monster Crumbs', 'Bluey Fur'],
        ['Sonic the Hedgehog', 'Superman Suit', 'Vault-Tec Jumpsuit'],
        ['Sub-Zero Mask', 'Nightcrawler Suit', 'Star Wars Lightsaber (Obi-Wan)'],
        ['Starry Night Sky', 'Dark Knight Gotham', 'Sauron Storm']
      ]
    },
    {
      name: 'Cobalt',
      hue: 232,
      temp: 'Cool',
      family: 'Deep Blue',
      bandCues: [
        ['Periwinkle (Blue’s Clues)', 'Tinkerbell Frost', 'Moonstone (Steven Universe)'],
        ['Sadness Sweater (Inside Out)', 'Chun-Li Blue', 'Lapis Lazuli (Steven Universe)'],
        ['Spider-Man 2099', 'Vegeta Saiyan Armor', 'Mega Man Helmet'],
        ['TARDIS Door', 'Zero Suit Samus', 'Star Trek Science Uniform'],
        ['Midnight (Taylor Swift Era)', 'Darth Vader Space', 'Gotham Alley']
      ]
    },
    {
      name: 'Royal Indigo',
      hue: 248,
      temp: 'Cool',
      family: 'Indigo',
      bandCues: [
        ['Lavender Town (Pokémon)', 'Unicorn Glitter', 'Lumpy Space Fog'],
        ['Twilight Sparkle', 'Amethyst (Steven Universe)', 'Spyro Wings'],
        ['Gengar Ghost', 'Waluigi Cap', 'Mace Windu Lightsaber'],
        ['Thanos Armor', 'Hawkeye Suit', 'Raven Cloak (Teen Titans)'],
        ['Black Panther Suit Glow', 'Ender Dragon (Minecraft)', 'Stranger Things Void']
      ]
    },
    {
      name: 'Ultraviolet',
      hue: 265,
      temp: 'Cool',
      family: 'Purple',
      bandCues: [
        ['Speak Now Dress (Taylor Swift)', 'Ditto (Pokémon)', 'My Little Pony Glow'],
        ['Ube Boba (Studio Ghibli)', 'Kuromi Ribbon', 'Grimace Shake'],
        ['Prince Purple Rain', 'Barney the Dinosaur', 'Willy Wonka Coat'],
        ['Joker Suit (1989)', 'Ursula (Little Mermaid)', 'Yzma Gown'],
        ['Maleficent Horns', 'Agatha Harkness Magic', 'Purple Haze Midnight']
      ]
    },
    {
      name: 'Amethyst',
      hue: 282,
      temp: 'Cool-Warm',
      family: 'Violet',
      bandCues: [
        ['Daphne Headband', 'Jem Hologram', 'Pixie Dust'],
        ['Lumpy Space Princess', 'Kiki Bow (Lavender)', 'Catwoman Whip Glow'],
        ['Evangelion Unit-01', 'Freeza Form', 'Mewtwo Tail'],
        ['Beetlejuice Stripes', 'Purple Cobras (Dodgeball)', 'Queen Amidala Gown'],
        ['Cruella Velvet', 'Goth Barbie', 'Darkseid Cape']
      ]
    },
    {
      name: 'Orchid Plum',
      hue: 300,
      temp: 'Warm-Cool',
      family: 'Orchid',
      bandCues: [
        ['Cotton Candy (Fairly OddParents)', 'My Melody Hood', 'Pinkie Pie'],
        ['Wanda Fairly OddParents', 'Starfire Hair', 'Bubblegum (Adventure Time)'],
        ['Barbie Logo Neon', 'Pink Ranger Suit', 'Blackpink Stage'],
        ['Magneto Cape', 'Beetlejuice Neon', 'Scarlet Witch Hex'],
        ['Mean Girls Burn Book Cover', 'Darth Maul Robes', 'Gothic Velvet']
      ]
    },
    {
      name: 'Electric Magenta',
      hue: 318,
      temp: 'Warm',
      family: 'Magenta',
      bandCues: [
        ['Sakura Petals (Naruto)', 'Minnie Mouse Bow (Pastel)', 'Lover Album (Taylor Swift)'],
        ['Legally Blonde Suit', 'Peppa Pig', 'Pink Panther'],
        ['Barbie Corvette', 'Mean Girls Wednesday', 'Squid Game Guard Mask'],
        ['Mulan Sash', 'Kylo Ren Ember', 'Ruby Slippers (Wizard of Oz)'],
        ['House of the Dragon Wine', 'Queen of Hearts Gown', 'Red Queen Crown']
      ]
    },
    {
      name: 'Flamingo Rose',
      hue: 333,
      temp: 'Warm',
      family: 'Hot Pink',
      bandCues: [
        ['Mochi Blossom', 'Princess Peach Dress', 'Strawberry Milk (K-Pop)'],
        ['Blossom (Powerpuff)', 'Hello Kitty Overalls', 'Anya Forger Collar'],
        ['Barbie Dreamhouse', 'Kirby Star Rod', 'Jinx Graffiti (Arcane)'],
        ['Harley Quinn Suit', 'Wonder Woman Ribbon', 'Mario Fire Flower'],
        ['Red Wedding Rose', 'Twin Peaks Curtain', 'Cruella Lips']
      ]
    },
    {
      name: 'Coral Blush',
      hue: 345,
      temp: 'Warm',
      family: 'Rose-Coral',
      bandCues: [
        ['Chihiro Uniform (Spirited Away)', 'Kiki Dress Blush', 'Rose Quartz'],
        ['Lilo Dress (Lilo & Stitch)', 'Ariel Sunset', 'Moana Flower'],
        ['Deadpool Trim', 'Flash Suit', 'Baywatch Swimsuit'],
        ['Red Velvet (K-Pop)', 'Kiki’s Bow (Ghibli)', 'Captain Marvel Star'],
        ['Godfather Rose', 'Mulan Armor Crimson', 'Vampire Bite']
      ]
    },
    {
      name: 'Apricot Glow',
      hue: 16,
      temp: 'Warm',
      family: 'Coral-Orange',
      bandCues: [
        ['Ponyo Bubble', 'Peach Castle Sky', 'Totoro Sunset'],
        ['Vector Tracksuit (Despicable Me)', 'Nemo Stripes', 'Crash Bandicoot'],
        ['The Incredibles Suit', 'Charmander', 'Firefox Logo'],
        ['Iron Man Gold-Red', 'Doctor Strange Cloak', 'Dune Sun'],
        ['Mordor Ember', 'Hogwarts Express Brick', 'Groot Deep Bark']
      ]
    }
  ];

  // Generate perceptual HSL -> CSS + metadata for each (row, col)
  function getTileColor(row, col) {
    const family = HUE_FAMILIES[col];
    // Curve across 15 shades (0 = lightest whisper tint, 14 = deepest rich shade)
    // Lightness goes smoothly from 93% down to 16%
    const t = row / (ROWS - 1); // 0..1
    const lightness = Math.round(93 - Math.pow(t, 0.94) * 77);

    // Saturation peaks in rows 5..9 (middle vibrant band), softer at extremes
    // Note: yellow hues need high saturation in upper-mid rows so they glow cleanly
    const midDist = Math.abs(t - 0.48);
    let saturation = Math.round(96 - midDist * midDist * 115);
    if (row <= 1) saturation = Math.max(58, saturation);
    if (row >= 13) saturation = Math.max(66, saturation);

    // Subtle perceptual hue shift for yellows/oranges at deep shades so they stay rich gold/amber
    let hue = family.hue;
    if (hue >= 42 && hue <= 62 && t > 0.55) {
      hue = Math.round(hue - (t - 0.55) * 18); // warm golden amber instead of muddy olive
    } else if (hue >= 195 && hue <= 225 && t > 0.65) {
      hue = Math.round(hue + (t - 0.65) * 14); // deeper sapphire/indigo at night end
    }

    const hsl = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    const coord = `${ROW_LABELS[row]}${col + 1}`;
    const bandIndex =
      row <= 2 ? 0 : row <= 5 ? 1 : row <= 9 ? 2 : row <= 12 ? 3 : 4;

    return {
      row,
      col,
      coord,
      hue,
      saturation,
      lightness,
      hsl,
      familyName: family.name,
      familyGroup: family.family,
      temp: family.temp,
      bandIndex
    };
  }

  function buildBoardMatrix() {
    const grid = [];
    for (let r = 0; r < ROWS; r++) {
      const rowArr = [];
      for (let c = 0; c < COLS; c++) {
        rowArr.push(getTileColor(r, c));
      }
      grid.push(rowArr);
    }
    return grid;
  }

  const SHADE_BAND_LABELS = [
    {
      cozy: 'Whisper Tint (Rows A–C, ultra light)',
      classic: 'Airy & pale — near the very top edge of the board',
      master: 'Like morning fog drifted softly over pigment'
    },
    {
      cozy: 'Pastel Glow (Rows D–F, soft & bright)',
      classic: 'Soft pastel — upper-mid rows, milky yet colorful',
      master: 'Sun-bleached gelato sweetness, luminous and light'
    },
    {
      cozy: 'Pure Vibrant Core (Rows G–J, richest middle)',
      classic: 'True vivid heart — right in the punchy middle band',
      master: 'Unfiltered noon saturation, bold and unapologetic'
    },
    {
      cozy: 'Rich Jewel Tone (Rows K–M, deep & saturated)',
      classic: 'Deep jewel tone — lower-mid rows, weighty & rich',
      master: 'Velvet theater curtain soaked in saturated dye'
    },
    {
      cozy: 'Midnight Shade (Rows N–O, darkest bottom)',
      classic: 'Dark & moody — hugging the bottom edge of the grid',
      master: 'Shadows at dusk where color whispers before night'
    }
  ];

  // Seeded PRNG (Mulberry32) so Friend Challenge Codes produce exact same rounds
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Generate up to 5 progressive hints for a target tile & difficulty
  function generateHintsForTarget(tile, difficulty, rng) {
    const family = HUE_FAMILIES[tile.col];
    const band = tile.bandIndex;
    const cues = family.bandCues[band];

    // Pick 2 distinct evocative cues for Hint 1 and Hint 2
    const idx1 = Math.floor(rng() * cues.length);
    const idx2 = (idx1 + 1 + Math.floor(rng() * (cues.length - 1))) % cues.length;

    const prevCol = (tile.col - 1 + COLS) % COLS;
    const nextCol = (tile.col + 1) % COLS;
    const prevFam = HUE_FAMILIES[prevCol].name;
    const nextFam = HUE_FAMILIES[nextCol].name;

    // Hint 1: Primary Pop Culture reference
    const hint1 = {
      step: 1,
      label: 'Pop Culture',
      text: `"${cues[idx1]}"`
    };

    // Hint 2: Second Pop Culture reference
    const hint2 = {
      step: 2,
      label: 'More Pop Culture',
      text:
        difficulty === 'master'
          ? `Think of "${cues[idx2]}"`
          : `Also reminds us of "${cues[idx2]}"`
    };

    // Hint 3: Hue & temperature clue
    let hint3Text = '';
    if (difficulty === 'cozy') {
      hint3Text = `${family.temp} hue — right in the ${family.name} column (between ${prevFam} & ${nextFam}).`;
    } else if (difficulty === 'classic') {
      hint3Text = `${family.temp} undertone — lives in the ${family.family} neighborhood, near ${prevFam} & ${nextFam}.`;
    } else {
      hint3Text = `${family.temp} leaning — sits somewhere between ${HUE_FAMILIES[(tile.col - 2 + COLS) % COLS].family} and ${HUE_FAMILIES[(tile.col + 2) % COLS].family}.`;
    }
    const hint3 = {
      step: 3,
      label: 'Hue Family',
      text: hint3Text
    };

    // Hint 4: Shade depth out of 15 shades
    const bandInfo = SHADE_BAND_LABELS[band];
    const hint4 = {
      step: 4,
      label: 'Shade Depth',
      text: bandInfo[difficulty] || bandInfo.classic
    };

    // Hint 5: Precision zone clue (never reveals the exact tile!)
    const minR = Math.max(0, tile.row - 2);
    const maxR = Math.min(ROWS - 1, tile.row + 2);
    const minC = Math.max(0, tile.col - 2);
    const maxC = Math.min(COLS - 1, tile.col + 2);

    let hint5Text = '';
    let highlightZone = null;

    if (difficulty === 'cozy') {
      hint5Text = `Spotlight Zone: Rows ${ROW_LABELS[minR]}–${ROW_LABELS[maxR]}, Columns ${minC + 1}–${maxC + 1}.`;
      highlightZone = { minR, maxR, minC, maxC };
    } else if (difficulty === 'classic') {
      const approxCol = Math.min(COLS, Math.max(1, tile.col + 1 + (rng() > 0.5 ? 1 : -1)));
      const rowHalf = tile.row < 5 ? 'upper third' : tile.row < 10 ? 'middle band' : 'lower third';
      hint5Text = `Search within ±3 columns of Hue #${approxCol}, tucked in the ${rowHalf}.`;
    } else {
      const side = tile.col < 8 ? 'left third (Reds–Limes)' : tile.col < 16 ? 'center third (Greens–Blues)' : 'right third (Indigos–Corals)';
      const edgeNote = tile.row <= 2 || tile.row >= 12 ? 'very near a top/bottom edge' : 'away from the extreme top & bottom edges';
      hint5Text = `Final nudge: Explore the ${side}, ${edgeNote}.`;
    }

    const hint5 = {
      step: 5,
      label: 'Board Radar',
      text: hint5Text,
      highlightZone
    };

    return [hint1, hint2, hint3, hint4, hint5];
  }

  // 10 Creative Playable Characters with short names and emoji facecards
  const CHARACTERS = [
    {
      id: 'periwinkle-sprout',
      name: 'Pip',
      title: 'Lavender Fan',
      accent: '#9B87F5',
      emoji: '🥳',
      quote: '"Always team lilac."'
    },
    {
      id: 'mochi-velvetfang',
      name: 'Mochi',
      title: 'Berry Cat',
      accent: '#FF7EB6',
      emoji: '😸',
      quote: '"Sweet shades only."'
    },
    {
      id: 'captain-chartreuse',
      name: 'Cap’n Lime',
      title: 'Neon Ace',
      accent: '#78C850',
      emoji: '😎',
      quote: '"Bright green ahead."'
    },
    {
      id: 'barnaby-apricot',
      name: 'Fizz',
      title: 'Citrus Spark',
      accent: '#FF9A5A',
      emoji: '🤩',
      quote: '"Extra zest, please!"'
    },
    {
      id: 'zuzu-hologram',
      name: 'Zuzu',
      title: 'Prism Bot',
      accent: '#49C6E5',
      emoji: '🤖',
      quote: '"Cyan is undefeated."'
    },
    {
      id: 'baroness-terracotta',
      name: 'Terra',
      title: 'Clay Royal',
      accent: '#D97B59',
      emoji: '🦁',
      quote: '"Warm tones rule."'
    },
    {
      id: 'pickles-magenta',
      name: 'Pickles',
      title: 'Pink Star',
      accent: '#E0569B',
      emoji: '😜',
      quote: '"Go bold or go pale."'
    },
    {
      id: 'noodle-cloudburst',
      name: 'Noodle',
      title: 'Sky Dreamer',
      accent: '#6FA8FF',
      emoji: '😇',
      quote: '"Head in the blue."'
    },
    {
      id: 'prof-mintchip',
      name: 'Minty',
      title: 'Gelato Pro',
      accent: '#4CC9A0',
      emoji: '🤓',
      quote: '"Row D is peak."'
    },
    {
      id: 'glimmer-pumpernickel',
      name: 'Sunny',
      title: 'Gold Baker',
      accent: '#B5835A',
      emoji: '🦊',
      quote: '"Every shade shines."'
    }
  ];

  // Short random quirky 2-word name generator
  const NAME_FIRST = [
    'Sunny', 'Mochi', 'Pip', 'Fizz', 'Zuzu', 'Minty',
    'Coco', 'Berry', 'Kiwi', 'Boba', 'Noodle', 'Peach'
  ];
  const NAME_SECOND = [
    'Pop', 'Toast', 'Chip', 'Bean', 'Star', 'Puff',
    'Glow', 'Dash', 'Jam', 'Sky', 'Drop', 'Snap'
  ];

  function generateQuirkyName() {
    const f = NAME_FIRST[Math.floor(Math.random() * NAME_FIRST.length)];
    const s = NAME_SECOND[Math.floor(Math.random() * NAME_SECOND.length)];
    return `${f} ${s}`;
  }

  // 4-Digit Friend Challenge Code encode / decode (e.g., 4827)
  const DIFF_LIST = ['cozy', 'classic', 'master'];

  function generateSeedForDifficulty(difficulty) {
    const diffIdx = Math.max(0, DIFF_LIST.indexOf(difficulty));
    const slot = 334 + Math.floor(Math.random() * 2999); // 1002..9998
    return slot * 3 + diffIdx;
  }

  // The code is just the seed; seed % 3 already carries the difficulty.
  function encodeChallengeCode(seed) {
    const num = Math.abs(parseInt(seed, 10) || 1000) % 10000;
    return String(num).padStart(4, '0');
  }

  function decodeChallengeCode(raw) {
    if (!raw || typeof raw !== 'string') return null;
    const cleaned = raw.trim();
    if (!/^\d{4}$/.test(cleaned)) return null;
    const codeNum = parseInt(cleaned, 10);
    const diff = DIFF_LIST[codeNum % 3];
    return {
      difficulty: diff,
      rounds: 5,
      seed: codeNum,
      scoreToBeat: null,
      challenger: 'A Friend'
    };
  }

  // Seeded target sequence generator
  function generateRoundTargets(seed, count, difficulty) {
    const rng = mulberry32(seed);
    const targets = [];
    const used = new Set();
    for (let i = 0; i < count; i++) {
      let r, c, key;
      let safety = 0;
      do {
        r = Math.floor(rng() * ROWS);
        c = Math.floor(rng() * COLS);
        key = `${r},${c}`;
        safety++;
      } while (used.has(key) && safety < 50);
      used.add(key);
      const tile = getTileColor(r, c);
      const hints = generateHintsForTarget(tile, difficulty, rng);
      targets.push({ tile, hints });
    }
    return targets;
  }

  function getCharacter(id) {
    return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
  }

  /* ------------------------------------------------------------------------
     Rules, difficulty labels and the match engine (from the original game.js)
     ------------------------------------------------------------------------ */

  const DIFFICULTIES = {
    cozy: {
      id: 'cozy',
      name: 'Pastel Breeze',
      badge: 'Cozy',
      description: 'Crystal-clear cues + Hint 5 spotlights a 5×5 zone on the board.'
    },
    classic: {
      id: 'classic',
      name: 'Spectrum Classic',
      badge: 'Classic',
      description: 'Balanced poetic imagery & hue clues. Pure color intuition!'
    },
    master: {
      id: 'master',
      name: 'Chromatic Master',
      badge: 'Master',
      description: 'Subtle poetic cues & abstract shade hints for true color savants.'
    }
  };

  // Seed rows shown on a fresh leaderboard ("Hall Rivals")
  const DEFAULT_LEADERBOARD = [
    { id: 'seed-1', name: 'Mochi', characterId: 'mochi-velvetfang', difficulty: 'classic', score: 12, maxScore: 15, rounds: 5, exactHits: 3, closeHits: 3, avgHints: 2.4, date: 'Hall Rival', isBot: true },
    { id: 'seed-2', name: 'Minty', characterId: 'prof-mintchip', difficulty: 'master', score: 10, maxScore: 15, rounds: 5, exactHits: 2, closeHits: 4, avgHints: 3.1, date: 'Hall Rival', isBot: true },
    { id: 'seed-3', name: 'Pip', characterId: 'periwinkle-sprout', difficulty: 'cozy', score: 13, maxScore: 15, rounds: 5, exactHits: 4, closeHits: 1, avgHints: 2.0, date: 'Hall Rival', isBot: true },
    { id: 'seed-4', name: 'Zuzu', characterId: 'zuzu-hologram', difficulty: 'classic', score: 9, maxScore: 15, rounds: 5, exactHits: 2, closeHits: 3, avgHints: 2.8, date: 'Hall Rival', isBot: true }
  ];

  // Best percentage first, then score, then exact hits, then fewer average hints. Top 25 kept.
  function rankLeaderboard(list) {
    return list
      .slice()
      .sort((a, b) => {
        const pctA = a.maxScore ? a.score / a.maxScore : 0;
        const pctB = b.maxScore ? b.score / b.maxScore : 0;
        if (pctB !== pctA) return pctB - pctA;
        if (b.score !== a.score) return b.score - a.score;
        if (b.exactHits !== a.exactHits) return b.exactHits - a.exactHits;
        return (a.avgHints || 5) - (b.avgHints || 5);
      })
      .slice(0, 25);
  }

  // Exact tile = 3 pts, anywhere in the 3×3 box around the target = 1 pt, outside = 0.
  function evaluateGuess(guessRow, guessCol, targetRow, targetCol) {
    const dr = Math.abs(guessRow - targetRow);
    const dc = Math.abs(guessCol - targetCol);
    if (dr === 0 && dc === 0) {
      return { points: 3, outcome: 'exact', label: 'Exact Shade! +3 pts' };
    }
    if (dr <= 1 && dc <= 1) {
      return { points: 1, outcome: 'close', label: 'Close 3×3 Range! +1 pt' };
    }
    return { points: 0, outcome: 'miss', label: 'Outside Range · 0 pts' };
  }

  function newPlayer(p, idx) {
    return {
      id: `p${idx + 1}`,
      characterId: p.characterId,
      name: p.name,
      score: 0,
      exactHits: 0,
      closeHits: 0,
      misses: 0,
      hintsTotal: 0,
      roundGuess: null,
      lastResult: null
    };
  }

  function createEngine() {
    const state = {
      boardMatrix: buildBoardMatrix(),
      difficulty: 'classic',
      roundsPerMatch: 5,
      mode: 'solo', // 'solo' | 'challenge' | 'party-algo' | 'party-cuegiver'
      seed: 0,
      challengeMeta: null, // { challenger, code }
      players: [],
      currentRoundIndex: 0,
      roundsData: [], // [{ tile, hints }]
      revealedHintsCount: 1, // starts at 1, max 5
      maxTriesPerRound: 5,
      roundTries: [], // solo/challenge tries this round
      activePlayerTurnIndex: 0,
      cueGiverIndex: 0,
      phase: 'guessing', // 'cue-setup' | 'guessing' | 'round-reveal' | 'match-complete'
      previewTile: null,
      customCueDraft: { targetTile: null },
      matchHistory: []
    };

    // options: { mode, difficulty, rounds, seed?, challengeMeta?, players: [{ characterId, name }] }
    function startNewMatch(options) {
      const mode = options.mode || 'solo';
      const difficulty = options.difficulty || state.difficulty;
      const rounds = options.rounds || state.roundsPerMatch || 5;
      const seed =
        typeof options.seed === 'number' ? options.seed : generateSeedForDifficulty(difficulty);

      Object.assign(state, {
        mode,
        difficulty,
        roundsPerMatch: rounds,
        seed,
        challengeMeta: options.challengeMeta || null,
        players: options.players.map(newPlayer),
        currentRoundIndex: 0,
        matchHistory: [],
        previewTile: null,
        roundTries: [],
        revealedHintsCount: 1,
        activePlayerTurnIndex: 0,
        cueGiverIndex: 0,
        customCueDraft: { targetTile: null }
      });

      if (mode === 'party-cuegiver') {
        state.roundsData = [];
        state.phase = 'cue-setup';
      } else {
        state.roundsData = generateRoundTargets(seed, rounds, difficulty);
        state.phase = 'guessing';
      }
    }

    function getCurrentRound() {
      return state.roundsData[state.currentRoundIndex] || null;
    }

    function revealNextHint() {
      const round = getCurrentRound();
      if (!round) return false;
      if (state.revealedHintsCount < Math.min(5, round.hints.length)) {
        state.revealedHintsCount += 1;
        return true;
      }
      return false;
    }

    function selectPreviewTile(row, col) {
      state.previewTile = state.boardMatrix[row][col];
      return state.previewTile;
    }

    // Cue-Giver mode: a player sets a secret tile + 1–5 hints of their own
    function submitCustomRound(targetTile, hintStrings) {
      const cleanHints = hintStrings
        .map((h) => h.trim())
        .filter((h) => h.length > 0)
        .slice(0, 5);
      if (!targetTile || cleanHints.length === 0) return false;

      state.roundsData[state.currentRoundIndex] = {
        tile: targetTile,
        hints: cleanHints.map((text, idx) => ({
          step: idx + 1,
          label: `Friend Cue #${idx + 1}`,
          text: `"${text}"`
        }))
      };
      state.revealedHintsCount = 1;
      state.previewTile = null;
      // First guesser is the player after the Cue-Giver
      state.activePlayerTurnIndex = (state.cueGiverIndex + 1) % state.players.length;
      state.phase = 'guessing';
      return true;
    }

    function lockInCurrentGuess() {
      if (state.phase !== 'guessing' || !state.previewTile) return null;
      const round = getCurrentRound();
      if (!round) return null;

      const player = state.players[state.activePlayerTurnIndex];
      const guessObj = {
        row: state.previewTile.row,
        col: state.previewTile.col,
        coord: state.previewTile.coord,
        hsl: state.previewTile.hsl
      };
      state.previewTile = null;

      // Solo & Challenge: up to 5 tries per round, best try counts
      if (state.mode === 'solo' || state.mode === 'challenge') {
        const evalRes = evaluateGuess(guessObj.row, guessObj.col, round.tile.row, round.tile.col);
        state.roundTries.push({ ...guessObj, ...evalRes });

        // Keep the best try (ties go to the latest)
        if (!player.roundGuess || evalRes.points >= (player.roundGuess.bestPoints || 0)) {
          player.roundGuess = { ...guessObj, bestPoints: evalRes.points };
        }

        const outOfTries = state.roundTries.length >= state.maxTriesPerRound;
        if (evalRes.outcome === 'exact' || outOfTries) {
          return { ...finalizeRound(), tryResult: evalRes };
        }

        // Tries left: auto-reveal the next hint
        revealNextHint();
        return {
          roundFinished: false,
          tryContinued: true,
          tryResult: evalRes,
          triesLeft: state.maxTriesPerRound - state.roundTries.length
        };
      }

      // Party modes: one locked guess per player, in turn
      player.roundGuess = guessObj;
      const cue = state.mode === 'party-cuegiver';
      const remaining = state.players.filter(
        (p, idx) => !(cue && idx === state.cueGiverIndex) && !p.roundGuess
      );
      if (remaining.length > 0) {
        let nextIdx = (state.activePlayerTurnIndex + 1) % state.players.length;
        while ((cue && nextIdx === state.cueGiverIndex) || state.players[nextIdx].roundGuess) {
          nextIdx = (nextIdx + 1) % state.players.length;
        }
        state.activePlayerTurnIndex = nextIdx;
        return { roundFinished: false, nextPlayer: state.players[nextIdx] };
      }
      return finalizeRound();
    }

    function finalizeRound() {
      const target = getCurrentRound().tile;
      let cueGiverBonus = 0;
      const roundSummary = {
        roundNumber: state.currentRoundIndex + 1,
        target,
        hintsUsed: state.revealedHintsCount,
        playerResults: []
      };

      state.players.forEach((p, idx) => {
        if (state.mode === 'party-cuegiver' && idx === state.cueGiverIndex) return;
        if (!p.roundGuess) return;
        const evalRes = evaluateGuess(p.roundGuess.row, p.roundGuess.col, target.row, target.col);
        p.score += evalRes.points;
        p.hintsTotal += state.revealedHintsCount;
        if (evalRes.outcome === 'exact') {
          p.exactHits += 1;
          cueGiverBonus += 1;
        } else if (evalRes.outcome === 'close') {
          p.closeHits += 1;
          cueGiverBonus += 1;
        } else {
          p.misses += 1;
        }
        p.lastResult = evalRes;
        roundSummary.playerResults.push({
          playerId: p.id,
          name: p.name,
          characterId: p.characterId,
          guess: p.roundGuess,
          ...evalRes
        });
      });

      // The Cue-Giver earns 1 pt for every guesser who lands in the 3×3 box
      if (state.mode === 'party-cuegiver') {
        const giver = state.players[state.cueGiverIndex];
        giver.score += cueGiverBonus;
        giver.lastResult = {
          points: cueGiverBonus,
          outcome: cueGiverBonus > 0 ? 'close' : 'miss',
          label: `Cue-Giver Bonus: +${cueGiverBonus} pt${cueGiverBonus === 1 ? '' : 's'}`
        };
      }

      state.matchHistory.push(roundSummary);
      state.phase = 'round-reveal';
      return { roundFinished: true, summary: roundSummary };
    }

    // Returns { matchComplete, entry? }; entry is the leaderboard row for the top player.
    function advanceAfterReveal() {
      state.players.forEach((p) => {
        p.roundGuess = null;
        p.lastResult = null;
      });
      state.previewTile = null;
      state.roundTries = [];

      if (state.currentRoundIndex + 1 >= state.roundsPerMatch) {
        state.phase = 'match-complete';
        return { matchComplete: true, entry: matchEntry() };
      }

      state.currentRoundIndex += 1;
      state.revealedHintsCount = 1;
      if (state.mode === 'party-cuegiver') {
        state.cueGiverIndex = (state.cueGiverIndex + 1) % state.players.length;
        state.phase = 'cue-setup';
        state.customCueDraft = { targetTile: null };
      } else {
        state.activePlayerTurnIndex = 0;
        state.phase = 'guessing';
      }
      return { matchComplete: false };
    }

    function matchEntry() {
      const top = state.players.slice().sort((a, b) => b.score - a.score)[0];
      const cue = state.mode === 'party-cuegiver';
      return {
        id: `m-${Date.now()}`,
        name: top.name,
        characterId: top.characterId,
        difficulty: cue ? 'classic' : state.difficulty,
        score: top.score,
        maxScore: state.roundsPerMatch * 3,
        rounds: state.roundsPerMatch,
        exactHits: top.exactHits,
        closeHits: top.closeHits,
        avgHints: Number((top.hintsTotal / Math.max(1, state.roundsPerMatch)).toFixed(1)),
        date: new Date().toLocaleDateString(),
        isBot: false,
        tag: cue || state.mode === 'party-algo' ? 'Party' : state.mode === 'challenge' ? 'Challenge' : 'Solo'
      };
    }

    return {
      state,
      startNewMatch,
      getCurrentRound,
      revealNextHint,
      selectPreviewTile,
      submitCustomRound,
      lockInCurrentGuess,
      advanceAfterReveal,
      challengeCode: () => encodeChallengeCode(state.seed)
    };
  }

  global.ShadeSeeker = {
    ROWS,
    COLS,
    ROW_LABELS,
    HUE_FAMILIES,
    CHARACTERS,
    DIFFICULTIES,
    DEFAULT_LEADERBOARD,
    getCharacter,
    buildBoardMatrix,
    getTileColor,
    generateRoundTargets,
    generateQuirkyName,
    generateSeedForDifficulty,
    encodeChallengeCode,
    decodeChallengeCode,
    rankLeaderboard,
    evaluateGuess,
    createEngine
  };
})(typeof window !== 'undefined' ? window : globalThis);
