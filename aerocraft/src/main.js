(function (global) {
  'use strict';

  const AeroCraft = (global.AeroCraft = global.AeroCraft || {});
  const Parts = AeroCraft.Parts;

  const STORAGE_KEY = 'aerocraft_saved_planes_v1';
  const COLOR_SWATCHES = ['#f8fafc', '#ef4444', '#f97316', '#facc15', '#22c55e', '#0ea5e9', '#6366f1', '#1e293b'];

  const canvas = document.getElementById('viewport');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Separate scenes for crisp Hangar lighting vs World daylight
  const hangarScene = new THREE.Scene();
  hangarScene.background = new THREE.Color(0x0b1220);
  hangarScene.fog = new THREE.Fog(0x0b1220, 18, 52);

  const flightScene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.2, 7000);

  // Build Hangar Environment
  function setupHangarScene() {
    const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x1e293b, 0.85);
    hangarScene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(8, 14, 10);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    hangarScene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rim.position.set(-10, 6, -12);
    hangarScene.add(rim);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(32, 48),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5, metalness: 0.35 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.25;
    floor.receiveShadow = true;
    hangarScene.add(floor);

    const grid = new THREE.GridHelper(36, 36, 0x38bdf8, 0x1e293b);
    grid.position.y = -1.24;
    grid.material.opacity = 0.45;
    grid.material.transparent = true;
    hangarScene.add(grid);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.4, 4.65, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -1.23;
    hangarScene.add(ring);
  }
  setupHangarScene();

  // Build Flight World & Controller
  const world = AeroCraft.World.buildWorld(flightScene);
  const flight = new AeroCraft.FlightController(flightScene, camera, world);

  // Application State
  let mode = 'hangar'; // 'hangar' | 'flight'
  let activeTab = 'airframe';
  let config = Parts.getDefaultConfig();
  let showMarkers = true;
  let testEngine = false;
  let hangarMesh = null;

  // Hangar Orbit Camera
  let orbitYaw = 0.68;
  let orbitPitch = 0.28;
  let orbitDist = 9.2;
  let isDragging = false;
  let dragLastX = 0;
  let dragLastY = 0;

  function loadSavedPlanes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function savePlaneToStorage(cfg) {
    const list = loadSavedPlanes();
    const copy = Object.assign({}, cfg, { savedAt: Date.now() });
    const existingIdx = list.findIndex((p) => p.name === copy.name);
    if (existingIdx >= 0) {
      list[existingIdx] = copy;
    } else {
      list.unshift(copy);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 16)));
  }

  function deleteSavedPlane(idx) {
    const list = loadSavedPlanes();
    list.splice(idx, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    renderTab();
  }

  function rebuildHangarPlane() {
    if (hangarMesh) {
      hangarScene.remove(hangarMesh);
    }
    hangarMesh = AeroCraft.PlaneMesh.buildPlaneMesh(config, { showMarkers });
    // Rest cleanly above grid floor
    const stats = hangarMesh.userData.stats;
    hangarMesh.position.set(0, stats.groundHeight - 1.24, 0);
    hangarScene.add(hangarMesh);
    updateEngineeringPanel(stats);
  }

  function updateEngineeringPanel(stats) {
    const badge = document.getElementById('stability-badge');
    badge.textContent = stats.stabilityLabel;
    badge.className = 'pill ' + stats.stabilityTone;

    document.getElementById('stability-tip').textContent = stats.stabilityTip;

    // Static margin pin (-0.6 to +1.0 mapped to 5%..95%)
    const norm = Math.max(0.05, Math.min(0.95, (stats.staticMargin + 0.55) / 1.45));
    document.getElementById('balance-pin').style.left = (norm * 100).toFixed(1) + '%';

    const grid = document.getElementById('stats-grid');
    const statItems = [
      { label: 'Total Mass', val: stats.totalMass + ' kg', pct: Math.min(100, (stats.totalMass / 950) * 100) },
      { label: 'Thrust / Weight', val: stats.twr.toFixed(2) + 'x', pct: Math.min(100, (stats.twr / 1.8) * 100) },
      { label: 'Top Speed', val: stats.maxSpeedKts + ' kts', pct: Math.min(100, (stats.maxSpeedKts / 320) * 100) },
      { label: 'Stall Speed', val: stats.stallSpeedKts + ' kts', pct: Math.min(100, (stats.stallSpeedKts / 85) * 100) },
      { label: 'Wing Area', val: stats.wingArea + ' m²', pct: Math.min(100, (stats.wingArea / 22) * 100) },
      { label: 'Agility', val: stats.agility + ' / 100', pct: stats.agility }
    ];

    grid.innerHTML = statItems
      .map(
        (s) => `
      <div class="stat-box">
        <div class="stat-label">${s.label}</div>
        <div class="stat-val">${s.val}</div>
        <div class="stat-bar"><div class="stat-fill" style="width:${Math.round(s.pct)}%"></div></div>
      </div>`
      )
      .join('');

    const badges = [];
    if (stats.waterCapable) badges.push('Water Takeoff & Landing');
    if (stats.retractableGear) badges.push('Retractable Gear (G)');
    if (stats.isGlider) badges.push('Thermal Soarer');
    if (stats.engine.kind === 'jet') badges.push('Afterburner Boost');
    document.getElementById('special-badges').innerHTML = badges
      .map((b) => `<span class="special-chip">${b}</span>`)
      .join('');
  }

  function renderPartSelector(title, catalogObj, configKey, tagFormatter) {
    const items = Object.values(catalogObj);
    return `
      <div>
        <h3 class="section-title">${title}</h3>
        <div class="part-grid">
          ${items
            .map((item) => {
              const selected = config[configKey] === item.id ? 'selected' : '';
              return `
              <button class="part-card ${selected}" data-key="${configKey}" data-val="${item.id}">
                <div class="part-card-top">
                  <span class="part-card-name">${item.name}</span>
                  <span class="part-card-tag">${tagFormatter(item)}</span>
                </div>
                <div class="part-card-desc">${item.desc}</div>
              </button>`;
            })
            .join('')}
        </div>
      </div>`;
  }

  function renderSlider(label, key, min, max, step, unit) {
    const val = Number(config[key]);
    return `
      <div class="slider-row">
        <div class="slider-top">
          <span>${label}</span>
          <strong id="lbl-${key}">${val}${unit}</strong>
        </div>
        <input type="range" data-slider="${key}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${val}" />
      </div>`;
  }

  function renderColorPicker(label, key) {
    const current = (config[key] || '#ffffff').toLowerCase();
    return `
      <div class="color-row">
        <span>${label}</span>
        <div class="color-swatches">
          ${COLOR_SWATCHES.map(
            (hex) =>
              `<button class="swatch ${current === hex ? 'active' : ''}" data-colorkey="${key}" data-hex="${hex}" style="background:${hex}"></button>`
          ).join('')}
          <input type="color" data-colorinput="${key}" value="${current}" />
        </div>
      </div>`;
  }

  function renderTab() {
    const container = document.getElementById('tab-content');
    let html = '';

    if (activeTab === 'airframe') {
      html += renderPartSelector('Cockpit & Nose', Parts.COCKPITS, 'cockpit', (i) => `${i.mass} kg`);
      html += renderPartSelector('Fuselage Core', Parts.FUSELAGES, 'fuselage', (i) => `${i.mass} kg`);
      html += renderPartSelector('Tail Empennage', Parts.TAILS, 'tail', (i) => `Stab ${i.stability}x`);
    } else if (activeTab === 'wings') {
      html += renderPartSelector('Wing Planform', Parts.WINGS, 'wing', (i) => `Lift ${i.liftCoeff}x`);
      html += `<h3 class="section-title">Wing Geometry &amp; Balance</h3>`;
      html += renderSlider('Wing Span', 'wingSpan', 4.5, 12.5, 0.2, ' m');
      html += renderSlider('Wing Sweep', 'wingSweep', -6, 38, 1, '°');
      html += renderSlider('Dihedral Angle', 'wingDihedral', -5, 10, 1, '°');
      html += renderSlider('Wing Position (Fore / Aft)', 'wingPos', -1.0, 1.0, 0.05, ' m');
      html += renderSlider('Tail Size Scale', 'tailScale', 0.75, 1.35, 0.05, 'x');
    } else if (activeTab === 'engine') {
      html += renderPartSelector('Propulsion System', Parts.ENGINES, 'engine', (i) =>
        i.kind === 'glider' ? '0 N' : `${i.thrust} N`
      );
    } else if (activeTab === 'gear') {
      html += renderPartSelector('Landing Gear', Parts.GEARS, 'gear', (i) =>
        i.waterCapable ? 'Amphibian' : i.retractable ? 'Retractable' : `${i.mass} kg`
      );
      html += `<h3 class="section-title">Paint &amp; Wingtip Smoke</h3>`;
      html += renderColorPicker('Primary Paint', 'primaryColor');
      html += renderColorPicker('Accent Stripe', 'accentColor');
      html += renderColorPicker('Smoke Trail', 'smokeColor');

      const finishes = [
        { id: 'gloss', name: 'Gloss Coat', desc: 'Clean high-visibility aviation paint' },
        { id: 'metallic', name: 'Metallic', desc: 'Reflective brushed alloy sheen' },
        { id: 'matte', name: 'Stealth Matte', desc: 'Low-glare tactical flat finish' }
      ];
      html += `<div><h3 class="section-title">Surface Finish</h3><div class="part-grid">`;
      html += finishes
        .map(
          (f) => `
        <button class="part-card ${config.finish === f.id ? 'selected' : ''}" data-key="finish" data-val="${f.id}">
          <div class="part-card-top"><span class="part-card-name">${f.name}</span></div>
          <div class="part-card-desc">${f.desc}</div>
        </button>`
        )
        .join('');
      html += `</div></div>`;
    } else if (activeTab === 'presets') {
      html += `<h3 class="section-title">Factory Presets</h3><div class="part-grid">`;
      html += Parts.PRESETS.map(
        (p) => `
        <button class="part-card" data-preset="${p.id}">
          <div class="part-card-top">
            <span class="part-card-name">${p.name}</span>
            <span class="part-card-tag">Load</span>
          </div>
          <div class="part-card-desc">${p.tagline}</div>
        </button>`
      ).join('');
      html += `</div>`;

      const saved = loadSavedPlanes();
      html += `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
        <h3 class="section-title" style="margin:0;">Your Saved Hangar (${saved.length})</h3>
        <button id="btn-save-design" class="btn btn-primary btn-sm">Save Current</button>
      </div>`;

      if (saved.length === 0) {
        html += `<p class="tip-box" style="margin-top:4px;">No custom designs saved yet. Customize your plane and click <b>Save Current</b>.</p>`;
      } else {
        html += `<div class="part-grid">`;
        html += saved
          .map(
            (s, idx) => `
          <div class="part-card" style="display:flex;justify-content:space-between;align-items:center;">
            <div data-load-saved="${idx}" style="flex:1;cursor:pointer;">
              <div class="part-card-name">${s.name}</div>
              <div class="part-card-desc">${(Parts.WINGS[s.wing] || {}).name || s.wing} &bull; ${(Parts.ENGINES[s.engine] || {}).name || s.engine}</div>
            </div>
            <button class="btn-chip" data-del-saved="${idx}" title="Delete">&times;</button>
          </div>`
          )
          .join('');
        html += `</div>`;
      }
    }

    container.innerHTML = html;

    // Bind dynamic tab controls
    container.querySelectorAll('[data-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AeroCraft.Audio.playClick();
        config[btn.dataset.key] = btn.dataset.val;
        rebuildHangarPlane();
        renderTab();
      });
    });

    container.querySelectorAll('[data-slider]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const key = inp.dataset.slider;
        const val = parseFloat(inp.value);
        config[key] = val;
        const lbl = document.getElementById('lbl-' + key);
        if (lbl) lbl.textContent = val + inp.dataset.unit;
        rebuildHangarPlane();
      });
    });

    container.querySelectorAll('[data-colorkey]').forEach((sw) => {
      sw.addEventListener('click', () => {
        AeroCraft.Audio.playClick();
        config[sw.dataset.colorkey] = sw.dataset.hex;
        rebuildHangarPlane();
        renderTab();
      });
    });

    container.querySelectorAll('[data-colorinput]').forEach((ci) => {
      ci.addEventListener('input', () => {
        config[ci.dataset.colorinput] = ci.value;
        rebuildHangarPlane();
      });
    });

    container.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = Parts.PRESETS.find((p) => p.id === btn.dataset.preset);
        if (preset) {
          AeroCraft.Audio.playClick();
          config = Object.assign({}, preset.config);
          document.getElementById('plane-name').value = config.name;
          rebuildHangarPlane();
          renderTab();
        }
      });
    });

    const saveBtn = document.getElementById('btn-save-design');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        AeroCraft.Audio.playClick();
        savePlaneToStorage(config);
        renderTab();
      });
    }

    container.querySelectorAll('[data-load-saved]').forEach((el) => {
      el.addEventListener('click', () => {
        const saved = loadSavedPlanes();
        const item = saved[Number(el.dataset.loadSaved)];
        if (item) {
          AeroCraft.Audio.playClick();
          config = Object.assign({}, item);
          document.getElementById('plane-name').value = config.name;
          rebuildHangarPlane();
          renderTab();
        }
      });
    });

    container.querySelectorAll('[data-del-saved]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        AeroCraft.Audio.playClick();
        deleteSavedPlane(Number(el.dataset.delSaved));
      });
    });
  }

  // Hangar UI Event Wiring
  document.querySelectorAll('#builder-tabs .tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      AeroCraft.Audio.playClick();
      document.querySelectorAll('#builder-tabs .tab').forEach((t) => t.classList.remove('active'));
      tabBtn.classList.add('active');
      activeTab = tabBtn.dataset.tab;
      renderTab();
    });
  });

  document.getElementById('plane-name').addEventListener('input', (e) => {
    config.name = e.target.value || 'Custom Craft';
  });

  document.getElementById('btn-markers').addEventListener('click', (e) => {
    showMarkers = !showMarkers;
    e.currentTarget.classList.toggle('active', showMarkers);
    if (hangarMesh && hangarMesh.userData.markersGroup) {
      hangarMesh.userData.markersGroup.visible = showMarkers;
    }
    AeroCraft.Audio.playClick();
  });

  document.getElementById('btn-test-engine').addEventListener('click', (e) => {
    testEngine = !testEngine;
    e.currentTarget.classList.toggle('active', testEngine);
    AeroCraft.Audio.playClick();
  });

  document.getElementById('btn-randomize').addEventListener('click', () => {
    AeroCraft.Audio.playClick();
    const pick = (obj) => {
      const keys = Object.keys(obj);
      return keys[Math.floor(Math.random() * keys.length)];
    };
    config = Object.assign({}, config, {
      name: 'Aero-' + Math.floor(100 + Math.random() * 899),
      cockpit: pick(Parts.COCKPITS),
      fuselage: pick(Parts.FUSELAGES),
      wing: pick(Parts.WINGS),
      tail: pick(Parts.TAILS),
      engine: pick(Parts.ENGINES),
      gear: pick(Parts.GEARS),
      wingSpan: Number((5.2 + Math.random() * 6.0).toFixed(1)),
      wingSweep: Math.round(-2 + Math.random() * 34),
      wingDihedral: Math.round(-2 + Math.random() * 10),
      wingPos: Number((-0.4 + Math.random() * 0.8).toFixed(2)),
      primaryColor: COLOR_SWATCHES[Math.floor(Math.random() * COLOR_SWATCHES.length)],
      accentColor: COLOR_SWATCHES[Math.floor(Math.random() * COLOR_SWATCHES.length)]
    });
    document.getElementById('plane-name').value = config.name;
    rebuildHangarPlane();
    renderTab();
  });

  function toggleMute() {
    const next = !AeroCraft.Audio.muted;
    AeroCraft.Audio.init();
    AeroCraft.Audio.setMuted(next);
    const label = next ? 'Sound: Off' : 'Sound: On';
    document.getElementById('btn-mute-hangar').textContent = label;
    document.getElementById('btn-mute-flight').textContent = label;
  }
  document.getElementById('btn-mute-hangar').addEventListener('click', toggleMute);
  document.getElementById('btn-mute-flight').addEventListener('click', toggleMute);

  function enterFlight(airborne) {
    AeroCraft.Audio.init();
    AeroCraft.Audio.playClick();
    mode = 'flight';
    testEngine = false;
    document.getElementById('btn-test-engine').classList.remove('active');
    document.getElementById('hangar-ui').classList.add('hidden');
    document.getElementById('flight-hud').classList.remove('hidden');
    document.getElementById('hud-craft-name').textContent = config.name || 'Custom Craft';

    flight.startFlight(config, airborne);
    updateFlightButtons();
  }

  function returnToHangar() {
    AeroCraft.Audio.playClick();
    mode = 'hangar';
    flight.stopFlight();
    document.getElementById('flight-hud').classList.add('hidden');
    document.getElementById('hangar-ui').classList.remove('hidden');
    camera.fov = 54;
    camera.up.set(0, 1, 0);
    camera.updateProjectionMatrix();
    rebuildHangarPlane();
  }

  document.getElementById('btn-fly-runway').addEventListener('click', () => enterFlight(false));
  document.getElementById('btn-fly-air').addEventListener('click', () => enterFlight(true));
  document.getElementById('btn-back-hangar').addEventListener('click', returnToHangar);

  // Flight HUD Actions
  function updateFlightButtons() {
    const camName = AeroCraft.CAMERA_MODES[flight.camModeIdx];
    document.getElementById('btn-camera').textContent = `Cam: ${camName} (C)`;

    const gearBtn = document.getElementById('btn-gear');
    if (flight.stats && flight.stats.retractableGear) {
      gearBtn.classList.remove('hidden');
      gearBtn.textContent = `Gear: ${flight.gearDown ? 'Down' : 'Up'} (G)`;
    } else {
      gearBtn.classList.add('hidden');
    }
  }

  document.getElementById('btn-camera').addEventListener('click', () => {
    flight.cycleCamera();
    updateFlightButtons();
  });

  document.getElementById('btn-gear').addEventListener('click', () => {
    flight.toggleGear();
    updateFlightButtons();
  });

  document.getElementById('btn-reset-runway').addEventListener('click', () => {
    flight.resetPlane(false);
    updateFlightButtons();
  });

  document.getElementById('btn-reset-air').addEventListener('click', () => {
    flight.resetPlane(true);
    updateFlightButtons();
  });

  document.getElementById('btn-crash-reset').addEventListener('click', () => {
    flight.resetPlane(false);
    updateFlightButtons();
  });

  function startOrToggleChallenge() {
    const active = flight.toggleChallenge();
    const btn = document.getElementById('btn-challenge');
    const pill = document.getElementById('challenge-status');
    btn.textContent = active ? 'Stop Challenge' : 'Start Ring Challenge (12 Rings)';
    pill.classList.toggle('hidden', !active);
    document.getElementById('challenge-complete').classList.add('hidden');
  }
  document.getElementById('btn-challenge').addEventListener('click', startOrToggleChallenge);
  document.getElementById('btn-victory-retry').addEventListener('click', () => {
    flight.toggleChallenge(true);
    document.getElementById('challenge-complete').classList.add('hidden');
  });

  // Throttle Slider & Chips
  const throttleSlider = document.getElementById('throttle-slider');
  throttleSlider.addEventListener('input', () => {
    flight.throttle = Number(throttleSlider.value) / 100;
  });

  document.querySelectorAll('[data-thr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      flight.throttle = Number(btn.dataset.thr) / 100;
    });
  });

  document.getElementById('btn-mouse-stick').addEventListener('click', (e) => {
    flight.mouseStick = !flight.mouseStick;
    e.currentTarget.textContent = `Mouse Stick: ${flight.mouseStick ? 'On' : 'Off'} (M)`;
    e.currentTarget.classList.toggle('active', flight.mouseStick);
  });

  document.getElementById('btn-invert-pitch').addEventListener('click', (e) => {
    flight.invertPitch = !flight.invertPitch;
    e.currentTarget.textContent = `Invert Pitch: ${flight.invertPitch ? 'On' : 'Off'} (I)`;
    e.currentTarget.classList.toggle('active', flight.invertPitch);
  });

  document.getElementById('btn-toggle-help').addEventListener('click', () => {
    document.getElementById('controls-help').classList.toggle('hidden');
  });

  // Mouse & Wheel Controls (Hangar Orbit + Flight Orbit/MouseStick)
  canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
    AeroCraft.Audio.init();
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  window.addEventListener('mousemove', (e) => {
    if (mode === 'hangar' && isDragging) {
      const dx = e.clientX - dragLastX;
      const dy = e.clientY - dragLastY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      orbitYaw -= dx * 0.008;
      orbitPitch = Math.max(-0.15, Math.min(1.2, orbitPitch + dy * 0.007));
    } else if (mode === 'flight') {
      if (isDragging && AeroCraft.CAMERA_MODES[flight.camModeIdx] === 'Orbit') {
        const dx = e.clientX - dragLastX;
        const dy = e.clientY - dragLastY;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        flight.orbitYaw -= dx * 0.008;
        flight.orbitPitch = Math.max(-0.2, Math.min(1.1, flight.orbitPitch + dy * 0.007));
      }
      if (flight.mouseStick) {
        flight.mouseStickX = (e.clientX / window.innerWidth) * 2 - 1;
        flight.mouseStickY = (e.clientY / window.innerHeight) * 2 - 1;
      }
    }
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      if (mode === 'hangar') {
        orbitDist = Math.max(4.5, Math.min(20, orbitDist + e.deltaY * 0.008));
      } else if (AeroCraft.CAMERA_MODES[flight.camModeIdx] === 'Orbit') {
        flight.orbitDist = Math.max(6, Math.min(35, flight.orbitDist + e.deltaY * 0.012));
      }
    },
    { passive: true }
  );

  // Keyboard Controls
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type === 'text') {
      return;
    }
    flight.keys[e.code] = true;

    if (mode === 'flight') {
      if (e.code === 'KeyC') {
        flight.cycleCamera();
        updateFlightButtons();
      } else if (e.code === 'KeyG') {
        flight.toggleGear();
        updateFlightButtons();
      } else if (e.code === 'KeyR') {
        flight.resetPlane(false);
        updateFlightButtons();
      } else if (e.code === 'KeyH') {
        document.getElementById('controls-help').classList.toggle('hidden');
      } else if (e.code === 'KeyM') {
        document.getElementById('btn-mouse-stick').click();
      } else if (e.code === 'KeyI') {
        document.getElementById('btn-invert-pitch').click();
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    flight.keys[e.code] = false;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Radar Minimap Drawing
  const radarCanvas = document.getElementById('radar-canvas');
  const rCtx = radarCanvas.getContext('2d');

  function drawRadar() {
    const w = radarCanvas.width;
    const h = radarCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const range = 1800; // meters radius
    const scale = (cx - 8) / range;

    rCtx.clearRect(0, 0, w, h);

    // Rings
    rCtx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    rCtx.lineWidth = 1;
    [0.33, 0.66, 1.0].forEach((frac) => {
      rCtx.beginPath();
      rCtx.arc(cx, cy, (cx - 8) * frac, 0, Math.PI * 2);
      rCtx.stroke();
    });

    const yawRad = (flight.headingDeg * Math.PI) / 180;
    const cos = Math.cos(yawRad);
    const sin = Math.sin(yawRad);

    function toRadar(wx, wz) {
      const dx = wx - flight.pos.x;
      const dz = wz - flight.pos.z;
      // Rotate world delta so aircraft forward is always UP on radar
      const rx = dx * cos + dz * sin;
      const ry = -dx * sin + dz * cos;
      return {
        x: cx + rx * scale,
        y: cy + ry * scale
      };
    }

    // Runway Marker (centered at 0, -75)
    const r1 = toRadar(0, 125);
    const r2 = toRadar(0, -275);
    rCtx.strokeStyle = '#e2e8f0';
    rCtx.lineWidth = 3;
    rCtx.beginPath();
    rCtx.moveTo(r1.x, r1.y);
    rCtx.lineTo(r2.x, r2.y);
    rCtx.stroke();

    // Thermals
    rCtx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    for (const th of world.thermals) {
      const p = toRadar(th.x, th.z);
      if (Math.hypot(p.x - cx, p.y - cy) < cx - 4) {
        rCtx.beginPath();
        rCtx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        rCtx.fill();
      }
    }

    // Sky Rings
    world.rings.forEach((ring, idx) => {
      const p = toRadar(ring.position.x, ring.position.z);
      const dist = Math.hypot(p.x - cx, p.y - cy);
      const clampedX = dist > cx - 6 ? cx + ((p.x - cx) / dist) * (cx - 6) : p.x;
      const clampedY = dist > cx - 6 ? cy + ((p.y - cy) / dist) * (cx - 6) : p.y;

      const isTarget = flight.challengeActive && idx === flight.activeRingIdx;
      rCtx.fillStyle = isTarget ? '#f97316' : ring.cleared ? '#22c55e' : '#fbbf24';
      rCtx.beginPath();
      rCtx.arc(clampedX, clampedY, isTarget ? 4.5 : 2.5, 0, Math.PI * 2);
      rCtx.fill();
    });

    // Player Arrow at Center
    rCtx.fillStyle = '#ffffff';
    rCtx.beginPath();
    rCtx.moveTo(cx, cy - 6);
    rCtx.lineTo(cx - 4, cy + 5);
    rCtx.lineTo(cx + 4, cy + 5);
    rCtx.closePath();
    rCtx.fill();
  }

  function updateHUD() {
    const knots = Math.round(flight.speedMs * 1.944);
    const altFt = Math.max(0, Math.round(flight.pos.y * 3.281));
    const vsiFpm = Math.round(flight.vsiMs * 196.85);

    document.getElementById('hud-knots').textContent = knots;
    document.getElementById('hud-aoa').textContent = `AoA ${flight.aoaDeg.toFixed(1)}°`;
    document.getElementById('hud-alt').textContent = altFt;
    document.getElementById('hud-vsi').textContent = `VSI ${vsiFpm >= 0 ? '+' : ''}${vsiFpm} fpm`;
    document.getElementById('heading-tape').textContent =
      `HDG ${String(flight.headingDeg).padStart(3, '0')}°`;

    const thrPct = Math.round(flight.throttle * 100);
    document.getElementById('hud-throttle-pct').textContent =
      flight.stats.isGlider
        ? flight.boosting
          ? 'TOW BOOST'
          : 'GLIDE'
        : flight.boosting
          ? `${thrPct}% + BOOST`
          : `${thrPct}%`;
    throttleSlider.value = thrPct;

    // Artificial Horizon (extract pitch & roll from quaternion)
    const euler = new THREE.Euler().setFromQuaternion(flight.quat, 'YXZ');
    const pitchPx = THREE.MathUtils.clamp((euler.x * 180) / Math.PI * 1.8, -70, 70);
    const rollDeg = (-euler.z * 180) / Math.PI;
    document
      .getElementById('horizon-group')
      .setAttribute('transform', `rotate(${rollDeg.toFixed(1)}) translate(0, ${pitchPx.toFixed(1)})`);

    // Alerts
    document.getElementById('stall-alert').classList.toggle('hidden', !flight.isStalling);
    document.getElementById('thermal-alert').classList.toggle('hidden', !flight.inThermal);

    const crashBanner = document.getElementById('crash-alert');
    crashBanner.classList.toggle('hidden', !flight.crashed);
    if (flight.crashed) {
      document.getElementById('crash-reason').textContent = flight.crashReason;
    }

    // Challenge UI
    if (flight.challengeActive) {
      document.getElementById('challenge-rings').textContent =
        `${flight.ringsCleared} / ${world.rings.length}`;
      document.getElementById('challenge-timer').textContent = `${flight.challengeTime.toFixed(1)}s`;
      const completeBanner = document.getElementById('challenge-complete');
      completeBanner.classList.toggle('hidden', !flight.challengeFinished);
      if (flight.challengeFinished) {
        document.getElementById('victory-text').textContent =
          `All 12 Rings Cleared in ${flight.challengeTime.toFixed(1)}s! (Best: ${flight.bestChallengeTime.toFixed(1)}s)`;
      }
    }

    drawRadar();
  }

  // Main Render Loop
  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const elapsed = now / 1000;

    if (mode === 'hangar') {
      if (!isDragging) {
        orbitYaw += dt * 0.14;
      }
      camera.position.set(
        Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
        0.5 + Math.sin(orbitPitch) * orbitDist,
        Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDist
      );
      camera.lookAt(0, 0.15, 0);

      if (hangarMesh) {
        const ud = hangarMesh.userData;
        const speed = testEngine ? 38 : 2.5;
        for (const prop of ud.propellers) {
          prop.rotation.z += dt * speed;
          if (prop.userData.blurDisc) {
            prop.userData.blurDisc.material.opacity = testEngine ? 0.24 : 0.04;
          }
        }
        for (const flame of ud.flames) {
          flame.visible = testEngine;
          if (testEngine) {
            const flk = 0.9 + Math.sin(elapsed * 42) * 0.15;
            flame.scale.set(1, 1, 1.3 * flk);
          }
        }
      }
      renderer.render(hangarScene, camera);
    } else {
      flight.update(dt, elapsed);
      updateHUD();
      renderer.render(flightScene, camera);
    }
  }

  // Initial Setup
  rebuildHangarPlane();
  renderTab();
  const params = new URLSearchParams(window.location.search);
  const autoLaunch = params.get('autolaunch');
  if (autoLaunch === 'air' || autoLaunch === 'runway') {
    const presetParam = params.get('preset');
    if (presetParam) {
      const found = Parts.PRESETS.find((p) => p.id === presetParam);
      if (found) config = Object.assign({}, found.config);
    }
    enterFlight(autoLaunch === 'air');
  }
  requestAnimationFrame(animate);
})(window);
