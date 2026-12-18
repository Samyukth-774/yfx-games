/* ==========================================================================
   BLACKWOOD MANOR MYSTERY — FREE-TEXT INTERROGATION ENGINE
   Levels:
     1: The Maid    (Innocent - proven alibi)
     2: The Brother (Innocent - proven alibi)
     3: The Wife    (GUILTY - gives blunder answers; revealed only after Level 5 + guess)
     4: The Cook    (Innocent - proven alibi)
     5: The Mom     (Innocent - proven alibi)
   ========================================================================== */

// Remastered edition. Story, suspects, replies and rules are M.L. Pramodha's original
// (guess-who.js) and are unchanged; only the way things are drawn on screen is new.

const MIN_QUESTIONS_PER_LEVEL = 3;
const TRUE_KILLER_ID = "wife";

const SUSPECTS = [
  {
    id: "maid",
    level: 1,
    role: "The Maid",
    name: "Clara Vance",
    bio: "Head housemaid of Blackwood Manor for 9 years. Knows every hallway and lock.",
    hintQuestions: [
      "Where were you at midnight?",
      "Why was your handkerchief near the study?",
      "Did you have any grudge against the Mayor?",
      "Who can prove your alibi?"
    ],
    topics: [
      {
        id: "alibi",
        keywords: ["where", "midnight", "time", "clock", "11", "12", "doing", "alibi", "room", "pantry", "night", "when"],
        answer:
          "At 11:45 PM right through midnight, I was polishing the silverware in the East Wing pantry alongside the butler, Mr. Higgins. He signed my night inventory log at 11:50 PM!",
        note: "Corroborated alibi: Polishing silver in East Wing pantry at midnight (11:50 PM signed log).",
        aside: "Sherlock notes: “The East Wing pantry is three corridors away from the study, and the logbook time is clear.”"
      },
      {
        id: "clue",
        keywords: ["handkerchief", "cloth", "initial", "clue", "study", "door", "dust", "tea", "cup", "poison", "key"],
        answer:
          "I dusted the Grand Study at 4:00 PM before dinner and left fresh stationery as ordered. My monogrammed handkerchief slipped from my apron pocket hours before the storm—I never returned upstairs after 5:00 PM.",
        note: "Explained clue: Dusted study at 4:00 PM; handkerchief dropped hours earlier.",
        aside: "Enola observes: “Her afternoon dusting schedule matches the manor’s duty ledger.”"
      },
      {
        id: "motive",
        keywords: ["motive", "why", "hate", "angry", "grudge", "money", "will", "pay", "hospital", "argument", "hurt"],
        answer:
          "I had zero reason to harm Mayor Blackwood! When my mother fell gravely ill last winter, he quietly paid every shilling of her hospital care. I owed him my deepest gratitude.",
        note: "No motive: Mayor secretly paid her mother’s hospital bills.",
        aside: "Sherlock nods: “Gratitude and loyalty—no trace of resentment here.”"
      },
      {
        id: "witness",
        keywords: ["who", "witness", "prove", "proof", "butler", "higgins", "saw", "see", "anyone", "with"],
        answer:
          "Butler Higgins worked beside me from 11:20 PM until 12:10 AM counting the silver candlesticks, and the scullery maid saw us both when she locked the pantry latch.",
        note: "Two witnesses: Butler Higgins and the scullery maid confirm her presence.",
        aside: "Enola checks her notes: “Two independent witnesses corroborate her timeline.”"
      },
      {
        id: "accuse",
        keywords: ["kill", "killed", "killer", "murder", "guilty", "lie", "lying", "confess", "did you"],
        answer:
          "No, Detective, I swear it! Check the butler’s signed ledger and the pantry lock—I was nowhere near the study when the Mayor died.",
        note: "Calm denial: Points directly to verifiable pantry ledger and witnesses.",
        aside: "Sherlock remarks: “Steady and consistent under pressure.”"
      }
    ],
    fallbacks: [
      {
        answer:
          "I’ve worked in Blackwood Manor for nine years, Detective. You can check the East Wing silver ledger—Butler Higgins and I were counting candlesticks from 11:20 PM past midnight.",
        note: "Additional statement: 9 years of service; East Wing silver ledger confirms midnight presence.",
        aside: "Enola jots down: “She keeps pointing us back to verifiable household records.”"
      },
      {
        answer:
          "All I know is the Mayor asked for quiet in his study after dinner, and I stayed downstairs with the butler and kitchen staff all evening.",
        note: "Additional statement: Remained downstairs with staff all evening.",
        aside: "Sherlock says: “Consistent with every other downstairs staff report.”"
      }
    ]
  },
  {
    id: "brother",
    level: 2,
    role: "The Brother",
    name: "Julian Blackwood",
    bio: "The Mayor’s younger brother, visiting from York for the weekend estate dinner.",
    hintQuestions: [
      "Where were you during the storm?",
      "Why were you arguing with the Mayor?",
      "Do you have a key to his study?",
      "Who saw you at midnight?"
    ],
    topics: [
      {
        id: "alibi",
        keywords: ["where", "midnight", "time", "storm", "11", "12", "doing", "alibi", "conservatory", "terrace", "when"],
        answer:
          "From 11:42 PM to 11:58 PM, I was on the glass conservatory terrace taking an urgent telegraph-relay call from London. The town telegraph clerk logged my exact call timestamps!",
        note: "Verified alibi: Logged 16-minute London telegraph call (11:42–11:58 PM).",
        aside: "Sherlock remarks: “A telegraph clerk’s official timestamp is nearly impossible to forge.”"
      },
      {
        id: "motive",
        keywords: ["argue", "argument", "fight", "motive", "why", "hate", "angry", "mill", "money", "will", "estate"],
        answer:
          "Earlier this week we disagreed about selling the old timber mill, yes—but we settled it amicably over chess at 9:00 PM tonight and shook hands in front of three parlor guests.",
        note: "Settled dispute: Shook hands after 9:00 PM chess in front of 3 witnesses.",
        aside: "Enola notes: “Three parlor guests already confirmed that handshake.”"
      },
      {
        id: "clue",
        keywords: ["key", "cabinet", "study", "locked", "lock", "tea", "poison", "door", "clue", "weapon"],
        answer:
          "I don’t even own a key to the study’s private cabinet—I lost my old brass key five years ago when I moved to York. Only the Mayor and his spouse held keys to that cabinet.",
        note: "No access: Lost his brass key 5 years ago; lives in York.",
        aside: "Enola scribbles: “Only two people held keys to that cabinet...”"
      },
      {
        id: "witness",
        keywords: ["who", "witness", "prove", "proof", "clerk", "telegram", "guest", "chess", "saw", "see"],
        answer:
          "The town telegraph operator can confirm my voice on the relay wire until 11:58 PM, and three dinner guests watched us shake hands after chess.",
        note: "Corroborated: Telegraph operator + 3 dinner guests verify his story.",
        aside: "Sherlock says: “Both his alibi and reconciliation have witnesses.”"
      },
      {
        id: "accuse",
        keywords: ["kill", "killed", "killer", "murder", "guilty", "lie", "lying", "confess", "did you"],
        answer:
          "Certainly not! Why would I harm my own brother right after we settled our business? Check the telegraph log at the station.",
        note: "Firm denial: Directs detectives to official station telegraph records.",
        aside: "Enola notes: “His facts check out cleanly.”"
      }
    ],
    fallbacks: [
      {
        answer:
          "I came from York just for this family dinner, Detective. Between the 9:00 PM chess match and my logged London telegraph call at 11:42 PM, my entire evening is accounted for.",
        note: "Additional statement: Visiting from York; full evening accounted for by witnesses.",
        aside: "Sherlock observes: “Not a single contradiction in his timeline.”"
      },
      {
        answer:
          "Check with the parlor guests or the telegraph clerk—everyone saw me downstairs before and during the storm.",
        note: "Additional statement: Consistently cites parlor guests and telegraph log.",
        aside: "Enola agrees: “Another solid, verifiable statement.”"
      }
    ]
  },
  {
    id: "wife",
    level: 3,
    role: "The Wife",
    name: "Evelyn Blackwood",
    bio: "The Mayor’s glamorous wife, draped in midnight velvet and pearls.",
    hintQuestions: [
      "Where were you around midnight?",
      "What do you know about the tea or poison?",
      "Why is there mud and red lint on your slippers?",
      "Did you know about the Mayor's will?"
    ],
    topics: [
      {
        id: "alibi",
        keywords: ["where", "midnight", "time", "sleep", "asleep", "11", "12", "doing", "alibi", "bedroom", "room", "garden", "when"],
        answer:
          "I was fast asleep in my upstairs bedroom with the curtains shut! Wait—no, I mean I was reading beside the parlor fire, which is why I saw the lightning hit the study window from out in the rose garden!",
        note: "Statement: Claimed to be asleep upstairs, reading in the parlor, AND outside in the garden.",
        aside: "Enola blinks: “Wait... how can anyone be asleep upstairs, in the parlor, and in the garden at once?”"
      },
      {
        id: "clue",
        keywords: ["tea", "earl", "poison", "vial", "almond", "cup", "drink", "slipper", "mud", "carpet", "lint", "shoe", "key", "clue", "how"],
        answer:
          "Oh! Well, I always smell spilled Earl Grey tea—er, I mean, of course he wasn’t poisoned with bitter almonds! I certainly never touched the small blue vial in my vanity drawer, and the study’s red rug was already damp!",
        note: "Statement: Blurted out Earl Grey tea, bitter almonds, blue vanity vial, and damp study rug.",
        aside: "Sherlock raises an eyebrow: “Nobody had told the household how the Mayor died yet...”"
      },
      {
        id: "motive",
        keywords: ["motive", "why", "will", "money", "charity", "inherit", "love", "hate", "angry", "argue", "husband", "divorce"],
        answer:
          "Why would I be upset? Just because my husband rewrote his will at 10:00 PM to leave every penny to charity doesn’t mean—wait! I mean I didn’t know a single thing about any will!",
        note: "Statement: Knew about the secret 10:00 PM will change to charity, then denied knowing.",
        aside: "Enola whispers: “She knows details of a private 10:00 PM will nobody announced.”"
      },
      {
        id: "witness",
        keywords: ["who", "witness", "prove", "proof", "saw", "see", "anyone", "with", "alone"],
        answer:
          "Nobody saw me because I was completely alone—unless you count the study portrait staring at me! Er—the upstairs hallway portrait! I wasn’t near the study!",
        note: "Statement: No witness; accidentally referred to the portrait inside the study.",
        aside: "Sherlock murmurs: “A curious slip of the tongue...”"
      },
      {
        id: "accuse",
        keywords: ["kill", "killed", "killer", "murder", "guilty", "lie", "lying", "confess", "did you", "nervous", "blunder"],
        answer:
          "Me?! Don’t be absurd! Just because I own the spare brass cabinet key and spilled—uh, dropped—nothing at all doesn’t prove anything! Stop looking at my slippers!",
        note: "Statement: Admitted owning the spare cabinet key and panicked about her slippers.",
        aside: "Enola notes: “Record every single blunder in the ledger—we still must hear Levels 4 and 5.”"
      }
    ],
    fallbacks: [
      {
        answer:
          "Why are you asking me that?! I already told you I was asleep—no, reading—with clean slippers that never touched the study’s red carpet or the blue bottle!",
        note: "Additional statement: Contradicts herself again about sleeping, carpet, and blue bottle.",
        aside: "Sherlock jots quietly: “She keeps bringing up clues nobody mentioned.”"
      },
      {
        answer:
          "Please, Detective, I’m a grieving widow! Even if Arthur locked his new charity will in the cabinet at 10:00 PM, I didn’t use my spare key to—I mean, what key?!",
        note: "Additional statement: Slipped again about the locked charity will and spare key.",
        aside: "Enola whispers: “Keep logging these statements; we’ll assemble the full picture after Level 5.”"
      }
    ]
  },
  {
    id: "cook",
    level: 4,
    role: "The Cook",
    name: "Chef Bernard Moreau",
    bio: "Master chef of Blackwood Manor for 14 years, proud of his midnight sourdough.",
    hintQuestions: [
      "Could poison have come from your kitchen tea?",
      "Where were you at midnight?",
      "Why was a paring knife missing from your rack?",
      "Who was in the kitchen with you?"
    ],
    topics: [
      {
        id: "clue",
        keywords: ["tea", "poison", "cup", "kitchen", "knife", "paring", "weapon", "pot", "earl", "drink", "clue"],
        answer:
          "Impossible, mon ami! Both kitchen apprentices tasted the exact same pot of Earl Grey at 10:30 PM and were fine. As for the missing paring knife, check the cold cellar—I left it soaking in lemon brine right in front of the scullery maid!",
        note: "Verified kitchen safety: Apprentices tasted the tea safely; knife accounted for in cold cellar.",
        aside: "Sherlock agrees: “If the kitchen teapot were poisoned, the apprentices would have fallen ill too.”"
      },
      {
        id: "alibi",
        keywords: ["where", "midnight", "time", "11", "12", "oven", "bread", "alibi", "doing", "when"],
        answer:
          "At midnight I was standing beside the brick bread ovens with two night bakers! Our flour ledger and twelve fresh sourdough loaves pulled out at 12:05 AM prove I never stepped upstairs.",
        note: "Airtight alibi: Baking sourdough with 2 night bakers until 12:05 AM.",
        aside: "Sherlock smiles: “Warm sourdough at 12:05 AM and two bakers are hard to argue against.”"
      },
      {
        id: "witness",
        keywords: ["who", "witness", "prove", "proof", "baker", "apprentice", "maid", "saw", "see", "with"],
        answer:
          "Two bakers worked shoulder-to-shoulder with me at the ovens, two apprentices sampled the tea service, and the scullery maid watched me soak the lemon knife.",
        note: "Five witnesses: Bakers, apprentices, and scullery maid corroborate everything.",
        aside: "Enola checks the roster: “Five witnesses back up every detail.”"
      },
      {
        id: "motive",
        keywords: ["motive", "why", "hate", "angry", "money", "pay", "argument", "will", "grudge"],
        answer:
          "Sacré bleu, why would I hurt the Mayor? He doubled my kitchen budget last month and praised my soufflé to the Governor!",
        note: "No motive: Mayor recently doubled his kitchen budget.",
        aside: "Sherlock notes: “Zero motive and a thriving kitchen.”"
      },
      {
        id: "accuse",
        keywords: ["kill", "killed", "killer", "murder", "guilty", "lie", "lying", "confess", "did you"],
        answer:
          "Never! A chef feeds people, Detective—he does not harm them. Taste the sourdough and ask my two bakers!",
        note: "Calm denial: Consistently points to oven log and night bakers.",
        aside: "Enola observes: “Every physical detail he gave checks out.”"
      }
    ],
    fallbacks: [
      {
        answer:
          "My whole night was spent between the scullery and the bread ovens, Detective. Two bakers and two apprentices can vouch for every minute.",
        note: "Additional statement: Kitchen staff confirm he stayed downstairs all night.",
        aside: "Sherlock nods: “No cracks in Chef Moreau’s alibi.”"
      },
      {
        answer:
          "Check the cold cellar brine bowl and the 12:05 AM bread ledger—nothing leaves my kitchen unaccounted for!",
        note: "Additional statement: Points to verifiable cellar and oven records.",
        aside: "Enola says: “Clean, practical, and completely consistent.”"
      }
    ]
  },
  {
    id: "mom",
    level: 5,
    role: "The Mom",
    name: "Lady Eleanor Blackwood",
    bio: "The Mayor’s elderly mother, residing in the quiet South Parlor suite.",
    hintQuestions: [
      "Where were you at 11:30 PM near the stairs?",
      "Who was with you at midnight?",
      "Could you open the heavy study door?",
      "Did you argue with the Mayor?"
    ],
    topics: [
      {
        id: "alibi",
        keywords: ["where", "midnight", "time", "11", "12", "stairs", "staircase", "parlor", "alibi", "doing", "when"],
        answer:
          "At 11:30 PM I walked to the South Parlor for my evening arthritis drops. Nurse Clara sat beside my armchair playing whist with me straight through 12:15 AM.",
        note: "Corroborated alibi: Playing whist with Nurse Clara until 12:15 AM.",
        aside: "Enola notes: “Nurse Clara’s medical watch log confirms Lady Eleanor stayed in the South Parlor.”"
      },
      {
        id: "motive",
        keywords: ["motive", "why", "hate", "angry", "argue", "will", "money", "love", "son", "gala"],
        answer:
          "Heavens, no—Arthur was my pride and joy. Even when we teased each other about charity gala seating, he brought fresh white roses to my suite every Sunday morning.",
        note: "No motive: Devoted mother-son bond.",
        aside: "Sherlock notes: “Deep maternal affection, zero motive.”"
      },
      {
        id: "clue",
        keywords: ["door", "lock", "key", "hand", "arthritis", "ladder", "study", "tea", "poison", "strength", "how"],
        answer:
          "Look at my arthritic hands, Detective—Nurse Clara has to unscrew my medicine jars every evening! I could scarcely turn a stiff study deadbolt or reach a high shelf.",
        note: "Physical impossibility: Severe arthritis verified by her nurse.",
        aside: "Sherlock observes: “Her stiff joints make forced entry or climbing impossible.”"
      },
      {
        id: "witness",
        keywords: ["who", "witness", "prove", "proof", "nurse", "clara", "saw", "see", "with"],
        answer:
          "Nurse Clara never left my side from 11:30 PM until 12:15 AM, and the footman carried my warm milk tray into the parlor at 11:45 PM.",
        note: "Two witnesses: Nurse Clara and the footman confirm her parlor presence.",
        aside: "Enola confirms: “Both Nurse Clara and the footman logged that time.”"
      },
      {
        id: "accuse",
        keywords: ["kill", "killed", "killer", "murder", "guilty", "lie", "lying", "confess", "did you"],
        answer:
          "I loved my son with all my heart. Please ask Nurse Clara and find whoever truly harmed my Arthur.",
        note: "Sincere grief: Backed by medical watch log and two witnesses.",
        aside: "Sherlock says gently: “A grieving mother with an airtight alibi.”"
      }
    ],
    fallbacks: [
      {
        answer:
          "Nurse Clara kept me company in the South Parlor all the way past midnight, Detective. My arthritis kept me in my armchair.",
        note: "Additional statement: Remained in armchair with Nurse Clara past midnight.",
        aside: "Enola nods: “Consistent with Nurse Clara’s medical log.”"
      },
      {
        answer:
          "The footman even brought my chamomile milk at 11:45 PM while we were playing cards—please check with him if you doubt me.",
        note: "Additional statement: Footman visited the South Parlor at 11:45 PM.",
        aside: "Sherlock notes: “Every detail aligns smoothly.”"
      }
    ]
  }
];

const state = {
  currentLevel: 1,
  transcriptsBySuspect: {}, // { maid: [{ q, a, aside }] }
  matchedTopicsBySuspect: {}, // { maid: Set(["alibi", ...]) }
  fallbackIndexBySuspect: {}, // { maid: 0 }
  notebookBySuspect: {}, // { maid: ["note1", ...] }
  phase: "welcome", // "welcome" | "interrogation" | "accusation" | "reveal"
  selectedGuessId: null
};


// DOM References
const welcomeOverlay = document.getElementById("welcome-overlay");
const startGameBtn = document.getElementById("start-game-btn");
const suspectsGrid = document.getElementById("suspects-grid");
const galleryHint = document.getElementById("gallery-hint");

const interrogationView = document.getElementById("interrogation-view");
const accusationView = document.getElementById("accusation-view");
const revealView = document.getElementById("reveal-view");

const stagePortrait = document.getElementById("stage-portrait");
const stageNameplate = document.getElementById("stage-nameplate");
const levelBadge = document.getElementById("level-badge");
const stageSuspectName = document.getElementById("stage-suspect-name");
const stageSuspectBio = document.getElementById("stage-suspect-bio");
const questionProgress = document.getElementById("question-progress");

const questionForm = document.getElementById("question-form");
const questionInput = document.getElementById("question-input");
const hintRow = document.getElementById("hint-row");
const transcriptLog = document.getElementById("transcript-log");
const detectiveAside = document.getElementById("detective-aside");
const srLatest = document.getElementById("sr-latest");
const stageTip = document.getElementById("stage-tip");
const nextLevelBtn = document.getElementById("next-level-btn");

const notebook = document.getElementById("notebook");
const notebookToggle = document.getElementById("notebook-toggle");
const notebookClose = document.getElementById("notebook-close");
const notebookCount = document.getElementById("notebook-count");
const notebookEntries = document.getElementById("notebook-entries");
const selectedSuspectBanner = document.getElementById("selected-suspect-banner");
const submitGuessBtn = document.getElementById("submit-guess-btn");
const confirmBox = document.getElementById("confirm-box");
const confirmText = document.getElementById("confirm-text");
const confirmGuessBtn = document.getElementById("confirm-guess-btn");
const cancelGuessBtn = document.getElementById("cancel-guess-btn");

const scene = document.getElementById("scene");
const revealPortrait = document.getElementById("reveal-portrait");
const revealKillerName = document.getElementById("reveal-killer-name");
const revealVerdict = document.getElementById("reveal-verdict");
const verdictTitle = document.getElementById("verdict-title");
const verdictSubtitle = document.getElementById("verdict-subtitle");
const playAgainBtn = document.getElementById("play-again-btn");

/* ==========================================================================
   PRESENTATION ONLY — portraits, typewriter, notebook drawer.
   Nothing below this banner (until escapeHtml) decides an answer or a winner.
   ========================================================================== */

// UI-only state: never read by the game rules.
const ui = {
  mood: "neutral", // "nervous" while the suspect answers a direct accusation
  animateLast: false, // typewriter the newest answer on the next render
  finishTyping: null,
  seenNotes: new Set() // notes already shown, so new ones can be highlighted
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const HEAD = "M62 94C62 56 138 56 138 94C138 120 124 148 100 150C76 148 62 120 62 94Z";

// One entry per character: colours plus the SVG layers that make them distinct.
// Layer order: back (hair behind) > body > clothes > neck > collar > head > face > front (hair, hats).
const FACES = {
  maid: {
    skin: "#f1cdb0", shade: "#d9a888", line: "#b9805f", lip: "#a8524c", iris: "#5a3b22", brow: "#5a2f1b",
    back: `<circle cx="100" cy="48" r="19" fill="#57301c"/><path d="M59 104C54 50 146 50 141 104L137 114H63Z" fill="#6b3a22"/>`,
    body: "M22 240C24 202 50 184 82 177H118C150 184 176 202 178 240Z", bodyFill: "#1b1e2a",
    clothes: `<path d="M72 240L77 200H123L128 240Z" fill="#f0eadd"/><path d="M77 200L68 182M123 200L132 182" stroke="#f0eadd" stroke-width="8" stroke-linecap="round"/>`,
    collar: `<path d="M100 181L80 173Q72 187 86 194Z" fill="#fbf7ee"/><path d="M100 181L120 173Q128 187 114 194Z" fill="#fbf7ee"/>`,
    mouth: "M91 131Q100 135 109 131",
    front: `<path d="M60 99C58 62 84 55 100 59C116 55 142 62 140 99C134 81 120 71 100 71C80 71 66 81 60 99Z" fill="#6b3a22"/>
      <g fill="#fbf7ee" stroke="#d9d2c2" stroke-width=".8"><circle cx="72" cy="63" r="7"/><circle cx="83" cy="55" r="7"/><circle cx="94" cy="50" r="7"/><circle cx="106" cy="50" r="7"/><circle cx="117" cy="55" r="7"/><circle cx="128" cy="63" r="7"/></g>
      <path d="M69 67Q100 46 131 67Q100 57 69 67Z" fill="#fbf7ee"/><path d="M70 68Q100 54 130 68" fill="none" stroke="#1b1e2a" stroke-width="2.5"/>`
  },
  brother: {
    skin: "#e9c19d", shade: "#cf9f78", line: "#a97a55", lip: "#8a5040", iris: "#4a6a60", brow: "#3d2616", browW: 3.6,
    brows: "M74 89Q84 86 94 89M106 89Q116 86 126 89",
    back: `<path d="M60 102C55 50 145 50 140 102L136 110H64Z" fill="#4a2f1d"/>`,
    body: "M16 240C18 200 48 182 80 175H120C152 182 182 200 184 240Z", bodyFill: "#24332f",
    clothes: `<path d="M82 177L100 226L118 177Z" fill="#efe9dc"/>
      <path d="M80 176L100 228L72 240H50L60 190Z" fill="#2f433d"/><path d="M120 176L100 228L128 240H150L140 190Z" fill="#2f433d"/>`,
    collar: `<path d="M90 176Q100 186 110 176L108 206Q100 214 92 206Z" fill="#7a2230"/><ellipse cx="100" cy="180" rx="8" ry="5.5" fill="#93293b"/>
      <path d="M87 162L79 181L95 177Z" fill="#fbf7ee"/><path d="M113 162L121 181L105 177Z" fill="#fbf7ee"/>`,
    mouth: "M93 134Q100 136 107 134", mouthDy: 2,
    front: `<path d="M61 98C57 60 92 50 118 56C137 60 143 80 139 98C135 83 126 75 112 73C96 71 82 67 74 75C67 81 63 89 61 98Z" fill="#4a2f1d"/>
      <path d="M74 75C84 66 100 70 112 73" fill="none" stroke="#6a4630" stroke-width="1.5"/>
      <path d="M100 124C94 120 86 122 81 129C88 127 95 130 100 127C105 130 112 127 119 129C114 122 106 120 100 124Z" fill="#4a2f1d"/>`
  },
  wife: {
    skin: "#f6dcc8", shade: "#e2b99e", line: "#c08e72", lip: "#b3202f", iris: "#3f7a66", brow: "#17131d", browW: 2.2, lash: "#17131d",
    brows: "M74 89Q85 81 95 88M105 88Q115 81 126 89",
    back: `<ellipse cx="110" cy="44" rx="26" ry="16" fill="#17131d"/><path d="M54 106C46 40 154 40 146 106C146 118 140 126 136 130H64C60 126 54 118 54 106Z" fill="#17131d"/>`,
    body: "M30 240C32 204 56 190 84 179H116C144 190 168 204 170 240Z", bodyFill: "#f6dcc8",
    clothes: `<path d="M26 240C28 216 42 206 58 202C78 218 122 218 142 202C158 206 172 216 174 240Z" fill="#2a1a4a"/><path d="M58 202C78 218 122 218 142 202" fill="none" stroke="#4a3478" stroke-width="2.5"/>`,
    collar: `<g fill="#f7f2e6" stroke="#cfc6b0" stroke-width=".6"><circle cx="80" cy="180" r="3.5"/><circle cx="84" cy="186" r="3.5"/><circle cx="89" cy="190.5" r="3.5"/><circle cx="95" cy="193" r="3.5"/><circle cx="100" cy="194" r="3.5"/><circle cx="105" cy="193" r="3.5"/><circle cx="111" cy="190.5" r="3.5"/><circle cx="116" cy="186" r="3.5"/><circle cx="120" cy="180" r="3.5"/></g>`,
    lips: `<path d="M90 131Q95 127 100 129.5Q105 127 110 131Q100 138.5 90 131Z" fill="#b3202f"/><path d="M90 131Q100 133 110 131" fill="none" stroke="#7d1420" stroke-width="1"/>`,
    under: `<ellipse cx="84" cy="96" rx="10" ry="5" fill="rgba(96,58,120,.32)"/><ellipse cx="116" cy="96" rx="10" ry="5" fill="rgba(96,58,120,.32)"/><circle cx="114" cy="127" r="1.4" fill="#3a2418"/>`,
    front: `<path d="M58 106C53 62 86 49 110 53C135 55 147 78 142 106C140 91 132 79 120 75C104 71 88 78 78 71C68 79 62 91 58 106Z" fill="#17131d"/>
      <path d="M80 72C90 82 104 74 116 68M70 84C76 76 82 74 86 76" fill="none" stroke="#3a3350" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M75 100l-5 -3M125 100l5 -3" stroke="#17131d" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M60 114v6M140 114v6" stroke="#d9b35a" stroke-width="1.2"/><circle cx="60" cy="123" r="3.4" fill="#f7f2e6"/><circle cx="140" cy="123" r="3.4" fill="#f7f2e6"/>
      <path d="M126 46l12 -8l2 11z" fill="#d9b35a"/>`
  },
  cook: {
    head: "M58 98C58 58 142 58 142 98C142 128 128 153 100 155C72 153 58 128 58 98Z", earX: 57,
    skin: "#edc09c", shade: "#d39a76", line: "#b07750", lip: "#8a4a3a", iris: "#4a3422", brow: "#33241a", browW: 4.2, blush: "rgba(214,88,66,.3)",
    back: `<path d="M57 104C54 80 58 70 64 66H136C142 70 146 80 143 104Z" fill="#33241a"/>`,
    body: "M14 240C16 202 46 186 80 178H120C154 186 184 202 186 240Z", bodyFill: "#f3efe6",
    clothes: `<path d="M100 198V240" stroke="#d2ccbd" stroke-width="2"/><g fill="#cdc6b6" stroke="#a39a86"><circle cx="87" cy="212" r="3.4"/><circle cx="87" cy="230" r="3.4"/><circle cx="113" cy="212" r="3.4"/><circle cx="113" cy="230" r="3.4"/></g>`,
    collar: `<path d="M76 174Q100 194 124 174L118 190Q100 202 82 190Z" fill="#b0282f"/><path d="M93 190L100 208L107 190Z" fill="#8f1f27"/>`,
    under: `<path d="M86 148Q100 154 114 148" fill="none" stroke="#d39a76" stroke-width="1.6"/>`,
    mouth: "M92 137Q100 141 108 137", mouthDy: 5,
    front: `<path d="M60 60C38 42 50 8 80 17C88 0 114 0 122 17C150 8 162 42 140 60Z" fill="#fdfbf5" stroke="#d6d0c2" stroke-width="1.5"/>
      <path d="M84 22Q87 42 83 58M100 13V58M116 22Q113 42 117 58" fill="none" stroke="#ddd7c9" stroke-width="1.5"/>
      <rect x="60" y="56" width="80" height="22" rx="5" fill="#f6f2e9" stroke="#d6d0c2" stroke-width="1.5"/>
      <path d="M100 126C92 119 80 124 75 117C73 130 88 135 100 130C112 135 127 130 125 117C120 124 108 119 100 126Z" fill="#33241a"/>`
  },
  mom: {
    skin: "#efd3bd", shade: "#d6ae93", line: "#b88a6c", lip: "#9a5a55", iris: "#5a6f8f", brow: "#aab0bd", browW: 2.4,
    back: `<circle cx="100" cy="44" r="21" fill="#d5d8df"/><path d="M86 38Q100 28 114 38M90 48Q100 42 110 48" fill="none" stroke="#b4b9c6" stroke-width="1.5"/><path d="M59 104C53 48 147 48 141 104L137 116H63Z" fill="#c2c6d0"/>`,
    body: "M24 240C26 204 52 186 82 178H118C148 186 174 204 176 240Z", bodyFill: "#3b2a48",
    clothes: `<path d="M24 240C28 208 52 192 80 182L100 216L120 182C148 192 172 208 176 240Z" fill="#54406a"/><path d="M80 182L100 216L120 182" fill="none" stroke="#8a74a3" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/>`,
    collar: `<path d="M84 152Q100 162 116 152L119 178Q100 188 81 178Z" fill="#f3ede2"/><path d="M83 160Q100 170 117 160M82 168Q100 178 118 168" fill="none" stroke="#d6cfbf" stroke-width="1.2" stroke-dasharray="3 2"/>
      <ellipse cx="100" cy="186" rx="8.5" ry="10.5" fill="#d9a441"/><ellipse cx="100" cy="186" rx="6" ry="8" fill="#e6bfa8"/><path d="M98.5 181q5 1.5 3.5 6q1 3 -3 4.5q-2 -5 -.5 -10.5z" fill="#fbf3ea"/>`,
    under: `<g fill="none" stroke="#c99f84" stroke-width="1.2" stroke-linecap="round"><path d="M84 79Q100 76 116 79M88 73Q100 71 112 73M69 105l-4 2M69 109l-4 4M131 105l4 2M131 109l4 4M88 122Q85 129 89 136M112 122Q115 129 111 136"/></g>`,
    mouth: "M92 133Q100 136.5 108 133",
    front: `<path d="M60 100C58 62 84 53 100 55C116 53 142 62 140 100C136 80 120 69 100 69C80 69 64 80 60 100Z" fill="#d5d8df"/><path d="M68 84Q82 68 100 67Q118 68 132 84" fill="none" stroke="#b4b9c6" stroke-width="1.5"/>
      <g fill="rgba(200,220,255,.1)" stroke="#c9a24a" stroke-width="1.8"><circle cx="84" cy="102" r="12.5"/><circle cx="116" cy="102" r="12.5"/></g>
      <path d="M96.5 100Q100 97 103.5 100M71.5 100L62 97M128.5 100L138 97" fill="none" stroke="#c9a24a" stroke-width="1.8"/>`
  },
  sherlock: {
    head: "M65 92C65 56 135 56 135 92C135 122 122 152 100 154C78 152 65 122 65 92Z", earX: 64,
    skin: "#ecc6a6", shade: "#cf9c7a", line: "#a8754f", lip: "#7d4a3c", iris: "#5b7a94", brow: "#2a1f18", browW: 3.2,
    brows: "M74 90L94 93.5M126 90L106 93.5", nose: "M101 100L95 119L104 122",
    back: `<path d="M63 104C58 60 142 60 137 104L134 112H66Z" fill="#2e241d"/>`,
    body: "M10 240C14 202 44 184 80 176H120C156 184 186 202 190 240Z", bodyFill: "#45454d",
    clothes: `<path d="M84 176L100 204L116 176Z" fill="#efe9dc"/><path d="M96 180L100 206L104 180Z" fill="#1d2433"/>
      <path d="M28 240C30 212 52 194 80 182L100 206L120 182C148 194 170 212 172 240Q100 220 28 240Z" fill="#5b5b66"/>
      <path d="M80 176L70 200L98 204Z" fill="#3a3a42"/><path d="M120 176L130 200L102 204Z" fill="#3a3a42"/>`,
    under: `<path d="M71 114Q76 124 84 129M129 114Q124 124 116 129" fill="none" stroke="#cf9c7a" stroke-width="1.3" stroke-linecap="round"/>`,
    mouth: "M92 135Q101 136 109 132",
    front: `<path d="M65 96C63 78 66 70 71 66L70 94Z" fill="#2e241d"/><path d="M135 96C137 78 134 70 129 66L130 94Z" fill="#2e241d"/>
      <path d="M61 82C58 38 142 38 139 82Q100 66 61 82Z" fill="#6b5a45"/>
      <path d="M70 60Q100 44 130 60M76 46Q100 36 124 46M100 40V70M82 44Q80 60 78 72M118 44Q120 60 122 72" fill="none" stroke="#7f6c54" stroke-width="1.5"/>
      <path d="M56 84Q100 60 144 84Q100 92 56 84Z" fill="#54452f"/>
      <path d="M90 44Q100 34 110 44Q100 50 90 44Z" fill="#54452f"/><circle cx="100" cy="43" r="3" fill="#3e3222"/>
      <path d="M108 136Q124 141 135 150" fill="none" stroke="#2a1c14" stroke-width="3.6" stroke-linecap="round"/><path d="M130 147q1 15 12 15q11 0 11 -15z" fill="#5a3320"/><path d="M130 147h23" stroke="#3a2012" stroke-width="2.5"/>
      <path class="p-smoke" d="M142 141q-7 -10 1 -19q7 -9 0 -18" fill="none" stroke="rgba(225,230,245,.4)" stroke-width="2.2" stroke-linecap="round"/>`
  },
  enola: {
    skin: "#f5d6bd", shade: "#dcae90", line: "#bb8868", lip: "#a8524c", iris: "#6b4a2a", brow: "#4a2a1c",
    back: `<path d="M52 102C44 42 156 42 148 102C153 142 151 180 143 208H57C49 180 47 142 52 102Z" fill="#4a2a1c"/>`,
    body: "M24 240C26 206 52 188 82 180H118C148 188 174 206 176 240Z", bodyFill: "#6d1d2f",
    clothes: `<path d="M84 180L100 220L116 180Z" fill="#f5efe2"/><path d="M82 181L100 224L76 240H58L66 194Z" fill="#84263a"/><path d="M118 181L100 224L124 240H142L134 194Z" fill="#84263a"/>`,
    collar: `<path d="M100 186L83 177V196Z" fill="#1f2a44"/><path d="M100 186L117 177V196Z" fill="#1f2a44"/><circle cx="100" cy="186" r="4.2" fill="#2e3f66"/>`,
    under: `<g fill="#c98f6e"><circle cx="90" cy="114" r=".9"/><circle cx="94" cy="117" r=".9"/><circle cx="106" cy="117" r=".9"/><circle cx="110" cy="114" r=".9"/><circle cx="86" cy="118" r=".9"/><circle cx="114" cy="118" r=".9"/></g>`,
    mouth: "M90 130Q100 138 110 130",
    front: `<path d="M58 102C54 62 86 51 104 55C129 55 147 71 142 102C138 85 128 75 114 73C98 83 76 81 66 77C62 85 59 93 58 102Z" fill="#5a3524"/>
      <path d="M57 100C53 132 57 164 64 196H75C68 164 64 132 64 106Z" fill="#5a3524"/><path d="M143 100C147 132 143 164 136 196H125C132 164 136 132 136 106Z" fill="#5a3524"/>
      <g transform="rotate(-7 100 60)"><ellipse cx="100" cy="63" rx="57" ry="11" fill="#d9c08a" stroke="#b79a5e" stroke-width="1.5"/><path d="M68 61L72 31Q100 25 128 31L132 61Q100 69 68 61Z" fill="#e5cf9c" stroke="#b79a5e" stroke-width="1.5"/><path d="M69.5 51Q100 59 130.5 51L132 61Q100 69 68 61Z" fill="#b0282f"/></g>`
  }
};

// Builds a character portrait. Calm and tense expressions are both in the SVG;
// a wrapper with class "is-nervous" switches between them in CSS.
function portrait(id) {
  const f = FACES[id];
  const head = f.head || HEAD;
  const earX = f.earX || 61;
  const eye = (cx) => `
    <ellipse cx="${cx}" cy="102" rx="8" ry="5.4" fill="#f6f1e7"/>
    <g class="p-iris"><circle cx="${cx}" cy="102" r="4" fill="${f.iris}"/><circle cx="${cx}" cy="102" r="1.9" fill="#14100e"/><circle cx="${cx - 1.4}" cy="100.5" r="1" fill="#fff"/></g>
    <path class="p-calm" d="M${cx - 9} 101Q${cx} 92 ${cx + 9} 101Q${cx} 97.5 ${cx - 9} 101Z" fill="${f.skin}"/>
    <path d="M${cx - 9} 101Q${cx} 94.5 ${cx + 9} 101" fill="none" stroke="${f.lash || "#2a1c14"}" stroke-width="2" stroke-linecap="round"/>`;

  return `<svg class="portrait" viewBox="0 0 200 230" aria-hidden="true" focusable="false">
    ${f.back}
    <path d="M87 136V166H113V136Z" fill="${f.shade}"/>
    <g transform="translate(0 -10)">
      <path d="${f.body}" fill="${f.bodyFill}"/>
      ${f.clothes}
      <path d="${f.body}" fill="url(#p-light)" opacity=".75"/>
      ${f.collar || ""}
    </g>
    <ellipse cx="${earX}" cy="104" rx="6" ry="10" fill="${f.shade}"/><ellipse cx="${200 - earX}" cy="104" rx="6" ry="10" fill="${f.shade}"/>
    <path d="${head}" fill="${f.skin}"/>
    <path d="${head}" fill="url(#p-light)"/>
    <ellipse cx="77" cy="121" rx="9" ry="5.5" fill="${f.blush || "rgba(215,95,80,.16)"}"/><ellipse cx="123" cy="121" rx="9" ry="5.5" fill="${f.blush || "rgba(215,95,80,.16)"}"/>
    ${f.under || ""}
    <g class="p-eyes">${eye(84)}${eye(116)}</g>
    <g fill="none" stroke="${f.brow}" stroke-width="${f.browW || 2.8}" stroke-linecap="round">
      <path class="p-calm" d="${f.brows || "M74 90Q84 85 94 89M106 89Q116 85 126 90"}"/>
      <path class="p-tense" d="M73 91Q83 85 94 82M106 82Q117 85 127 91"/>
    </g>
    <path d="${f.nose || "M100 104C97 112 95 118 99 121Q102 122.5 105 120.5"}" fill="none" stroke="${f.line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="p-mouth">
      <g class="p-calm">${f.lips || `<path d="${f.mouth}" fill="none" stroke="${f.lip}" stroke-width="2.4" stroke-linecap="round"/>`}</g>
      <path class="p-tense" transform="translate(0 ${f.mouthDy || 0})" d="M88 133Q92 129 96 133T104 133T112 132" fill="none" stroke="${f.lip}" stroke-width="2.6" stroke-linecap="round"/>
    </g>
    ${f.front}
    <g class="p-tense p-sweat" fill="#a9d9f2"><path d="M151 74q6 9 0 13q-6 -4 0 -13z"/><path d="M158 94q4 6 0 9q-4 -3 0 -9z"/></g>
  </svg>`;
}

// Fill every static placeholder (<span data-portrait="maid">) once at boot.
function hydratePortraits() {
  document.querySelectorAll("[data-portrait]").forEach((el) => {
    el.innerHTML = portrait(el.dataset.portrait);
  });
}

// The detectives' asides start with their name ("Sherlock notes: …" / "Enola observes: …").
function asideSpeaker(aside) {
  return aside.startsWith("Enola") ? "enola" : "sherlock";
}

function stopTyping() {
  if (ui.finishTyping) ui.finishTyping();
}

// Typewriter for the newest answer. Purely cosmetic: the full answer is already
// stored in state and announced to screen readers before the first letter appears.
function typeLastAnswer() {
  const item = transcriptLog.lastElementChild;
  const answerEl = item.querySelector(".transcript-a");
  const fullText = answerEl.textContent;
  if (reducedMotion.matches) return;

  let shown = 0;
  answerEl.textContent = "";
  item.classList.add("is-typing");
  stagePortrait.classList.add("is-talking");

  const timer = setInterval(() => {
    shown += 2;
    answerEl.textContent = fullText.slice(0, shown);
    transcriptLog.scrollTop = transcriptLog.scrollHeight;
    if (shown >= fullText.length) ui.finishTyping();
  }, 22);

  ui.finishTyping = () => {
    clearInterval(timer);
    ui.finishTyping = null;
    answerEl.textContent = fullText;
    item.classList.remove("is-typing");
    stagePortrait.classList.remove("is-talking");
    transcriptLog.scrollTop = transcriptLog.scrollHeight;
  };
}

// On phones the notebook is a slide-up drawer; on desktop this class changes nothing.
function setNotebookOpen(open) {
  notebook.classList.toggle("open", open);
  notebookToggle.setAttribute("aria-expanded", String(open));
  if (open) notebookClose.focus();
}

// In-page "are you sure?" step shown before the final accusation is locked in.
function setConfirmOpen(open) {
  confirmBox.classList.toggle("hidden", !open);
  submitGuessBtn.classList.toggle("hidden", open);
  if (open) {
    const chosen = SUSPECTS.find((s) => s.id === state.selectedGuessId);
    confirmText.textContent = `Accuse ${chosen.role} (${chosen.name}) of the murder? You only get one accusation.`;
    cancelGuessBtn.focus();
  }
}

/* ============================ END PRESENTATION-ONLY ============================ */

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function initGameState() {
  state.currentLevel = 1;
  state.transcriptsBySuspect = {};
  state.matchedTopicsBySuspect = {};
  state.fallbackIndexBySuspect = {};
  state.notebookBySuspect = {};
  state.selectedGuessId = null;

  SUSPECTS.forEach((s) => {
    state.transcriptsBySuspect[s.id] = [];
    state.matchedTopicsBySuspect[s.id] = new Set();
    state.fallbackIndexBySuspect[s.id] = 0;
    state.notebookBySuspect[s.id] = [];
  });
}

function getCurrentSuspect() {
  return SUSPECTS.find((s) => s.level === state.currentLevel);
}

function matchSuspectReply(suspect, rawQuestion) {
  const normalized = rawQuestion.toLowerCase();

  // Score each topic by how many keywords appear in the player's question
  let bestTopic = null;
  let bestScore = 0;

  suspect.topics.forEach((topic) => {
    let score = 0;
    topic.keywords.forEach((kw) => {
      if (normalized.includes(kw)) {
        score += kw.length > 4 ? 2 : 1;
      }
    });
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  });

  if (bestTopic && bestScore > 0) {
    state.matchedTopicsBySuspect[suspect.id].add(bestTopic.id);
    return bestTopic;
  }

  // Fallback for general/unexpected questions
  const idx = state.fallbackIndexBySuspect[suspect.id] % suspect.fallbacks.length;
  state.fallbackIndexBySuspect[suspect.id] += 1;
  return suspect.fallbacks[idx];
}

function renderStepper() {
  // Presentational hook: the stylesheet switches layout per phase.
  document.body.dataset.phase = state.phase;

  document.querySelectorAll(".level-pill").forEach((pill) => {
    const lvl = Number(pill.dataset.level);
    pill.classList.remove("active", "done");
    pill.removeAttribute("aria-current");

    if (state.phase === "interrogation") {
      if (lvl < state.currentLevel) {
        pill.classList.add("done");
      } else if (lvl === state.currentLevel) {
        pill.classList.add("active");
        pill.setAttribute("aria-current", "step");
      }
    } else if (state.phase === "accusation" || state.phase === "reveal") {
      pill.classList.add("done");
    }
  });
}

// The line-up: one dossier per suspect (mugshot + their notebook testimony).
// Only shown by the stylesheet in the accusation and reveal phases.
function renderSuspectGallery() {
  suspectsGrid.innerHTML = "";
  suspectsGrid.classList.toggle("has-selection", state.phase === "accusation" && Boolean(state.selectedGuessId));

  SUSPECTS.forEach((suspect) => {
    const card = document.createElement("li");
    card.className = "suspect-card";

    const askedCount = state.transcriptsBySuspect[suspect.id].length;
    const isFinished = askedCount >= MIN_QUESTIONS_PER_LEVEL && suspect.level < state.currentLevel;
    const isCurrent = state.phase === "interrogation" && suspect.level === state.currentLevel;
    const isSelected = state.selectedGuessId === suspect.id;

    if (isCurrent) card.classList.add("current-suspect");
    if (isFinished || (state.phase !== "interrogation" && state.phase !== "welcome")) {
      card.classList.add("questioned");
    }

    if (state.phase === "accusation") {
      card.classList.add("accusable");
      if (isSelected) {
        card.classList.add("selected-guess");
      }
    }

    let statusText = `Waiting (Level ${suspect.level})`;
    if (isCurrent) statusText = "Being Questioned";
    else if (askedCount >= MIN_QUESTIONS_PER_LEVEL) statusText = "Questioned";

    if (state.phase === "accusation") {
      statusText = isSelected ? "Selected as Killer!" : "Click to Accuse";
    } else if (state.phase === "reveal") {
      statusText = suspect.id === TRUE_KILLER_ID ? "TRUE KILLER" : "Innocent";
      card.classList.add(suspect.id === TRUE_KILLER_ID ? "is-killer" : "is-innocent");
      if (suspect.id === TRUE_KILLER_ID) card.classList.add("is-nervous");
    }

    // A real <button> while accusing, so the keyboard can reach it.
    const tag = state.phase === "accusation" ? "button" : "div";
    const attrs = state.phase === "accusation" ? ` type="button" aria-pressed="${isSelected}"` : "";
    const accusedTag =
      state.phase === "reveal" && isSelected ? `<span class="accused-tag">Your accusation</span>` : "";
    const notesHtml = state.notebookBySuspect[suspect.id]
      .map((note) => `<li>${escapeHtml(note)}</li>`)
      .join("");

    card.innerHTML = `
      <${tag} class="mugshot"${attrs}>
        <span class="suspect-level-tag">Lvl ${suspect.level}</span>
        ${accusedTag}
        <span class="suspect-avatar">${portrait(suspect.id)}</span>
        <span class="placard">
          <span class="suspect-title">${suspect.role}</span>
          <span class="suspect-name">${suspect.name}</span>
        </span>
        <span class="suspect-status">${statusText}</span>
      </${tag}>
      <div class="testimony">
        <h4>Testimony</h4>
        <ul>${notesHtml}</ul>
      </div>
    `;

    if (state.phase === "accusation") {
      card.querySelector(".mugshot").addEventListener("click", () => selectSuspectGuess(suspect.id));
    }

    suspectsGrid.appendChild(card);
  });
}

function renderHintChips(suspect) {
  hintRow.innerHTML = `<span class="hint-label">Ask about</span>`;
  const asked = state.transcriptsBySuspect[suspect.id].map((item) => item.q.toLowerCase());
  suspect.hintQuestions.forEach((hintText) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "hint-chip";
    if (asked.includes(hintText.toLowerCase())) chip.classList.add("asked");
    chip.textContent = hintText;
    chip.addEventListener("click", () => {
      questionInput.value = hintText;
      questionInput.focus();
    });
    hintRow.appendChild(chip);
  });
}

function renderTranscript(suspect) {
  const entries = state.transcriptsBySuspect[suspect.id];
  stopTyping();

  if (entries.length === 0) {
    transcriptLog.innerHTML = `
      <div class="msg-system">
        <strong>${suspect.role} (${suspect.name}) awaits your questions.</strong>
        Type any question below (for example about their midnight alibi, motive, witnesses, or clues in the study) and press <strong>Ask</strong>.
      </div>
    `;
    detectiveAside.textContent = `Tip: Ask at least ${MIN_QUESTIONS_PER_LEVEL} questions in this level to unlock the next suspect (you can keep asking more too!).`;
    return;
  }

  const face = portrait(suspect.id);
  transcriptLog.innerHTML = entries
    .map(
      (item) => `
      <div class="transcript-item">
        <div class="msg msg-q"><span class="msg-label">You asked</span><span class="transcript-q">${escapeHtml(item.q)}</span></div>
        <div class="msg msg-a">
          <span class="avatar">${face}</span>
          <div class="bubble"><span class="msg-label">${escapeHtml(suspect.name)}</span><span class="transcript-a">“${escapeHtml(item.a)}”</span></div>
        </div>
        <div class="msg msg-aside"><span class="avatar">${portrait(asideSpeaker(item.aside))}</span><span>${escapeHtml(item.aside)}</span></div>
      </div>
    `
    )
    .join("");

  // The detectives' asides now sit inside the transcript, under each answer.
  detectiveAside.textContent = "";

  if (ui.animateLast) {
    ui.animateLast = false;
    typeLastAnswer();
  }
  transcriptLog.scrollTop = transcriptLog.scrollHeight;
}

function renderInterrogationStage() {
  const suspect = getCurrentSuspect();
  const askedCount = state.transcriptsBySuspect[suspect.id].length;

  stagePortrait.innerHTML = portrait(suspect.id);
  stagePortrait.classList.toggle("is-nervous", ui.mood === "nervous");
  stageNameplate.textContent = suspect.role;
  levelBadge.textContent = `Level ${suspect.level} of ${SUSPECTS.length}`;
  stageSuspectName.textContent = suspect.name;
  stageSuspectBio.textContent = suspect.bio;

  const pips = Array.from(
    { length: MIN_QUESTIONS_PER_LEVEL },
    (_, i) => `<span class="pip${i < askedCount ? " filled" : ""}"></span>`
  ).join("");
  const progressText =
    askedCount > MIN_QUESTIONS_PER_LEVEL
      ? `${askedCount} Questions Asked`
      : `${askedCount} / ${MIN_QUESTIONS_PER_LEVEL} Questions Asked`;
  questionProgress.innerHTML = `<span class="pips" aria-hidden="true">${pips}</span><span>${progressText}</span>`;

  renderHintChips(suspect);
  renderTranscript(suspect);

  const canProceed = askedCount >= MIN_QUESTIONS_PER_LEVEL;
  nextLevelBtn.disabled = !canProceed;
  stageTip.classList.toggle("is-locked", !canProceed);

  const remaining = MIN_QUESTIONS_PER_LEVEL - askedCount;
  const more = `${remaining} more question${remaining === 1 ? "" : "s"}`;

  if (state.currentLevel < SUSPECTS.length) {
    nextLevelBtn.textContent = `Proceed to Level ${state.currentLevel + 1} →`;
    stageTip.textContent = canProceed
      ? "Minimum questions met! Ask more questions or proceed to the next suspect."
      : `Ask at least ${more} to unlock Level ${state.currentLevel + 1}.`;
  } else {
    nextLevelBtn.textContent = "Finish Levels & Make Final Guess →";
    stageTip.textContent = canProceed
      ? "All 5 levels complete! Proceed to make your final accusation."
      : `Ask at least ${more} to unlock the Final Accusation.`;
  }
}

function handleQuestionSubmit(event) {
  event.preventDefault();
  if (state.phase !== "interrogation") return;

  const suspect = getCurrentSuspect();
  const questionText = questionInput.value.trim();
  if (!questionText) {
    // Same rule as before (an empty question is ignored) — now it says why.
    detectiveAside.textContent = "Sherlock clears his throat: “Type a question first, Detective.”";
    questionInput.value = "";
    questionInput.focus();
    return;
  }

  // Prevent accidentally submitting the exact same question twice in a row
  const existing = state.transcriptsBySuspect[suspect.id];
  if (existing.some((item) => item.q.toLowerCase() === questionText.toLowerCase())) {
    detectiveAside.textContent = "Enola reminds you: “You already asked that exact question—try wording a new question!”";
    questionInput.select();
    return;
  }

  const reply = matchSuspectReply(suspect, questionText);
  existing.push({
    q: questionText,
    a: reply.answer,
    aside: reply.aside
  });

  if (!state.notebookBySuspect[suspect.id].includes(reply.note)) {
    state.notebookBySuspect[suspect.id].push(reply.note);
  }

  // Cosmetic: anyone flinches when accused outright (every suspect has an "accuse" topic).
  ui.mood = reply.id === "accuse" ? "nervous" : "neutral";
  ui.animateLast = true;
  srLatest.textContent = `${suspect.name}: ${reply.answer} ${reply.aside}`;

  questionInput.value = "";
  questionInput.focus();

  renderInterrogationStage();
  renderSuspectGallery();
  renderNotebook();
}

function renderNotebook() {
  const suspectsWithNotes = SUSPECTS.filter(
    (s) => state.notebookBySuspect[s.id].length > 0
  );

  const noteCount = suspectsWithNotes.reduce((n, s) => n + state.notebookBySuspect[s.id].length, 0);
  notebookCount.textContent = noteCount;
  notebookCount.hidden = noteCount === 0;

  if (suspectsWithNotes.length === 0) {
    notebookEntries.innerHTML = `
      <div class="notebook-empty">
        No testimonies recorded yet. Type a question for Level 1’s suspect to start gathering clues!
      </div>
    `;
    return;
  }

  notebookEntries.innerHTML = "";
  suspectsWithNotes.forEach((s) => {
    const entry = document.createElement("div");
    entry.className = "notebook-entry";
    const notesHtml = state.notebookBySuspect[s.id]
      .map((note) => {
        const key = `${s.id}|${note}`;
        const isNew = !ui.seenNotes.has(key);
        ui.seenNotes.add(key);
        return `<li${isNew ? ` class="is-new"` : ""}>${escapeHtml(note)}</li>`;
      })
      .join("");

    entry.innerHTML = `
      <h4><span class="avatar">${portrait(s.id)}</span><span>Level ${s.level}: ${s.role} <small>(${s.name})</small></span></h4>
      <ul>${notesHtml}</ul>
    `;
    notebookEntries.appendChild(entry);
  });

  // Keep the newest note in view (measured by hand so the page itself never scrolls).
  const fresh = notebookEntries.querySelector(".is-new");
  if (fresh) {
    const offset = fresh.getBoundingClientRect().top - notebookEntries.getBoundingClientRect().top;
    notebookEntries.scrollTop += offset - notebookEntries.clientHeight / 2;
  }
}

function advanceLevel() {
  if (state.currentLevel < SUSPECTS.length) {
    state.currentLevel += 1;
    questionInput.value = "";
    ui.mood = "neutral";
    renderStepper();
    renderSuspectGallery();
    renderInterrogationStage();
    questionInput.focus();
  } else {
    enterAccusationPhase();
  }
}

function enterAccusationPhase() {
  state.phase = "accusation";
  stopTyping();
  interrogationView.classList.add("hidden");
  accusationView.classList.remove("hidden");
  revealView.classList.add("hidden");

  galleryHint.textContent = "Read each suspect’s testimony, then click one of the 5 suspects to choose the killer!";
  selectedSuspectBanner.textContent = "No suspect selected yet — click one of the 5 suspects above.";
  submitGuessBtn.disabled = true;
  setConfirmOpen(false);
  setNotebookOpen(false);

  renderStepper();
  renderSuspectGallery();

  window.scrollTo(0, 0);
  accusationView.querySelector("h2").focus();
}

function selectSuspectGuess(suspectId) {
  if (state.phase !== "accusation") return;

  state.selectedGuessId = suspectId;
  const chosen = SUSPECTS.find((s) => s.id === suspectId);
  selectedSuspectBanner.textContent = `Your Accusation: ${chosen.role} (${chosen.name})`;
  submitGuessBtn.disabled = false;
  setConfirmOpen(false);

  renderSuspectGallery();
  // The gallery was rebuilt, so hand keyboard focus back to the chosen card.
  suspectsGrid.querySelector(".selected-guess .mugshot").focus();
}

function revealKiller() {
  if (!state.selectedGuessId) return;

  state.phase = "reveal";
  accusationView.classList.add("hidden");
  revealView.classList.remove("hidden");

  const guessedSuspect = SUSPECTS.find((s) => s.id === state.selectedGuessId);
  const killer = SUSPECTS.find((s) => s.id === TRUE_KILLER_ID);
  const isCorrect = state.selectedGuessId === TRUE_KILLER_ID;

  revealVerdict.className = `reveal-verdict ${isCorrect ? "win" : "lose"}`;

  if (isCorrect) {
    verdictTitle.textContent = "Case Solved! Brilliant Deduction, Detective!";
    verdictSubtitle.textContent = `You correctly accused ${killer.role} (${killer.name})! Sherlock and Enola Holmes applaud your sharp interrogation.`;
  } else {
    verdictTitle.textContent = `Case Misjudged — You Accused ${guessedSuspect.role}`;
    verdictSubtitle.textContent = `${guessedSuspect.name} had a proven alibi! The true killer is ${killer.role} (${killer.name}), who slipped up repeatedly in Level 3.`;
  }

  galleryHint.textContent = `Mystery solved! The true killer was ${killer.role} (${killer.name}).`;
  renderStepper();
  renderSuspectGallery();

  // Reveal sequence (visual only): lightning strike, then the killer in the spotlight.
  revealPortrait.innerHTML = portrait(killer.id);
  revealKillerName.textContent = `${killer.role} — ${killer.name}`;
  scene.classList.remove("strike");
  void scene.offsetWidth; // restart the CSS animation
  scene.classList.add("strike");
  window.scrollTo(0, 0);
  verdictTitle.focus();
}

// Event Listeners
startGameBtn.addEventListener("click", () => {
  welcomeOverlay.classList.add("hidden");
  state.phase = "interrogation";
  renderStepper();
  renderSuspectGallery();
  renderInterrogationStage();
  renderNotebook();
  questionInput.focus();
});

questionForm.addEventListener("submit", handleQuestionSubmit);
nextLevelBtn.addEventListener("click", advanceLevel);

// The accusation now has a confirm step: "Make Accusation" asks, "Yes" reveals.
submitGuessBtn.addEventListener("click", () => {
  if (state.selectedGuessId) setConfirmOpen(true);
});
confirmGuessBtn.addEventListener("click", revealKiller);
cancelGuessBtn.addEventListener("click", () => {
  setConfirmOpen(false);
  submitGuessBtn.focus();
});

playAgainBtn.addEventListener("click", () => {
  initGameState();
  state.phase = "welcome";
  ui.mood = "neutral";
  ui.seenNotes.clear();
  scene.classList.remove("strike");

  revealView.classList.add("hidden");
  accusationView.classList.add("hidden");
  interrogationView.classList.remove("hidden");
  welcomeOverlay.classList.remove("hidden");

  questionInput.value = "";
  galleryHint.textContent = "All 5 suspects must be questioned before you can accuse the killer.";

  renderStepper();
  renderSuspectGallery();
  renderInterrogationStage();
  renderNotebook();

  welcomeOverlay.scrollTop = 0;
  startGameBtn.focus();
});

// Presentation-only listeners
transcriptLog.addEventListener("click", stopTyping); // click the transcript to skip the typewriter
notebookToggle.addEventListener("click", () => setNotebookOpen(!notebook.classList.contains("open")));
notebookClose.addEventListener("click", () => {
  setNotebookOpen(false);
  notebookToggle.focus();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setNotebookOpen(false);
});

// Boot initial state
initGameState();
hydratePortraits();
renderStepper();
renderSuspectGallery();
renderNotebook();
startGameBtn.focus({ preventScroll: true });
