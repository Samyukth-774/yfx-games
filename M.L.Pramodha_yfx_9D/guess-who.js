/* ==========================================================================
   BLACKWOOD MANOR MYSTERY — FREE-TEXT INTERROGATION ENGINE
   Levels:
     1: The Maid    (Innocent - proven alibi)
     2: The Brother (Innocent - proven alibi)
     3: The Wife    (GUILTY - gives blunder answers; revealed only after Level 5 + guess)
     4: The Cook    (Innocent - proven alibi)
     5: The Mom     (Innocent - proven alibi)
   ========================================================================== */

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
    avatarSvg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Maid">
        <path d="M18 96 C22 72, 78 72, 82 96 Z" fill="#2c3347" />
        <path d="M36 74 L50 92 L64 74 Z" fill="#f5ebd6" />
        <circle cx="50" cy="46" r="18" fill="#f5d2b5" />
        <path d="M32 42 Q50 20 68 42 Q58 34 50 36 Q42 34 32 42 Z" fill="#3a2618" />
        <path d="M35 28 Q50 18 65 28 L61 21 Q50 14 39 21 Z" fill="#fffaf0" stroke="#d4af37" stroke-width="1" />
        <circle cx="43" cy="46" r="2.2" fill="#241b15" />
        <circle cx="57" cy="46" r="2.2" fill="#241b15" />
        <path d="M44 56 Q50 60 56 56" fill="none" stroke="#8c4a46" stroke-width="1.6" stroke-linecap="round" />
      </svg>
    `,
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
    avatarSvg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Brother">
        <path d="M16 96 C20 72, 80 72, 84 96 Z" fill="#2f3f3a" />
        <path d="M40 73 L50 90 L60 73 Z" fill="#d4af37" />
        <circle cx="50" cy="46" r="18" fill="#eec6a3" />
        <path d="M32 40 Q38 22 50 24 Q62 22 68 40 Q56 32 44 33 Z" fill="#4b3221" />
        <circle cx="43" cy="46" r="2.2" fill="#1d2433" />
        <circle cx="57" cy="46" r="2.2" fill="#1d2433" />
        <path d="M43 56 Q50 58 57 56" fill="none" stroke="#633c29" stroke-width="1.8" />
        <path d="M44 59 Q50 63 56 59" fill="none" stroke="#4b3221" stroke-width="2" />
      </svg>
    `,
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
    avatarSvg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Wife">
        <path d="M18 96 C22 72, 78 72, 82 96 Z" fill="#6f1928" />
        <path d="M36 77 Q50 86 64 77" fill="none" stroke="#fff6e1" stroke-width="2.6" stroke-dasharray="2 4" />
        <circle cx="50" cy="46" r="18" fill="#f7d7be" />
        <path d="M30 46 Q32 20 50 22 Q68 20 70 46 Q62 34 50 36 Q38 34 30 46 Z" fill="#1f1924" />
        <circle cx="43" cy="46" r="2.2" fill="#241b15" />
        <circle cx="57" cy="46" r="2.2" fill="#241b15" />
        <path d="M44 56 Q50 59 56 56" fill="none" stroke="#9b2235" stroke-width="2" stroke-linecap="round" />
      </svg>
    `,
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
    avatarSvg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Cook">
        <path d="M18 96 C22 72, 78 72, 82 96 Z" fill="#f2ece1" />
        <path d="M43 74 L50 86 L57 74 Z" fill="#8f1d2c" />
        <circle cx="50" cy="48" r="17" fill="#f1c5a2" />
        <path d="M33 34 C28 18, 42 12, 50 15 C58 12, 72 18, 67 34 Z" fill="#ffffff" stroke="#d4af37" stroke-width="1" />
        <rect x="34" y="31" width="32" height="7" rx="2" fill="#f5ebd6" />
        <circle cx="43" cy="47" r="2.2" fill="#241b15" />
        <circle cx="57" cy="47" r="2.2" fill="#241b15" />
        <path d="M38 56 Q44 53 50 56 Q56 53 62 56" fill="none" stroke="#3a2618" stroke-width="2.4" stroke-linecap="round" />
      </svg>
    `,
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
    avatarSvg: `
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The Mom">
        <path d="M18 96 C22 72, 78 72, 82 96 Z" fill="#463252" />
        <circle cx="50" cy="78" r="5" fill="#d4af37" />
        <circle cx="50" cy="46" r="18" fill="#f3d2b9" />
        <path d="M31 44 Q34 20 50 20 Q66 20 69 44 Q59 35 50 36 Q41 35 31 44 Z" fill="#d9dce3" />
        <circle cx="50" cy="18" r="7" fill="#c7cbd4" />
        <circle cx="43" cy="47" r="2.2" fill="#2a2d3a" />
        <circle cx="57" cy="47" r="2.2" fill="#2a2d3a" />
        <path d="M45 57 Q50 60 55 57" fill="none" stroke="#8a5450" stroke-width="1.6" stroke-linecap="round" />
      </svg>
    `,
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
const levelBadge = document.getElementById("level-badge");
const stageSuspectName = document.getElementById("stage-suspect-name");
const stageSuspectBio = document.getElementById("stage-suspect-bio");
const questionProgress = document.getElementById("question-progress");

const questionForm = document.getElementById("question-form");
const questionInput = document.getElementById("question-input");
const hintRow = document.getElementById("hint-row");
const dialogueSpeaker = document.getElementById("dialogue-speaker");
const transcriptLog = document.getElementById("transcript-log");
const detectiveAside = document.getElementById("detective-aside");
const stageTip = document.getElementById("stage-tip");
const nextLevelBtn = document.getElementById("next-level-btn");

const notebookEntries = document.getElementById("notebook-entries");
const selectedSuspectBanner = document.getElementById("selected-suspect-banner");
const submitGuessBtn = document.getElementById("submit-guess-btn");

const revealVerdict = document.getElementById("reveal-verdict");
const verdictTitle = document.getElementById("verdict-title");
const verdictSubtitle = document.getElementById("verdict-subtitle");
const playAgainBtn = document.getElementById("play-again-btn");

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
  document.querySelectorAll(".level-pill").forEach((pill) => {
    const lvl = Number(pill.dataset.level);
    pill.classList.remove("active", "done");

    if (state.phase === "interrogation") {
      if (lvl < state.currentLevel) {
        pill.classList.add("done");
      } else if (lvl === state.currentLevel) {
        pill.classList.add("active");
      }
    } else if (state.phase === "accusation" || state.phase === "reveal") {
      pill.classList.add("done");
    }
  });
}

function renderSuspectGallery() {
  suspectsGrid.innerHTML = "";

  SUSPECTS.forEach((suspect) => {
    const card = document.createElement("div");
    card.className = "suspect-card";

    const askedCount = state.transcriptsBySuspect[suspect.id].length;
    const isFinished = askedCount >= MIN_QUESTIONS_PER_LEVEL && suspect.level < state.currentLevel;
    const isCurrent = state.phase === "interrogation" && suspect.level === state.currentLevel;

    if (isCurrent) card.classList.add("current-suspect");
    if (isFinished || (state.phase !== "interrogation" && state.phase !== "welcome")) {
      card.classList.add("questioned");
    }

    if (state.phase === "accusation") {
      card.classList.add("accusable");
      if (state.selectedGuessId === suspect.id) {
        card.classList.add("selected-guess");
      }
      card.addEventListener("click", () => selectSuspectGuess(suspect.id));
    }

    let statusText = `Waiting (Level ${suspect.level})`;
    if (isCurrent) statusText = "Being Questioned";
    else if (askedCount >= MIN_QUESTIONS_PER_LEVEL) statusText = "Alibi Logged";

    if (state.phase === "accusation") {
      statusText = state.selectedGuessId === suspect.id ? "Selected as Killer!" : "Click to Accuse";
    } else if (state.phase === "reveal") {
      statusText = suspect.id === TRUE_KILLER_ID ? "TRUE KILLER" : "Innocent";
    }

    card.innerHTML = `
      <span class="suspect-level-tag">Lvl ${suspect.level}</span>
      <div class="suspect-avatar">${suspect.avatarSvg}</div>
      <h3 class="suspect-title">${suspect.role}</h3>
      <div class="suspect-name">${suspect.name}</div>
      <div class="suspect-status">${statusText}</div>
    `;

    suspectsGrid.appendChild(card);
  });
}

function renderHintChips(suspect) {
  hintRow.innerHTML = `<span class="hint-label">Need inspiration? Click to fill input:</span>`;
  suspect.hintQuestions.forEach((hintText) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "hint-chip";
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

  if (entries.length === 0) {
    dialogueSpeaker.textContent = `${suspect.role} (${suspect.name}) awaits your questions`;
    transcriptLog.innerHTML = `
      <p class="dialogue-text">
        Type any question above (for example about their midnight alibi, motive, witnesses, or clues in the study) and press <strong>Ask Suspect</strong>.
      </p>
    `;
    detectiveAside.textContent = `Tip: Ask at least ${MIN_QUESTIONS_PER_LEVEL} questions in this level to unlock the next suspect (you can keep asking more too!).`;
    return;
  }

  dialogueSpeaker.textContent = `Interrogation Log — ${suspect.role} (${suspect.name})`;
  transcriptLog.innerHTML = entries
    .map(
      (item) => `
      <div class="transcript-item">
        <div class="transcript-q">You asked: “${escapeHtml(item.q)}”</div>
        <div class="transcript-a">${escapeHtml(suspect.name)}: “${escapeHtml(item.a)}”</div>
      </div>
    `
    )
    .join("");

  transcriptLog.scrollTop = transcriptLog.scrollHeight;
  detectiveAside.textContent = entries[entries.length - 1].aside;
}

function renderInterrogationStage() {
  const suspect = getCurrentSuspect();
  const askedCount = state.transcriptsBySuspect[suspect.id].length;

  stagePortrait.innerHTML = suspect.avatarSvg;
  levelBadge.textContent = `Level ${suspect.level} of ${SUSPECTS.length}`;
  stageSuspectName.textContent = `${suspect.role} — ${suspect.name}`;
  stageSuspectBio.textContent = suspect.bio;
  questionProgress.textContent = `${askedCount} / ${MIN_QUESTIONS_PER_LEVEL} Questions Asked`;

  renderHintChips(suspect);
  renderTranscript(suspect);

  const canProceed = askedCount >= MIN_QUESTIONS_PER_LEVEL;
  nextLevelBtn.disabled = !canProceed;

  if (state.currentLevel < SUSPECTS.length) {
    nextLevelBtn.textContent = `Proceed to Level ${state.currentLevel + 1} →`;
    stageTip.textContent = canProceed
      ? "Minimum questions met! Ask more questions or proceed to the next suspect."
      : `Ask at least ${MIN_QUESTIONS_PER_LEVEL - askedCount} more question(s) to unlock Level ${state.currentLevel + 1}.`;
  } else {
    nextLevelBtn.textContent = "Finish Levels & Make Final Guess →";
    stageTip.textContent = canProceed
      ? "All 5 levels complete! Proceed to make your final accusation."
      : `Ask at least ${MIN_QUESTIONS_PER_LEVEL - askedCount} more question(s) to unlock the Final Accusation.`;
  }
}

function handleQuestionSubmit(event) {
  event.preventDefault();
  if (state.phase !== "interrogation") return;

  const suspect = getCurrentSuspect();
  const questionText = questionInput.value.trim();
  if (!questionText) return;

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
      .map((note) => `<li>${escapeHtml(note)}</li>`)
      .join("");

    entry.innerHTML = `
      <h4>Level ${s.level}: ${s.role} (${s.name})</h4>
      <ul>${notesHtml}</ul>
    `;
    notebookEntries.appendChild(entry);
  });
}

function advanceLevel() {
  if (state.currentLevel < SUSPECTS.length) {
    state.currentLevel += 1;
    questionInput.value = "";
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
  interrogationView.classList.add("hidden");
  accusationView.classList.remove("hidden");
  revealView.classList.add("hidden");

  galleryHint.textContent = "Click one of the 5 suspect cards below to choose your suspect!";
  selectedSuspectBanner.textContent = "No suspect selected yet — click one of the 5 suspect cards above.";
  submitGuessBtn.disabled = true;

  renderStepper();
  renderSuspectGallery();
}

function selectSuspectGuess(suspectId) {
  if (state.phase !== "accusation") return;

  state.selectedGuessId = suspectId;
  const chosen = SUSPECTS.find((s) => s.id === suspectId);
  selectedSuspectBanner.textContent = `Your Accusation: ${chosen.role} (${chosen.name})`;
  submitGuessBtn.disabled = false;

  renderSuspectGallery();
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

  galleryHint.textContent = "Mystery solved! The true killer was The Wife (Evelyn Blackwood).";
  renderStepper();
  renderSuspectGallery();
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
submitGuessBtn.addEventListener("click", revealKiller);

playAgainBtn.addEventListener("click", () => {
  initGameState();
  state.phase = "welcome";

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
});

// Boot initial state
initGameState();
renderStepper();
renderSuspectGallery();
renderNotebook();
