const GAME_DATA = {
  wandWoods: [
    {
      id: "holly",
      name: "Holly",
      trait: "Repels evil; bonds with wizards on noble quests.",
      colors: ["#5a3322", "#8b4b32", "#b56c4e"],
      stats: { power: 4, defense: 3, precision: 2 }
    },
    {
      id: "yew",
      name: "Yew",
      trait: "Fierce duelists' wood, tied to mastery over life and death.",
      colors: ["#3a1f1b", "#69322b", "#944940"],
      stats: { power: 6, defense: 1, precision: 2 }
    },
    {
      id: "vine",
      name: "Vine",
      trait: "Sought by minds with hidden depth and visionary talent.",
      colors: ["#334124", "#556a3b", "#7c9457"],
      stats: { power: 3, defense: 2, precision: 4 }
    },
    {
      id: "willow",
      name: "Willow",
      trait: "Uncommon healing and protective charm resonance.",
      colors: ["#5d5233", "#8a7b4f", "#b6a36b"],
      stats: { power: 2, defense: 5, precision: 2 }
    },
    {
      id: "hawthorn",
      name: "Hawthorn",
      trait: "Complex and contradictory; excels at curses and healing alike.",
      colors: ["#4b3629", "#765643", "#a27a61"],
      stats: { power: 4, defense: 2, precision: 3 }
    },
    {
      id: "oak",
      name: "English Oak",
      trait: "Steadfast strength, courage, and Earth magic affinity.",
      colors: ["#402715", "#6e4425", "#966139"],
      stats: { power: 3, defense: 4, precision: 2 }
    }
  ],

  wandCores: [
    {
      id: "phoenix",
      name: "Phoenix Feather",
      trait: "Widest range of magic; fiercely independent and potent.",
      glowColor: "#ff9b3d",
      stats: { power: 5, defense: 2, precision: 3 }
    },
    {
      id: "dragon",
      name: "Dragon Heartstring",
      trait: "Produces spells with the greatest flamboyance and raw power.",
      glowColor: "#ff4757",
      stats: { power: 6, defense: 1, precision: 2 }
    },
    {
      id: "unicorn",
      name: "Unicorn Hair",
      trait: "Most consistent magic; least prone to fluctuations or misfires.",
      glowColor: "#b8f2ff",
      stats: { power: 2, defense: 4, precision: 4 }
    },
    {
      id: "thestral",
      name: "Thestral Tail Hair",
      trait: "Rare, shadow-touched core mastered only by resolute minds.",
      glowColor: "#b48aff",
      stats: { power: 5, defense: 1, precision: 4 }
    }
  ],

  wandLengths: [
    {
      id: "10_supple",
      name: '10.5" Supple',
      trait: "Swift incantations and agile spell-weaving.",
      stats: { power: 1, defense: 1, precision: 4 }
    },
    {
      id: "11_springy",
      name: '11" Springy',
      trait: "Well-balanced handling for Charms and Dueling.",
      stats: { power: 2, defense: 2, precision: 2 }
    },
    {
      id: "125_unyielding",
      name: '12.5" Unyielding',
      trait: "Channels forceful, immovable defensive magic.",
      stats: { power: 2, defense: 4, precision: 0 }
    },
    {
      id: "135_rigid",
      name: '13.5" Rigid',
      trait: "Commands high-impact offensive spells.",
      stats: { power: 4, defense: 1, precision: 1 }
    }
  ],

  houseOrder: ["gryffindor", "hufflepuff", "slytherin", "ravenclaw"],

  houses: {
    gryffindor: {
      name: "Gryffindor",
      crest: "🦁",
      color: "#7f1416",
      accentColor: "#e5a93c",
      traits: "Courage • Bravery • Determination",
      desc: "Where dwell the brave at heart! Your daring, nerve, and chivalry grant +2 Spell Power.",
      bonus: { power: 2, defense: 0, precision: 0 }
    },
    hufflepuff: {
      name: "Hufflepuff",
      crest: "🦡",
      color: "#9a740e",
      accentColor: "#241d11",
      traits: "Loyalty • Patience • Fair Play",
      desc: "Those patient Hufflepuffs are true and unafraid of toil! Your resilience grants +2 Defense.",
      bonus: { power: 0, defense: 2, precision: 0 }
    },
    slytherin: {
      name: "Slytherin",
      crest: "🐍",
      color: "#155431",
      accentColor: "#bfc9d1",
      traits: "Ambition • Cunning • Resourcefulness",
      desc: "Cunning and ambition will help you achieve greatness! You gain +1 Power and +1 Precision.",
      bonus: { power: 1, defense: 0, precision: 1 }
    },
    ravenclaw: {
      name: "Ravenclaw",
      crest: "🦅",
      color: "#163b72",
      accentColor: "#c88a4b",
      traits: "Wit • Wisdom • Learning",
      desc: "Wit beyond measure is man's greatest treasure! Your sharp mind grants +2 Precision.",
      bonus: { power: 0, defense: 0, precision: 2 }
    }
  },

  years: [
    {
      year: 1,
      title: "Year 1: The Sorcerer's Threshold",
      levelCap: 5,
      trialName: "Trial of the Devil's Snare & Chessboard",
      trialDesc: "Prove your Year 1 mastery against the enchanted stone guardian guarding the underground chambers.",
      trialEnemy: {
        name: "Stone Chess Knight",
        hp: 85,
        attack: 12,
        xpReward: 0,
        galleonReward: 15,
        pointsReward: 30
      }
    },
    {
      year: 2,
      title: "Year 2: Echoes of the Chamber",
      levelCap: 10,
      trialName: "Trial of the Serpentine Vault",
      trialDesc: "Face the Basilisk's Stone Shade deep beneath the dungeons to advance to Year 3.",
      trialEnemy: {
        name: "Basilisk Hatchling Shade",
        hp: 145,
        attack: 18,
        xpReward: 0,
        galleonReward: 25,
        pointsReward: 45
      }
    },
    {
      year: 3,
      title: "Year 3: Shadows over Hogsmeade",
      levelCap: 15,
      trialName: "Trial of the Black Lake",
      trialDesc: "Channel your resolve against a Dementor Warden on the misty shore of the Black Lake.",
      trialEnemy: {
        name: "Dementor Warden",
        hp: 210,
        attack: 24,
        xpReward: 0,
        galleonReward: 35,
        pointsReward: 60
      }
    },
    {
      year: 4,
      title: "Year 4: The Triwizard Crucible",
      levelCap: 20,
      trialName: "The Maze Champion's Duel",
      trialDesc: "Survive the enchanted Triwizard Labyrinth and defeat the Sphinx's Avatar.",
      trialEnemy: {
        name: "Labyrinth Sphinx Avatar",
        hp: 280,
        attack: 30,
        xpReward: 0,
        galleonReward: 50,
        pointsReward: 80
      }
    },
    {
      year: 5,
      title: "Year 5: Order & O.W.L. Examinations",
      levelCap: 25,
      trialName: "O.W.L. Practical & Department Duel",
      trialDesc: "Pass the Practical Defense O.W.L. against an animated Auror Construct.",
      trialEnemy: {
        name: "Auror Training Construct",
        hp: 360,
        attack: 36,
        xpReward: 0,
        galleonReward: 65,
        pointsReward: 100
      }
    },
    {
      year: 6,
      title: "Year 6: Half-Blood Secrets",
      levelCap: 30,
      trialName: "Trial of the Crystal Cave",
      trialDesc: "Break through the Inferi Vanguard with fire and precision to unlock your final year.",
      trialEnemy: {
        name: "Inferi Commander",
        hp: 450,
        attack: 42,
        xpReward: 0,
        galleonReward: 85,
        pointsReward: 120
      }
    },
    {
      year: 7,
      title: "Year 7: The Final Reckoning",
      levelCap: 35,
      trialName: "N.E.W.T. Grand Archmage Trial",
      trialDesc: "Confront the Dark Archon Phantom at the Astronomy Tower to claim Wizarding Mastery!",
      trialEnemy: {
        name: "Dark Archon Phantom",
        hp: 560,
        attack: 50,
        xpReward: 0,
        galleonReward: 150,
        pointsReward: 200
      }
    }
  ],

  spells: [
    {
      id: "lumos",
      name: "Lumos Maxima",
      unlockLevel: 0,
      cost: 0,
      type: "utility",
      power: 10,
      heal: 8,
      desc: "Blinding wand-tip flash. Deals light damage and restores 8 Focus."
    },
    {
      id: "wingardium",
      name: "Wingardium Leviosa",
      unlockLevel: 0,
      cost: 6,
      type: "attack",
      power: 18,
      desc: "Levitates heavy stone debris onto your foe."
    },
    {
      id: "protego",
      name: "Protego",
      unlockLevel: 1,
      cost: 8,
      type: "shield",
      power: 0,
      shieldTurns: 1,
      desc: "Raises an invisible Shield Charm, blocking 75% of the next attack."
    },
    {
      id: "expelliarmus",
      name: "Expelliarmus",
      unlockLevel: 2,
      cost: 10,
      type: "attack",
      power: 26,
      stunChance: 0.3,
      desc: "Disarming Charm with a chance to stun your opponent for 1 turn."
    },
    {
      id: "incendio",
      name: "Incendio",
      unlockLevel: 4,
      cost: 14,
      type: "attack",
      power: 35,
      desc: "Conjures a fierce jet of flame from your wand."
    },
    {
      id: "episkey",
      name: "Episkey",
      unlockLevel: 6,
      cost: 12,
      type: "heal",
      healHp: 34,
      desc: "Mends wounds and restores HP mid-duel."
    },
    {
      id: "stupefy",
      name: "Stupefy",
      unlockLevel: 8,
      cost: 16,
      type: "attack",
      power: 45,
      stunChance: 0.4,
      desc: "Stunning Spell that blasts enemies backward."
    },
    {
      id: "patronum",
      name: "Expecto Patronum",
      unlockLevel: 12,
      cost: 22,
      type: "attack",
      power: 62,
      healHp: 18,
      desc: "Summons a silver guardian that strikes darkness and bolsters your spirit."
    },
    {
      id: "reducto",
      name: "Reducto",
      unlockLevel: 18,
      cost: 26,
      type: "attack",
      power: 82,
      desc: "Blasts solid objects and barriers apart with concussive force."
    },
    {
      id: "fiendfyre_ward",
      name: "Protego Maxima",
      unlockLevel: 24,
      cost: 28,
      type: "attack",
      power: 96,
      shieldTurns: 1,
      desc: "Ancient grand ward that damages enemies while shielding you."
    }
  ],

  locations: [
    {
      id: "great_hall",
      name: "The Great Hall",
      minYear: 1,
      desc: "Floating candles flicker under the starry ceiling. Overhear rumors, help housemates, or indulge in mischief.",
      events: [
        {
          title: "Owl Post Delivery",
          text: "A barn owl drops a wrapped parcel of Honeydukes fizzing whizzbees and practice notes beside an unattended goblet.",
          choices: [
            { label: "Study the Charms notes (+35 XP, +5 Pts, +4 Honour)", xp: 35, points: 5, galleons: 0, hp: 0, honour: 4 },
            { label: "Share sweets with first-years (+20 XP, +12 Pts, +8 Honour)", xp: 20, points: 12, galleons: 0, hp: 10, honour: 8 },
            { label: "Pocket a neighbor's parcel & Galleons (+35 XP, +12G, -12 Honour)", xp: 35, points: 0, galleons: 12, hp: 0, honour: -12 }
          ]
        },
        {
          title: "House Hourglass Inspection",
          text: "The House Point hourglasses gleam unattended near the entrance while younger students carry stacked parchment.",
          choices: [
            { label: "Help younger students organize parchment (+30 XP, +10 Pts, +3G, +7 Honour)", xp: 30, points: 10, galleons: 3, hp: 0, honour: 7 },
            { label: "Secretly siphon a rival House's hourglass (+50 XP, +10 Pts, -15 Honour)", xp: 50, points: 10, galleons: 0, hp: 0, honour: -15 }
          ]
        }
      ]
    },
    {
      id: "library",
      name: "Hogwarts Library",
      minYear: 1,
      desc: "Towering shelves of spellbooks and Madam Pince's watchful glare.",
      events: [
        {
          title: "Misplaced Restricted Tome",
          text: "A humming volume of Advanced Wandlore & Hexes sits slightly ajar on an oak table.",
          choices: [
            { label: "Return it intact to Madam Pince (+25 XP, +10 Pts, +2G, +8 Honour)", xp: 25, points: 10, galleons: 2, hp: 0, honour: 8 },
            { label: "Decipher safe runes on-site (+48 XP, +4 Pts, +2 Honour)", xp: 48, points: 4, galleons: 0, hp: -5, honour: 2 },
            { label: "Tear out forbidden dark-hex pages (+68 XP, +8G, -16 Honour)", xp: 68, points: 0, galleons: 8, hp: -4, honour: -16 }
          ]
        }
      ]
    },
    {
      id: "forbidden_forest",
      name: "Edge of the Forbidden Forest",
      minYear: 1,
      desc: "Ancient silver-barked trees whisper in the mist. Noble stewardship or ruthless plunder.",
      events: [
        {
          title: "Moonlit Bowtruckle Clearing",
          text: "Tiny twig-like Bowtruckles guard an injured nest beside glowing fairy moss and valuable wand-wood.",
          choices: [
            { label: "Offer woodlice & mend their nest (+55 XP, +8G, +9 Honour)", xp: 55, points: 5, galleons: 8, hp: 0, honour: 9 },
            { label: "Scout deeper tracks cautiously (+70 XP, -12 HP, +3 Honour)", xp: 70, points: 8, galleons: 5, hp: -12, honour: 3 },
            { label: "Raid the nest for rare wand-wood (+80 XP, +20G, -18 Honour)", xp: 80, points: 0, galleons: 20, hp: -6, honour: -18 }
          ]
        }
      ]
    },
    {
      id: "hogsmeade",
      name: "Hogsmeade Village",
      minYear: 3,
      desc: "Snow-dusted roofs, Three Broomsticks butterbeer, and tempting alleyways.",
      events: [
        {
          title: "Evening at the Three Broomsticks",
          text: "Warm spiced butterbeer flows while weary travelers and distracted merchants crowd the hearth.",
          choices: [
            { label: "Treat a stranded first-year & rest (+65 XP, +25 HP, -3G, +10 Honour)", xp: 65, points: 5, galleons: -3, hp: 25, honour: 10 },
            { label: "Sell spare potion herbs fairly (+40 XP, +15G, +4 Honour)", xp: 40, points: 0, galleons: 15, hp: 0, honour: 4 },
            { label: "Pickpocket distracted patrons (+55 XP, +26G, -18 Honour)", xp: 55, points: 0, galleons: 26, hp: 0, honour: -18 }
          ]
        }
      ]
    },
    {
      id: "room_requirement",
      name: "Room of Requirement",
      minYear: 5,
      desc: "Appears on the seventh floor only to those with urgent need of training.",
      events: [
        {
          title: "Dumbledore's Army Practice Dummies",
          text: "Rows of enchanted targets spark to life as fellow students gather for guidance.",
          choices: [
            { label: "Coach fellow students in Shield Charms (+110 XP, +12 Pts, +10 Honour)", xp: 110, points: 12, galleons: 0, hp: -8, honour: 10 },
            { label: "Unleash reckless dark curses on statues (+145 XP, +10G, -20 Honour)", xp: 145, points: 0, galleons: 10, hp: -10, honour: -20 }
          ]
        }
      ]
    }
  ],

  classes: [
    {
      id: "charms",
      name: "Charms Class",
      professor: "Professor Flitwick",
      xp: 45,
      points: 8,
      challenges: [
        {
          prompt: "Professor Flitwick asks: What is the exact wrist motion and pronunciation for the Levitation Charm?",
          options: [
            { text: "Swish and flick — 'Win-GAR-dium Levi-O-sa'", correct: true },
            { text: "Sharp jab — 'Wingardium Levio-SA'", correct: false },
            { text: "Circular sweep — 'Alohomora Leviosa'", correct: false }
          ]
        },
        {
          prompt: "To extinguish dark shadows and blind an attacker in a pinch, which Charm illuminates your wand tip?",
          options: [
            { text: "Lumos", correct: true },
            { text: "Nox", correct: false },
            { text: "Colloportus", correct: false }
          ]
        }
      ]
    },
    {
      id: "dada",
      name: "Defense Against the Dark Arts",
      professor: "DADA Professor",
      xp: 55,
      points: 10,
      challenges: [
        {
          prompt: "A Boggart emerges from a rattling wardrobe! How do you banish it?",
          options: [
            { text: "Picture something absurdly funny and cast 'Riddikulus!'", correct: true },
            { text: "Cast 'Incendio!' directly at the wardrobe", correct: false },
            { text: "Turn your back and cast 'Lumos'", correct: false }
          ]
        },
        {
          prompt: "Which incantation creates a magical barrier to deflect incoming hexes?",
          options: [
            { text: "Protego", correct: true },
            { text: "Diffindo", correct: false },
            { text: "Accio", correct: false }
          ]
        }
      ]
    },
    {
      id: "potions",
      name: "Potions Lab",
      professor: "Dungeon Master",
      xp: 50,
      points: 9,
      challenges: [
        {
          prompt: "Your Wiggenweld Potion begins bubbling violently violet. What ingredient stabilizes a healing brew?",
          options: [
            { text: "Stir counter-clockwise and add Horklump juice", correct: true },
            { text: "Toss in powdered Dragon Claw immediately", correct: false },
            { text: "Blast the cauldron with Reducto", correct: false }
          ]
        }
      ]
    }
  ],

  enemies: [
    { id: "pixie", name: "Cornish Pixie Swarm", minYear: 1, hp: 48, attack: 8, xp: 45, galleons: 6, points: 6 },
    { id: "boggart", name: "Shapeshifting Boggart", minYear: 1, hp: 65, attack: 11, xp: 60, galleons: 9, points: 10 },
    { id: "acromantula", name: "Young Acromantula", minYear: 2, hp: 105, attack: 16, xp: 90, galleons: 14, points: 14 },
    { id: "dementor", name: "Drifting Dementor", minYear: 3, hp: 155, attack: 21, xp: 125, galleons: 20, points: 20 },
    { id: "skrewt", name: "Blast-Ended Skrewt", minYear: 4, hp: 215, attack: 27, xp: 165, galleons: 28, points: 25 },
    { id: "death_eater_scout", name: "Masked Dark Duelist", minYear: 5, hp: 290, attack: 33, xp: 220, galleons: 38, points: 35 }
  ],

  mainMissions: [
    {
      id: "main_y1",
      year: 1,
      title: "The Sorcerer's Threshold",
      storyline: "Master first-year fundamentals across Hogwarts and defeat the Stone Chess Knight guarding the underground chambers.",
      parTimeSec: 180,
      parActions: 18,
      parDuelTurns: 14,
      rewards: { xp: 120, galleons: 20, points: 35 },
      objectives: [
        { id: "y1_class", type: "class", target: 2, label: "Pass Hogwarts Classes" },
        { id: "y1_explore", type: "explore", target: 2, label: "Explore Castle Grounds" },
        { id: "y1_duel", type: "duel", target: 1, label: "Win a Dueling Club Match" },
        { id: "y1_trial", type: "trial", year: 1, target: 1, label: "Pass Year 1 Trial (Stone Chess Knight)" }
      ]
    },
    {
      id: "main_y2",
      year: 2,
      title: "Echoes of the Chamber",
      storyline: "Investigate ancient rumors beneath the castle, subdue forest threats, and face the Basilisk Hatchling Shade.",
      parTimeSec: 210,
      parActions: 22,
      parDuelTurns: 18,
      rewards: { xp: 180, galleons: 30, points: 50 },
      objectives: [
        { id: "y2_class", type: "class", target: 2, label: "Pass Practical Lessons" },
        { id: "y2_explore", type: "explore", target: 2, label: "Investigate Hogwarts Grounds" },
        { id: "y2_duel", type: "duel", enemyId: "acromantula", target: 1, label: "Defeat a Young Acromantula" },
        { id: "y2_trial", type: "trial", year: 2, target: 1, label: "Pass Year 2 Trial (Basilisk Shade)" }
      ]
    },
    {
      id: "main_y3",
      year: 3,
      title: "Shadows over Hogsmeade",
      storyline: "Venture to Hogsmeade Village, sharpen your Defense Against the Dark Arts, and banish the Dementor Warden.",
      parTimeSec: 240,
      parActions: 26,
      parDuelTurns: 20,
      rewards: { xp: 240, galleons: 40, points: 65 },
      objectives: [
        { id: "y3_explore", type: "explore", locationId: "hogsmeade", target: 1, label: "Visit Hogsmeade Village" },
        { id: "y3_class", type: "class", classId: "dada", target: 2, label: "Pass Defense Against the Dark Arts" },
        { id: "y3_duel", type: "duel", enemyId: "dementor", target: 1, label: "Repel a Drifting Dementor" },
        { id: "y3_trial", type: "trial", year: 3, target: 1, label: "Pass Year 3 Trial (Dementor Warden)" }
      ]
    },
    {
      id: "main_y4",
      year: 4,
      title: "The Triwizard Crucible",
      storyline: "Endure dangerous creature encounters and Triwizard drills before confronting the Labyrinth Sphinx Avatar.",
      parTimeSec: 270,
      parActions: 30,
      parDuelTurns: 24,
      rewards: { xp: 300, galleons: 55, points: 85 },
      objectives: [
        { id: "y4_class", type: "class", target: 3, label: "Pass Hogwarts Classes" },
        { id: "y4_explore", type: "explore", target: 2, label: "Explore Castle & Hogsmeade" },
        { id: "y4_duel", type: "duel", enemyId: "skrewt", target: 2, label: "Subdue Blast-Ended Skrewts" },
        { id: "y4_trial", type: "trial", year: 4, target: 1, label: "Pass Year 4 Trial (Sphinx Avatar)" }
      ]
    },
    {
      id: "main_y5",
      year: 5,
      title: "Order & O.W.L. Mastery",
      storyline: "Train secretly in the Room of Requirement, ace O.W.L. preparations, and defeat the Auror Training Construct.",
      parTimeSec: 300,
      parActions: 34,
      parDuelTurns: 26,
      rewards: { xp: 380, galleons: 70, points: 100 },
      objectives: [
        { id: "y5_explore", type: "explore", locationId: "room_requirement", target: 2, label: "Train in Room of Requirement" },
        { id: "y5_class", type: "class", target: 3, label: "Pass O.W.L. Prep Lessons" },
        { id: "y5_duel", type: "duel", enemyId: "death_eater_scout", target: 1, label: "Defeat a Masked Dark Duelist" },
        { id: "y5_trial", type: "trial", year: 5, target: 1, label: "Pass Year 5 Trial (Auror Construct)" }
      ]
    },
    {
      id: "main_y6",
      year: 6,
      title: "Half-Blood Secrets",
      storyline: "Perfect advanced Potions, brave the Forbidden Forest edge, and shatter the Inferi Commander.",
      parTimeSec: 330,
      parActions: 38,
      parDuelTurns: 28,
      rewards: { xp: 450, galleons: 90, points: 120 },
      objectives: [
        { id: "y6_class", type: "class", classId: "potions", target: 2, label: "Pass Advanced Potions Lab" },
        { id: "y6_explore", type: "explore", locationId: "forbidden_forest", target: 2, label: "Scout Forbidden Forest Edge" },
        { id: "y6_duel", type: "duel", enemyId: "death_eater_scout", target: 2, label: "Defeat Masked Dark Duelists" },
        { id: "y6_trial", type: "trial", year: 6, target: 1, label: "Pass Year 6 Trial (Inferi Commander)" }
      ]
    },
    {
      id: "main_y7",
      year: 7,
      title: "The Final Reckoning",
      storyline: "Lead Hogwarts' final defense through N.E.W.T. drills and vanquish the Dark Archon Phantom at the Astronomy Tower.",
      parTimeSec: 360,
      parActions: 42,
      parDuelTurns: 32,
      rewards: { xp: 0, galleons: 180, points: 220 },
      objectives: [
        { id: "y7_explore", type: "explore", locationId: "room_requirement", target: 2, label: "Rally in Room of Requirement" },
        { id: "y7_class", type: "class", target: 3, label: "Pass N.E.W.T. Seminars" },
        { id: "y7_duel", type: "duel", enemyId: "death_eater_scout", target: 2, label: "Vanquish Masked Dark Duelists" },
        { id: "y7_trial", type: "trial", year: 7, target: 1, label: "Pass Year 7 Trial (Dark Archon Phantom)" }
      ]
    }
  ],

  sideQuests: [
    {
      id: "sq_library_cipher",
      minYear: 1,
      title: "The Midnight Library Cipher",
      giver: "Madam Pince & Prof. Flitwick",
      desc: "Inspect the Hogwarts Library for a misplaced wandlore tome and verify its charm in Charms Class.",
      parTimeSec: 35,
      parActions: 2,
      parDuelTurns: 0,
      rewards: { xp: 95, galleons: 12, points: 18 },
      objectives: [
        { id: "sq1_lib", type: "explore", locationId: "library", target: 1, label: "Explore Hogwarts Library" },
        { id: "sq1_charms", type: "class", classId: "charms", target: 1, label: "Pass Charms Class" }
      ]
    },
    {
      id: "sq_pixie_cleanup",
      minYear: 1,
      title: "Pixie Pandemonium",
      giver: "Dueling Club Prefect",
      desc: "Contain a loose Cornish Pixie Swarm and sharpen your wards in Defense Against the Dark Arts.",
      parTimeSec: 50,
      parActions: 2,
      parDuelTurns: 5,
      rewards: { xp: 110, galleons: 14, points: 20 },
      objectives: [
        { id: "sq2_pixie", type: "duel", enemyId: "pixie", target: 1, label: "Defeat Cornish Pixie Swarm" },
        { id: "sq2_dada", type: "class", classId: "dada", target: 1, label: "Pass DADA Lesson" }
      ]
    },
    {
      id: "sq_boggart_banisher",
      minYear: 1,
      title: "Wardrobe of Fears",
      giver: "Head Boy",
      desc: "Follow strange whispers in The Great Hall and banish a Shapeshifting Boggart cleanly.",
      parTimeSec: 55,
      parActions: 2,
      parDuelTurns: 6,
      rewards: { xp: 125, galleons: 16, points: 22 },
      objectives: [
        { id: "sq3_hall", type: "explore", locationId: "great_hall", target: 1, label: "Explore The Great Hall" },
        { id: "sq3_boggart", type: "duel", enemyId: "boggart", target: 1, label: "Defeat Shapeshifting Boggart" }
      ]
    },
    {
      id: "sq_forest_expedition",
      minYear: 2,
      title: "Webs in the Moonlit Woods",
      giver: "Rubeus Hagrid",
      desc: "Scout the edge of the Forbidden Forest and drive back a territorial Young Acromantula.",
      parTimeSec: 65,
      parActions: 2,
      parDuelTurns: 7,
      rewards: { xp: 165, galleons: 22, points: 28 },
      objectives: [
        { id: "sq4_forest", type: "explore", locationId: "forbidden_forest", target: 1, label: "Explore Forbidden Forest Edge" },
        { id: "sq4_acro", type: "duel", enemyId: "acromantula", target: 1, label: "Defeat Young Acromantula" }
      ]
    },
    {
      id: "sq_potions_perfection",
      minYear: 2,
      title: "Precision Stabilizing Brew",
      giver: "Madam Pomfrey",
      desc: "Brew two flawless Wiggenweld batches in the Potions Lab with zero miscasts.",
      parTimeSec: 35,
      parActions: 2,
      parDuelTurns: 0,
      rewards: { xp: 150, galleons: 20, points: 25 },
      objectives: [
        { id: "sq5_potions", type: "class", classId: "potions", target: 2, label: "Pass Potions Lab Twice" }
      ]
    },
    {
      id: "sq_hogsmeade_patrol",
      minYear: 3,
      title: "Frost over Three Broomsticks",
      giver: "Professor Lupin",
      desc: "Check Hogsmeade Village and repel a Drifting Dementor patrolling the snowy outskirts.",
      parTimeSec: 75,
      parActions: 2,
      parDuelTurns: 8,
      rewards: { xp: 210, galleons: 30, points: 35 },
      objectives: [
        { id: "sq6_hogs", type: "explore", locationId: "hogsmeade", target: 1, label: "Explore Hogsmeade Village" },
        { id: "sq6_dem", type: "duel", enemyId: "dementor", target: 1, label: "Defeat Drifting Dementor" }
      ]
    },
    {
      id: "sq_skrewt_containment",
      minYear: 4,
      title: "Care of Magical Menaces",
      giver: "Magizoology Guild",
      desc: "Subdue two Blast-Ended Skrewts swiftly while preserving your health and focus.",
      parTimeSec: 90,
      parActions: 2,
      parDuelTurns: 12,
      rewards: { xp: 260, galleons: 40, points: 42 },
      objectives: [
        { id: "sq7_skrewt", type: "duel", enemyId: "skrewt", target: 2, label: "Defeat Blast-Ended Skrewts" }
      ]
    },
    {
      id: "sq_da_vanguard",
      minYear: 5,
      title: "Vanguard of the Seventh Floor",
      giver: "Dumbledore's Army",
      desc: "Drill inside the Room of Requirement and outduel a Masked Dark Duelist.",
      parTimeSec: 95,
      parActions: 2,
      parDuelTurns: 9,
      rewards: { xp: 320, galleons: 55, points: 50 },
      objectives: [
        { id: "sq8_ror", type: "explore", locationId: "room_requirement", target: 1, label: "Explore Room of Requirement" },
        { id: "sq8_de", type: "duel", enemyId: "death_eater_scout", target: 1, label: "Defeat Masked Dark Duelist" }
      ]
    }
  ],

  honourConfig: {
    min: -100,
    max: 100,
    huntedThreshold: -35,
    missionHonour: {
      main: { S: 18, A: 11, B: 4, C: -12 },
      side: { S: 12, A: 7, B: 2, C: -8 }
    },
    tiers: [
      { min: 70, id: "paragon", title: "Paragon of Hogwarts", badge: "✦", desc: "Beloved across every House; earns +15% bonus House Points on deeds." },
      { min: 30, id: "honourable", title: "Honourable Wizard", badge: "★", desc: "Trusted by professors and prefects alike." },
      { min: -34, id: "neutral", title: "Neutral Reputation", badge: "⚖", desc: "Walks the line between discipline and mischief." },
      { min: -64, id: "hunted_1", title: "Dishonourable • Hunted", badge: "☠", desc: "Wanted by Ministry Watchers! Ambush chance: 45%." },
      { min: -84, id: "hunted_2", title: "Notorious Outlaw • Hunted", badge: "☠", desc: "Pursued by Auror Squads! Ambush chance: 65%." },
      { min: -100, id: "hunted_3", title: "Dark Fugitive • Hunted", badge: "☠", desc: "Hunted relentlessly by the Grand Inquisitor! Ambush chance: 85%." }
    ],
    hunters: [
      {
        tier: 1,
        maxHonour: -35,
        ambushChance: 0.45,
        name: "Ministry Bounty Watcher",
        baseHp: 55,
        hpPerYear: 32,
        baseAttack: 9,
        atkPerYear: 4,
        xpBase: 55,
        galleonsBase: 10,
        bountySeize: 10
      },
      {
        tier: 2,
        maxHonour: -65,
        ambushChance: 0.65,
        name: "Auror Pursuit Duelist",
        baseHp: 78,
        hpPerYear: 40,
        baseAttack: 12,
        atkPerYear: 5,
        xpBase: 85,
        galleonsBase: 16,
        bountySeize: 18
      },
      {
        tier: 3,
        maxHonour: -85,
        ambushChance: 0.85,
        name: "Grand Inquisitor & Dementor",
        baseHp: 105,
        hpPerYear: 48,
        baseAttack: 15,
        atkPerYear: 6,
        xpBase: 120,
        galleonsBase: 24,
        bountySeize: 28
      }
    ]
  },

  deeds: [
    {
      id: "deed_escort",
      alignment: "good",
      title: "Escort Lost First-Years",
      desc: "Guide nervous first-years past shifting staircases safely to their common room.",
      honour: 10,
      xp: 25,
      galleons: 2,
      points: 10
    },
    {
      id: "deed_hospital",
      alignment: "good",
      title: "Assist Madam Pomfrey",
      desc: "Organize healing draughts and tend minor spell-burns in the Hospital Wing.",
      honour: 12,
      xp: 20,
      galleons: 4,
      points: 8
    },
    {
      id: "deed_charity",
      alignment: "good",
      title: "Donate to Owlery Relief",
      desc: "Sponsor owl treats and spare quills for struggling students (-5 Galleons).",
      honour: 15,
      xp: 30,
      galleons: -5,
      points: 14
    },
    {
      id: "deed_extort",
      alignment: "bad",
      title: "Toll the Moving Staircase",
      desc: "Corner younger students and demand Galleons to let them pass.",
      honour: -15,
      xp: 20,
      galleons: 16,
      points: -4
    },
    {
      id: "deed_jinx",
      alignment: "bad",
      title: "Jinx Unsuspecting Prefects",
      desc: "Ambush patrolling prefects from the shadows to test cruel hexes.",
      honour: -18,
      xp: 55,
      galleons: 8,
      points: -6
    },
    {
      id: "deed_vault",
      alignment: "bad",
      title: "Pilfer Potions Storeroom",
      desc: "Break into locked ingredients cabinets and sell rare boomslang skin.",
      honour: -22,
      xp: 45,
      galleons: 24,
      points: -8
    }
  ],

  potionIngredients: [
    {
      id: "dittany",
      name: "Dittany Leaves",
      icon: "🌿",
      rarity: "Common",
      edgeWeight: 38,
      deepWeight: 22,
      desc: "Silvery-green healing leaves growing around ancient forest roots."
    },
    {
      id: "fluxweed",
      name: "Fluxweed",
      icon: "🌱",
      rarity: "Common",
      edgeWeight: 34,
      deepWeight: 22,
      desc: "Pale, moon-drenched stems gathered along misty woodland clearings."
    },
    {
      id: "boomslang_skin",
      name: "Boomslang Skin",
      icon: "🐍",
      rarity: "Uncommon",
      edgeWeight: 14,
      deepWeight: 20,
      desc: "Iridescent shed scales tucked inside mossy tree hollows."
    },
    {
      id: "lacewing_flies",
      name: "Lacewing Flies",
      icon: "🪲",
      rarity: "Uncommon",
      edgeWeight: 12,
      deepWeight: 18,
      desc: "Glimmering winged insects drawn to bioluminescent forest fungi."
    },
    {
      id: "unicorn_hair_strand",
      name: "Fallen Unicorn Hair",
      icon: "✨",
      rarity: "Rare",
      edgeWeight: 1,
      deepWeight: 9,
      desc: "Lustrous silver strands snagged harmlessly on silver-barked thickets."
    },
    {
      id: "ashwinder_egg",
      name: "Ashwinder Egg",
      icon: "🥚",
      rarity: "Rare",
      edgeWeight: 1,
      deepWeight: 9,
      desc: "Warm, ember-glowing eggs hidden beneath charred hollow logs."
    }
  ],

  forestForageZones: [
    {
      id: "edge",
      name: "Forage Forest Edge",
      desc: "Search safely along the moonlit perimeter for common herbs and occasional insects.",
      minDrops: 2,
      maxDrops: 2,
      xp: 12,
      hazardChance: 0,
      hazardDamage: 0
    },
    {
      id: "deep",
      name: "Search Deep Thicket",
      desc: "Venture past the gnarled pines for 2-3 materials with much higher odds of Rare ingredients (small risk of thorny ambush).",
      minDrops: 2,
      maxDrops: 3,
      xp: 22,
      hazardChance: 0.35,
      hazardDamage: 8
    }
  ],

  potions: [
    {
      id: "wiggenweld",
      name: "Wiggenweld Draught",
      icon: "🧪",
      color: "#45c486",
      durationSec: 45,
      summary: "+30 HP instant, +3 HP every 3s, +4 DEF (45s)",
      desc: "Restorative green potion that mends wounds on contact and sustains steady vitality.",
      ingredients: { dittany: 2, fluxweed: 1 },
      instant: { hp: 30, mp: 0 },
      effects: {
        defense: 4,
        regenHp: 3,
        regenIntervalSec: 3
      }
    },
    {
      id: "pepperup",
      name: "Pepperup Elixir",
      icon: "🔥",
      color: "#ff8c42",
      durationSec: 60,
      summary: "+20 Focus instant, -30% Spell Focus cost, +25% XP (60s)",
      desc: "Steaming crimson tonic that sharpens magical flow and lowers Focus drain in duels.",
      ingredients: { fluxweed: 2, lacewing_flies: 1 },
      instant: { hp: 0, mp: 20 },
      effects: {
        costReduction: 0.3,
        xpMult: 0.25
      }
    },
    {
      id: "ironbark",
      name: "Draught of Ironbark",
      icon: "🛡️",
      color: "#60a5fa",
      durationSec: 75,
      summary: "+10 DEF, -30% damage taken, reflects 5 dmg (75s)",
      desc: "Hardens your magical aura like ancient oak, absorbing curses and rebounding sparks.",
      ingredients: { dittany: 2, boomslang_skin: 1 },
      instant: { hp: 0, mp: 0 },
      effects: {
        defense: 10,
        damageReductionPct: 0.3,
        reflectDmg: 5
      }
    },
    {
      id: "baruffio",
      name: "Baruffio's Brain Elixir",
      icon: "🔮",
      color: "#b48aff",
      durationSec: 90,
      summary: "+10 PRC, +20% Crit chance, +25% XP & House Pts (90s)",
      desc: "Clarifies thought and wand precision, unlocking devastating Critical Sparks and scholarly gains.",
      ingredients: { lacewing_flies: 2, boomslang_skin: 1 },
      instant: { hp: 0, mp: 0 },
      effects: {
        precision: 10,
        critBonus: 0.2,
        xpMult: 0.25,
        pointsMult: 0.25
      }
    },
    {
      id: "exstimulo",
      name: "Exstimulo Potion",
      icon: "⚡",
      color: "#e05260",
      durationSec: 75,
      summary: "+8 Spell Power, +25% Spell Damage in duels (75s)",
      desc: "Fiery offensive brew that supercharges every hex and offensive charm you cast.",
      ingredients: { dittany: 1, boomslang_skin: 1, ashwinder_egg: 1 },
      instant: { hp: 0, mp: 0 },
      effects: {
        power: 8,
        spellDamagePct: 0.25
      }
    },
    {
      id: "felix_felicis",
      name: "Felix Felicis (Liquid Luck)",
      icon: "✨",
      color: "#f4cf67",
      durationSec: 60,
      summary: "+6 All Stats, 20% Dodge, +50% Galleons/Pts, +Rare Forage (60s)",
      desc: "Liquid gold fortune! Guides your wand, dodges incoming curses, and uncovers rare forest treasures.",
      ingredients: { lacewing_flies: 1, unicorn_hair_strand: 1, ashwinder_egg: 1 },
      instant: { hp: 10, mp: 10 },
      effects: {
        power: 6,
        defense: 6,
        precision: 6,
        dodgeChance: 0.2,
        galleonsMult: 0.5,
        pointsMult: 0.5,
        rareForageBonus: 0.35
      }
    }
  ]
};
