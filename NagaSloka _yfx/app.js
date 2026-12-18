/* ==========================================================================
   HUES AND CUES — Character Gate, Minimal White UI & Spectrum Board
   ========================================================================== */

(function () {
  'use strict';

  const {
    ROWS,
    COLS,
    ROW_LABELS,
    CHARACTERS,
    generateQuirkyName,
    decodeChallengeCode
  } = window.HuesData;

  const {
    DIFFICULTIES,
    loadLeaderboard,
    resetLeaderboardToDefault,
    createGameEngine,
    createFriendRadar
  } = window.HuesGame;

  const engine = createGameEngine();
  const state = engine.state;

  // DOM References
  const el = {
    // Entry / Character Gate View
    onboardingView: document.getElementById('onboardingView'),
    mainGameView: document.getElementById('mainGameView'),
    entryPreviewAvatar: document.getElementById('entryPreviewAvatar'),
    entryNameInput: document.getElementById('entryNameInput'),
    btnEntryRandomName: document.getElementById('btnEntryRandomName'),
    entryCharacterGrid: document.getElementById('entryCharacterGrid'),
    entrySelectedName: document.getElementById('entrySelectedName'),
    entryDiffLabel: document.getElementById('entryDiffLabel'),
    btnEntryHowTo: document.getElementById('btnEntryHowTo'),
    btnContinueToGame: document.getElementById('btnContinueToGame'),

    // Main Game Navbar & Controls
    navAvatar: document.getElementById('navAvatar'),
    navPlayerName: document.getElementById('navPlayerName'),
    btnOpenCharacter: document.getElementById('btnOpenCharacter'),
    btnOpenScoreboard: document.getElementById('btnOpenScoreboard'),
    btnOpenFriends: document.getElementById('btnOpenFriends'),
    btnOpenHowTo: document.getElementById('btnOpenHowTo'),
    radarBadge: document.getElementById('radarBadge'),
    diffButtons: document.querySelectorAll('.diff-btn'),

    // Board
    modeBadge: document.getElementById('modeBadge'),
    roundBadge: document.getElementById('roundBadge'),
    hoverSwatch: document.getElementById('hoverSwatch'),
    hoverLabel: document.getElementById('hoverLabel'),
    colHeaders: document.getElementById('colHeaders'),
    rowHeaders: document.getElementById('rowHeaders'),
    spectrumGrid: document.getElementById('spectrumGrid'),
    targetBoxOverlay: document.getElementById('targetBoxOverlay'),
    pinsOverlay: document.getElementById('pinsOverlay'),
    btnNewMatchQuick: document.getElementById('btnNewMatchQuick'),

    // Right HUD
    turnBanner: document.getElementById('turnBanner'),
    turnAvatar: document.getElementById('turnAvatar'),
    turnRoleLabel: document.getElementById('turnRoleLabel'),
    turnPlayerName: document.getElementById('turnPlayerName'),

    challengeBanner: document.getElementById('challengeBanner'),
    challengeBannerText: document.getElementById('challengeBannerText'),

    hintsCard: document.getElementById('hintsCard'),
    hintsTitle: document.getElementById('hintsTitle'),
    hintsCounter: document.getElementById('hintsCounter'),
    hintsList: document.getElementById('hintsList'),
    btnNextHint: document.getElementById('btnNextHint'),

    cueSetupCard: document.getElementById('cueSetupCard'),
    cueGiverName: document.getElementById('cueGiverName'),
    customTargetSwatch: document.getElementById('customTargetSwatch'),
    customTargetLabel: document.getElementById('customTargetLabel'),
    cueInputs: document.querySelectorAll('.cue-input'),
    btnStartCueRound: document.getElementById('btnStartCueRound'),

    actionCard: document.getElementById('actionCard'),
    guessingPanel: document.getElementById('guessingPanel'),
    triesCounter: document.getElementById('triesCounter'),
    tryHistoryStrip: document.getElementById('tryHistoryStrip'),
    selectedSwatch: document.getElementById('selectedSwatch'),
    selectedTitle: document.getElementById('selectedTitle'),
    selectedMeta: document.getElementById('selectedMeta'),
    btnLockGuess: document.getElementById('btnLockGuess'),

    revealPanel: document.getElementById('revealPanel'),
    revealOutcomeBadge: document.getElementById('revealOutcomeBadge'),
    revealComparison: document.getElementById('revealComparison'),
    partyRoundList: document.getElementById('partyRoundList'),
    btnNextRound: document.getElementById('btnNextRound'),

    liveMaxPts: document.getElementById('liveMaxPts'),
    liveStandings: document.getElementById('liveStandings'),

    // Modals
    modalCharacter: document.getElementById('modalCharacter'),
    charPreviewAvatar: document.getElementById('charPreviewAvatar'),
    customNameInput: document.getElementById('customNameInput'),
    btnRandomName: document.getElementById('btnRandomName'),
    characterGrid: document.getElementById('characterGrid'),
    roundsSelect: document.getElementById('roundsSelect'),
    btnSaveCharacter: document.getElementById('btnSaveCharacter'),

    modalScoreboard: document.getElementById('modalScoreboard'),
    scoreFilterTabs: document.getElementById('scoreFilterTabs'),
    leaderboardTableWrap: document.getElementById('leaderboardTableWrap'),
    btnResetScores: document.getElementById('btnResetScores'),

    modalFriends: document.getElementById('modalFriends'),
    friendTabs: document.getElementById('friendTabs'),
    partyCount: document.getElementById('partyCount'),
    btnAddPartyPlayer: document.getElementById('btnAddPartyPlayer'),
    partyRoster: document.getElementById('partyRoster'),
    btnStartParty: document.getElementById('btnStartParty'),
    myChallengeCode: document.getElementById('myChallengeCode'),
    btnCopyCode: document.getElementById('btnCopyCode'),
    joinCodeInput: document.getElementById('joinCodeInput'),
    btnJoinCode: document.getElementById('btnJoinCode'),
    joinCodeError: document.getElementById('joinCodeError'),
    btnScanRadar: document.getElementById('btnScanRadar'),
    radarList: document.getElementById('radarList'),
    incomingInviteBox: document.getElementById('incomingInviteBox'),

    modalHowTo: document.getElementById('modalHowTo'),
    modalMatchSummary: document.getElementById('modalMatchSummary'),
    summaryTitle: document.getElementById('summaryTitle'),
    summarySubtitle: document.getElementById('summarySubtitle'),
    summaryBody: document.getElementById('summaryBody'),
    btnSummaryShare: document.getElementById('btnSummaryShare'),
    btnSummaryPlayAgain: document.getElementById('btnSummaryPlayAgain'),

    toast: document.getElementById('toast'),
    confettiCanvas: document.getElementById('confettiCanvas')
  };

  let draftCharId = state.players[0].characterId;
  let activeScoreFilter = 'all';
  let tileElements = [];
  let boardBuilt = false;
  let hasEnteredGame = false;
  let nearbyPeers = [];
  let partyDraft = [
    { characterId: CHARACTERS[0].id, name: CHARACTERS[0].name },
    { characterId: CHARACTERS[1].id, name: CHARACTERS[1].name }
  ];

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 2600);
  }

  // Confetti (sharp geometric squares)
  function launchConfetti() {
    const canvas = el.confettiCanvas;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#FF6B8B', '#5C46C9', '#34B58C', '#FFD166', '#6FA8FF', '#FF9A5A'];
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      size: 6 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });
      frame++;
      if (frame < 130) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  function avatarMarkup(ch) {
    return `<span class="emoji-face" aria-hidden="true">${ch.emoji}</span>`;
  }

  function setAvatarEl(container, characterId) {
    const ch = engine.getCharacter(characterId);
    container.innerHTML = avatarMarkup(ch);
    container.style.background = ch.bg;
  }

  // Render reusable sharp character cards into any grid container
  function renderCharacterGridInto(container, selectedId, onSelect) {
    container.innerHTML = '';
    CHARACTERS.forEach((ch) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `char-card ${ch.id === selectedId ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="mini-avatar lg" style="background:${ch.bg}">${avatarMarkup(ch)}</div>
        <div class="char-card-info">
          <strong>${ch.name}</strong>
          <small>${ch.title}</small>
        </div>
      `;
      card.addEventListener('click', () => onSelect(ch, card));
      container.appendChild(card);
    });
  }

  // ========================================================================
  // STAGE 1: CHARACTER ENTRY SCREEN (Shown on Open Until Continue Pressed)
  // ========================================================================

  function syncDifficultyButtons() {
    el.diffButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diff === state.difficulty);
    });
    if (el.entryDiffLabel) {
      el.entryDiffLabel.textContent = DIFFICULTIES[state.difficulty].name;
    }
  }

  function renderOnboardingScreen() {
    const p0 = state.players[0];
    draftCharId = p0.characterId;
    el.entryNameInput.value = p0.name;
    el.entrySelectedName.textContent = p0.name;
    setAvatarEl(el.entryPreviewAvatar, draftCharId);
    syncDifficultyButtons();

    renderCharacterGridInto(el.entryCharacterGrid, draftCharId, (ch, clickedCard) => {
      draftCharId = ch.id;
      const cur = el.entryNameInput.value.trim();
      const isPreset = CHARACTERS.some((c) => c.name === cur);
      if (!cur || isPreset) {
        el.entryNameInput.value = ch.name;
      }
      el.entrySelectedName.textContent = el.entryNameInput.value.trim() || ch.name;
      setAvatarEl(el.entryPreviewAvatar, draftCharId);
      el.entryCharacterGrid
        .querySelectorAll('.char-card')
        .forEach((c) => c.classList.remove('selected'));
      clickedCard.classList.add('selected');
    });
  }

  el.entryNameInput.addEventListener('input', () => {
    const ch = engine.getCharacter(draftCharId);
    el.entrySelectedName.textContent = el.entryNameInput.value.trim() || ch.name;
  });

  el.btnEntryRandomName.addEventListener('click', () => {
    const q = generateQuirkyName();
    el.entryNameInput.value = q;
    el.entrySelectedName.textContent = q;
  });

  el.btnEntryHowTo.addEventListener('click', () => {
    openModal(el.modalHowTo);
  });

  el.btnContinueToGame.addEventListener('click', () => {
    const chosenName = el.entryNameInput.value.trim();
    engine.updateSoloPlayerProfile(draftCharId, chosenName);
    engine.startNewMatch({
      mode: 'solo',
      difficulty: state.difficulty,
      rounds: state.roundsPerMatch
    });
    hasEnteredGame = true;
    el.onboardingView.classList.add('hidden');
    el.mainGameView.classList.remove('hidden');

    if (!boardBuilt) {
      buildBoardDOM();
      boardBuilt = true;
    }
    renderAll();
  });

  // ========================================================================
  // STAGE 2: GIANT 24×15 SPECTRUM BOARD & MAIN GAME UI
  // ========================================================================

  function buildBoardDOM() {
    el.colHeaders.innerHTML = '';
    for (let c = 0; c < COLS; c++) {
      const span = document.createElement('span');
      span.className = 'col-label';
      span.textContent = String(c + 1);
      el.colHeaders.appendChild(span);
    }

    el.rowHeaders.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
      const span = document.createElement('span');
      span.className = 'row-label';
      span.textContent = ROW_LABELS[r];
      el.rowHeaders.appendChild(span);
    }

    el.spectrumGrid.innerHTML = '';
    tileElements = [];

    for (let r = 0; r < ROWS; r++) {
      const rowEls = [];
      for (let c = 0; c < COLS; c++) {
        const tile = state.boardMatrix[r][c];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'color-tile';
        btn.style.backgroundColor = tile.hsl;
        btn.setAttribute('aria-label', `${tile.coord} ${tile.familyName}`);
        btn.dataset.row = String(r);
        btn.dataset.col = String(c);

        btn.addEventListener('mouseenter', () => {
          el.hoverSwatch.style.background = tile.hsl;
          el.hoverLabel.textContent = `${tile.coord} · ${tile.familyName} (Shade ${r + 1}/15)`;
        });

        btn.addEventListener('click', () => handleTileClick(r, c));
        el.spectrumGrid.appendChild(btn);
        rowEls.push(btn);
      }
      tileElements.push(rowEls);
    }
  }

  function handleTileClick(row, col) {
    const tile = state.boardMatrix[row][col];

    if (state.phase === 'cue-setup') {
      state.customCueDraft.targetTile = tile;
      el.customTargetSwatch.style.background = tile.hsl;
      el.customTargetSwatch.classList.remove('empty');
      el.customTargetSwatch.textContent = '';
      el.customTargetLabel.textContent = `Secret Target: ${tile.coord} · ${tile.familyName}`;
      validateCueSetupButton();
      renderBoardHighlights();
      return;
    }

    if (state.phase !== 'guessing') return;
    engine.selectPreviewTile(row, col);
    renderSelectionPanel();
    renderBoardHighlights();
  }

  function validateCueSetupButton() {
    const firstHint = (el.cueInputs[0].value || '').trim();
    const hasTarget = Boolean(state.customCueDraft.targetTile);
    el.btnStartCueRound.disabled = !(hasTarget && firstHint.length > 0);
  }

  function renderBoardHighlights() {
    if (!boardBuilt) return;
    const round = engine.getCurrentRound();
    let spotlightZone = null;

    if (
      state.phase === 'guessing' &&
      state.difficulty === 'cozy' &&
      state.mode !== 'party-cuegiver' &&
      round &&
      state.revealedHintsCount >= 5
    ) {
      spotlightZone = round.hints[4] && round.hints[4].highlightZone;
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const btn = tileElements[r][c];
        btn.classList.remove('selected', 'dimmed', 'target-exact', 'tried-miss', 'tried-close');

        const priorTry =
          state.phase === 'guessing'
            ? state.roundTries.find((t) => t.row === r && t.col === c)
            : null;
        if (priorTry) {
          btn.classList.add(priorTry.outcome === 'close' ? 'tried-close' : 'tried-miss');
        }

        if (
          state.phase === 'guessing' &&
          state.previewTile &&
          state.previewTile.row === r &&
          state.previewTile.col === c
        ) {
          btn.classList.add('selected');
        }

        if (
          state.phase === 'cue-setup' &&
          state.customCueDraft.targetTile &&
          state.customCueDraft.targetTile.row === r &&
          state.customCueDraft.targetTile.col === c
        ) {
          btn.classList.add('selected');
        }

        if (spotlightZone) {
          const inZone =
            r >= spotlightZone.minR &&
            r <= spotlightZone.maxR &&
            c >= spotlightZone.minC &&
            c <= spotlightZone.maxC;
          if (!inZone) btn.classList.add('dimmed');
        }

        if (
          (state.phase === 'round-reveal' || state.phase === 'match-complete') &&
          round &&
          round.tile.row === r &&
          round.tile.col === c
        ) {
          btn.classList.add('target-exact');
        }
      }
    }

    el.pinsOverlay.innerHTML = '';
    if ((state.phase === 'round-reveal' || state.phase === 'match-complete') && round) {
      const tr = round.tile.row;
      const tc = round.tile.col;
      const minR = Math.max(0, tr - 1);
      const maxR = Math.min(ROWS - 1, tr + 1);
      const minC = Math.max(0, tc - 1);
      const maxC = Math.min(COLS - 1, tc + 1);

      const topLeftTile = tileElements[minR][minC];
      const bottomRightTile = tileElements[maxR][maxC];

      el.targetBoxOverlay.style.left = `${topLeftTile.offsetLeft - 3}px`;
      el.targetBoxOverlay.style.top = `${topLeftTile.offsetTop - 3}px`;
      el.targetBoxOverlay.style.width = `${
        bottomRightTile.offsetLeft + bottomRightTile.offsetWidth - topLeftTile.offsetLeft + 6
      }px`;
      el.targetBoxOverlay.style.height = `${
        bottomRightTile.offsetTop + bottomRightTile.offsetHeight - topLeftTile.offsetTop + 6
      }px`;
      el.targetBoxOverlay.classList.remove('hidden');

      const lastSummary = state.matchHistory[state.matchHistory.length - 1];
      if (lastSummary) {
        lastSummary.playerResults.forEach((res, idx) => {
          const tileBtn = tileElements[res.guess.row][res.guess.col];
          const pin = document.createElement('div');
          pin.className = 'guess-pin';
          const ch = engine.getCharacter(res.characterId);
          pin.innerHTML = avatarMarkup(ch);
          const offsetX = idx % 2 === 0 ? -2 : 4;
          const offsetY = idx < 2 ? -2 : 4;
          pin.style.left = `${tileBtn.offsetLeft + tileBtn.offsetWidth / 2 + offsetX}px`;
          pin.style.top = `${tileBtn.offsetTop + tileBtn.offsetHeight / 2 + offsetY}px`;
          pin.title = `${res.name}: ${res.guess.coord} (${res.label})`;
          el.pinsOverlay.appendChild(pin);
        });
      }
    } else {
      el.targetBoxOverlay.classList.add('hidden');
    }
  }

  function renderNavbar() {
    const p0 = state.players[0];
    setAvatarEl(el.navAvatar, p0.characterId);
    el.navPlayerName.textContent = p0.name;
    syncDifficultyButtons();

    const diffBadge = DIFFICULTIES[state.difficulty].badge;
    let modeLabel = `Solo · ${diffBadge}`;
    if (state.mode === 'challenge') modeLabel = `Challenge · ${diffBadge}`;
    if (state.mode === 'party-algo') modeLabel = `Party · ${diffBadge}`;
    if (state.mode === 'party-cuegiver') modeLabel = `Cue-Giver Party`;

    el.modeBadge.textContent = modeLabel;
    el.roundBadge.textContent = `Round ${state.currentRoundIndex + 1} / ${state.roundsPerMatch}`;

    if (state.challengeMeta) {
      el.challengeBannerText.textContent =
        state.challengeMeta.scoreToBeat !== null
          ? `Beat ${state.challengeMeta.challenger}'s ${state.challengeMeta.scoreToBeat} pts`
          : `Playing ${state.challengeMeta.challenger}'s board`;
      el.challengeBanner.classList.remove('hidden');
    } else {
      el.challengeBanner.classList.add('hidden');
    }
  }

  function renderTurnBanner() {
    if (state.mode === 'party-algo' || state.mode === 'party-cuegiver') {
      const idx =
        state.phase === 'cue-setup' ? state.cueGiverIndex : state.activePlayerTurnIndex;
      const activePlayer = state.players[idx];
      setAvatarEl(el.turnAvatar, activePlayer.characterId);
      el.turnRoleLabel.textContent =
        state.phase === 'cue-setup' ? 'Secret Cue-Giver' : 'Current Guesser';
      el.turnPlayerName.textContent = activePlayer.name;
      el.turnBanner.classList.remove('hidden');
    } else {
      el.turnBanner.classList.add('hidden');
    }
  }

  function renderHintsPanel() {
    if (state.phase === 'cue-setup') {
      el.hintsCard.classList.add('hidden');
      el.cueSetupCard.classList.remove('hidden');
      el.cueGiverName.textContent = state.players[state.cueGiverIndex].name;
      return;
    }

    el.cueSetupCard.classList.add('hidden');
    el.hintsCard.classList.remove('hidden');

    const round = engine.getCurrentRound();
    if (!round) return;

    const totalHints = Math.min(5, round.hints.length);
    const shown = Math.min(state.revealedHintsCount, totalHints);

    el.hintsTitle.textContent =
      state.mode === 'party-cuegiver' ? "Friend's Hints" : 'Hints';
    el.hintsCounter.textContent = `${shown} / ${totalHints}`;

    el.hintsList.innerHTML = '';
    for (let i = 0; i < shown; i++) {
      const h = round.hints[i];
      const item = document.createElement('div');
      item.className = 'hint-item';
      item.innerHTML = `
        <div class="hint-meta">
          <span class="hint-step-tag">Hint ${h.step}</span>
          <span class="hint-type-tag">${h.label}</span>
        </div>
        <p class="hint-text"></p>
      `;
      item.querySelector('.hint-text').textContent = h.text;
      el.hintsList.appendChild(item);
    }

    const canRevealMore = shown < totalHints && state.phase === 'guessing';
    el.btnNextHint.disabled = !canRevealMore;
    el.btnNextHint.textContent =
      shown >= totalHints
        ? `All ${totalHints} Hints Revealed`
        : `Reveal Next Hint (${shown + 1}/${totalHints})`;
  }

  function renderSelectionPanel() {
    if (state.phase === 'cue-setup') {
      el.actionCard.classList.add('hidden');
      return;
    }
    el.actionCard.classList.remove('hidden');

    if (state.phase === 'guessing') {
      el.guessingPanel.classList.remove('hidden');
      el.revealPanel.classList.add('hidden');

      const isMultiTurn = state.mode === 'party-algo' || state.mode === 'party-cuegiver';
      const tryNum = Math.min(state.maxTriesPerRound, state.roundTries.length + 1);
      if (isMultiTurn) {
        el.triesCounter.textContent = '1 Guess';
        el.tryHistoryStrip.classList.add('hidden');
      } else {
        el.triesCounter.textContent = `Try ${tryNum} / ${state.maxTriesPerRound}`;
        if (state.roundTries.length > 0) {
          el.tryHistoryStrip.classList.remove('hidden');
          el.tryHistoryStrip.innerHTML = '';
          state.roundTries.forEach((tr, idx) => {
            const row = document.createElement('div');
            row.className = `try-pill ${tr.outcome === 'close' ? 'close' : ''}`;
            const statusText =
              tr.outcome === 'close'
                ? 'Inside 3×3 (+1 pt safe)'
                : 'Outside range';
            row.innerHTML = `
              <span class="try-pill-left">
                <span class="try-pill-dot" style="background:${tr.hsl}"></span>
                #${idx + 1} ${tr.coord}
              </span>
              <span>${statusText}</span>
            `;
            el.tryHistoryStrip.appendChild(row);
          });
        } else {
          el.tryHistoryStrip.classList.add('hidden');
        }
      }

      if (state.previewTile) {
        const t = state.previewTile;
        el.selectedSwatch.style.background = t.hsl;
        el.selectedSwatch.classList.remove('empty');
        el.selectedSwatch.textContent = '';
        el.selectedTitle.textContent = `${t.coord} · ${t.familyName}`;
        el.selectedMeta.textContent = `Shade ${t.row + 1} of 15`;
        el.btnLockGuess.disabled = false;
      } else {
        el.selectedSwatch.style.background = '';
        el.selectedSwatch.classList.add('empty');
        el.selectedSwatch.textContent = '?';
        el.selectedTitle.textContent = 'Click any tile on the board';
        el.selectedMeta.textContent = '3 pts exact · 1 pt in 3×3 box';
        el.btnLockGuess.disabled = true;
      }
      el.btnLockGuess.textContent = isMultiTurn
        ? 'Lock In Guess'
        : `Submit Try (${tryNum}/${state.maxTriesPerRound})`;
      return;
    }

    el.guessingPanel.classList.add('hidden');
    el.revealPanel.classList.remove('hidden');

    const summary = state.matchHistory[state.matchHistory.length - 1];
    if (!summary) return;

    const firstRes = summary.playerResults[0];
    if (state.mode === 'solo' || state.mode === 'challenge') {
      el.revealOutcomeBadge.className = `outcome-badge ${firstRes.outcome}`;
      el.revealOutcomeBadge.textContent = firstRes.label;
      el.partyRoundList.classList.add('hidden');
      el.revealComparison.innerHTML = `
        <div class="comp-box">
          <span class="comp-swatch" style="background:${summary.target.hsl}"></span>
          <div>
            <small>Target</small>
            <strong>${summary.target.coord} · ${summary.target.familyName}</strong>
          </div>
        </div>
        <div class="comp-box">
          <span class="comp-swatch" style="background:${firstRes.guess.hsl}"></span>
          <div>
            <small>Your Guess</small>
            <strong>${firstRes.guess.coord}</strong>
          </div>
        </div>
      `;
    } else {
      el.revealOutcomeBadge.className = 'outcome-badge close';
      el.revealOutcomeBadge.textContent = `Target: ${summary.target.coord} · ${summary.target.familyName}`;
      el.revealComparison.innerHTML = `
        <div class="comp-box" style="grid-column: 1 / -1">
          <span class="comp-swatch" style="background:${summary.target.hsl}"></span>
          <div>
            <small>Target Shade (3×3 Box Shown)</small>
            <strong>${summary.target.coord} · ${summary.target.familyName} (Shade ${summary.target.row + 1}/15)</strong>
          </div>
        </div>
      `;
      el.partyRoundList.classList.remove('hidden');
      el.partyRoundList.innerHTML = '';
      summary.playerResults.forEach((res) => {
        const row = document.createElement('div');
        row.className = 'party-round-row';
        row.innerHTML = `<span>${res.name} (${res.guess.coord})</span><span>+${res.points} pt${res.points === 1 ? '' : 's'}</span>`;
        el.partyRoundList.appendChild(row);
      });
    }

    const isLastRound = state.currentRoundIndex + 1 >= state.roundsPerMatch;
    el.btnNextRound.textContent = isLastRound ? 'See Final Results' : 'Next Round →';
  }

  function renderLiveStandings() {
    el.liveMaxPts.textContent = `Max ${state.roundsPerMatch * 3} pts`;
    el.liveStandings.innerHTML = '';

    const sorted = state.players.slice().sort((a, b) => b.score - a.score);
    sorted.forEach((p) => {
      const ch = engine.getCharacter(p.characterId);
      const row = document.createElement('div');
      row.className = 'standing-row';
      row.innerHTML = `
        <div class="standing-left">
          <div class="mini-avatar" style="background:${ch.bg}">${avatarMarkup(ch)}</div>
          <div style="min-width:0">
            <div class="standing-name"></div>
            <div class="standing-stats">${p.exactHits} exact · ${p.closeHits} close</div>
          </div>
        </div>
        <div class="standing-score">${p.score} pts</div>
      `;
      row.querySelector('.standing-name').textContent = p.name;
      el.liveStandings.appendChild(row);
    });
  }

  function renderAll() {
    renderNavbar();
    renderTurnBanner();
    renderHintsPanel();
    renderSelectionPanel();
    renderLiveStandings();
    renderBoardHighlights();
  }

  // ========================================================================
  // MODALS
  // ========================================================================

  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
  }

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = document.getElementById(btn.getAttribute('data-close'));
      if (m) closeModal(m);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  // Switch Character Modal
  function renderCharacterModal() {
    const p0 = state.players[0];
    draftCharId = p0.characterId;
    el.customNameInput.value = p0.name;
    el.roundsSelect.value = String(state.roundsPerMatch);
    setAvatarEl(el.charPreviewAvatar, draftCharId);

    renderCharacterGridInto(el.characterGrid, draftCharId, (ch, card) => {
      draftCharId = ch.id;
      const cur = el.customNameInput.value.trim();
      const isPreset = CHARACTERS.some((c) => c.name === cur);
      if (!cur || isPreset) {
        el.customNameInput.value = ch.name;
      }
      setAvatarEl(el.charPreviewAvatar, draftCharId);
      el.characterGrid.querySelectorAll('.char-card').forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  }

  el.btnOpenCharacter.addEventListener('click', () => {
    renderCharacterModal();
    openModal(el.modalCharacter);
  });

  el.btnRandomName.addEventListener('click', () => {
    el.customNameInput.value = generateQuirkyName();
  });

  el.btnSaveCharacter.addEventListener('click', () => {
    const newName = el.customNameInput.value.trim();
    const chosenRounds = parseInt(el.roundsSelect.value, 10) || 5;
    engine.updateSoloPlayerProfile(draftCharId, newName);
    if (chosenRounds !== state.roundsPerMatch) {
      engine.startNewMatch({
        mode: 'solo',
        difficulty: state.difficulty,
        rounds: chosenRounds
      });
    }
    closeModal(el.modalCharacter);
    renderAll();
    showToast(`Playing as ${state.players[0].name}`);
  });

  // Difficulty Switcher (works both on Entry screen and Main Game screen)
  el.diffButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextDiff = btn.dataset.diff;
      if (nextDiff === state.difficulty) return;
      state.difficulty = nextDiff;
      syncDifficultyButtons();

      if (hasEnteredGame) {
        engine.startNewMatch({
          mode: state.mode === 'party-algo' ? 'party-algo' : 'solo',
          difficulty: nextDiff,
          rounds: state.roundsPerMatch,
          partyPlayers: state.mode === 'party-algo' ? state.players : undefined
        });
        renderAll();
        showToast(`Mode: ${DIFFICULTIES[nextDiff].name}`);
      }
    });
  });

  // Scoreboards Modal
  function renderLeaderboardTable() {
    const all = loadLeaderboard();
    const filtered =
      activeScoreFilter === 'all'
        ? all
        : all.filter((item) => item.difficulty === activeScoreFilter);

    if (filtered.length === 0) {
      el.leaderboardTableWrap.innerHTML =
        '<p class="muted-label" style="padding:18px;text-align:center;">No runs recorded for this difficulty yet.</p>';
      return;
    }

    const table = document.createElement('table');
    table.className = 'leaderboard-table';
    table.innerHTML = `
      <thead>
        <tr>
          <th>#</th>
          <th>Player</th>
          <th>Mode</th>
          <th>Score</th>
          <th>Exact / Close</th>
          <th>Avg Hints</th>
          <th>Tag</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = table.querySelector('tbody');

    filtered.forEach((entry, idx) => {
      const ch = engine.getCharacter(entry.characterId);
      const tr = document.createElement('tr');
      const diffBadge = DIFFICULTIES[entry.difficulty]
        ? DIFFICULTIES[entry.difficulty].badge
        : 'Classic';
      const tagText = entry.isBot ? 'Hall Rival' : entry.tag || 'Solo';

      tr.innerHTML = `
        <td><strong>${idx + 1}</strong></td>
        <td>
          <div class="lb-player-cell">
            <div class="mini-avatar" style="background:${ch.bg}">${avatarMarkup(ch)}</div>
            <strong></strong>
          </div>
        </td>
        <td>${diffBadge}</td>
        <td><strong>${entry.score} / ${entry.maxScore}</strong></td>
        <td>${entry.exactHits} / ${entry.closeHits}</td>
        <td>${entry.avgHints || '-'}</td>
        <td><span class="lb-badge ${entry.isBot ? 'bot' : ''}">${tagText}</span></td>
      `;
      tr.querySelector('.lb-player-cell strong').textContent = entry.name;
      tbody.appendChild(tr);
    });

    el.leaderboardTableWrap.innerHTML = '';
    el.leaderboardTableWrap.appendChild(table);
  }

  el.scoreFilterTabs.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      el.scoreFilterTabs.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeScoreFilter = btn.dataset.filter;
      renderLeaderboardTable();
    });
  });

  el.btnOpenScoreboard.addEventListener('click', () => {
    renderLeaderboardTable();
    openModal(el.modalScoreboard);
  });

  el.btnResetScores.addEventListener('click', () => {
    resetLeaderboardToDefault();
    renderLeaderboardTable();
    showToast('Scoreboard reset.');
  });

  // Find a Friend Modal
  function renderPartyRoster() {
    el.partyCount.textContent = String(partyDraft.length);
    el.btnAddPartyPlayer.disabled = partyDraft.length >= 4;
    el.partyRoster.innerHTML = '';

    partyDraft.forEach((member, idx) => {
      const ch = engine.getCharacter(member.characterId);
      const row = document.createElement('div');
      row.className = 'party-member-row';

      const charOptions = CHARACTERS.map(
        (c) =>
          `<option value="${c.id}" ${c.id === member.characterId ? 'selected' : ''}>${c.name}</option>`
      ).join('');

      row.innerHTML = `
        <div class="mini-avatar" style="background:${ch.bg}">${avatarMarkup(ch)}</div>
        <select class="party-char-select" aria-label="Character for player ${idx + 1}">${charOptions}</select>
        <input type="text" class="party-name-input" maxlength="24" value="" placeholder="Friend ${idx + 1} name" />
        <button type="button" class="text-btn party-remove" ${partyDraft.length <= 2 ? 'disabled' : ''}>✕</button>
      `;

      const nameInput = row.querySelector('.party-name-input');
      nameInput.value = member.name;
      nameInput.addEventListener('input', (e) => {
        partyDraft[idx].name = e.target.value;
      });

      const selectEl = row.querySelector('.party-char-select');
      selectEl.addEventListener('change', (e) => {
        const prevChar = engine.getCharacter(partyDraft[idx].characterId);
        const nextChar = engine.getCharacter(e.target.value);
        partyDraft[idx].characterId = nextChar.id;
        if (!partyDraft[idx].name || partyDraft[idx].name === prevChar.name) {
          partyDraft[idx].name = nextChar.name;
          nameInput.value = nextChar.name;
        }
        renderPartyRoster();
      });

      row.querySelector('.party-remove').addEventListener('click', () => {
        if (partyDraft.length > 2) {
          partyDraft.splice(idx, 1);
          renderPartyRoster();
        }
      });

      el.partyRoster.appendChild(row);
    });
  }

  el.btnAddPartyPlayer.addEventListener('click', () => {
    if (partyDraft.length >= 4) return;
    const nextChar = CHARACTERS[partyDraft.length % CHARACTERS.length];
    partyDraft.push({ characterId: nextChar.id, name: nextChar.name });
    renderPartyRoster();
  });

  el.btnStartParty.addEventListener('click', () => {
    const selectedMode =
      document.querySelector('input[name="partyType"]:checked').value || 'party-algo';
    const cleanPlayers = partyDraft.map((p, i) => ({
      characterId: p.characterId,
      name: (p.name || '').trim() || `Friend ${i + 1}`
    }));

    engine.startNewMatch({
      mode: selectedMode,
      difficulty: state.difficulty,
      rounds: state.roundsPerMatch,
      partyPlayers: cleanPlayers
    });
    closeModal(el.modalFriends);
    renderAll();
    showToast(
      selectedMode === 'party-cuegiver'
        ? 'Cue-Giver mode started'
        : 'Pass & Play match started'
    );
  });

  function updateChallengeCodeDisplay() {
    el.myChallengeCode.textContent = engine.getCurrentChallengeCode();
  }

  el.btnCopyCode.addEventListener('click', () => {
    const code = engine.getCurrentChallengeCode();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(
        () => showToast(`Copied ${code}`),
        () => showToast(`Code: ${code}`)
      );
    } else {
      showToast(`Code: ${code}`);
    }
  });

  el.btnJoinCode.addEventListener('click', () => {
    const parsed = decodeChallengeCode(el.joinCodeInput.value);
    if (!parsed) {
      el.joinCodeError.textContent = 'Please enter a valid 4-digit code (e.g. 4827).';
      el.joinCodeError.classList.remove('hidden');
      return;
    }
    el.joinCodeError.classList.add('hidden');
    engine.startNewMatch({
      mode: 'challenge',
      difficulty: parsed.difficulty,
      rounds: parsed.rounds,
      seed: parsed.seed,
      challengeMeta: {
        challenger: parsed.challenger,
        scoreToBeat: parsed.scoreToBeat
      }
    });
    closeModal(el.modalFriends);
    renderAll();
    showToast(`Joined ${parsed.challenger}'s Challenge`);
  });

  el.friendTabs.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      el.friendTabs.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const targetTab = btn.dataset.ftab;
      document.querySelectorAll('.friend-tab-panel').forEach((p) => p.classList.add('hidden'));
      document.getElementById(`ftab-${targetTab}`).classList.remove('hidden');
      if (targetTab === 'code') updateChallengeCodeDisplay();
      if (targetTab === 'radar') renderRadarList();
    });
  });

  el.btnOpenFriends.addEventListener('click', () => {
    partyDraft[0] = {
      characterId: state.players[0].characterId,
      name: state.players[0].name
    };
    renderPartyRoster();
    updateChallengeCodeDisplay();
    renderRadarList();
    openModal(el.modalFriends);
  });

  const radar = createFriendRadar(
    (peers) => {
      nearbyPeers = peers;
      if (peers.length > 0) {
        el.radarBadge.textContent = String(peers.length);
        el.radarBadge.classList.remove('hidden');
      } else {
        el.radarBadge.classList.add('hidden');
      }
      if (!el.modalFriends.classList.contains('hidden')) {
        renderRadarList();
      }
    },
    (invite) => {
      el.incomingInviteBox.classList.remove('hidden');
      el.incomingInviteBox.innerHTML = `
        <div>
          <strong>Challenge Invite from ${invite.fromName}</strong>
          <div class="muted-label">Code: ${invite.code}</div>
        </div>
        <button id="btnAcceptInvite" class="sharp-btn primary sm">Accept</button>
      `;
      document.getElementById('btnAcceptInvite').addEventListener('click', () => {
        const parsed = decodeChallengeCode(invite.code);
        if (parsed) {
          engine.startNewMatch({
            mode: 'challenge',
            difficulty: parsed.difficulty,
            rounds: parsed.rounds,
            seed: parsed.seed,
            challengeMeta: {
              challenger: invite.fromName,
              scoreToBeat: parsed.scoreToBeat
            }
          });
          el.incomingInviteBox.classList.add('hidden');
          closeModal(el.modalFriends);
          renderAll();
          showToast(`Playing ${invite.fromName}'s Challenge`);
        }
      });
      showToast(`Invite received from ${invite.fromName}`);
    }
  );

  radar.init(() => ({
    name: state.players[0].name,
    characterId: state.players[0].characterId,
    difficulty: state.difficulty
  }));

  function renderRadarList() {
    el.radarList.innerHTML = '';
    if (nearbyPeers.length === 0) {
      el.radarList.innerHTML =
        '<p class="muted-label" style="text-align:center;padding:12px;">No other open Hues &amp; Cues tabs found yet.</p>';
      return;
    }
    nearbyPeers.forEach((peer) => {
      const ch = engine.getCharacter(peer.characterId);
      const row = document.createElement('div');
      row.className = 'radar-peer-row';
      row.innerHTML = `
        <div class="standing-left">
          <div class="mini-avatar" style="background:${ch.bg}">${avatarMarkup(ch)}</div>
          <div>
            <strong></strong>
            <div class="muted-label">${DIFFICULTIES[peer.difficulty]?.badge || 'Classic'}</div>
          </div>
        </div>
        <button class="sharp-btn primary sm">Send Challenge</button>
      `;
      row.querySelector('strong').textContent = peer.name;
      row.querySelector('button').addEventListener('click', () => {
        radar.sendChallengeInvite(peer.tabId, engine.getCurrentChallengeCode());
        showToast(`Sent invite to ${peer.name}`);
      });
      el.radarList.appendChild(row);
    });
  }

  el.btnScanRadar.addEventListener('click', () => {
    radar.scanNow();
    renderRadarList();
    showToast('Scanning nearby tabs...');
  });

  el.btnOpenHowTo.addEventListener('click', () => {
    openModal(el.modalHowTo);
  });

  function openMatchSummary() {
    const sorted = state.players.slice().sort((a, b) => b.score - a.score);
    const winner = sorted[0];
    const maxPts = state.roundsPerMatch * 3;
    const ch = engine.getCharacter(winner.characterId);

    el.summaryTitle.textContent =
      state.players.length > 1 ? `${winner.name} Wins` : 'Match Complete';

    let challengeVerdict = '';
    if (state.challengeMeta && state.challengeMeta.scoreToBeat !== null) {
      if (winner.score > state.challengeMeta.scoreToBeat) {
        challengeVerdict = `<p style="color:#1b7a58;font-weight:700;margin:8px 0 0;">You beat ${state.challengeMeta.challenger}'s ${state.challengeMeta.scoreToBeat} pts.</p>`;
      } else if (winner.score === state.challengeMeta.scoreToBeat) {
        challengeVerdict = `<p style="color:#5c46c9;font-weight:700;margin:8px 0 0;">Tied with ${state.challengeMeta.challenger} at ${winner.score} pts.</p>`;
      } else {
        challengeVerdict = `<p style="color:#c9386b;font-weight:700;margin:8px 0 0;">${state.challengeMeta.challenger} scored ${state.challengeMeta.scoreToBeat} pts.</p>`;
      }
    }

    const roundChips = state.matchHistory
      .map(
        (m) => `
        <div class="summary-round-chip">
          <span class="dot" style="background:${m.target.hsl}"></span>
          R${m.roundNumber}: ${m.target.coord}
        </div>
      `
      )
      .join('');

    el.summaryBody.innerHTML = `
      <div class="summary-score-hero">
        <div class="mini-avatar xl" style="margin:0 auto 10px;background:${ch.bg}">${avatarMarkup(ch)}</div>
        <div class="big-num">${winner.score} / ${maxPts} pts</div>
        <div class="muted-label">${winner.exactHits} Exact (3pt) · ${winner.closeHits} Close 3×3 (1pt)</div>
        ${challengeVerdict}
        <div class="summary-rounds-strip">${roundChips}</div>
      </div>
    `;

    openModal(el.modalMatchSummary);
    if (winner.score >= Math.ceil(maxPts * 0.5)) {
      launchConfetti();
    }
  }

  el.btnSummaryShare.addEventListener('click', () => {
    const code = engine.getCurrentChallengeCode();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(
        () => showToast(`Copied ${code}`),
        () => showToast(`Code: ${code}`)
      );
    } else {
      showToast(`Code: ${code}`);
    }
  });

  el.btnSummaryPlayAgain.addEventListener('click', () => {
    closeModal(el.modalMatchSummary);
    engine.startNewMatch({
      mode: state.mode === 'challenge' ? 'solo' : state.mode,
      difficulty: state.difficulty,
      rounds: state.roundsPerMatch,
      partyPlayers:
        state.mode === 'party-algo' || state.mode === 'party-cuegiver'
          ? state.players
          : undefined
    });
    renderAll();
  });

  // ========================================================================
  // CORE GAMEPLAY CONTROLS
  // ========================================================================

  el.btnNextHint.addEventListener('click', () => {
    if (engine.revealNextHint()) {
      renderHintsPanel();
      renderBoardHighlights();
    }
  });

  el.cueInputs.forEach((inp) => {
    inp.addEventListener('input', validateCueSetupButton);
  });

  el.btnStartCueRound.addEventListener('click', () => {
    const hintStrings = Array.from(el.cueInputs).map((i) => i.value);
    if (engine.submitCustomRound(state.customCueDraft.targetTile, hintStrings)) {
      el.cueInputs.forEach((i) => (i.value = ''));
      el.customTargetSwatch.style.background = '';
      el.customTargetSwatch.classList.add('empty');
      el.customTargetLabel.textContent = 'Click a secret tile on the board';
      renderAll();
      showToast('Cues locked. Pass to first guesser.');
    }
  });

  el.btnLockGuess.addEventListener('click', () => {
    const result = engine.lockInCurrentGuess();
    if (!result) return;

    if (result.tryContinued) {
      renderAll();
      if (result.tryResult.outcome === 'close') {
        showToast(`Hot! Inside 3×3 (+1 pt locked) · ${result.triesLeft} tries left`);
      } else {
        showToast(`Miss · ${result.triesLeft} ${result.triesLeft === 1 ? 'try' : 'tries'} left`);
      }
      return;
    }

    if (!result.roundFinished) {
      renderAll();
      showToast(`Next up: ${result.nextPlayer.name}`);
      return;
    }

    renderAll();
    const first = result.summary.playerResults[0];
    if (first && first.outcome === 'exact') {
      launchConfetti();
    }
  });

  el.btnNextRound.addEventListener('click', () => {
    const adv = engine.advanceAfterReveal();
    renderAll();
    if (adv.matchComplete) {
      openMatchSummary();
    }
  });

  el.btnNewMatchQuick.addEventListener('click', () => {
    engine.startNewMatch({
      mode: state.mode === 'challenge' ? 'solo' : state.mode,
      difficulty: state.difficulty,
      rounds: state.roundsPerMatch,
      partyPlayers:
        state.mode === 'party-algo' || state.mode === 'party-cuegiver'
          ? state.players
          : undefined
    });
    renderAll();
    showToast('Restarted match');
  });

  window.addEventListener('resize', () => {
    if (hasEnteredGame && (state.phase === 'round-reveal' || state.phase === 'match-complete')) {
      renderBoardHighlights();
    }
  });

  // Start on the Character Selection Entry Page
  renderOnboardingScreen();
})();
