(function (global) {
  'use strict';

  const AeroCraft = (global.AeroCraft = global.AeroCraft || {});

  const COCKPITS = {
    canopy: {
      id: 'canopy',
      name: 'Sport Canopy',
      desc: 'Balanced visibility and low drag',
      mass: 110,
      drag: 0.014,
      comOffset: -0.65,
      agility: 4
    },
    supersonic: {
      id: 'supersonic',
      name: 'Needle Nose',
      desc: 'Sleek Mach profile, minimal drag',
      mass: 125,
      drag: 0.008,
      comOffset: -0.85,
      agility: 6
    },
    bubble: {
      id: 'bubble',
      name: 'Panoramic Bubble',
      desc: 'Wide glass dome, light frame',
      mass: 95,
      drag: 0.017,
      comOffset: -0.55,
      agility: 5
    },
    cargo: {
      id: 'cargo',
      name: 'Utility Nose',
      desc: 'Heavy-duty nose with forward ballast',
      mass: 165,
      drag: 0.022,
      comOffset: -0.95,
      agility: 1
    }
  };

  const FUSELAGES = {
    carbon: {
      id: 'carbon',
      name: 'Carbon Ultralight',
      desc: 'Featherweight composite core',
      mass: 140,
      drag: 0.012,
      length: 5.2,
      radius: 0.44,
      agility: 7
    },
    alloy: {
      id: 'alloy',
      name: 'Classic Alloy',
      desc: 'Sturdy all-round airframe',
      mass: 210,
      drag: 0.016,
      length: 5.6,
      radius: 0.52,
      agility: 4
    },
    twinboom: {
      id: 'twinboom',
      name: 'Twin-Boom Hull',
      desc: 'Wide twin-spar high-stability hull',
      mass: 260,
      drag: 0.021,
      length: 5.8,
      radius: 0.54,
      agility: 3
    }
  };

  const WINGS = {
    straight: {
      id: 'straight',
      name: 'Trainer Straight',
      desc: 'High lift & gentle stall recovery',
      massPerUnit: 16,
      chord: 1.35,
      liftCoeff: 1.28,
      drag: 0.018,
      agility: 5,
      stallAoA: 20,
      colBias: 0.0
    },
    swept: {
      id: 'swept',
      name: 'Swept Fighter',
      desc: 'High speed & snappy roll authority',
      massPerUnit: 18,
      chord: 1.25,
      liftCoeff: 1.08,
      drag: 0.013,
      agility: 11,
      stallAoA: 17,
      colBias: 0.25
    },
    delta: {
      id: 'delta',
      name: 'Delta Dart',
      desc: 'Supersonic low-drag triangle wing',
      massPerUnit: 20,
      chord: 2.15,
      liftCoeff: 0.96,
      drag: 0.010,
      agility: 12,
      stallAoA: 24,
      colBias: 0.45
    },
    glider: {
      id: 'glider',
      name: 'Albatross Soarer',
      desc: 'Ultra-efficient lift for gliding & thermals',
      massPerUnit: 13,
      chord: 0.85,
      liftCoeff: 1.48,
      drag: 0.008,
      agility: 4,
      stallAoA: 16,
      colBias: 0.05
    },
    biplane: {
      id: 'biplane',
      name: 'Biplane Twin-Wing',
      desc: 'Double wings for massive lift & tight loops',
      massPerUnit: 24,
      chord: 1.05,
      liftCoeff: 1.65,
      drag: 0.032,
      agility: 10,
      stallAoA: 22,
      colBias: -0.05
    }
  };

  const TAILS = {
    standard: {
      id: 'standard',
      name: 'Standard Tail',
      desc: 'Reliable pitch & yaw stability',
      mass: 48,
      drag: 0.009,
      stability: 1.0,
      agility: 5,
      colOffset: 2.25
    },
    vtail: {
      id: 'vtail',
      name: 'V-Tail',
      desc: 'Low-drag angled ruddervators',
      mass: 38,
      drag: 0.006,
      stability: 0.85,
      agility: 8,
      colOffset: 2.15
    },
    ttail: {
      id: 'ttail',
      name: 'T-Tail',
      desc: 'High stabilizer clear of wing wash',
      mass: 52,
      drag: 0.008,
      stability: 1.15,
      agility: 6,
      colOffset: 2.35
    },
    twinfin: {
      id: 'twinfin',
      name: 'Twin-Fin Jet',
      desc: 'Dual canted fins for high-alpha control',
      mass: 62,
      drag: 0.011,
      stability: 1.22,
      agility: 10,
      colOffset: 2.3
    }
  };

  const ENGINES = {
    noseprop: {
      id: 'noseprop',
      name: 'Radial Nose Prop',
      desc: 'Classic puller propeller with crisp torque',
      kind: 'prop',
      mass: 115,
      thrust: 3200,
      drag: 0.008,
      boostMult: 1.28,
      comOffset: -1.15,
      cotOffset: -2.35
    },
    twinprop: {
      id: 'twinprop',
      name: 'Twin Wing Props',
      desc: 'Dual wing-mounted props for heavy lift',
      kind: 'prop',
      mass: 175,
      thrust: 4900,
      drag: 0.014,
      boostMult: 1.25,
      comOffset: -0.35,
      cotOffset: -0.8
    },
    turbojet: {
      id: 'turbojet',
      name: 'Afterburning Turbojet',
      desc: 'High-velocity jet exhaust with boost flame',
      kind: 'jet',
      mass: 160,
      thrust: 6400,
      drag: 0.007,
      boostMult: 1.48,
      comOffset: 1.1,
      cotOffset: 2.55
    },
    twinjets: {
      id: 'twinjets',
      name: 'Twin Supersonic Jets',
      desc: 'Extreme thrust-to-weight fighter propulsion',
      kind: 'jet',
      mass: 245,
      thrust: 9600,
      drag: 0.011,
      boostMult: 1.52,
      comOffset: 1.25,
      cotOffset: 2.65
    },
    edf: {
      id: 'edf',
      name: 'Electric Ducted Fan',
      desc: 'Quiet, clean & responsive high-efficiency drive',
      kind: 'electric',
      mass: 95,
      thrust: 3800,
      drag: 0.005,
      boostMult: 1.35,
      comOffset: 0.65,
      cotOffset: 2.3
    },
    none: {
      id: 'none',
      name: 'Unpowered Glider',
      desc: 'Zero engine mass — uses launch boost & thermals',
      kind: 'glider',
      mass: 0,
      thrust: 350, // minimal hand/winch tow assist on space boost
      drag: 0.0,
      boostMult: 4.5,
      comOffset: 0.0,
      cotOffset: 0.0
    }
  };

  const GEARS = {
    tricycle: {
      id: 'tricycle',
      name: 'Tricycle Gear',
      desc: 'Easy runway steering & stable landings',
      mass: 36,
      drag: 0.008,
      waterCapable: false,
      retractable: true,
      groundHeight: 1.02
    },
    taildragger: {
      id: 'taildragger',
      name: 'Taildragger',
      desc: 'Lightweight vintage main gear',
      mass: 28,
      drag: 0.006,
      waterCapable: false,
      retractable: false,
      groundHeight: 0.98
    },
    floats: {
      id: 'floats',
      name: 'Amphibian Pontoons',
      desc: 'Land and take off on both ocean water & runways',
      mass: 68,
      drag: 0.017,
      waterCapable: true,
      retractable: false,
      groundHeight: 1.18
    },
    skids: {
      id: 'skids',
      name: 'Ultralight Skids',
      desc: 'Minimalist landing skids with tiny drag',
      mass: 16,
      drag: 0.003,
      waterCapable: false,
      retractable: false,
      groundHeight: 0.85
    }
  };

  const PRESETS = [
    {
      id: 'skyhopper',
      name: 'Skyhopper Trainer',
      tagline: 'Balanced, forgiving & effortless takeoff',
      config: {
        name: 'Skyhopper MK-I',
        cockpit: 'canopy',
        fuselage: 'alloy',
        wing: 'straight',
        tail: 'standard',
        engine: 'noseprop',
        gear: 'tricycle',
        wingSpan: 7.4,
        wingSweep: 4,
        wingDihedral: 4,
        wingPos: -0.1,
        tailScale: 1.0,
        primaryColor: '#f5f7fa',
        accentColor: '#ef4444',
        smokeColor: '#ffffff',
        finish: 'gloss'
      }
    },
    {
      id: 'viper',
      name: 'Viper X-19 Jet',
      tagline: 'Twin-jet supersonic interceptor',
      config: {
        name: 'Viper X-19',
        cockpit: 'supersonic',
        fuselage: 'carbon',
        wing: 'swept',
        tail: 'twinfin',
        engine: 'twinjets',
        gear: 'tricycle',
        wingSpan: 6.4,
        wingSweep: 28,
        wingDihedral: -1,
        wingPos: 0.25,
        tailScale: 1.05,
        primaryColor: '#1e293b',
        accentColor: '#38bdf8',
        smokeColor: '#38bdf8',
        finish: 'metallic'
      }
    },
    {
      id: 'albatross',
      name: 'Albatross Soarer',
      tagline: 'High-aspect glider built for thermals',
      config: {
        name: 'Albatross S-4',
        cockpit: 'bubble',
        fuselage: 'carbon',
        wing: 'glider',
        tail: 'ttail',
        engine: 'edf',
        gear: 'skids',
        wingSpan: 11.2,
        wingSweep: 3,
        wingDihedral: 6,
        wingPos: -0.15,
        tailScale: 0.95,
        primaryColor: '#f8fafc',
        accentColor: '#10b981',
        smokeColor: '#a7f3d0',
        finish: 'gloss'
      }
    },
    {
      id: 'seabird',
      name: 'Seabird Bush Plane',
      tagline: 'Twin-prop pontoon explorer for sea landings',
      config: {
        name: 'Seabird Twin',
        cockpit: 'cargo',
        fuselage: 'twinboom',
        wing: 'biplane',
        tail: 'vtail',
        engine: 'twinprop',
        gear: 'floats',
        wingSpan: 8.2,
        wingSweep: 2,
        wingDihedral: 3,
        wingPos: -0.25,
        tailScale: 1.1,
        primaryColor: '#fbbf24',
        accentColor: '#0f172a',
        smokeColor: '#fde68a',
        finish: 'matte'
      }
    }
  ];

  function getDefaultConfig() {
    return Object.assign({}, PRESETS[0].config);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  /**
   * Derives real aerodynamic and mass-balance statistics from a plane config.
   * Coordinates along Z axis: negative = nose/forward, positive = tail/aft.
   */
  function computePlaneStats(cfg) {
    const cockpit = COCKPITS[cfg.cockpit] || COCKPITS.canopy;
    const fuselage = FUSELAGES[cfg.fuselage] || FUSELAGES.alloy;
    const wing = WINGS[cfg.wing] || WINGS.straight;
    const tail = TAILS[cfg.tail] || TAILS.standard;
    const engine = ENGINES[cfg.engine] || ENGINES.noseprop;
    const gear = GEARS[cfg.gear] || GEARS.tricycle;

    const span = clamp(Number(cfg.wingSpan) || 7.2, 4.0, 13.0);
    const sweepDeg = clamp(Number(cfg.wingSweep) || 0, -10, 42);
    const dihedralDeg = clamp(Number(cfg.wingDihedral) || 0, -8, 12);
    const wingPos = clamp(Number(cfg.wingPos) || 0, -1.2, 1.2);
    const tailScale = clamp(Number(cfg.tailScale) || 1.0, 0.7, 1.4);

    const wingArea = span * wing.chord * (cfg.wing === 'biplane' ? 1.65 : 1.0);
    const wingMass = span * wing.massPerUnit;

    const totalMass =
      cockpit.mass +
      fuselage.mass +
      wingMass +
      tail.mass * tailScale +
      engine.mass +
      gear.mass;

    // Center of Mass along Z (- = nose, + = tail)
    const weightedZ =
      cockpit.mass * cockpit.comOffset +
      fuselage.mass * 0.0 +
      wingMass * wingPos +
      tail.mass * tailScale * tail.colOffset +
      engine.mass * engine.comOffset +
      gear.mass * 0.1;
    const comZ = weightedZ / Math.max(1, totalMass);

    // Center of Lift along Z (wings + tail contribution)
    const sweepShift = Math.tan((sweepDeg * Math.PI) / 180) * (span * 0.18);
    const wingColZ = wingPos + wing.colBias + sweepShift;
    const tailLiftWeight = 0.24 * tail.stability * tailScale;
    const colZ = (wingColZ * 1.0 + tail.colOffset * tailLiftWeight) / (1.0 + tailLiftWeight);

    // Static Margin: positive means CoL is behind CoM (stable!), negative means tail-heavy
    const staticMargin = colZ - comZ;

    let stabilityLabel = 'Balanced';
    let stabilityTone = 'good';
    let stabilityTip = 'CoL sits cleanly behind CoM for crisp, predictable handling.';

    if (staticMargin < -0.18) {
      stabilityLabel = 'Tail-Heavy';
      stabilityTone = 'danger';
      stabilityTip = 'CoL is ahead of CoM — pitch will feel twitchy. Slide wings back or pick a heavier nose.';
    } else if (staticMargin < 0.04) {
      stabilityLabel = 'Agile / Neutral';
      stabilityTone = 'warn';
      stabilityTip = 'Near-neutral balance: super responsive aerobatics, slight pitch sensitivity.';
    } else if (staticMargin > 0.85) {
      stabilityLabel = 'Nose-Heavy';
      stabilityTone = 'warn';
      stabilityTip = 'Very stable, but requires more speed and elevator pull to rotate off the runway.';
    } else if (staticMargin > 0.48) {
      stabilityLabel = 'Very Stable';
      stabilityTone = 'good';
      stabilityTip = 'Strong self-leveling stability — ideal for smooth cruising and landings.';
    }

    // Parasitic drag
    const sweepDragFactor = 1.0 - Math.max(0, sweepDeg) * 0.004;
    const baseDrag =
      cockpit.drag +
      fuselage.drag +
      wing.drag * sweepDragFactor +
      tail.drag * tailScale +
      engine.drag +
      gear.drag;

    const aspectRatio = (span * span) / Math.max(1, wingArea);
    const liftFactor = wing.liftCoeff * (1 + Math.min(aspectRatio, 14) * 0.025);
    const thrust = engine.thrust;
    const twr = thrust / (totalMass * 9.81);

    // Derived flight numbers (game-scaled realistic feel)
    // Airspeed in meters/sec internally; 1 m/s ≈ 1.944 knots
    const maxSpeedMs =
      engine.kind === 'glider'
        ? 44
        : clamp(Math.sqrt(thrust / Math.max(0.015, baseDrag * 18.5)) * 1.35, 36, 175);
    const maxSpeedKts = Math.round(maxSpeedMs * 1.944);

    // Stall speed scales with sqrt(weight / (wingArea * liftFactor))
    const stallSpeedMs = clamp(
      Math.sqrt((totalMass * 9.81) / Math.max(2.0, wingArea * liftFactor * 3.15)),
      11,
      46
    );
    const stallSpeedKts = Math.round(stallSpeedMs * 1.944);

    // Agility score 0-100
    const rawAgility =
      36 +
      wing.agility * 2.6 +
      tail.agility * 1.9 +
      cockpit.agility * 1.2 +
      fuselage.agility * 1.2 +
      Math.max(0, sweepDeg) * 0.45 -
      span * 1.6 -
      totalMass * 0.015;
    const agility = Math.round(clamp(rawAgility, 20, 99));

    const dihedralStability = 1 + clamp(dihedralDeg, -4, 12) * 0.035;

    return {
      cockpit,
      fuselage,
      wing,
      tail,
      engine,
      gear,
      span,
      sweepDeg,
      dihedralDeg,
      wingPos,
      tailScale,
      wingArea: Number(wingArea.toFixed(1)),
      totalMass: Math.round(totalMass),
      thrust,
      boostMult: engine.boostMult,
      twr: Number(twr.toFixed(2)),
      baseDrag: Number(baseDrag.toFixed(4)),
      liftFactor: Number(liftFactor.toFixed(2)),
      aspectRatio: Number(aspectRatio.toFixed(1)),
      stallAoA: wing.stallAoA,
      maxSpeedMs,
      maxSpeedKts,
      stallSpeedMs,
      stallSpeedKts,
      agility,
      comZ: Number(comZ.toFixed(2)),
      colZ: Number(colZ.toFixed(2)),
      cotZ: Number(engine.cotOffset.toFixed(2)),
      staticMargin: Number(staticMargin.toFixed(2)),
      stabilityLabel,
      stabilityTone,
      stabilityTip,
      dihedralStability,
      waterCapable: gear.waterCapable,
      retractableGear: gear.retractable,
      groundHeight: gear.groundHeight,
      isGlider: engine.kind === 'glider'
    };
  }

  AeroCraft.Parts = {
    COCKPITS,
    FUSELAGES,
    WINGS,
    TAILS,
    ENGINES,
    GEARS,
    PRESETS,
    getDefaultConfig,
    computePlaneStats
  };
})(window);
