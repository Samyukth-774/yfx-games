(function (global) {
  'use strict';

  const AeroCraft = (global.AeroCraft = global.AeroCraft || {});

  const CAMERA_MODES = ['Chase', 'Tight', 'Cockpit', 'Orbit'];

  class FlightController {
    constructor(scene, camera, world) {
      this.scene = scene;
      this.camera = camera;
      this.world = world;

      this.planeMesh = null;
      this.config = null;
      this.stats = null;

      this.pos = new THREE.Vector3(0, 10, 95);
      this.vel = new THREE.Vector3(0, 0, 0);
      this.quat = new THREE.Quaternion();
      this.angVel = new THREE.Vector3(0, 0, 0); // pitch(x), yaw(y), roll(z)

      this.throttle = 0.0;
      this.gearDown = true;
      this.boosting = false;
      this.braking = false;
      this.onGround = true;
      this.onWater = false;
      this.crashed = false;
      this.crashReason = '';
      this.isStalling = false;
      this.inThermal = false;

      this.aoaDeg = 0;
      this.speedMs = 0;
      this.vsiMs = 0;
      this.altAgl = 0;
      this.headingDeg = 0;

      this.invertPitch = false;
      this.mouseStick = false;
      this.mouseStickX = 0;
      this.mouseStickY = 0;

      this.camModeIdx = 0;
      this.camPos = new THREE.Vector3(0, 14, 115);
      this.camLook = new THREE.Vector3(0, 10, 80);
      this.orbitYaw = 0.55;
      this.orbitPitch = 0.25;
      this.orbitDist = 14;

      // Ring Challenge state
      this.challengeActive = false;
      this.activeRingIdx = 0;
      this.ringsCleared = 0;
      this.challengeTime = 0;
      this.bestChallengeTime = null;
      this.challengeFinished = false;

      // Particle pool for smoke & spray
      this.particles = [];
      this.particleGroup = new THREE.Group();
      this.scene.add(this.particleGroup);
      this.smokeTimer = 0;

      this.keys = Object.create(null);
    }

    startFlight(config, airborneStart) {
      this.config = config;
      this.stats = AeroCraft.Parts.computePlaneStats(config);

      if (this.planeMesh) {
        this.scene.remove(this.planeMesh);
      }
      this.planeMesh = AeroCraft.PlaneMesh.buildPlaneMesh(config, { showMarkers: false });
      this.scene.add(this.planeMesh);

      AeroCraft.Audio.setEngineKind(this.stats.engine.kind);
      this.resetPlane(airborneStart || this.stats.isGlider);
    }

    stopFlight() {
      if (this.planeMesh) {
        this.scene.remove(this.planeMesh);
        this.planeMesh = null;
      }
      this.clearParticles();
      AeroCraft.Audio.updateFlight(0.016, 0, 0, false, false, false);
    }

    resetPlane(airborne) {
      this.crashed = false;
      this.crashReason = '';
      this.gearDown = true;
      this.angVel.set(0, 0, 0);
      this.quat.identity();

      if (airborne) {
        // Start lined up over bay or runway climb so gliders & quick tests fly immediately
        this.pos.set(0, 125, 10);
        const startSpeed = Math.max(this.stats.stallSpeedMs * 1.45, 34);
        this.vel.set(0, 0, -startSpeed);
        this.throttle = this.stats.isGlider ? 0 : 0.72;
        this.onGround = false;
        this.onWater = false;
        if (this.stats.retractableGear) {
          this.gearDown = false;
        }
      } else {
        const groundY = this.world.getTerrainHeight(0, 105);
        this.pos.set(0, groundY + this.stats.groundHeight, 105);
        this.vel.set(0, 0, 0);
        this.throttle = 0.0;
        this.onGround = true;
        this.onWater = false;
      }

      if (this.planeMesh) {
        this.planeMesh.position.copy(this.pos);
        this.planeMesh.quaternion.copy(this.quat);
        if (this.planeMesh.userData.gearGroup) {
          this.planeMesh.userData.gearGroup.visible = this.gearDown;
        }
      }

      // Snap camera immediately behind plane
      const back = new THREE.Vector3(0, 4.2, 13.5).applyQuaternion(this.quat);
      this.camPos.copy(this.pos).add(back);
      this.camLook.copy(this.pos);
      this.clearParticles();
    }

    toggleChallenge(forceStart) {
      if (forceStart === true || !this.challengeActive) {
        this.challengeActive = true;
        this.challengeFinished = false;
        this.activeRingIdx = 0;
        this.ringsCleared = 0;
        this.challengeTime = 0;
        this.world.rings.forEach((r) => {
          r.cleared = false;
        });
      } else {
        this.challengeActive = false;
      }
      return this.challengeActive;
    }

    cycleCamera() {
      this.camModeIdx = (this.camModeIdx + 1) % CAMERA_MODES.length;
      return CAMERA_MODES[this.camModeIdx];
    }

    toggleGear() {
      if (!this.stats || !this.stats.retractableGear) return false;
      if (this.onGround) return this.gearDown;
      this.gearDown = !this.gearDown;
      if (this.planeMesh && this.planeMesh.userData.gearGroup) {
        this.planeMesh.userData.gearGroup.visible = this.gearDown;
      }
      AeroCraft.Audio.playClick();
      return this.gearDown;
    }

    spawnParticle(pos, colorHex, size, life, velOffset) {
      if (this.particles.length > 160) {
        const old = this.particles.shift();
        this.particleGroup.remove(old.mesh);
        old.mesh.geometry.dispose();
        old.mesh.material.dispose();
      }
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(size, 6, 6),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false
        })
      );
      mesh.position.copy(pos);
      this.particleGroup.add(mesh);
      this.particles.push({
        mesh,
        vel: velOffset || new THREE.Vector3(),
        age: 0,
        life
      });
    }

    clearParticles() {
      for (const p of this.particles) {
        this.particleGroup.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
      }
      this.particles = [];
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          this.particleGroup.remove(p.mesh);
          p.mesh.geometry.dispose();
          p.mesh.material.dispose();
          this.particles.splice(i, 1);
          continue;
        }
        p.mesh.position.addScaledVector(p.vel, dt);
        const t = p.age / p.life;
        p.mesh.scale.setScalar(1 + t * 2.2);
        p.mesh.material.opacity = 0.65 * (1 - t);
      }
    }

    update(dt, elapsedTime) {
      if (!this.planeMesh || !this.stats) return;
      const clampedDt = Math.min(dt, 0.05);

      // Handle throttle keys
      if (this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['Equal']) {
        this.throttle = Math.min(1, this.throttle + clampedDt * 0.65);
      }
      if (this.keys['ControlLeft'] || this.keys['ControlRight'] || this.keys['Minus']) {
        this.throttle = Math.max(0, this.throttle - clampedDt * 0.65);
      }

      this.boosting = Boolean(this.keys['Space']);
      this.braking = Boolean(this.keys['KeyB']);

      // Pilot control inputs (-1 to +1)
      let pitchInput = 0;
      let rollInput = 0;
      let yawInput = 0;

      if (this.keys['KeyW'] || this.keys['ArrowUp']) pitchInput -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) pitchInput += 1;
      if (this.invertPitch) pitchInput = -pitchInput;

      if (this.keys['KeyA'] || this.keys['ArrowLeft']) rollInput += 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) rollInput -= 1;

      if (this.keys['KeyQ']) yawInput += 1;
      if (this.keys['KeyE']) yawInput -= 1;

      if (this.mouseStick) {
        rollInput = Math.max(-1, Math.min(1, rollInput - this.mouseStickX * 1.4));
        pitchInput = Math.max(
          -1,
          Math.min(1, pitchInput + (this.invertPitch ? -this.mouseStickY : this.mouseStickY) * 1.4)
        );
      }

      if (this.crashed) {
        pitchInput = 0;
        rollInput = 0;
        yawInput = 0;
        this.throttle = 0;
        this.boosting = false;
      }

      // Basis vectors of the plane in world space
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.quat).normalize();
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.quat).normalize();
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.quat).normalize();

      // Velocity in plane's local frame
      const invQuat = this.quat.clone().invert();
      const localVel = this.vel.clone().applyQuaternion(invQuat);
      const fwdSpeed = -localVel.z;
      const upSpeed = localVel.y;
      const sideSpeed = localVel.x;

      this.speedMs = this.vel.length();
      this.vsiMs = this.vel.y;

      // Angle of attack (degrees)
      const aoaRad = fwdSpeed > 2 ? Math.atan2(-upSpeed, Math.abs(fwdSpeed)) : 0;
      this.aoaDeg = (aoaRad * 180) / Math.PI;

      // Aerodynamic authority factor scales with airspeed
      const airAuthority = Math.min(1.15, Math.max(0.08, this.speedMs / 28));
      const agilityScale = 0.65 + (this.stats.agility / 100) * 1.1;

      // Stability factor from CoM vs CoL
      const margin = this.stats.staticMargin;
      const pitchSens = margin < 0 ? 1.55 : Math.max(0.65, 1.15 - margin * 0.45);

      if (!this.crashed) {
        if (this.onGround || this.onWater) {
          // Ground / water steering and gentle rotation
          const steerRate = (rollInput * 0.6 + yawInput * 0.9) * Math.min(1, this.speedMs / 12);
          this.angVel.y = THREE.MathUtils.lerp(this.angVel.y, steerRate * 1.1, clampedDt * 6);
          const rotAuthority = Math.min(1, Math.max(0, (fwdSpeed - this.stats.stallSpeedMs * 0.65) / 14));
          this.angVel.x = THREE.MathUtils.lerp(
            this.angVel.x,
            Math.max(-0.2, pitchInput) * 1.05 * rotAuthority * pitchSens,
            clampedDt * 6
          );
          this.angVel.z = THREE.MathUtils.lerp(this.angVel.z, 0, clampedDt * 8);
        } else {
          // Airborne rotational control
          const targetPitch = pitchInput * 1.65 * agilityScale * pitchSens * airAuthority;
          const targetRoll = rollInput * 2.55 * agilityScale * airAuthority;
          // Coordinated turn + manual rudder
          const targetYaw = (yawInput * 0.95 + rollInput * 0.18) * agilityScale * airAuthority;

          // Natural weathervane alignment (static margin) & dihedral roll damping
          const weathervanePitch =
            margin > -0.1 ? -aoaRad * Math.max(0.15, margin) * 1.15 * airAuthority : aoaRad * 0.45;
          const dihedralLevel =
            rollInput === 0 ? -right.y * 0.28 * this.stats.dihedralStability : 0;

          this.angVel.x = THREE.MathUtils.lerp(
            this.angVel.x,
            targetPitch + weathervanePitch,
            clampedDt * 5.2
          );
          this.angVel.z = THREE.MathUtils.lerp(
            this.angVel.z,
            targetRoll + dihedralLevel,
            clampedDt * 5.8
          );
          this.angVel.y = THREE.MathUtils.lerp(this.angVel.y, targetYaw, clampedDt * 4.5);
        }
      } else {
        this.angVel.multiplyScalar(0.92);
      }

      // Apply local angular velocity to quaternion
      const dq = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          this.angVel.x * clampedDt,
          this.angVel.y * clampedDt,
          this.angVel.z * clampedDt,
          'YXZ'
        )
      );
      this.quat.multiply(dq).normalize();

      // Recompute basis after rotation
      forward.set(0, 0, -1).applyQuaternion(this.quat).normalize();
      right.set(1, 0, 0).applyQuaternion(this.quat).normalize();
      up.set(0, 1, 0).applyQuaternion(this.quat).normalize();

      // FORCES
      const mass = this.stats.totalMass;
      const netForce = new THREE.Vector3(0, -9.81 * mass, 0);

      // 1. Thrust
      const boostFactor = this.boosting ? this.stats.boostMult : 1.0;
      const effThrottle = this.stats.isGlider ? (this.boosting ? 1.0 : 0.0) : this.throttle;
      const thrustMag = this.crashed ? 0 : effThrottle * this.stats.thrust * boostFactor;
      netForce.addScaledVector(forward, thrustMag);

      // 2. Lift
      const absAoA = Math.abs(this.aoaDeg);
      const stallLimit = this.stats.stallAoA;
      let cl = 0.24 + (this.aoaDeg / 18) * 1.15;
      let stallFactor = 1.0;
      if (absAoA > stallLimit) {
        const excess = Math.min(1, (absAoA - stallLimit) / 18);
        stallFactor = 1 - excess * 0.68;
        cl *= stallFactor;
      }
      cl = THREE.MathUtils.clamp(cl, -0.85, 1.65);

      const dynPressure = 0.5 * 1.225 * Math.max(0, fwdSpeed) * Math.max(0, fwdSpeed);
      const liftScale = 0.145; // game-balanced air density/wing scaling
      const groundEffect = !this.onGround && this.altAgl < 8 ? 1 + (8 - this.altAgl) * 0.035 : 1.0;
      const liftMag =
        dynPressure * this.stats.wingArea * this.stats.liftFactor * cl * liftScale * groundEffect;
      netForce.addScaledVector(up, liftMag);

      // Stall state detection
      this.isStalling =
        !this.onGround &&
        !this.onWater &&
        !this.crashed &&
        (this.speedMs < this.stats.stallSpeedMs * 0.92 || absAoA > stallLimit + 2);

      // Nose gently dips during stall for realistic recovery
      if (this.isStalling && this.speedMs > 5) {
        this.angVel.x -= clampedDt * 0.85;
      }

      // 3. Drag (parasitic + induced + gear + airbrake)
      const gearDrag = this.gearDown && !this.onGround ? 0.012 : 0;
      const brakeDrag = this.braking ? 0.055 : 0;
      const inducedDrag = (cl * cl) / Math.max(2.5, Math.PI * this.stats.aspectRatio * 0.78);
      const totalCd = (this.stats.baseDrag + gearDrag + brakeDrag) * 1.45 + inducedDrag * 0.045;
      const dragMag = dynPressure * this.stats.wingArea * totalCd * 0.16;

      if (this.speedMs > 0.1) {
        netForce.addScaledVector(this.vel.clone().normalize(), -dragMag);
      }

      // Lateral keel stabilization (prevents endless sideways sliding)
      netForce.addScaledVector(right, -sideSpeed * mass * 1.35);

      // 4. Thermal Updrafts
      this.inThermal = false;
      for (let i = 0; i < this.world.thermals.length; i++) {
        const th = this.world.thermals[i];
        const dx = this.pos.x - th.x;
        const dz = this.pos.z - th.z;
        if (dx * dx + dz * dz < th.radius * th.radius && this.pos.y < th.maxH) {
          this.inThermal = true;
          netForce.y += mass * th.strength;
          break;
        }
      }

      // Integrate velocity & position
      this.vel.addScaledVector(netForce, clampedDt / mass);
      // Soft cap max speed to keep flight crisp
      const hardCap = this.stats.maxSpeedMs * (this.boosting ? 1.24 : 1.04);
      if (this.vel.length() > hardCap && !this.isStalling) {
        this.vel.lerp(this.vel.clone().setLength(hardCap), clampedDt * 2.5);
      }
      this.pos.addScaledVector(this.vel, clampedDt);

      // World boundary gentle turn-back beyond 3400m
      const distFromOrigin = Math.hypot(this.pos.x, this.pos.z + 400);
      if (distFromOrigin > 3200) {
        const inward = new THREE.Vector3(-this.pos.x, 0, -400 - this.pos.z).normalize();
        this.vel.addScaledVector(inward, 35 * clampedDt);
      }

      // TERRAIN & WATER COLLISION
      const terrainY = this.world.getTerrainHeight(this.pos.x, this.pos.z);
      const isOverWater = terrainY <= this.world.WATER_LEVEL;
      const surfaceY = isOverWater ? this.world.WATER_LEVEL : terrainY;
      const clearance = this.stats.groundHeight;
      this.altAgl = Math.max(0, this.pos.y - surfaceY - clearance);

      if (this.pos.y - clearance <= surfaceY) {
        const impactSink = -this.vel.y;
        this.pos.y = surfaceY + clearance;

        if (isOverWater && !this.stats.waterCapable) {
          if (impactSink > 6 || this.speedMs > 12) {
            this.crashed = true;
            this.crashReason = 'Splashdown! Equip Amphibian Pontoons to land on water.';
            AeroCraft.Audio.playSplash();
            for (let s = 0; s < 14; s++) {
              this.spawnParticle(
                this.pos.clone(),
                0xe0f2fe,
                1.2,
                0.9,
                new THREE.Vector3((Math.random() - 0.5) * 16, Math.random() * 14, (Math.random() - 0.5) * 16)
              );
            }
          }
          this.vel.multiplyScalar(0.82);
          this.vel.y = Math.max(0, this.vel.y);
          this.onWater = true;
          this.onGround = false;
        } else {
          // Safe ground or pontoon water contact check
          const upright = up.y > 0.55;
          if (!upright || impactSink > 18.5) {
            this.crashed = true;
            this.crashReason = !upright
              ? 'Inverted impact! Press R to reset to runway.'
              : 'Hard landing impact! Press R to reset to runway.';
            AeroCraft.Audio.playTouchdown(1.2);
            this.vel.multiplyScalar(0.3);
          } else {
            if (!this.onGround && !this.onWater && impactSink > 2.0) {
              if (isOverWater) AeroCraft.Audio.playSplash();
              else AeroCraft.Audio.playTouchdown(impactSink / 12);
            }
            this.onGround = !isOverWater;
            this.onWater = isOverWater;

            if (this.vel.y < 0) this.vel.y = 0;

            // Rolling / water friction & brakes
            const baseFriction = isOverWater ? 0.55 : this.braking ? 2.4 : 0.18;
            const decel = Math.max(0, 1 - baseFriction * clampedDt);
            this.vel.x *= decel;
            this.vel.z *= decel;

            // Level wings gently when rolling on runway/water
            const euler = new THREE.Euler().setFromQuaternion(this.quat, 'YXZ');
            euler.z = THREE.MathUtils.lerp(euler.z, 0, clampedDt * 8);
            if (euler.x < -0.05) {
              euler.x = THREE.MathUtils.lerp(euler.x, 0, clampedDt * 8);
            }
            this.quat.setFromEuler(euler);

            // Water wake spray
            if (isOverWater && this.speedMs > 8 && Math.random() < 0.6) {
              this.spawnParticle(
                new THREE.Vector3(this.pos.x + (Math.random() - 0.5) * 2, 0.3, this.pos.z),
                0xe0f2fe,
                0.65,
                0.55,
                new THREE.Vector3((Math.random() - 0.5) * 4, 3 + Math.random() * 4, (Math.random() - 0.5) * 4)
              );
            }
          }
        }
      } else {
        this.onGround = false;
        this.onWater = false;
      }

      // Compute heading (0 = North/-Z, 90 = East/+X)
      const hRad = Math.atan2(forward.x, -forward.z);
      this.headingDeg = (Math.round((hRad * 180) / Math.PI) + 360) % 360;

      // Update Plane Visuals
      this.planeMesh.position.copy(this.pos);
      this.planeMesh.quaternion.copy(this.quat);
      this.animatePlaneVisuals(clampedDt, elapsedTime, pitchInput, rollInput, yawInput);

      // Wingtip smoke / trails
      this.smokeTimer += clampedDt;
      if ((this.boosting || Math.abs(rollInput) > 0.85 || Math.abs(this.aoaDeg) > 13) && this.smokeTimer > 0.032) {
        this.smokeTimer = 0;
        const tips = this.planeMesh.userData.wingtips;
        const smokeColor = new THREE.Color(this.config.smokeColor || '#ffffff').getHex();
        for (const tipOffset of tips) {
          const worldTip = tipOffset.clone().applyQuaternion(this.quat).add(this.pos);
          this.spawnParticle(worldTip, smokeColor, this.boosting ? 0.36 : 0.24, 1.15);
        }
      }
      this.updateParticles(clampedDt);

      // Ring Challenge Checks
      if (this.challengeActive && !this.challengeFinished) {
        this.challengeTime += clampedDt;
        const targetRing = this.world.rings[this.activeRingIdx];
        if (targetRing && this.pos.distanceTo(targetRing.position) <= targetRing.radius) {
          targetRing.cleared = true;
          this.ringsCleared += 1;
          AeroCraft.Audio.playRing(this.ringsCleared);
          if (this.ringsCleared >= this.world.rings.length) {
            this.challengeFinished = true;
            if (this.bestChallengeTime === null || this.challengeTime < this.bestChallengeTime) {
              this.bestChallengeTime = this.challengeTime;
            }
          } else {
            this.activeRingIdx = (this.activeRingIdx + 1) % this.world.rings.length;
          }
        }
      }

      // Update World & Audio
      this.world.update(clampedDt, elapsedTime, this.pos, this.activeRingIdx, this.challengeActive);
      AeroCraft.Audio.updateFlight(
        clampedDt,
        this.throttle,
        this.speedMs,
        this.boosting,
        this.isStalling,
        true
      );

      // Update Camera
      this.updateCamera(clampedDt, forward, up);
    }

    animatePlaneVisuals(dt, time, pitchInput, rollInput, yawInput) {
      const ud = this.planeMesh.userData;
      // Spin propellers
      const rpm = (0.18 + this.throttle * 0.82) * (this.boosting ? 1.35 : 1.0);
      for (const prop of ud.propellers) {
        prop.rotation.z += dt * 48 * rpm;
        if (prop.userData.blurDisc) {
          prop.userData.blurDisc.material.opacity = Math.min(0.28, rpm * 0.26);
        }
      }

      // Jet flames
      const flamePower = this.crashed
        ? 0
        : this.throttle * (this.boosting ? 1.55 : 0.85) + (this.boosting ? 0.25 : 0);
      for (const flame of ud.flames) {
        const flicker = 0.88 + Math.sin(time * 45) * 0.14;
        const len = Math.max(0.05, flamePower * 1.45 * flicker);
        const width = 0.65 + flamePower * 0.45;
        flame.scale.set(width, width, len);
        flame.visible = flamePower > 0.05;
      }

      // Control surface deflections
      for (const a of ud.ailerons) {
        a.mesh.rotation.x = THREE.MathUtils.lerp(a.mesh.rotation.x, rollInput * a.side * 0.42, dt * 12);
      }
      for (const e of ud.elevators) {
        e.rotation.x = THREE.MathUtils.lerp(e.rotation.x, -pitchInput * 0.42, dt * 12);
      }
      for (const r of ud.rudders) {
        r.rotation.y = THREE.MathUtils.lerp(r.rotation.y, yawInput * 0.42, dt * 12);
      }
    }

    updateCamera(dt, forward, up) {
      const mode = CAMERA_MODES[this.camModeIdx];

      if (mode === 'Cockpit') {
        const eyeOffset = new THREE.Vector3(0, 0.72, -1.05).applyQuaternion(this.quat);
        this.camPos.copy(this.pos).add(eyeOffset);
        const lookAhead = this.pos.clone().addScaledVector(forward, 60);
        this.camera.position.copy(this.camPos);
        this.camera.up.copy(up);
        this.camera.lookAt(lookAhead);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 72, dt * 5);
        this.camera.updateProjectionMatrix();
        return;
      }

      this.camera.up.set(0, 1, 0);

      if (mode === 'Orbit') {
        const cx =
          this.pos.x + Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
        const cy =
          Math.max(this.world.getTerrainHeight(this.pos.x, this.pos.z) + 1.5, this.pos.y + Math.sin(this.orbitPitch) * this.orbitDist);
        const cz =
          this.pos.z + Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
        this.camPos.lerp(new THREE.Vector3(cx, cy, cz), dt * 8);
        this.camera.position.copy(this.camPos);
        this.camera.lookAt(this.pos);
        return;
      }

      const dist = mode === 'Tight' ? 9.5 : 14.5;
      const height = mode === 'Tight' ? 2.6 : 4.2;

      const idealPos = this.pos
        .clone()
        .addScaledVector(forward, -dist)
        .add(new THREE.Vector3(0, height, 0));

      // Keep camera above terrain/water
      const camGround = Math.max(0, this.world.getTerrainHeight(idealPos.x, idealPos.z));
      if (idealPos.y < camGround + 1.8) {
        idealPos.y = camGround + 1.8;
      }

      const idealLook = this.pos.clone().addScaledVector(forward, 12);

      this.camPos.lerp(idealPos, 1 - Math.exp(-dt * 8.5));
      this.camLook.lerp(idealLook, 1 - Math.exp(-dt * 12));

      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);

      // Subtle speed FOV stretch
      const targetFov = 62 + Math.min(18, (this.speedMs / 130) * 16) + (this.boosting ? 4 : 0);
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, dt * 4);
      this.camera.updateProjectionMatrix();
    }
  }

  AeroCraft.FlightController = FlightController;
  AeroCraft.CAMERA_MODES = CAMERA_MODES;
})(window);
