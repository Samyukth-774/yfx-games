(function (global) {
  'use strict';

  const AeroCraft = (global.AeroCraft = global.AeroCraft || {});

  const WATER_LEVEL = 0;
  const RUNWAY_HEIGHT = 3.0;

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function gaussian(dx, dz, radius) {
    const d2 = (dx * dx + dz * dz) / (radius * radius);
    return Math.exp(-d2);
  }

  /**
   * Deterministic O(1) terrain elevation query used by both mesh generation and flight physics.
   */
  function getTerrainHeight(x, z) {
    // Base rolling ocean floor (-12)
    let h = -12;

    // 1. Main Airfield Island (centered around x=0, z=-70)
    const airfieldMask = gaussian(x * 0.85, (z + 60) * 0.55, 290);
    if (airfieldMask > 0.01) {
      const hillBump =
        (Math.sin(x * 0.018) * Math.cos(z * 0.016) + 1) * 10 *
        smoothstep(55, 160, Math.abs(x));
      h = Math.max(h, -12 + airfieldMask * (16 + hillBump));
    }

    // Flatten Main Runway Plateau cleanly
    const rx = Math.abs(x);
    const rz = Math.abs(z + 75);
    if (rx < 110 && rz < 280) {
      const flatBlend = (1 - smoothstep(42, 105, rx)) * (1 - smoothstep(200, 275, rz));
      h = h * (1 - flatBlend) + RUNWAY_HEIGHT * flatBlend;
    }

    // 2. Lighthouse Island (east across bay: 680, -420)
    const lightMask = gaussian(x - 680, z + 420, 175);
    if (lightMask > 0.01) {
      const ridge = (Math.sin(x * 0.03) * Math.cos(z * 0.03) + 1) * 14;
      h = Math.max(h, -10 + lightMask * (34 + ridge));
    }

    // 3. Canyon Arch Island (northwest: -920, -900)
    const canyonMask = gaussian(x + 920, z + 900, 390);
    if (canyonMask > 0.01) {
      const peaks =
        (Math.sin(x * 0.014 + 1.2) * Math.cos(z * 0.013) + 1.1) * 42 +
        Math.sin(x * 0.035) * Math.sin(z * 0.035) * 16;
      // Carve canyon channel down the middle around x = -920
      const channel = 1 - smoothstep(35, 130, Math.abs(x + 920));
      h = Math.max(h, -10 + canyonMask * (52 + peaks * (1 - channel * 0.72)));
    }

    // 4. Alpine Volcano Peak & Bush Strip (northeast: 1050, -1350)
    const alpineMask = gaussian(x - 1050, z + 1350, 480);
    if (alpineMask > 0.01) {
      const peak =
        gaussian(x - 1180, z + 1480, 165) * 195 +
        (Math.sin(x * 0.016) + Math.cos(z * 0.017) + 2) * 28;
      h = Math.max(h, -10 + alpineMask * (48 + peak));
    }
    // Mountain bush airstrip plateau at (860, -1240)
    const bx = Math.abs(x - 860);
    const bz = Math.abs(z + 1240);
    if (bx < 70 && bz < 150) {
      const bushBlend = (1 - smoothstep(22, 65, bx)) * (1 - smoothstep(95, 145, bz));
      h = h * (1 - bushBlend) + 54 * bushBlend;
    }

    // 5. Southern Resort Atoll (x: -450, z: 650)
    const atollMask = gaussian(x + 450, z - 650, 220);
    if (atollMask > 0.01) {
      h = Math.max(h, -10 + atollMask * (26 + Math.sin(x * 0.025) * 8));
    }

    return h;
  }

  function buildWorld(scene) {
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Sky & Fog
    scene.background = new THREE.Color(0x6eb5ff);
    scene.fog = new THREE.FogExp2(0x9bd0ff, 0.00028);

    // Sky Dome Gradient
    const skyGeom = new THREE.SphereGeometry(4600, 32, 20);
    const skyColors = [];
    const posAttr = skyGeom.attributes.position;
    const topColor = new THREE.Color(0x1d4ed8);
    const midColor = new THREE.Color(0x60a5fa);
    const horColor = new THREE.Color(0xcbe8ff);
    const c = new THREE.Color();
    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i);
      const t = Math.max(0, Math.min(1, y / 2800));
      if (t < 0.25) {
        c.lerpColors(horColor, midColor, t / 0.25);
      } else {
        c.lerpColors(midColor, topColor, (t - 0.25) / 0.75);
      }
      skyColors.push(c.r, c.g, c.b);
    }
    skyGeom.setAttribute('color', new THREE.Float32BufferAttribute(skyColors, 3));
    const skyMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false
    });
    const skyDome = new THREE.Mesh(skyGeom, skyMat);
    worldGroup.add(skyDome);

    // Sun Disc
    const sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(140, 32),
      new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false })
    );
    sunDisc.position.set(1600, 1450, -2400);
    sunDisc.lookAt(0, 0, 0);
    worldGroup.add(sunDisc);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.78);
    worldGroup.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.15);
    sunLight.position.set(450, 520, -350);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 1600;
    const d = 260;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    worldGroup.add(sunLight);
    worldGroup.add(sunLight.target);

    // Ocean Surface
    const oceanGeom = new THREE.PlaneGeometry(9000, 9000, 48, 48);
    oceanGeom.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.22,
      metalness: 0.32,
      flatShading: true
    });
    const ocean = new THREE.Mesh(oceanGeom, oceanMat);
    ocean.position.y = WATER_LEVEL;
    ocean.receiveShadow = true;
    worldGroup.add(ocean);

    // Terrain Mesh sampled from getTerrainHeight
    const terrainSize = 4200;
    const segs = 180;
    const terrainGeom = new THREE.PlaneGeometry(terrainSize, terrainSize, segs, segs);
    terrainGeom.rotateX(-Math.PI / 2);
    const tPos = terrainGeom.attributes.position;
    const tColors = [];

    const sandColor = new THREE.Color(0xe9d8a6);
    const grassColor = new THREE.Color(0x4d9c52);
    const darkGrass = new THREE.Color(0x2f6f3e);
    const rockColor = new THREE.Color(0x64748b);
    const snowColor = new THREE.Color(0xf8fafc);

    for (let i = 0; i < tPos.count; i++) {
      const vx = tPos.getX(i);
      const vz = tPos.getZ(i) - 550; // shift coverage north toward islands
      tPos.setZ(i, vz);
      const vy = getTerrainHeight(vx, vz);
      tPos.setY(i, vy);

      if (vy < 1.8) {
        c.copy(sandColor);
      } else if (vy < 24) {
        c.lerpColors(grassColor, darkGrass, (vy - 1.8) / 22.2);
      } else if (vy < 95) {
        c.lerpColors(darkGrass, rockColor, (vy - 24) / 71);
      } else {
        c.lerpColors(rockColor, snowColor, Math.min(1, (vy - 95) / 65));
      }
      tColors.push(c.r, c.g, c.b);
    }
    terrainGeom.setAttribute('color', new THREE.Float32BufferAttribute(tColors, 3));
    terrainGeom.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.04,
      flatShading: true
    });
    const terrain = new THREE.Mesh(terrainGeom, terrainMat);
    terrain.receiveShadow = true;
    worldGroup.add(terrain);

    // RUNWAY & AIRFIELD STRUCTURES
    const runwayGroup = new THREE.Group();
    runwayGroup.position.set(0, RUNWAY_HEIGHT + 0.06, -75);

    const asphalt = new THREE.Mesh(
      new THREE.BoxGeometry(34, 0.25, 420),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
    );
    asphalt.receiveShadow = true;
    runwayGroup.add(asphalt);

    // Centerline dashes
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (let z = -185; z <= 185; z += 22) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.27, 11), stripeMat);
      dash.position.set(0, 0.02, z);
      runwayGroup.add(dash);
    }
    // Threshold bars
    [-198, 198].forEach((tz) => {
      for (let x = -12; x <= 12; x += 4) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.27, 14), stripeMat);
        bar.position.set(x, 0.02, tz);
        runwayGroup.add(bar);
      }
    });

    // Edge Lights
    const edgeLightMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let z = -200; z <= 200; z += 40) {
      [-17.2, 17.2].forEach((ex) => {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), edgeLightMat);
        bulb.position.set(ex, 0.4, z);
        runwayGroup.add(bulb);
      });
    }

    // Hangar Building beside runway
    const hangarMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6, metalness: 0.35 });
    const hangar = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 34), hangarMat);
    hangar.position.set(-42, 6, 45);
    hangar.castShadow = true;
    hangar.receiveShadow = true;
    runwayGroup.add(hangar);

    const hangarRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 14, 34, 16, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
    );
    hangarRoof.rotation.x = Math.PI / 2;
    hangarRoof.rotation.z = Math.PI / 2;
    hangarRoof.position.set(-42, 12, 45);
    hangarRoof.castShadow = true;
    runwayGroup.add(hangarRoof);

    // Control Tower
    const towerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 4.4, 24, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
    );
    towerBase.position.set(38, 12, 10);
    towerBase.castShadow = true;
    runwayGroup.add(towerBase);

    const towerCab = new THREE.Mesh(
      new THREE.CylinderGeometry(6.2, 4.6, 5.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.2, metalness: 0.3 })
    );
    towerCab.position.set(38, 25.5, 10);
    towerCab.castShadow = true;
    runwayGroup.add(towerCab);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    beacon.position.set(38, 30, 10);
    runwayGroup.add(beacon);

    worldGroup.add(runwayGroup);

    // Secondary Mountain Bush Strip Marker
    const bushStrip = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.3, 180),
      new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.95 })
    );
    bushStrip.position.set(860, 54.05, -1240);
    bushStrip.receiveShadow = true;
    worldGroup.add(bushStrip);

    // Lighthouse on Lighthouse Island
    const lhY = getTerrainHeight(680, -420);
    const lhTower = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 4.2, 32, 12),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    lhTower.position.set(680, lhY + 16, -420);
    lhTower.castShadow = true;
    worldGroup.add(lhTower);

    const lhStripe = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.6, 10, 12),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
    );
    lhStripe.position.set(680, lhY + 16, -420);
    worldGroup.add(lhStripe);

    const lhLamp = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lhLamp.position.set(680, lhY + 34, -420);
    worldGroup.add(lhLamp);

    // Canyon Fly-Through Arches
    const archMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.88, flatShading: true });
    [
      { x: -920, z: -760, y: 26, r: 44 },
      { x: -920, z: -1020, y: 32, r: 48 }
    ].forEach((a) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(a.r, 6.5, 8, 22, Math.PI),
        archMat
      );
      arch.position.set(a.x, a.y, a.z);
      arch.castShadow = true;
      arch.receiveShadow = true;
      worldGroup.add(arch);
    });

    // Stylized Trees on Islands
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85, flatShading: true });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 });
    const treeCoords = [
      [-120, -140], [-145, -40], [-115, 65], [105, -180], [130, -25],
      [645, -390], [720, -455], [705, -370], [-420, 620], [-490, 675],
      [940, -1180], [790, -1310], [-820, -820], [-1030, -960]
    ];
    treeCoords.forEach(([tx, tz]) => {
      const ty = getTerrainHeight(tx, tz);
      if (ty > 2.5) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, 6, 6), trunkMat);
        trunk.position.set(tx, ty + 3, tz);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(5.5, 14, 7), treeMat);
        crown.position.set(tx, ty + 11, tz);
        crown.castShadow = true;
        worldGroup.add(trunk, crown);
      }
    });

    // Procedural Clouds
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      flatShading: true,
      transparent: true,
      opacity: 0.92
    });
    for (let i = 0; i < 42; i++) {
      const cloud = new THREE.Group();
      const angle = (i / 42) * Math.PI * 2 + (i % 3) * 0.4;
      const dist = 420 + (i * 193) % 1900;
      cloud.position.set(
        Math.cos(angle) * dist,
        180 + ((i * 67) % 290),
        Math.sin(angle) * dist - 550
      );
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(
          new THREE.DodecahedronGeometry(18 + ((i + p) % 4) * 7, 1),
          cloudMat
        );
        puff.position.set((p - 1) * 16, ((p % 2) - 0.5) * 6, ((i + p) % 3) * 8);
        puff.scale.set(1.4, 0.7, 1.1);
        cloud.add(puff);
      }
      worldGroup.add(cloud);
    }

    // Thermal Updraft Columns (lift boost + visual rising rings)
    const thermals = [
      { x: 240, z: -480, radius: 58, maxH: 360, strength: 13.5 },
      { x: -340, z: -560, radius: 62, maxH: 390, strength: 14.5 },
      { x: -720, z: -850, radius: 66, maxH: 430, strength: 15.0 },
      { x: 460, z: -980, radius: 64, maxH: 460, strength: 15.5 },
      { x: 1120, z: -1150, radius: 75, maxH: 520, strength: 16.5 },
      { x: -240, z: 320, radius: 55, maxH: 340, strength: 13.0 }
    ];

    const thermalRings = [];
    const thermalRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    thermals.forEach((th) => {
      for (let r = 0; r < 5; r++) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(th.radius * 0.68, th.radius * 0.76, 24), thermalRingMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(th.x, 25 + r * 55, th.z);
        ring.userData = { thermal: th, offset: r * 55 };
        worldGroup.add(ring);
        thermalRings.push(ring);
      }
    });

    // Sky Ring Course (12 scenic checkpoints)
    const ringWaypoints = [
      { x: 0, y: 36, z: -460 },
      { x: 180, y: 65, z: -690 },
      { x: 560, y: 82, z: -560 },
      { x: 680, y: 95, z: -320 },
      { x: 420, y: 120, z: -720 },
      { x: -120, y: 135, z: -860 },
      { x: -640, y: 105, z: -800 },
      { x: -920, y: 52, z: -760 },   // Through Canyon Arch 1
      { x: -920, y: 58, z: -1020 },  // Through Canyon Arch 2
      { x: -420, y: 145, z: -1280 },
      { x: 350, y: 155, z: -1160 },
      { x: 0, y: 78, z: -720 }       // Final line up with runway
    ];

    const rings = ringWaypoints.map((wp, idx) => {
      const next = ringWaypoints[(idx + 1) % ringWaypoints.length];
      const group = new THREE.Group();
      group.position.set(wp.x, wp.y, wp.z);
      group.lookAt(next.x, next.y, next.z);

      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(20, 1.5, 10, 30),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );
      const innerGlow = new THREE.Mesh(
        new THREE.RingGeometry(16.5, 19.5, 28),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      group.add(torus, innerGlow);
      worldGroup.add(group);

      return {
        index: idx,
        position: new THREE.Vector3(wp.x, wp.y, wp.z),
        radius: 23,
        group,
        torus,
        innerGlow,
        cleared: false
      };
    });

    function update(dt, time, planePos, activeRingIdx, challengeActive) {
      // Keep shadow frustum centered near plane so shadows stay sharp everywhere
      if (planePos) {
        sunLight.position.set(planePos.x + 260, planePos.y + 340, planePos.z - 220);
        sunLight.target.position.copy(planePos);
      }

      // Animate rising thermal rings
      for (let i = 0; i < thermalRings.length; i++) {
        const ring = thermalRings[i];
        const th = ring.userData.thermal;
        const y = 18 + ((time * 28 + ring.userData.offset) % (th.maxH - 18));
        ring.position.y = y;
        const pulse = 1 + Math.sin(time * 2 + i) * 0.04;
        ring.scale.set(pulse, pulse, 1);
      }

      // Highlight active / upcoming ring
      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        const isCurrent = challengeActive && i === activeRingIdx;
        const isNext = challengeActive && i === (activeRingIdx + 1) % rings.length;

        if (r.cleared && challengeActive) {
          r.torus.material.color.setHex(0x22c55e);
          r.innerGlow.material.opacity = 0.08;
          r.group.scale.setScalar(0.85);
        } else if (isCurrent) {
          r.torus.material.color.setHex(0xf97316);
          r.innerGlow.material.color.setHex(0xfdba74);
          r.innerGlow.material.opacity = 0.36 + Math.sin(time * 6) * 0.12;
          const s = 1.12 + Math.sin(time * 5) * 0.06;
          r.group.scale.setScalar(s);
        } else if (isNext) {
          r.torus.material.color.setHex(0x38bdf8);
          r.innerGlow.material.opacity = 0.16;
          r.group.scale.setScalar(1.0);
        } else {
          r.torus.material.color.setHex(0xfbbf24);
          r.innerGlow.material.opacity = 0.18;
          r.group.scale.setScalar(1.0);
        }
      }

      // Pulse lighthouse lamp
      lhLamp.scale.setScalar(1 + Math.sin(time * 4) * 0.18);
    }

    return {
      worldGroup,
      rings,
      thermals,
      RUNWAY_HEIGHT,
      WATER_LEVEL,
      getTerrainHeight,
      update
    };
  }

  AeroCraft.World = {
    buildWorld,
    getTerrainHeight,
    RUNWAY_HEIGHT,
    WATER_LEVEL
  };
})(window);
