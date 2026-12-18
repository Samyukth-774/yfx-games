(() => {
  'use strict';

  // =========================================================================
  // 10 COLOURFUL LEVELS (3 curated words per level, 5 progressive hints each)
  // =========================================================================
  const LEVELS = [
    {
      level: 1,
      theme: '🌞 Sunny Meadow',
      accent: '#ffbe0b',
      accent2: '#ff006e',
      glow: 'rgba(255, 190, 11, 0.42)',
      words: [
        {
          word: 'STAR',
          category: 'Sky & Space',
          hints: [
            'It shines brightly in the night sky.',
            'You might make a wish upon a shooting one.',
            'Often drawn with five pointy corners.',
            'Starts with S and rhymes with "car".',
            '4 letters: Starts with S, ends with R, and has one vowel (A).'
          ]
        },
        {
          word: 'CAKE',
          category: 'Sweet Treats',
          hints: [
            'A sweet baked dessert often topped with frosting.',
            'People put candles on it for birthdays.',
            'Starts with C and ends with silent E.',
            'Rhymes with "bake" and "lake".',
            '4 letters: C, A, K, and E!'
          ]
        },
        {
          word: 'FROG',
          category: 'Animals',
          hints: [
            'A small green amphibian that loves ponds.',
            'It catches flies with a sticky tongue and hops.',
            'Famous for saying "ribbit!" on lily pads.',
            'Starts with F and rhymes with "log".',
            'Has only 1 vowel (O) in the third spot.'
          ]
        }
      ]
    },
    {
      level: 2,
      theme: '🍓 Berry Splash',
      accent: '#ff4d8d',
      accent2: '#ff9f1c',
      glow: 'rgba(255, 77, 141, 0.42)',
      words: [
        {
          word: 'MANGO',
          category: 'Tropical Fruit',
          hints: [
            'A juicy tropical fruit with bright orange-yellow flesh.',
            'Has a large flat pit right in the middle.',
            'Often blended into smoothies and lassi.',
            'Starts with M and ends with O.',
            'Contains the 3-letter word "MAN" at the start.'
          ]
        },
        {
          word: 'CLOUD',
          category: 'Weather',
          hints: [
            'Fluffy white shapes floating high in the sky.',
            'Raindrops fall from dark grey ones.',
            'Also a tech word for storing files online!',
            'Starts with CL and rhymes with "loud".',
            'Contains vowels O and U right next to each other.'
          ]
        },
        {
          word: 'SMILE',
          category: 'Emotions',
          hints: [
            'Something happy you show on your face.',
            'Cheese! Photographers ask you to do this.',
            'Starts with S and ends with E.',
            'Remove the first letter and you get "mile".',
            'Contains vowels I and E.'
          ]
        }
      ]
    },
    {
      level: 3,
      theme: '🌴 Tropical Lagoon',
      accent: '#06d6a0',
      accent2: '#4cc9f0',
      glow: 'rgba(6, 214, 160, 0.42)',
      words: [
        {
          word: 'OCEAN',
          category: 'Nature',
          hints: [
            'A vast body of salty water covering most of Earth.',
            'Whales, sharks, and coral reefs live here.',
            'Pacific and Atlantic are two famous ones.',
            'Starts with O and ends with N.',
            'Has 3 vowels: O, E, and A.'
          ]
        },
        {
          word: 'MUSIC',
          category: 'Arts & Sound',
          hints: [
            'Rhythm, melody, and harmony you love to listen to.',
            'Played on instruments or sung with a voice.',
            'Pop, jazz, rock, and classical are genres of it.',
            'Starts with M and ends with C.',
            'Contains two vowels: U and I.'
          ]
        },
        {
          word: 'SPARK',
          category: 'Light & Energy',
          hints: [
            'A tiny bright flash of fire or electricity.',
            'A single one can light up a campfire.',
            'Starts with SP and rhymes with "park".',
            'Ends with the letters R and K.',
            'Contains only one vowel: A.'
          ]
        }
      ]
    },
    {
      level: 4,
      theme: '🚀 Cosmic Orbit',
      accent: '#4cc9f0',
      accent2: '#7209b7',
      glow: 'rgba(76, 201, 240, 0.42)',
      words: [
        {
          word: 'PLANET',
          category: 'Space',
          hints: [
            'A large round world that orbits a star.',
            'Mars, Jupiter, and Earth are examples.',
            'Starts with PL and ends with T.',
            'Contains the word "PLAN" at the beginning.',
            'Has two vowels: A and E.'
          ]
        },
        {
          word: 'JUNGLE',
          category: 'Habitats',
          hints: [
            'A dense, lush tropical forest full of wildlife.',
            'Monkeys, toucans, and tigers roam inside it.',
            'Starts with J and ends with LE.',
            'Has 2 vowels: U and E.',
            '6 letters: J _ N G L E.'
          ]
        },
        {
          word: 'GUITAR',
          category: 'Instruments',
          hints: [
            'A popular musical instrument with six strings.',
            'You strum or pluck it to play chords.',
            'Can be acoustic or electric.',
            'Starts with G and ends with R.',
            'Has 3 vowels: U, I, and A.'
          ]
        }
      ]
    },
    {
      level: 5,
      theme: '🔮 Crystal Indigo',
      accent: '#7b2cbf',
      accent2: '#f72585',
      glow: 'rgba(123, 44, 191, 0.45)',
      words: [
        {
          word: 'CASTLE',
          category: 'Fairytale & History',
          hints: [
            'A grand stone fortress with tall towers and a moat.',
            'Kings, queens, and knights lived inside.',
            'Has a silent T right in the middle!',
            'Starts with C and ends with LE.',
            'Contains vowels A and E.'
          ]
        },
        {
          word: 'ORANGE',
          category: 'Colours & Fruit',
          hints: [
            'Both a vibrant citrus fruit and a warm colour.',
            'Made by mixing red and yellow paint.',
            'Famous for having almost no exact English rhyme.',
            'Starts with O and ends with GE.',
            'Has 3 vowels: O, A, and E.'
          ]
        },
        {
          word: 'BRIGHT',
          category: 'Light & Colour',
          hints: [
            'Giving off lots of vivid light or cheerful colour.',
            'Also describes someone super clever!',
            'Starts with BR and rhymes with "light".',
            'Contains a silent GH near the end.',
            'Has only 1 vowel: I.'
          ]
        }
      ]
    },
    {
      level: 6,
      theme: '🌈 Rainbow Prism',
      accent: '#f72585',
      accent2: '#4cc9f0',
      glow: 'rgba(247, 37, 133, 0.45)',
      words: [
        {
          word: 'RAINBOW',
          category: 'Sky & Colours',
          hints: [
            'A colourful arc that appears across the sky after rain.',
            'Famous for seven bands from red to violet.',
            'Built from two smaller words: RAIN + BOW.',
            'Starts with R and ends with W.',
            'Contains 3 vowels: A, I, and O.'
          ]
        },
        {
          word: 'DOLPHIN',
          category: 'Ocean Life',
          hints: [
            'A playful, super-smart ocean mammal that leaps over waves.',
            'Uses clicks and whistles to talk underwater.',
            'Has "PH" making an F sound in the middle.',
            'Starts with D and ends with N.',
            'Contains two vowels: O and I.'
          ]
        },
        {
          word: 'BALLOON',
          category: 'Party & Sky',
          hints: [
            'A stretchy colourful sac filled with air or helium.',
            'Floats up at birthday parties—watch out for pins!',
            'Contains TWO sets of double letters (LL and OO).',
            'Starts with B and ends with N.',
            'First 4 letters spell "BALL".'
          ]
        }
      ]
    },
    {
      level: 7,
      theme: '🌋 Sunset Canyon',
      accent: '#fb5607',
      accent2: '#ffbe0b',
      glow: 'rgba(251, 86, 7, 0.45)',
      words: [
        {
          word: 'VOLCANO',
          category: 'Earth & Geology',
          hints: [
            'A mountain that can erupt with hot glowing lava.',
            'Ash and steam rise from its crater.',
            'Starts with V and ends with O.',
            'Has 3 vowels: O, A, and another O.',
            '7 letters: V _ L C A N _.'
          ]
        },
        {
          word: 'DIAMOND',
          category: 'Gems & Treasures',
          hints: [
            'A sparkling clear gemstone—the hardest natural mineral.',
            'Also the shape of a baseball field or playing-card suit.',
            'Starts with D and ends with D!',
            'Contains vowels I, A, and O.',
            'Ends with "MOND".'
          ]
        },
        {
          word: 'FEATHER',
          category: 'Birds & Nature',
          hints: [
            'Light, soft plumage covering a bird’s wings.',
            'Used inside cosy pillows and old-fashioned quill pens.',
            'Starts with F and ends with ER.',
            'Contains the word "EAT" hidden inside it.',
            'Has 3 vowels: E, A, and E.'
          ]
        }
      ]
    },
    {
      level: 8,
      theme: '💎 Emerald Spark',
      accent: '#00f5d4',
      accent2: '#00bbf9',
      glow: 'rgba(0, 245, 212, 0.42)',
      words: [
        {
          word: 'TREASURE',
          category: 'Adventure',
          hints: [
            'A chest overflowing with gold coins and jewels.',
            'Pirates bury it and mark the spot with an X.',
            'Starts with TR and ends with E.',
            'Contains the word "SURE" at the end.',
            'Has 4 vowels: E, A, U, and E.'
          ]
        },
        {
          word: 'SUNSHINE',
          category: 'Weather & Joy',
          hints: [
            'Warm golden rays beaming down on a clear day.',
            'Two happy words joined together: SUN + SHINE.',
            'Starts with S and ends with E.',
            'Letter S appears twice, and N appears twice.',
            'Contains vowels U, I, and E.'
          ]
        },
        {
          word: 'FIREWORK',
          category: 'Celebrations',
          hints: [
            'Explodes into colourful sparkles in the night sky.',
            'Launched on New Year’s Eve and big festivals.',
            'Made of two words: FIRE + WORK.',
            'Starts with F and ends with K.',
            'Contains 3 vowels: I, E, and O.'
          ]
        }
      ]
    },
    {
      level: 9,
      theme: '🦋 Neon Blossom',
      accent: '#ff4ecd',
      accent2: '#ffd166',
      glow: 'rgba(255, 78, 205, 0.45)',
      words: [
        {
          word: 'BUTTERFLY',
          category: 'Insects',
          hints: [
            'A colourful winged insect that starts life as a caterpillar.',
            'Loves sipping nectar from bright garden flowers.',
            'Compound word: BUTTER + FLY.',
            'Has double T in the middle.',
            '9 letters: Starts with B and ends with Y.'
          ]
        },
        {
          word: 'STARLIGHT',
          category: 'Night Sky',
          hints: [
            'The gentle twinkling glow coming from distant suns.',
            'Two words joined together: STAR + LIGHT.',
            'Starts with S and ends with T.',
            'Contains a silent GH near the end.',
            'Has 2 vowels: A and I.'
          ]
        },
        {
          word: 'ADVENTURE',
          category: 'Journey',
          hints: [
            'An exciting, daring journey full of surprises.',
            'Exploring a mysterious island is a great one!',
            'Starts with AD and ends with E.',
            'Contains the word "VENT" in the middle.',
            'Has 4 vowels: A, E, U, and E.'
          ]
        }
      ]
    },
    {
      level: 10,
      theme: '🌌 Cosmic Aurora Finale',
      accent: '#00f5d4',
      accent2: '#ff007f',
      glow: 'rgba(0, 245, 212, 0.48)',
      words: [
        {
          word: 'CHAMELEON',
          category: 'Amazing Reptiles',
          hints: [
            'A lizard famous for changing its skin to bright colours.',
            'Its two eyes can look in different directions at once!',
            'Starts with CH (sounding like K) and ends with N.',
            'Contains the name "LEON" at the end.',
            'Has 4 vowels: A, E, E, and O.'
          ]
        },
        {
          word: 'WATERFALL',
          category: 'Wonders of Nature',
          hints: [
            'A dramatic cascade where a river plunges over a cliff.',
            'Niagara and Victoria are famous ones.',
            'Compound word: WATER + FALL.',
            'Ends with double L.',
            '9 letters: Starts with W and contains three A/E vowels.'
          ]
        },
        {
          word: 'DRAGONFLY',
          category: 'Insects & Wings',
          hints: [
            'A shimmering, fast-flying pond insect with four clear wings.',
            'Compound word combining a mythical beast and a tiny flyer.',
            'Starts with DR and ends with FLY.',
            'Has 2 vowels: A and O (plus Y at the end).',
            '9 letters: D R A G O N _ _ _.'
          ]
        }
      ]
    }
  ];

  // Extra-colourful gradients for tiles, keys, and hint cards
  const TILE_GRADIENTS = [
    'linear-gradient(135deg, #ff758c, #ff7eb3)',
    'linear-gradient(135deg, #ffd166, #ff9f1c)',
    'linear-gradient(135deg, #06d6a0, #72efdd)',
    'linear-gradient(135deg, #4cc9f0, #4895ef)',
    'linear-gradient(135deg, #c77dff, #9b5de5)',
    'linear-gradient(135deg, #ffbe0b, #fb5607)'
  ];

  const KEY_GRADIENTS = [
    'linear-gradient(145deg, #ff8fab, #ff4d8d)',
    'linear-gradient(145deg, #ffd166, #ff9f1c)',
    'linear-gradient(145deg, #64dfdf, #06d6a0)',
    'linear-gradient(145deg, #72efdd, #4cc9f0)',
    'linear-gradient(145deg, #d8bbff, #9b5de5)'
  ];

  const HINT_COLORS = [
    '#ffd166',
    '#ff758c',
    '#06d6a0',
    '#4cc9f0',
    '#c77dff',
    '#ff9f1c'
  ];

  const KEYBOARD_ROWS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
  ];

  const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

  // =========================================================================
  // GAME STATE
  // =========================================================================
  const state = {
    playerCount: 1,
    soundEnabled: true,
    players: [
      { name: 'Player 1', score: 0, wins: 0 },
      { name: 'Player 2', score: 0, wins: 0 }
    ],
    activePlayerIdx: 0,
    currentLevelIdx: 0,
    levelDeck: [],
    currentEntry: null,
    secretWord: '',
    guessedLetters: new Set(),
    wrongGuesses: 0,
    hintsShown: [],
    dynamicHintCursor: 0,
    roundStatus: 'idle', // 'idle' | 'playing' | 'solved' | 'given-up'
    levelResults: []
  };

  // =========================================================================
  // DOM ELEMENTS
  // =========================================================================
  const els = {
    setupScreen: document.getElementById('setup-screen'),
    gameScreen: document.getElementById('game-screen'),
    summaryScreen: document.getElementById('summary-screen'),
    soundToggle: document.getElementById('sound-toggle'),
    homeBtn: document.getElementById('home-btn'),

    modeCards: document.querySelectorAll('.mode-card'),
    p1NameInput: document.getElementById('p1-name-input'),
    p2NameInput: document.getElementById('p2-name-input'),
    p2NameGroup: document.getElementById('p2-name-group'),
    startGameBtn: document.getElementById('start-game-btn'),

    levelTrack: document.getElementById('level-track'),
    p1Card: document.getElementById('p1-card'),
    p2Card: document.getElementById('p2-card'),
    p1DisplayName: document.getElementById('p1-display-name'),
    p2DisplayName: document.getElementById('p2-display-name'),
    p1TurnPill: document.getElementById('p1-turn-pill'),
    p2TurnPill: document.getElementById('p2-turn-pill'),
    p1Score: document.getElementById('p1-score'),
    p2Score: document.getElementById('p2-score'),
    p1Wins: document.getElementById('p1-wins'),
    p2Wins: document.getElementById('p2-wins'),

    gameBoard: document.querySelector('.game-board'),
    levelBadge: document.getElementById('level-badge'),
    levelTheme: document.getElementById('level-theme'),
    categoryPill: document.getElementById('category-pill'),
    wrongCountPill: document.getElementById('wrong-count-pill'),
    giveUpBtn: document.getElementById('give-up-btn'),

    wordSlots: document.getElementById('word-slots'),
    feedbackBanner: document.getElementById('feedback-banner'),
    roundResultPanel: document.getElementById('round-result-panel'),
    roundResultEmoji: document.getElementById('round-result-emoji'),
    roundResultTitle: document.getElementById('round-result-title'),
    roundResultDesc: document.getElementById('round-result-desc'),
    nextLevelBtn: document.getElementById('next-level-btn'),

    hintCounter: document.getElementById('hint-counter'),
    hintsList: document.getElementById('hints-list'),
    keyboard: document.getElementById('keyboard'),

    summaryTrophy: document.getElementById('summary-trophy'),
    summaryTitle: document.getElementById('summary-title'),
    summarySubtitle: document.getElementById('summary-subtitle'),
    summaryScores: document.getElementById('summary-scores'),
    summaryRecap: document.getElementById('summary-recap'),
    playAgainBtn: document.getElementById('play-again-btn'),
    changeSetupBtn: document.getElementById('change-setup-btn'),

    confettiCanvas: document.getElementById('confetti-canvas')
  };

  // =========================================================================
  // PLAYFUL WEB AUDIO SYNTH (ZERO EXTERNAL ASSETS)
  // =========================================================================
  let audioCtx = null;

  function getAudioCtx() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.12, type = 'sine', delay = 0, gainVal = 0.14) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function sfxHit() {
    playTone(523.25, 0.1, 'triangle', 0, 0.15);
    playTone(659.25, 0.14, 'triangle', 0.06, 0.15);
  }

  function sfxMiss() {
    playTone(260, 0.13, 'sawtooth', 0, 0.08);
    playTone(392, 0.16, 'sine', 0.09, 0.1); // hint chime
  }

  function sfxGiveUp() {
    playTone(392, 0.14, 'triangle', 0, 0.12);
    playTone(311, 0.16, 'triangle', 0.1, 0.12);
    playTone(246, 0.24, 'triangle', 0.2, 0.12);
  }

  function sfxWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      playTone(f, 0.18, 'triangle', i * 0.07, 0.15);
    });
  }

  // =========================================================================
  // COLOURFUL CONFETTI ENGINE
  // =========================================================================
  const confetti = {
    particles: [],
    rafId: null
  };

  function launchConfetti(count = 95) {
    const canvas = els.confettiCanvas;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#ff3e8a', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5', '#ff9f1c', '#ffffff'];
    for (let i = 0; i < count; i++) {
      confetti.particles.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 140,
        w: 7 + Math.random() * 8,
        h: 5 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 6,
        vy: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        color: colors[i % colors.length],
        life: 1
      });
    }

    if (!confetti.rafId) {
      const tick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confetti.particles = confetti.particles.filter((p) => p.y < canvas.height + 30 && p.life > 0.05);
        for (const p of confetti.particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.08;
          p.rot += p.vRot;
          p.life -= 0.004;

          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
        if (confetti.particles.length > 0) {
          confetti.rafId = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          confetti.rafId = null;
        }
      };
      confetti.rafId = requestAnimationFrame(tick);
    }
  }

  // =========================================================================
  // INITIALIZATION & NAVIGATION
  // =========================================================================
  function showScreen(name) {
    els.setupScreen.classList.toggle('hidden', name !== 'setup');
    els.gameScreen.classList.toggle('hidden', name !== 'game');
    els.summaryScreen.classList.toggle('hidden', name !== 'summary');
    els.homeBtn.classList.toggle('hidden', name === 'setup');
  }

  function setPlayerMode(count) {
    state.playerCount = count;
    els.modeCards.forEach((btn) => {
      const active = Number(btn.dataset.players) === count;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });
    els.p2NameGroup.classList.toggle('hidden', count === 1);
  }

  function buildKeyboard() {
    els.keyboard.innerHTML = '';
    KEYBOARD_ROWS.forEach((row, rIdx) => {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'kbd-row';
      row.forEach((letter, cIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'key-btn';
        btn.textContent = letter;
        btn.dataset.letter = letter;
        btn.style.setProperty('--key-bg', KEY_GRADIENTS[(rIdx * 3 + cIdx) % KEY_GRADIENTS.length]);
        btn.addEventListener('click', () => handleLetterGuess(letter));
        rowDiv.appendChild(btn);
      });
      els.keyboard.appendChild(rowDiv);
    });
  }

  function buildLevelDeck() {
    return LEVELS.map((lvl) => {
      const picked = lvl.words[Math.floor(Math.random() * lvl.words.length)];
      return {
        level: lvl.level,
        theme: lvl.theme,
        accent: lvl.accent,
        accent2: lvl.accent2,
        glow: lvl.glow,
        ...picked
      };
    });
  }

  function startNewGame() {
    const p1 = (els.p1NameInput.value || '').trim() || 'Player 1';
    const p2 = (els.p2NameInput.value || '').trim() || 'Player 2';

    state.players = [
      { name: p1, score: 0, wins: 0 },
      { name: p2, score: 0, wins: 0 }
    ];
    state.levelDeck = buildLevelDeck();
    state.currentLevelIdx = 0;
    state.levelResults = [];

    els.p1DisplayName.textContent = p1;
    els.p2DisplayName.textContent = p2;
    els.p2Card.classList.toggle('hidden', state.playerCount === 1);

    showScreen('game');
    loadLevel(0);
  }

  // =========================================================================
  // LEVEL LIFECYCLE
  // =========================================================================
  function loadLevel(idx) {
    state.currentLevelIdx = idx;
    state.currentEntry = state.levelDeck[idx];
    state.secretWord = state.currentEntry.word.toUpperCase();
    state.guessedLetters = new Set();
    state.wrongGuesses = 0;
    state.dynamicHintCursor = 0;
    state.roundStatus = 'playing';

    // Alternate starting player per level in 2-player mode
    state.activePlayerIdx = state.playerCount === 2 ? idx % 2 : 0;

    // Apply level-specific vibrant palette
    document.documentElement.style.setProperty('--level-accent', state.currentEntry.accent);
    document.documentElement.style.setProperty('--level-accent-2', state.currentEntry.accent2);
    document.documentElement.style.setProperty('--level-glow', state.currentEntry.glow);

    // Header & Pills
    els.levelBadge.textContent = `Level ${state.currentEntry.level} / ${LEVELS.length}`;
    els.levelTheme.textContent = state.currentEntry.theme;
    els.categoryPill.textContent = `Category: ${state.currentEntry.category}`;
    els.wrongCountPill.textContent = 'Wrong Guesses: 0';
    els.giveUpBtn.disabled = false;

    // Hide result banner
    els.roundResultPanel.classList.add('hidden');
    els.roundResultPanel.classList.remove('is-giveup');

    // Reset feedback
    const starterName = state.players[state.activePlayerIdx].name;
    setFeedback(
      state.playerCount === 2
        ? `🎯 ${starterName} starts Level ${state.currentEntry.level}! Pick a letter or press Backspace to give up.`
        : `🎯 Level ${state.currentEntry.level} started! Guess a letter (A–Z) or press Backspace to give up.`,
      ''
    );

    // Reset starter hint
    state.hintsShown = [
      {
        label: 'Starter Clue',
        text: `Category is "${state.currentEntry.category}" • ${state.secretWord.length} letters long.`
      }
    ];

    buildKeyboard();
    renderLevelTrack();
    renderWordSlots(false);
    renderHints();
    renderScoreboard();
  }

  function renderLevelTrack() {
    els.levelTrack.innerHTML = '';
    for (let i = 0; i < LEVELS.length; i++) {
      const node = document.createElement('div');
      node.className = 'level-node';
      const result = state.levelResults[i];
      let statusIcon = '•';

      if (i === state.currentLevelIdx && state.roundStatus === 'playing') {
        node.classList.add('current');
        statusIcon = '★';
      } else if (result) {
        if (result.status === 'solved') {
          node.classList.add('solved');
          statusIcon = '✓';
        } else {
          node.classList.add('given-up');
          statusIcon = '🏳️';
        }
      }

      node.innerHTML = `<span class="node-num">${i + 1}</span><span>${statusIcon}</span>`;
      els.levelTrack.appendChild(node);
    }
  }

  function renderScoreboard() {
    els.p1Score.textContent = state.players[0].score;
    els.p1Wins.textContent = state.players[0].wins;
    els.p2Score.textContent = state.players[1].score;
    els.p2Wins.textContent = state.players[1].wins;

    const p1Active = state.roundStatus === 'playing' && state.activePlayerIdx === 0;
    const p2Active = state.roundStatus === 'playing' && state.playerCount === 2 && state.activePlayerIdx === 1;

    els.p1Card.classList.toggle('active-turn', p1Active);
    els.p2Card.classList.toggle('active-turn', p2Active);
    els.p1TurnPill.classList.toggle('hidden', !p1Active);
    els.p2TurnPill.classList.toggle('hidden', !p2Active);
  }

  function renderWordSlots(revealMissed = false) {
    els.wordSlots.innerHTML = '';
    els.wordSlots.classList.toggle('celebrate', state.roundStatus === 'solved');

    [...state.secretWord].forEach((ch, idx) => {
      const tile = document.createElement('div');
      tile.className = 'letter-tile';
      tile.style.setProperty('--tile-bg', TILE_GRADIENTS[idx % TILE_GRADIENTS.length]);

      if (state.guessedLetters.has(ch)) {
        tile.classList.add('revealed');
        tile.textContent = ch;
        if (state.roundStatus === 'solved') {
          tile.style.animationDelay = `${idx * 45}ms`;
        }
      } else if (revealMissed) {
        tile.classList.add('missed-reveal');
        tile.textContent = ch;
      } else {
        tile.textContent = '_';
      }
      els.wordSlots.appendChild(tile);
    });
  }

  function renderHints() {
    els.hintsList.innerHTML = '';
    const count = state.hintsShown.length - 1;
    els.hintCounter.textContent = count === 0 ? 'Starter Clue' : `${count} Hint${count > 1 ? 's' : ''} Unlocked`;

    // Show newest hints first so the player immediately sees the latest clue!
    [...state.hintsShown].reverse().forEach((hint, revIdx) => {
      const origIdx = state.hintsShown.length - 1 - revIdx;
      const card = document.createElement('div');
      card.className = 'hint-card';
      card.style.setProperty('--hint-color', HINT_COLORS[origIdx % HINT_COLORS.length]);

      const badge = document.createElement('span');
      badge.className = 'hint-label';
      badge.textContent = hint.label;

      const text = document.createElement('span');
      text.textContent = hint.text;

      card.appendChild(badge);
      card.appendChild(text);
      els.hintsList.appendChild(card);
    });
  }

  function setFeedback(message, type) {
    els.feedbackBanner.textContent = message;
    els.feedbackBanner.className = 'feedback-banner';
    if (type) els.feedbackBanner.classList.add(type);
  }

  // =========================================================================
  // HINT GENERATOR (GUARANTEES A FRESH HINT ON EVERY WRONG GUESS)
  // =========================================================================
  function unlockNextHint() {
    const wrongNum = state.wrongGuesses;
    const curated = state.currentEntry.hints;

    let hintText = '';
    if (wrongNum <= curated.length) {
      hintText = curated[wrongNum - 1];
    } else {
      hintText = buildDynamicHint();
    }

    state.hintsShown.push({
      label: `Hint #${wrongNum}`,
      text: hintText
    });
    renderHints();
  }

  function buildDynamicHint() {
    const wordChars = [...state.secretWord];
    const unguessedPositions = [];
    wordChars.forEach((ch, idx) => {
      if (!state.guessedLetters.has(ch)) {
        unguessedPositions.push({ ch, idx });
      }
    });

    const uniqueUnguessed = [...new Set(unguessedPositions.map((p) => p.ch))];
    const step = state.dynamicHintCursor++;

    if (uniqueUnguessed.length === 0) {
      return 'Every distinct letter is already visible — check the word slots!';
    }

    if (step === 0) {
      const remVowels = uniqueUnguessed.filter((c) => VOWELS.has(c)).length;
      const remCons = uniqueUnguessed.length - remVowels;
      return `Remaining letters include ${remVowels} vowel(s) and ${remCons} consonant(s).`;
    }

    if (step === 1) {
      const target = uniqueUnguessed[0];
      const code = target.charCodeAt(0);
      const low = String.fromCharCode(Math.max(65, code - 2));
      const high = String.fromCharCode(Math.min(90, code + 2));
      return `Look closely between "${low}" and "${high}" in the alphabet for a missing letter!`;
    }

    if (step === 2) {
      const target = uniqueUnguessed[Math.floor(uniqueUnguessed.length / 2)];
      const decoys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
        .split('')
        .filter((c) => !wordChars.includes(c) && !state.guessedLetters.has(c));
      const d1 = decoys[0] || 'X';
      const d2 = decoys[Math.floor(decoys.length / 2)] || 'Z';
      const trio = [target, d1, d2].sort().join(', ');
      return `One of these 3 letters is definitely in the word: ${trio}.`;
    }

    // Step 3+: reveal exact unguessed positions one by one so hints never run out
    const pick = unguessedPositions[(step - 3) % unguessedPositions.length];
    return `Bonus Letter Reveal: Slot #${pick.idx + 1} is the letter "${pick.ch}"!`;
  }

  // =========================================================================
  // GUESSING & BACKSPACE (GIVE UP) HANDLERS
  // =========================================================================
  function handleLetterGuess(rawLetter) {
    if (state.roundStatus !== 'playing') return;

    const letter = rawLetter.toUpperCase();
    if (!/^[A-Z]$/.test(letter)) return;
    if (state.guessedLetters.has(letter)) {
      setFeedback(`You already tried "${letter}" — pick a fresh colour key!`, 'miss');
      return;
    }

    state.guessedLetters.add(letter);
    const keyBtn = els.keyboard.querySelector(`[data-letter="${letter}"]`);
    const currentPlayer = state.players[state.activePlayerIdx];

    const matches = [...state.secretWord].filter((c) => c === letter).length;

    if (matches > 0) {
      // Correct guess!
      if (keyBtn) {
        keyBtn.classList.add('used-correct');
        keyBtn.disabled = true;
      }

      const letterPts = matches * 15;
      currentPlayer.score += letterPts;
      sfxHit();

      const allFound = [...state.secretWord].every((c) => state.guessedLetters.has(c));
      if (allFound) {
        solveLevel(currentPlayer, letter, letterPts);
        return;
      }

      renderWordSlots(false);
      if (state.playerCount === 2) {
        state.activePlayerIdx = (state.activePlayerIdx + 1) % 2;
        const nextName = state.players[state.activePlayerIdx].name;
        setFeedback(
          `✨ "${letter}" is in the word! +${letterPts} pts for ${currentPlayer.name}. Now it's ${nextName}'s turn!`,
          'hit'
        );
      } else {
        setFeedback(`✨ Awesome! Found ${matches} "${letter}" (+${letterPts} pts). Keep going!`, 'hit');
      }
      renderScoreboard();
    } else {
      // Wrong guess -> Give a brand-new hint!
      if (keyBtn) {
        keyBtn.classList.add('used-wrong');
        keyBtn.disabled = true;
      }

      state.wrongGuesses += 1;
      els.wrongCountPill.textContent = `Wrong Guesses: ${state.wrongGuesses}`;
      sfxMiss();

      els.gameBoard.classList.remove('shake');
      void els.gameBoard.offsetWidth;
      els.gameBoard.classList.add('shake');

      unlockNextHint();

      if (state.playerCount === 2) {
        state.activePlayerIdx = (state.activePlayerIdx + 1) % 2;
        const nextName = state.players[state.activePlayerIdx].name;
        setFeedback(
          `💡 "${letter}" isn't in the word — Hint #${state.wrongGuesses} unlocked! ${nextName}'s turn!`,
          'miss'
        );
      } else {
        setFeedback(
          `💡 No "${letter}" in this word — Hint #${state.wrongGuesses} unlocked in the Hint Oracle!`,
          'miss'
        );
      }
      renderScoreboard();
    }
  }

  function solveLevel(solver, lastLetter, lastPts) {
    state.roundStatus = 'solved';
    els.giveUpBtn.disabled = true;

    const solveBonus = Math.max(25, 100 - state.wrongGuesses * 10);
    solver.score += solveBonus;
    solver.wins += 1;

    state.levelResults[state.currentLevelIdx] = {
      level: state.currentEntry.level,
      word: state.secretWord,
      status: 'solved',
      wrongGuesses: state.wrongGuesses,
      winner: solver.name
    };

    renderWordSlots(false);
    renderLevelTrack();
    renderScoreboard();
    disableAllKeys();
    sfxWin();
    launchConfetti(state.currentLevelIdx === LEVELS.length - 1 ? 160 : 85);

    setFeedback(
      `🎉 "${lastLetter}" completed "${state.secretWord}"! +${lastPts + solveBonus} pts for ${solver.name}!`,
      'hit'
    );

    const isLast = state.currentLevelIdx === LEVELS.length - 1;
    els.roundResultEmoji.textContent = isLast ? '🏆' : '🎉';
    els.roundResultTitle.textContent =
      state.playerCount === 2
        ? `${solver.name} Solved Level ${state.currentEntry.level}!`
        : `Level ${state.currentEntry.level} Solved!`;
    els.roundResultDesc.textContent =
      `Word: ${state.secretWord} • Solve Bonus: +${solveBonus} pts • Wrong guesses: ${state.wrongGuesses}`;
    els.nextLevelBtn.textContent = isLast ? 'See Final Results 🏆' : `Start Level ${state.currentEntry.level + 1} →`;
    els.roundResultPanel.classList.remove('hidden', 'is-giveup');
  }

  function giveUpLevel() {
    if (state.roundStatus !== 'playing') return;

    state.roundStatus = 'given-up';
    els.giveUpBtn.disabled = true;
    const quitter = state.players[state.activePlayerIdx];

    state.levelResults[state.currentLevelIdx] = {
      level: state.currentEntry.level,
      word: state.secretWord,
      status: 'given-up',
      wrongGuesses: state.wrongGuesses,
      winner: null,
      givenUpBy: quitter.name
    };

    renderWordSlots(true);
    renderLevelTrack();
    renderScoreboard();
    disableAllKeys();
    sfxGiveUp();

    const whoText = state.playerCount === 2 ? `${quitter.name} pressed Backspace and gave up` : 'You pressed Backspace and gave up';
    setFeedback(`🏳️ ${whoText} Level ${state.currentEntry.level}! The word was "${state.secretWord}".`, 'giveup');

    const isLast = state.currentLevelIdx === LEVELS.length - 1;
    els.roundResultEmoji.textContent = '🏳️';
    els.roundResultTitle.textContent = `Level ${state.currentEntry.level} Given Up`;
    els.roundResultDesc.textContent = `${whoText} this level. The secret word was "${state.secretWord}".`;
    els.nextLevelBtn.textContent = isLast ? 'See Final Results 🏆' : `Continue to Level ${state.currentEntry.level + 1} →`;
    els.roundResultPanel.classList.remove('hidden');
    els.roundResultPanel.classList.add('is-giveup');
  }

  function disableAllKeys() {
    els.keyboard.querySelectorAll('.key-btn').forEach((btn) => {
      btn.disabled = true;
    });
  }

  function advanceFromRound() {
    if (state.currentLevelIdx < LEVELS.length - 1) {
      loadLevel(state.currentLevelIdx + 1);
    } else {
      showSummaryScreen();
    }
  }

  // =========================================================================
  // FINAL SUMMARY SCREEN
  // =========================================================================
  function showSummaryScreen() {
    showScreen('summary');
    launchConfetti(180);
    sfxWin();

    const solvedCount = state.levelResults.filter((r) => r.status === 'solved').length;
    const givenUpCount = state.levelResults.length - solvedCount;

    if (state.playerCount === 1) {
      const p1 = state.players[0];
      els.summaryTrophy.textContent = solvedCount >= 8 ? '🏆' : solvedCount >= 5 ? '🌟' : '🌈';
      els.summaryTitle.textContent = `${p1.name}'s Rainbow Quest Complete!`;
      els.summarySubtitle.textContent = `You solved ${solvedCount} out of ${LEVELS.length} levels (${givenUpCount} given up).`;

      els.summaryScores.innerHTML = `
        <div class="summary-player-box winner">
          <div style="font-size:1.1rem;font-weight:800;">🌟 ${escapeHtml(p1.name)}</div>
          <div class="summary-score-num">${p1.score} pts</div>
          <div style="color:#dbe4ff;font-size:0.92rem;">Levels Solved: <strong>${solvedCount} / ${LEVELS.length}</strong></div>
        </div>
      `;
    } else {
      const [p1, p2] = state.players;
      const isTie = p1.score === p2.score;
      const winner = p1.score > p2.score ? p1 : p2;

      els.summaryTrophy.textContent = isTie ? '🤝' : '🏆';
      els.summaryTitle.textContent = isTie ? 'Epic Rainbow Tie!' : `${winner.name} Wins the Rainbow Trophy!`;
      els.summarySubtitle.textContent = `All 10 levels complete — ${solvedCount} solved and ${givenUpCount} given up.`;

      els.summaryScores.innerHTML = [p1, p2]
        .map((p, idx) => {
          const isWin = isTie || p === winner;
          return `
            <div class="summary-player-box ${isWin ? 'winner' : ''}">
              <div style="font-size:1.1rem;font-weight:800;">${idx === 0 ? '🌟' : '⚡'} ${escapeHtml(p.name)} ${!isTie && isWin ? '👑' : ''}</div>
              <div class="summary-score-num">${p.score} pts</div>
              <div style="color:#dbe4ff;font-size:0.92rem;">Levels Won: <strong>${p.wins}</strong></div>
            </div>
          `;
        })
        .join('');
    }

    els.summaryRecap.innerHTML = state.levelResults
      .map((r) => {
        const isSolved = r.status === 'solved';
        return `
          <div class="recap-item ${isSolved ? 'solved' : 'given-up'}">
            <div class="recap-lvl">Level ${r.level}</div>
            <div class="recap-word">${escapeHtml(r.word)}</div>
            <div class="recap-status">${isSolved ? '✓ Solved' : '🏳️ Given Up'}</div>
          </div>
        `;
      })
      .join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================================
  // EVENT LISTENERS
  // =========================================================================
  els.modeCards.forEach((btn) => {
    btn.addEventListener('click', () => setPlayerMode(Number(btn.dataset.players)));
  });

  els.soundToggle.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    els.soundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
    els.soundToggle.textContent = state.soundEnabled ? '🔊 Sound On' : '🔇 Sound Off';
  });

  els.homeBtn.addEventListener('click', () => {
    state.roundStatus = 'idle';
    showScreen('setup');
  });

  els.startGameBtn.addEventListener('click', startNewGame);
  els.giveUpBtn.addEventListener('click', giveUpLevel);
  els.nextLevelBtn.addEventListener('click', advanceFromRound);
  els.playAgainBtn.addEventListener('click', startNewGame);
  els.changeSetupBtn.addEventListener('click', () => showScreen('setup'));

  // Physical Keyboard Controls
  window.addEventListener('keydown', (e) => {
    const target = e.target;
    const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
    if (isInput) return;

    if (els.gameScreen.classList.contains('hidden')) return;

    if (e.key === 'Backspace') {
      // Pressing Backspace during a level gives up that level!
      e.preventDefault();
      if (state.roundStatus === 'playing') {
        giveUpLevel();
      }
      return;
    }

    if (e.key === 'Enter' && (state.roundStatus === 'solved' || state.roundStatus === 'given-up')) {
      e.preventDefault();
      advanceFromRound();
      return;
    }

    if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      handleLetterGuess(e.key);
    }
  });

  // Initialize default setup state
  setPlayerMode(1);
})();
