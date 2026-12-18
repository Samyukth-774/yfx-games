(function (global) {
  'use strict';

  const AeroCraft = (global.AeroCraft = global.AeroCraft || {});

  function createMaterials(cfg) {
    const finish = cfg.finish || 'gloss';
    const metalness = finish === 'metallic' ? 0.65 : finish === 'matte' ? 0.08 : 0.22;
    const roughness = finish === 'metallic' ? 0.26 : finish === 'matte' ? 0.78 : 0.34;

    const primary = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.primaryColor || '#f5f7fa'),
      metalness,
      roughness
    });

    const accent = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cfg.accentColor || '#ef4444'),
      metalness: Math.min(0.7, metalness + 0.1),
      roughness: Math.max(0.2, roughness - 0.05)
    });

    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      metalness: 0.72,
      roughness: 0.36
    });

    const tire = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.05,
      roughness: 0.88
    });

    const glass = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      metalness: 0.25,
      roughness: 0.08,
      transparent: true,
      opacity: 0.62
    });

    const glowJet = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.88
    });

    const flame = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });

    const flameCore = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });

    return { primary, accent, darkMetal, tire, glass, glowJet, flame, flameCore };
  }

  function makeWingHalfGeometry(halfSpan, rootChord, tipChord, sweepOffset, thickness) {
    const hw = halfSpan;
    const rc = rootChord;
    const tc = tipChord;
    const sw = sweepOffset;
    const t = thickness;

    // 8 vertices for a clean tapered, swept airfoil-like prism
    // Local coords: +X = outward right, +Y = up, +Z = aft
    const positions = new Float32Array([
      // Root top/bottom leading & trailing
      0, t * 0.5, -rc * 0.45,       // 0 root top LE
      0, t * 0.38, rc * 0.55,       // 1 root top TE
      0, -t * 0.38, -rc * 0.45,     // 2 root bot LE
      0, -t * 0.25, rc * 0.55,      // 3 root bot TE
      // Tip top/bottom leading & trailing
      hw, t * 0.32, -tc * 0.45 + sw, // 4 tip top LE
      hw, t * 0.24, tc * 0.55 + sw,  // 5 tip top TE
      hw, -t * 0.24, -tc * 0.45 + sw,// 6 tip bot LE
      hw, -t * 0.16, tc * 0.55 + sw  // 7 tip bot TE
    ]);

    const indices = [
      // Top
      0, 1, 5, 0, 5, 4,
      // Bottom
      2, 7, 3, 2, 6, 7,
      // Leading edge
      0, 4, 6, 0, 6, 2,
      // Trailing edge
      1, 3, 7, 1, 7, 5,
      // Tip cap
      4, 5, 7, 4, 7, 6,
      // Root cap
      0, 2, 3, 0, 3, 1
    ];

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  function addShadows(obj) {
    obj.traverse((child) => {
      if (child.isMesh && !child.userData.noShadow) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  function buildPlaneMesh(cfg, options) {
    const opts = options || {};
    const stats = AeroCraft.Parts.computePlaneStats(cfg);
    const mats = createMaterials(cfg);

    const root = new THREE.Group();
    root.name = 'AircraftRoot';

    const airframe = new THREE.Group();
    root.add(airframe);

    const propellers = [];
    const flames = [];
    const ailerons = [];
    const elevators = [];
    const rudders = [];

    // 1. FUSELAGE
    const fusSpec = stats.fuselage;
    const fusRadius = fusSpec.radius;
    const fusLen = fusSpec.length;

    if (cfg.fuselage === 'twinboom') {
      // Central pod + two side booms
      const podGeom = new THREE.CylinderGeometry(fusRadius * 0.85, fusRadius * 0.65, fusLen * 0.52, 16);
      podGeom.rotateX(Math.PI / 2);
      const pod = new THREE.Mesh(podGeom, mats.primary);
      pod.position.set(0, 0, -0.35);
      airframe.add(pod);

      const stripeGeom = new THREE.BoxGeometry(fusRadius * 1.75, 0.12, fusLen * 0.48);
      const stripe = new THREE.Mesh(stripeGeom, mats.accent);
      stripe.position.set(0, 0.08, -0.35);
      airframe.add(stripe);

      [-0.88, 0.88].forEach((bx) => {
        const boomGeom = new THREE.CylinderGeometry(0.14, 0.11, fusLen * 0.72, 12);
        boomGeom.rotateX(Math.PI / 2);
        const boom = new THREE.Mesh(boomGeom, mats.primary);
        boom.position.set(bx, 0.05, 0.55);
        airframe.add(boom);

        const capGeom = new THREE.SphereGeometry(0.14, 10, 10);
        const cap = new THREE.Mesh(capGeom, mats.accent);
        cap.position.set(bx, 0.05, 0.55 - fusLen * 0.36);
        airframe.add(cap);
      });
    } else {
      // Tapered fuselage body along Z
      const mainGeom = new THREE.CylinderGeometry(fusRadius * 0.55, fusRadius, fusLen * 0.65, 18);
      mainGeom.rotateX(Math.PI / 2);
      const mainBody = new THREE.Mesh(mainGeom, mats.primary);
      mainBody.position.set(0, 0, 0.55);
      airframe.add(mainBody);

      const fwdGeom = new THREE.CylinderGeometry(fusRadius * 0.98, fusRadius * 0.78, fusLen * 0.34, 18);
      fwdGeom.rotateX(Math.PI / 2);
      const fwdBody = new THREE.Mesh(fwdGeom, mats.primary);
      fwdBody.position.set(0, 0, -0.85);
      airframe.add(fwdBody);

      // Side racing stripe
      const stripeGeom = new THREE.BoxGeometry(fusRadius * 2.04, 0.12, fusLen * 0.78);
      const stripe = new THREE.Mesh(stripeGeom, mats.accent);
      stripe.position.set(0, 0.02, 0.25);
      airframe.add(stripe);
    }

    // 2. COCKPIT / NOSE
    if (cfg.cockpit === 'supersonic') {
      const noseGeom = new THREE.ConeGeometry(fusRadius * 0.78, 1.85, 18);
      noseGeom.rotateX(-Math.PI / 2);
      const nose = new THREE.Mesh(noseGeom, mats.primary);
      nose.position.set(0, -0.02, -2.35);
      airframe.add(nose);

      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 12), mats.accent);
      tip.rotation.x = -Math.PI / 2;
      tip.position.set(0, -0.02, -3.35);
      airframe.add(tip);

      const canopyGeom = new THREE.SphereGeometry(fusRadius * 0.66, 16, 12);
      canopyGeom.scale(0.85, 0.72, 2.2);
      const canopy = new THREE.Mesh(canopyGeom, mats.glass);
      canopy.position.set(0, fusRadius * 0.68, -1.05);
      airframe.add(canopy);
    } else if (cfg.cockpit === 'bubble') {
      const noseGeom = new THREE.SphereGeometry(fusRadius * 0.85, 16, 12);
      noseGeom.scale(0.95, 0.88, 1.45);
      const nose = new THREE.Mesh(noseGeom, mats.primary);
      nose.position.set(0, -0.03, -1.7);
      airframe.add(nose);

      const bubbleGeom = new THREE.SphereGeometry(fusRadius * 0.82, 18, 14);
      bubbleGeom.scale(0.92, 0.92, 1.75);
      const bubble = new THREE.Mesh(bubbleGeom, mats.glass);
      bubble.position.set(0, fusRadius * 0.75, -0.85);
      airframe.add(bubble);
    } else if (cfg.cockpit === 'cargo') {
      const noseGeom = new THREE.CylinderGeometry(fusRadius * 0.62, fusRadius * 0.94, 1.25, 16);
      noseGeom.rotateX(Math.PI / 2);
      const nose = new THREE.Mesh(noseGeom, mats.primary);
      nose.position.set(0, -0.05, -1.85);
      airframe.add(nose);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(fusRadius * 0.62, 14, 12), mats.accent);
      cap.scale.set(1, 1, 0.65);
      cap.position.set(0, -0.05, -2.48);
      airframe.add(cap);

      const windshield = new THREE.Mesh(
        new THREE.BoxGeometry(fusRadius * 1.35, 0.42, 0.85),
        mats.glass
      );
      windshield.rotation.x = 0.35;
      windshield.position.set(0, fusRadius * 0.72, -1.15);
      airframe.add(windshield);
    } else {
      // Standard Sport Canopy
      const noseGeom = new THREE.CylinderGeometry(fusRadius * 0.48, fusRadius * 0.88, 1.25, 16);
      noseGeom.rotateX(Math.PI / 2);
      const nose = new THREE.Mesh(noseGeom, mats.primary);
      nose.position.set(0, -0.02, -1.85);
      airframe.add(nose);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(fusRadius * 0.48, 14, 12), mats.accent);
      cap.position.set(0, -0.02, -2.46);
      airframe.add(cap);

      const canopyGeom = new THREE.SphereGeometry(fusRadius * 0.68, 16, 12);
      canopyGeom.scale(0.88, 0.75, 1.85);
      const canopy = new THREE.Mesh(canopyGeom, mats.glass);
      canopy.position.set(0, fusRadius * 0.68, -0.85);
      airframe.add(canopy);
    }

    // 3. WINGS
    const halfSpan = stats.span * 0.5;
    const sweepRad = (stats.sweepDeg * Math.PI) / 180;
    const dihedralRad = (stats.dihedralDeg * Math.PI) / 180;
    const sweepOffset = Math.tan(sweepRad) * halfSpan;

    let rootChord = stats.wing.chord;
    let tipChord = rootChord * 0.62;
    let thickness = 0.14;

    if (cfg.wing === 'delta') {
      rootChord = 2.45;
      tipChord = 0.32;
      thickness = 0.11;
    } else if (cfg.wing === 'glider') {
      rootChord = 0.92;
      tipChord = 0.42;
      thickness = 0.11;
    } else if (cfg.wing === 'biplane') {
      rootChord = 1.05;
      tipChord = 0.88;
      thickness = 0.11;
    } else if (cfg.wing === 'swept') {
      rootChord = 1.45;
      tipChord = 0.68;
      thickness = 0.12;
    }

    const wingMountGroup = new THREE.Group();
    wingMountGroup.position.set(0, cfg.wing === 'biplane' ? -0.18 : 0.05, stats.wingPos);
    airframe.add(wingMountGroup);

    const buildWingPair = (yOffset, spanScale, chordScale) => {
      const hs = halfSpan * spanScale;
      const rc = rootChord * chordScale;
      const tc = tipChord * chordScale;
      const sw = Math.tan(sweepRad) * hs;

      const rightGeom = makeWingHalfGeometry(hs, rc, tc, sw, thickness);
      const leftGeom = makeWingHalfGeometry(hs, rc, tc, sw, thickness);
      leftGeom.scale(-1, 1, 1);
      // Flip triangle winding after negative X scale
      const idx = leftGeom.getIndex();
      for (let i = 0; i < idx.count; i += 3) {
        const b = idx.getX(i + 1);
        const c = idx.getX(i + 2);
        idx.setX(i + 1, c);
        idx.setX(i + 2, b);
      }
      leftGeom.computeVertexNormals();

      [-1, 1].forEach((side) => {
        const pivot = new THREE.Group();
        pivot.position.set(0, yOffset, 0);
        pivot.rotation.z = side * dihedralRad;

        const mesh = new THREE.Mesh(side === 1 ? rightGeom : leftGeom, mats.primary);
        pivot.add(mesh);

        // Wingtip accent cap
        const tipCap = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, thickness * 0.9, tc * 0.92),
          mats.accent
        );
        tipCap.position.set(side * (hs + 0.04), 0, sw + tc * 0.05);
        pivot.add(tipCap);

        // Animated Aileron on outer trailing edge
        const ailLen = Math.max(0.65, hs * 0.36);
        const ailGeom = new THREE.BoxGeometry(ailLen, thickness * 0.45, 0.24);
        const ail = new THREE.Mesh(ailGeom, mats.accent);
        const ailX = side * (hs * 0.66);
        const ailZ = sw * 0.66 + (rc * 0.34 + tc * 0.66) * 0.52;
        ail.position.set(ailX, 0, ailZ);
        ail.rotation.y = -side * sweepRad * 0.55;
        pivot.add(ail);
        ailerons.push({ mesh: ail, side });

        wingMountGroup.add(pivot);
      });
    };

    buildWingPair(0, 1.0, 1.0);

    if (cfg.wing === 'biplane') {
      buildWingPair(0.92, 0.94, 0.95);
      // Interplane struts
      [-halfSpan * 0.55, halfSpan * 0.55].forEach((sx) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.94, 8), mats.darkMetal);
        strut.position.set(sx, 0.46, sweepOffset * 0.5);
        wingMountGroup.add(strut);
      });
      // Center cabane struts
      [-0.28, 0.28].forEach((cx) => {
        const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 8), mats.darkMetal);
        cab.position.set(cx, 0.52, 0);
        wingMountGroup.add(cab);
      });
    }

    // 4. TAIL EMPENNAGE
    const tailZ = 2.28;
    const tScale = stats.tailScale;
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.1, tailZ);
    airframe.add(tailGroup);

    const makeElevatorSurface = (x, y, z, w, d) => {
      const stab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), mats.primary);
      stab.position.set(x, y, z);
      tailGroup.add(stab);

      const elev = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.055, d * 0.34), mats.accent);
      elev.position.set(x, y, z + d * 0.56);
      tailGroup.add(elev);
      elevators.push(elev);
    };

    const makeVerticalFin = (x, y, z, h, d, tiltZ) => {
      const fin = new THREE.Group();
      fin.position.set(x, y, z);
      fin.rotation.z = tiltZ || 0;

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, h, d), mats.primary);
      body.position.set(0, h * 0.48, 0);
      body.rotation.x = -0.14;
      fin.add(body);

      const topTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, h * 0.16, d * 0.85), mats.accent);
      topTip.position.set(0, h * 0.88, 0.08);
      topTip.rotation.x = -0.14;
      fin.add(topTip);

      const rud = new THREE.Mesh(new THREE.BoxGeometry(0.058, h * 0.78, d * 0.3), mats.accent);
      rud.position.set(0, h * 0.44, d * 0.56);
      rud.rotation.x = -0.14;
      fin.add(rud);
      rudders.push(rud);

      tailGroup.add(fin);
    };

    if (cfg.tail === 'vtail') {
      [-1, 1].forEach((side) => {
        const fin = new THREE.Mesh(
          new THREE.BoxGeometry(0.07, 1.15 * tScale, 0.72 * tScale),
          mats.primary
        );
        fin.position.set(side * 0.42 * tScale, 0.38 * tScale, 0);
        fin.rotation.z = -side * 0.72;
        tailGroup.add(fin);

        const flap = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 1.05 * tScale, 0.24 * tScale),
          mats.accent
        );
        flap.position.set(side * 0.42 * tScale, 0.38 * tScale, 0.42 * tScale);
        flap.rotation.z = -side * 0.72;
        tailGroup.add(flap);
        elevators.push(flap);
      });
    } else if (cfg.tail === 'ttail') {
      makeVerticalFin(0, 0, 0, 1.15 * tScale, 0.78 * tScale, 0);
      makeElevatorSurface(0, 1.12 * tScale, 0.1, 2.2 * tScale, 0.62 * tScale);
    } else if (cfg.tail === 'twinfin') {
      makeElevatorSurface(0, 0.05, 0, 2.4 * tScale, 0.68 * tScale);
      makeVerticalFin(-0.72 * tScale, 0.06, 0.02, 0.98 * tScale, 0.72 * tScale, 0.22);
      makeVerticalFin(0.72 * tScale, 0.06, 0.02, 0.98 * tScale, 0.72 * tScale, -0.22);
    } else {
      // Standard
      makeElevatorSurface(0, 0.05, 0, 2.35 * tScale, 0.65 * tScale);
      makeVerticalFin(0, 0.05, 0, 1.08 * tScale, 0.74 * tScale, 0);
    }

    // 5. ENGINES
    const makePropeller = (x, y, z, scale) => {
      const propGroup = new THREE.Group();
      propGroup.position.set(x, y, z);

      const spinner = new THREE.Mesh(
        new THREE.ConeGeometry(0.16 * scale, 0.36 * scale, 14),
        mats.accent
      );
      spinner.rotation.x = -Math.PI / 2;
      spinner.position.z = -0.14 * scale;
      propGroup.add(spinner);

      for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.11 * scale, 0.85 * scale, 0.025),
          mats.darkMetal
        );
        blade.position.y = 0.42 * scale;
        blade.rotation.y = 0.28;
        const holder = new THREE.Group();
        holder.rotation.z = (i * Math.PI * 2) / 3;
        holder.add(blade);
        propGroup.add(holder);
      }

      // Faint blur disc shown at high RPM
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(0.86 * scale, 24),
        new THREE.MeshBasicMaterial({
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      disc.userData.noShadow = true;
      propGroup.add(disc);
      propGroup.userData.blurDisc = disc;

      airframe.add(propGroup);
      propellers.push(propGroup);
    };

    const makeJetNozzle = (x, y, z, scale) => {
      const nozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24 * scale, 0.19 * scale, 0.55 * scale, 16),
        mats.darkMetal
      );
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(x, y, z);
      airframe.add(nozzle);

      const glowRing = new THREE.Mesh(
        new THREE.CircleGeometry(0.17 * scale, 16),
        mats.glowJet
      );
      glowRing.position.set(x, y, z + 0.28 * scale);
      glowRing.userData.noShadow = true;
      airframe.add(glowRing);

      const flameGroup = new THREE.Group();
      flameGroup.position.set(x, y, z + 0.29 * scale);

      const outer = new THREE.Mesh(
        new THREE.ConeGeometry(0.18 * scale, 1.35 * scale, 14),
        mats.flame
      );
      outer.rotation.x = Math.PI / 2;
      outer.position.z = 0.65 * scale;
      outer.userData.noShadow = true;
      flameGroup.add(outer);

      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(0.10 * scale, 0.85 * scale, 12),
        mats.flameCore
      );
      inner.rotation.x = Math.PI / 2;
      inner.position.z = 0.42 * scale;
      inner.userData.noShadow = true;
      flameGroup.add(inner);

      flameGroup.scale.set(1, 1, 0.15);
      airframe.add(flameGroup);
      flames.push(flameGroup);
    };

    if (cfg.engine === 'noseprop') {
      const noseZ = cfg.cockpit === 'supersonic' ? -3.3 : -2.55;
      makePropeller(0, -0.02, noseZ, 1.05);
    } else if (cfg.engine === 'twinprop') {
      const nacX = Math.min(halfSpan * 0.48, 1.95);
      const nacZ = stats.wingPos - 0.1 + Math.tan(sweepRad) * nacX;
      [-nacX, nacX].forEach((nx) => {
        const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 1.15, 14), mats.primary);
        nac.rotation.x = Math.PI / 2;
        nac.position.set(nx, Math.sin(dihedralRad) * Math.abs(nx) + 0.02, nacZ);
        airframe.add(nac);
        makePropeller(nx, Math.sin(dihedralRad) * Math.abs(nx) + 0.02, nacZ - 0.64, 0.82);
      });
    } else if (cfg.engine === 'turbojet') {
      makeJetNozzle(0, 0, 2.38, 1.15);
    } else if (cfg.engine === 'twinjets') {
      makeJetNozzle(-0.32, 0, 2.38, 0.92);
      makeJetNozzle(0.32, 0, 2.38, 0.92);
    } else if (cfg.engine === 'edf') {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.72, 16), mats.darkMetal);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(0, fusRadius + 0.25, 0.65);
      airframe.add(pod);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.035, 10, 20), mats.glowJet);
      ring.position.set(0, fusRadius + 0.25, 0.3);
      airframe.add(ring);

      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.45), mats.accent);
      pylon.position.set(0, fusRadius + 0.06, 0.65);
      airframe.add(pylon);
    }

    // 6. LANDING GEAR
    const gearGroup = new THREE.Group();
    airframe.add(gearGroup);

    const makeWheel = (x, y, z, radius) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.13, 14), mats.tire);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, y, z);
      gearGroup.add(wheel);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, 0.145, 10), mats.darkMetal);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(x, y, z);
      gearGroup.add(hub);
    };

    const makeStrut = (x1, y1, z1, x2, y2, z2) => {
      const start = new THREE.Vector3(x1, y1, z1);
      const end = new THREE.Vector3(x2, y2, z2);
      const len = start.distanceTo(end);
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, len, 8), mats.darkMetal);
      strut.position.copy(start).add(end).multiplyScalar(0.5);
      strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
      gearGroup.add(strut);
    };

    if (cfg.gear === 'tricycle') {
      makeStrut(0, -0.25, -1.35, 0, -0.82, -1.42);
      makeWheel(0, -0.85, -1.42, 0.17);

      [-0.78, 0.78].forEach((gx) => {
        makeStrut(gx * 0.45, -0.22, 0.25, gx, -0.8, 0.35);
        makeWheel(gx, -0.83, 0.35, 0.2);
      });
    } else if (cfg.gear === 'taildragger') {
      [-0.75, 0.75].forEach((gx) => {
        makeStrut(gx * 0.4, -0.22, -0.65, gx, -0.8, -0.78);
        makeWheel(gx, -0.82, -0.78, 0.21);
      });
      makeStrut(0, -0.1, 2.1, 0, -0.45, 2.22);
      makeWheel(0, -0.48, 2.22, 0.1);
    } else if (cfg.gear === 'floats') {
      [-0.85, 0.85].forEach((fx) => {
        const pontoon = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 3.1, 12), mats.primary);
        pontoon.rotation.x = Math.PI / 2;
        pontoon.position.set(fx, -0.95, -0.1);
        gearGroup.add(pontoon);

        const noseTip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 12), mats.accent);
        noseTip.rotation.x = -Math.PI / 2;
        noseTip.position.set(fx, -0.95, -1.95);
        gearGroup.add(noseTip);

        makeStrut(fx * 0.45, -0.22, -0.7, fx, -0.85, -0.7);
        makeStrut(fx * 0.45, -0.22, 0.55, fx, -0.85, 0.55);
      });
    } else if (cfg.gear === 'skids') {
      [-0.55, 0.55].forEach((sx) => {
        const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 8), mats.darkMetal);
        skid.rotation.x = Math.PI / 2;
        skid.position.set(sx, -0.78, -0.15);
        gearGroup.add(skid);

        makeStrut(sx * 0.55, -0.2, -0.65, sx, -0.76, -0.55);
        makeStrut(sx * 0.55, -0.2, 0.45, sx, -0.76, 0.45);
      });
    }

    // 7. HANGAR AERODYNAMIC MARKERS (CoM, CoL, CoT)
    const markersGroup = new THREE.Group();
    markersGroup.visible = Boolean(opts.showMarkers);

    const makeMarker = (color, zPos, yPos, dirZ) => {
      const g = new THREE.Group();
      g.position.set(0, yPos, zPos);
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 14, 14),
        new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.92 })
      );
      sphere.renderOrder = 999;
      sphere.userData.noShadow = true;
      g.add(sphere);

      if (dirZ !== 0) {
        const arrow = new THREE.Mesh(
          new THREE.ConeGeometry(0.1, 0.35, 10),
          new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.92 })
        );
        arrow.rotation.x = dirZ > 0 ? Math.PI / 2 : 0;
        arrow.position.set(0, dirZ === 0 ? 0.32 : 0, dirZ > 0 ? 0.35 : 0);
        arrow.renderOrder = 999;
        arrow.userData.noShadow = true;
        g.add(arrow);
      }
      return g;
    };

    const comMarker = makeMarker(0xfacc15, stats.comZ, 0.0, 0);
    const colMarker = makeMarker(0x38bdf8, stats.colZ, 0.15, 0);
    // Up-arrow on CoL
    const liftArrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.38, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, depthTest: false, transparent: true, opacity: 0.92 })
    );
    liftArrow.position.y = 0.42;
    liftArrow.renderOrder = 999;
    liftArrow.userData.noShadow = true;
    colMarker.add(liftArrow);

    const cotMarker = makeMarker(0xf97316, stats.cotZ, 0.0, 1);

    markersGroup.add(comMarker, colMarker);
    if (!stats.isGlider) {
      markersGroup.add(cotMarker);
    }
    root.add(markersGroup);

    addShadows(airframe);

    // Wingtip world-offset coordinates for smoke trails
    const tipY = Math.sin(dihedralRad) * halfSpan + (cfg.wing === 'biplane' ? -0.18 : 0.05);
    const tipZ = stats.wingPos + sweepOffset + tipChord * 0.3;

    root.userData = {
      stats,
      airframe,
      propellers,
      flames,
      ailerons,
      elevators,
      rudders,
      gearGroup,
      markersGroup,
      wingtips: [
        new THREE.Vector3(-halfSpan, tipY, tipZ),
        new THREE.Vector3(halfSpan, tipY, tipZ)
      ]
    };

    return root;
  }

  AeroCraft.PlaneMesh = {
    buildPlaneMesh
  };
})(window);
