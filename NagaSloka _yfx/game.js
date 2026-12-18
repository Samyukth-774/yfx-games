/* ==========================================================================
   HUES AND CUES — Game State Machine, Scoring, Leaderboard & Friend Sync
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY_BOARD = 'hues_and_cues_leaderboard_v2';
  const STORAGE_KEY_PROFILE = 'hues_and_cues_profile_v2';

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

  const DEFAULT_LEADERBOARD = [
    {
      id: 'seed-1',
      name: 'Mochi',
      characterId: 'mochi-velvetfang',
      difficulty: 'classic',
      score: 12,
      maxScore: 15,
      rounds: 5,
      exactHits: 3,
      closeHits: 3,
      avgHints: 2.4,
      date: 'Hall Rival',
      isBot: true
    },
    {
      id: 'seed-2',
      name: 'Minty',
      characterId: 'prof-mintchip',
      difficulty: 'master',
      score: 10,
      maxScore: 15,
      rounds: 5,
      exactHits: 2,
      closeHits: 4,
      avgHints: 3.1,
      date: 'Hall Rival',
      isBot: true
    },
    {
      id: 'seed-3',
      name: 'Pip',
      characterId: 'periwinkle-sprout',
      difficulty: 'cozy',
      score: 13,
      maxScore: 15,
      rounds: 5,
      exactHits: 4,
      closeHits: 1,
      avgHints: 2.0,
      date: 'Hall Rival',
      isBot: true
    },
    {
      id: 'seed-4',
      name: 'Zuzu',
      characterId: 'zuzu-hologram',
      difficulty: 'classic',
      score: 9,
      maxScore: 15,
      rounds: 5,
      exactHits: 2,
      closeHits: 3,
      avgHints: 2.8,
      date: 'Hall Rival',
      isBot: true
    }
  ];

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROFILE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.characterId) return parsed;
      }
    } catch (_) {
      // ignore storage errors
    }
    return {
      characterId: global.HuesData.CHARACTERS[0].id,
      customName: global.HuesData.CHARACTERS[0].name,
      difficulty: 'classic',
      roundsPerMatch: 5
    };
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    } catch (_) {
      // ignore
    }
  }

  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BOARD);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {
      // ignore
    }
    return DEFAULT_LEADERBOARD.slice();
  }

  function saveLeaderboardEntry(entry) {
    const list = loadLeaderboard();
    list.push(entry);
    // Sort by percentage score, then exact hits, then fewer average hints
    list.sort((a, b) => {
      const pctA = a.maxScore ? a.score / a.maxScore : 0;
      const pctB = b.maxScore ? b.score / b.maxScore : 0;
      if (pctB !== pctA) return pctB - pctA;
      if (b.score !== a.score) return b.score - a.score;
      if (b.exactHits !== a.exactHits) return b.exactHits - a.exactHits;
      return (a.avgHints || 5) - (b.avgHints || 5);
    });
    const trimmed = list.slice(0, 25);
    try {
      localStorage.setItem(STORAGE_KEY_BOARD, JSON.stringify(trimmed));
    } catch (_) {
      // ignore
    }
    return trimmed;
  }

  function resetLeaderboardToDefault() {
    const fresh = DEFAULT_LEADERBOARD.slice();
    try {
      localStorage.setItem(STORAGE_KEY_BOARD, JSON.stringify(fresh));
    } catch (_) {
      // ignore
    }
    return fresh;
  }

  // Core scoring rule:
  // Exact match = 3 points
  // Within 3x3 box centered on target = 1 point
  // Outside = 0 points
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

  function createGameEngine() {
    const profile = loadProfile();
    const boardMatrix = global.HuesData.buildBoardMatrix();

    const state = {
      boardMatrix,
      difficulty: profile.difficulty || 'classic',
      roundsPerMatch: profile.roundsPerMatch || 5,
      mode: 'solo', // 'solo' | 'challenge' | 'party-algo' | 'party-cuegiver'
      seed: global.HuesData.generateSeedForDifficulty(profile.difficulty || 'classic'),
      challengeMeta: null, // { challenger, scoreToBeat, code }

      // Players array (1 for solo/challenge, 2-4 for party)
      players: [
        {
          id: 'p1',
          characterId: profile.characterId,
          name: profile.customName,
          score: 0,
          exactHits: 0,
          closeHits: 0,
          misses: 0,
          hintsTotal: 0,
          roundGuess: null,
          lastResult: null
        }
      ],

      // Match progression
      currentRoundIndex: 0,
      roundsData: [], // Array of { tile, hints }
      revealedHintsCount: 1, // starts at 1, max 5
      maxTriesPerRound: 5,
      roundTries: [], // tries taken in current solo/challenge round
      activePlayerTurnIndex: 0,
      cueGiverIndex: 0,
      phase: 'guessing', // 'cue-setup' | 'guessing' | 'round-reveal' | 'match-complete'

      // Temporary selections
      previewTile: null, // { row, col }
      customCueDraft: {
        targetTile: null,
        hints: ['', '', '', '', '']
      },
      matchHistory: []
    };

    function getCharacter(characterId) {
      return (
        global.HuesData.CHARACTERS.find((c) => c.id === characterId) ||
        global.HuesData.CHARACTERS[0]
      );
    }

    function updateSoloPlayerProfile(characterId, customName) {
      const char = getCharacter(characterId);
      const finalName = (customName || '').trim() || char.name;
      state.players[0].characterId = char.id;
      state.players[0].name = finalName;
      saveProfile({
        characterId: char.id,
        customName: finalName,
        difficulty: state.difficulty,
        roundsPerMatch: state.roundsPerMatch
      });
    }

    function startNewMatch(options = {}) {
      const mode = options.mode || 'solo';
      const difficulty = options.difficulty || state.difficulty;
      const roundsPerMatch = options.rounds || state.roundsPerMatch || 5;
      const seed =
        typeof options.seed === 'number'
          ? options.seed
          : global.HuesData.generateSeedForDifficulty(difficulty);

      state.mode = mode;
      state.difficulty = difficulty;
      state.roundsPerMatch = roundsPerMatch;
      state.seed = seed;
      state.challengeMeta = options.challengeMeta || null;
      state.currentRoundIndex = 0;
      state.matchHistory = [];
      state.previewTile = null;
      state.roundTries = [];

      if (mode === 'solo' || mode === 'challenge') {
        const p0 = state.players[0];
        state.players = [
          {
            id: 'p1',
            characterId: p0.characterId,
            name: p0.name,
            score: 0,
            exactHits: 0,
            closeHits: 0,
            misses: 0,
            hintsTotal: 0,
            roundGuess: null,
            lastResult: null
          }
        ];
        saveProfile({
          characterId: p0.characterId,
          customName: p0.name,
          difficulty,
          roundsPerMatch
        });
      } else if (options.partyPlayers && options.partyPlayers.length >= 2) {
        state.players = options.partyPlayers.map((p, idx) => ({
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
        }));
      }

      if (mode === 'party-cuegiver') {
        state.roundsData = [];
        state.cueGiverIndex = 0;
        state.revealedHintsCount = 1;
        state.phase = 'cue-setup';
        state.customCueDraft = { targetTile: null, hints: ['', '', '', '', ''] };
      } else {
        state.roundsData = global.HuesData.generateRoundTargets(
          seed,
          roundsPerMatch,
          difficulty
        );
        state.revealedHintsCount = 1;
        state.activePlayerTurnIndex = 0;
        state.phase = 'guessing';
      }
    }

    function getCurrentRound() {
      return state.roundsData[state.currentRoundIndex] || null;
    }

    function revealNextHint() {
      const round = getCurrentRound();
      if (!round) return false;
      const maxAvailable = round.hints.length;
      if (state.revealedHintsCount < Math.min(5, maxAvailable)) {
        state.revealedHintsCount += 1;
        return true;
      }
      return false;
    }

    function selectPreviewTile(row, col) {
      state.previewTile = state.boardMatrix[row][col];
      return state.previewTile;
    }

    // In party-cuegiver mode, Cue-Giver sets a secret color + up to 5 hints
    function submitCustomRound(targetTile, hintStrings) {
      const cleanHints = hintStrings
        .map((h) => h.trim())
        .filter((h) => h.length > 0)
        .slice(0, 5);
      if (!targetTile || cleanHints.length === 0) return false;

      const formattedHints = cleanHints.map((text, idx) => ({
        step: idx + 1,
        label: `Friend Cue #${idx + 1}`,
        text: `"${text}"`
      }));

      state.roundsData[state.currentRoundIndex] = {
        tile: targetTile,
        hints: formattedHints
      };
      state.revealedHintsCount = 1;
      state.previewTile = null;

      // First guesser is the next player after Cue-Giver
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

      // Solo & Challenge modes: players get up to 5 tries per round
      if (state.mode === 'solo' || state.mode === 'challenge') {
        const evalRes = evaluateGuess(
          guessObj.row,
          guessObj.col,
          round.tile.row,
          round.tile.col
        );
        const tryEntry = { ...guessObj, ...evalRes };
        state.roundTries.push(tryEntry);

        // Keep best try for final round score (Exact 3 > Close 1 > Latest Miss 0)
        if (!player.roundGuess || evalRes.points >= (player.roundGuess.bestPoints || 0)) {
          player.roundGuess = { ...guessObj, bestPoints: evalRes.points };
        }

        const outOfTries = state.roundTries.length >= state.maxTriesPerRound;
        if (evalRes.outcome === 'exact' || outOfTries) {
          const finalOut = finalizeRound();
          return { ...finalOut, tryResult: evalRes };
        }

        // Still have tries left: auto-reveal next hint (up to 5)
        revealNextHint();
        return {
          roundFinished: false,
          tryContinued: true,
          tryResult: evalRes,
          triesLeft: state.maxTriesPerRound - state.roundTries.length
        };
      }

      player.roundGuess = guessObj;

      // Party modes: advance through each player's turn
      if (state.mode === 'party-algo' || state.mode === 'party-cuegiver') {
        const guessers = state.players.filter((_, idx) =>
          state.mode === 'party-cuegiver' ? idx !== state.cueGiverIndex : true
        );
        const remaining = guessers.filter((p) => !p.roundGuess);
        if (remaining.length > 0) {
          let nextIdx = (state.activePlayerTurnIndex + 1) % state.players.length;
          while (
            (state.mode === 'party-cuegiver' && nextIdx === state.cueGiverIndex) ||
            state.players[nextIdx].roundGuess
          ) {
            nextIdx = (nextIdx + 1) % state.players.length;
          }
          state.activePlayerTurnIndex = nextIdx;
          return { roundFinished: false, nextPlayer: state.players[nextIdx] };
        }
      }

      // All guessers have locked in! Evaluate round
      return finalizeRound();
    }

    function finalizeRound() {
      const round = getCurrentRound();
      const target = round.tile;
      let cueGiverBonus = 0;

      const roundSummary = {
        roundNumber: state.currentRoundIndex + 1,
        target,
        hintsUsed: state.revealedHintsCount,
        playerResults: []
      };

      state.players.forEach((p, idx) => {
        if (state.mode === 'party-cuegiver' && idx === state.cueGiverIndex) {
          return;
        }
        if (!p.roundGuess) return;
        const evalRes = evaluateGuess(
          p.roundGuess.row,
          p.roundGuess.col,
          target.row,
          target.col
        );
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

    function advanceAfterReveal() {
      // Clear per-round guesses
      state.players.forEach((p) => {
        p.roundGuess = null;
        p.lastResult = null;
      });
      state.previewTile = null;
      state.roundTries = [];

      if (state.currentRoundIndex + 1 >= state.roundsPerMatch) {
        state.phase = 'match-complete';
        recordMatchToLeaderboard();
        return { matchComplete: true };
      }

      state.currentRoundIndex += 1;
      state.revealedHintsCount = 1;

      if (state.mode === 'party-cuegiver') {
        state.cueGiverIndex = (state.cueGiverIndex + 1) % state.players.length;
        state.phase = 'cue-setup';
        state.customCueDraft = { targetTile: null, hints: ['', '', '', '', ''] };
      } else {
        state.activePlayerTurnIndex = 0;
        state.phase = 'guessing';
      }
      return { matchComplete: false };
    }

    function recordMatchToLeaderboard() {
      if (state.mode === 'party-cuegiver') {
        // Save the top scorer in party cue-giver mode too
        const sorted = state.players.slice().sort((a, b) => b.score - a.score);
        const top = sorted[0];
        saveLeaderboardEntry({
          id: `m-${Date.now()}`,
          name: top.name,
          characterId: top.characterId,
          difficulty: 'classic',
          score: top.score,
          maxScore: state.roundsPerMatch * 3,
          rounds: state.roundsPerMatch,
          exactHits: top.exactHits,
          closeHits: top.closeHits,
          avgHints: Number((top.hintsTotal / Math.max(1, state.roundsPerMatch)).toFixed(1)),
          date: new Date().toLocaleDateString(),
          isBot: false,
          tag: 'Party'
        });
        return;
      }

      const sorted = state.players.slice().sort((a, b) => b.score - a.score);
      const top = sorted[0];
      saveLeaderboardEntry({
        id: `m-${Date.now()}`,
        name: top.name,
        characterId: top.characterId,
        difficulty: state.difficulty,
        score: top.score,
        maxScore: state.roundsPerMatch * 3,
        rounds: state.roundsPerMatch,
        exactHits: top.exactHits,
        closeHits: top.closeHits,
        avgHints: Number((top.hintsTotal / Math.max(1, state.roundsPerMatch)).toFixed(1)),
        date: new Date().toLocaleDateString(),
        isBot: false,
        tag: state.mode === 'challenge' ? 'Challenge' : state.mode === 'party-algo' ? 'Party' : 'Solo'
      });
    }

    function getCurrentChallengeCode() {
      const p0 = state.players[0];
      return global.HuesData.encodeChallengeCode(
        state.difficulty,
        state.roundsPerMatch,
        state.seed,
        state.phase === 'match-complete' ? p0.score : null,
        p0.name
      );
    }

    return {
      state,
      getCharacter,
      updateSoloPlayerProfile,
      startNewMatch,
      getCurrentRound,
      revealNextHint,
      selectPreviewTile,
      submitCustomRound,
      lockInCurrentGuess,
      advanceAfterReveal,
      getCurrentChallengeCode
    };
  }

  // Nearby Tab Radar via BroadcastChannel for Find a Friend
  function createFriendRadar(onUpdate, onInviteReceived) {
    const tabId = `tab-${Math.random().toString(36).slice(2, 8)}`;
    const peers = new Map();
    let channel = null;
    let currentProfile = null;
    let heartbeatTimer = null;

    function init(profileGetter) {
      currentProfile = profileGetter;
      if (typeof BroadcastChannel === 'undefined') return false;
      try {
        channel = new BroadcastChannel('hues_and_cues_friend_radar_v1');
        channel.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg || msg.tabId === tabId) return;
          if (msg.type === 'ping' || msg.type === 'pong') {
            peers.set(msg.tabId, {
              tabId: msg.tabId,
              name: msg.name,
              characterId: msg.characterId,
              difficulty: msg.difficulty,
              lastSeen: Date.now()
            });
            if (msg.type === 'ping') {
              sendPresence('pong');
            }
            pruneAndNotify();
          } else if (msg.type === 'invite' && msg.targetTabId === tabId) {
            if (onInviteReceived) onInviteReceived(msg);
          } else if (msg.type === 'bye') {
            peers.delete(msg.tabId);
            pruneAndNotify();
          }
        };
        sendPresence('ping');
        heartbeatTimer = setInterval(() => {
          sendPresence('ping');
          pruneAndNotify();
        }, 4000);
        window.addEventListener('beforeunload', () => {
          if (channel) channel.postMessage({ type: 'bye', tabId });
        });
        return true;
      } catch (_) {
        return false;
      }
    }

    function sendPresence(type) {
      if (!channel || !currentProfile) return;
      const p = currentProfile();
      channel.postMessage({
        type,
        tabId,
        name: p.name,
        characterId: p.characterId,
        difficulty: p.difficulty
      });
    }

    function pruneAndNotify() {
      const now = Date.now();
      for (const [id, peer] of peers.entries()) {
        if (now - peer.lastSeen > 10000) peers.delete(id);
      }
      if (onUpdate) onUpdate(Array.from(peers.values()));
    }

    function sendChallengeInvite(targetTabId, code) {
      if (!channel || !currentProfile) return;
      const p = currentProfile();
      channel.postMessage({
        type: 'invite',
        tabId,
        targetTabId,
        fromName: p.name,
        fromCharacterId: p.characterId,
        code
      });
    }

    function scanNow() {
      sendPresence('ping');
      pruneAndNotify();
    }

    function destroy() {
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      if (channel) channel.close();
    }

    return {
      tabId,
      init,
      scanNow,
      sendChallengeInvite,
      destroy
    };
  }

  global.HuesGame = {
    DIFFICULTIES,
    loadLeaderboard,
    resetLeaderboardToDefault,
    evaluateGuess,
    createGameEngine,
    createFriendRadar
  };
})(window);
