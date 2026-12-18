(function (global) {
  "use strict";

  const M = {};

  M.clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
  M.lerp = (a, b, t) => a + (b - a) * t;
  M.degToRad = (d) => (d * Math.PI) / 180;
  M.radToDeg = (r) => (r * 180) / Math.PI;

  M.vec3 = (x = 0, y = 0, z = 0) => ({ x, y, z });
  M.add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
  M.sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
  M.scale = (v, s) => ({ x: v.x * s, y: v.y * s, z: v.z * s });
  M.dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  M.cross = (a, b) => ({
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  });
  M.lenSq = (v) => v.x * v.x + v.y * v.y + v.z * v.z;
  M.len = (v) => Math.hypot(v.x, v.y, v.z);
  M.norm = (v) => {
    const l = Math.hypot(v.x, v.y, v.z);
    return l > 1e-6 ? { x: v.x / l, y: v.y / l, z: v.z / l } : { x: 0, y: 0, z: 0 };
  };
  M.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  M.lerpVec3 = (a, b, t) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  });

  // Quaternions: { x, y, z, w }
  M.quatIdentity = () => ({ x: 0, y: 0, z: 0, w: 1 });

  M.quatNorm = (q) => {
    const l = Math.hypot(q.x, q.y, q.z, q.w);
    return l > 1e-8
      ? { x: q.x / l, y: q.y / l, z: q.z / l, w: q.w / l }
      : { x: 0, y: 0, z: 0, w: 1 };
  };

  M.quatFromAxisAngle = (ax, ay, az, rad) => {
    const half = rad * 0.5;
    const s = Math.sin(half);
    return { x: ax * s, y: ay * s, z: az * s, w: Math.cos(half) };
  };

  M.quatMul = (a, b) => ({
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  });

  M.quatRotateVec = (q, v) => {
    const qx = q.x, qy = q.y, qz = q.z, qw = q.w;
    const tx = 2 * (qy * v.z - qz * v.y);
    const ty = 2 * (qz * v.x - qx * v.z);
    const tz = 2 * (qx * v.y - qy * v.x);
    return {
      x: v.x + qw * tx + (qy * tz - qz * ty),
      y: v.y + qw * ty + (qz * tx - qx * tz),
      z: v.z + qw * tz + (qx * ty - qy * tx),
    };
  };

  M.quatConjugate = (q) => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w });

  // Local basis vectors of orientation q (+X right, +Y up, +Z forward)
  M.quatBasis = (q) => ({
    right: M.quatRotateVec(q, { x: 1, y: 0, z: 0 }),
    up: M.quatRotateVec(q, { x: 0, y: 1, z: 0 }),
    forward: M.quatRotateVec(q, { x: 0, y: 0, z: 1 }),
  });

  // Apply local aircraft rotation:
  // pitch > 0 -> nose up, yaw > 0 -> nose right, roll > 0 -> bank right
  M.quatRotateLocalPYR = (q, pitch, yaw, roll) => {
    const qp = M.quatFromAxisAngle(1, 0, 0, -pitch);
    const qy = M.quatFromAxisAngle(0, 1, 0, yaw);
    const qr = M.quatFromAxisAngle(0, 0, 1, -roll);
    const delta = M.quatMul(qy, M.quatMul(qp, qr));
    return M.quatNorm(M.quatMul(q, delta));
  };

  M.quatSlerp = (a, b, t) => {
    let dot = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;
    let bx = b.x, by = b.y, bz = b.z, bw = b.w;
    if (dot < 0) {
      dot = -dot;
      bx = -bx; by = -by; bz = -bz; bw = -bw;
    }
    if (dot > 0.9995) {
      return M.quatNorm({
        x: M.lerp(a.x, bx, t),
        y: M.lerp(a.y, by, t),
        z: M.lerp(a.z, bz, t),
        w: M.lerp(a.w, bw, t),
      });
    }
    const theta0 = Math.acos(dot);
    const theta = theta0 * t;
    const sinTheta = Math.sin(theta);
    const sinTheta0 = Math.sin(theta0);
    const s0 = Math.cos(theta) - (dot * sinTheta) / sinTheta0;
    const s1 = sinTheta / sinTheta0;
    return {
      x: s0 * a.x + s1 * bx,
      y: s0 * a.y + s1 * by,
      z: s0 * a.z + s1 * bz,
      w: s0 * a.w + s1 * bw,
    };
  };

  // Color utilities for shaded 3D polygons
  M.hexToRgb = (hex) => {
    const clean = hex.replace("#", "");
    const num = parseInt(clean.length === 3
      ? clean.split("").map((c) => c + c).join("")
      : clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
    };
  };

  M.shadeHex = (hex, intensity, alpha = 1) => {
    const { r, g, b } = M.hexToRgb(hex);
    const k = M.clamp(intensity, 0.2, 1.35);
    const rr = Math.min(255, Math.round(r * k));
    const gg = Math.min(255, Math.round(g * k));
    const bb = Math.min(255, Math.round(b * k));
    return alpha < 1
      ? `rgba(${rr},${gg},${bb},${alpha})`
      : `rgb(${rr},${gg},${bb})`;
  };

  // Low-poly 3D face mesh helpers
  // A mesh is { verts: [{x,y,z}], faces: [{ idx: [i0,i1,i2,...], color, doubleSided?, alpha?, glow? }] }
  M.createMesh = () => ({ verts: [], faces: [] });

  M.addVertex = (mesh, x, y, z) => {
    mesh.verts.push({ x, y, z });
    return mesh.verts.length - 1;
  };

  M.addFace = (mesh, idx, color, opts = {}) => {
    mesh.faces.push({
      idx,
      color,
      doubleSided: !!opts.doubleSided,
      alpha: opts.alpha !== undefined ? opts.alpha : 1,
      glow: !!opts.glow,
    });
  };

  // Add an axis-aligned or tapered prism between z0 and z1
  M.addBox = (mesh, cx, cy, cz, sx, sy, sz, color, opts = {}) => {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const base = mesh.verts.length;
    const pts = [
      [cx - hx, cy - hy, cz - hz], // 0: L B Back
      [cx + hx, cy - hy, cz - hz], // 1: R B Back
      [cx + hx, cy + hy, cz - hz], // 2: R T Back
      [cx - hx, cy + hy, cz - hz], // 3: L T Back
      [cx - hx, cy - hy, cz + hz], // 4: L B Front
      [cx + hx, cy - hy, cz + hz], // 5: R B Front
      [cx + hx, cy + hy, cz + hz], // 6: R T Front
      [cx - hx, cy + hy, cz + hz], // 7: L T Front
    ];
    for (const p of pts) mesh.verts.push({ x: p[0], y: p[1], z: p[2] });
    // Outward winding so cross(v1-v0, v2-v0) points outward
    const quads = [
      [0, 3, 2, 1], // back (-Z)
      [4, 5, 6, 7], // front (+Z)
      [3, 7, 6, 2], // top (+Y)
      [0, 1, 5, 4], // bottom (-Y)
      [1, 2, 6, 5], // right (+X)
      [0, 4, 7, 3], // left (-X)
    ];
    for (const q of quads) {
      M.addFace(mesh, q.map((i) => base + i), color, opts);
    }
  };

  // Add a tapered 8-point fuselage section from back (z0, w0, h0, y0) to front (z1, w1, h1, y1)
  M.addTaperedSection = (mesh, z0, w0, h0, y0, z1, w1, h1, y1, color, opts = {}) => {
    const base = mesh.verts.length;
    const pts = [
      [-w0 * 0.5, y0 - h0 * 0.5, z0],
      [w0 * 0.5, y0 - h0 * 0.5, z0],
      [w0 * 0.5, y0 + h0 * 0.5, z0],
      [-w0 * 0.5, y0 + h0 * 0.5, z0],
      [-w1 * 0.5, y1 - h1 * 0.5, z1],
      [w1 * 0.5, y1 - h1 * 0.5, z1],
      [w1 * 0.5, y1 + h1 * 0.5, z1],
      [-w1 * 0.5, y1 + h1 * 0.5, z1],
    ];
    for (const p of pts) mesh.verts.push({ x: p[0], y: p[1], z: p[2] });
    const quads = [
      [0, 3, 2, 1], // back
      [4, 5, 6, 7], // front
      [3, 7, 6, 2], // top
      [0, 1, 5, 4], // bottom
      [1, 2, 6, 5], // right
      [0, 4, 7, 3], // left
    ];
    for (const q of quads) {
      M.addFace(mesh, q.map((i) => base + i), color, opts);
    }
  };

  // Add a thin 3D wing panel (both top & bottom faces + thickness edge) from root to tip
  M.addWingPanel = (mesh, rootLead, rootTrail, tipLead, tipTrail, thickness, color, opts = {}) => {
    const ht = thickness * 0.5;
    const base = mesh.verts.length;
    const pts = [
      { x: rootLead.x, y: rootLead.y + ht, z: rootLead.z },   // 0: RL top
      { x: rootTrail.x, y: rootTrail.y + ht, z: rootTrail.z }, // 1: RT top
      { x: tipTrail.x, y: tipTrail.y + ht, z: tipTrail.z },    // 2: TT top
      { x: tipLead.x, y: tipLead.y + ht, z: tipLead.z },       // 3: TL top
      { x: rootLead.x, y: rootLead.y - ht, z: rootLead.z },   // 4: RL bot
      { x: rootTrail.x, y: rootTrail.y - ht, z: rootTrail.z }, // 5: RT bot
      { x: tipTrail.x, y: tipTrail.y - ht, z: tipTrail.z },    // 6: TT bot
      { x: tipLead.x, y: tipLead.y - ht, z: tipLead.z },       // 7: TL bot
    ];
    for (const p of pts) mesh.verts.push(p);
    // Double-sided top/bot or proper closed prism (we use doubleSided:true on thin panels or proper winding)
    M.addFace(mesh, [base + 0, base + 3, base + 2, base + 1], color, { ...opts, doubleSided: true });
    M.addFace(mesh, [base + 4, base + 5, base + 6, base + 7], color, { ...opts, doubleSided: true });
    M.addFace(mesh, [base + 0, base + 4, base + 7, base + 3], color, { ...opts, doubleSided: true });
    M.addFace(mesh, [base + 1, base + 2, base + 6, base + 5], color, { ...opts, doubleSided: true });
    M.addFace(mesh, [base + 3, base + 7, base + 6, base + 2], color, { ...opts, doubleSided: true });
  };

  // Add vertical/angled fin panel
  M.addFinPanel = (mesh, rootLead, rootTrail, tipLead, tipTrail, thickness, color, opts = {}) => {
    const ht = thickness * 0.5;
    const base = mesh.verts.length;
    const pts = [
      { x: rootLead.x - ht, y: rootLead.y, z: rootLead.z },
      { x: rootTrail.x - ht, y: rootTrail.y, z: rootTrail.z },
      { x: tipTrail.x - ht, y: tipTrail.y, z: tipTrail.z },
      { x: tipLead.x - ht, y: tipLead.y, z: tipLead.z },
      { x: rootLead.x + ht, y: rootLead.y, z: rootLead.z },
      { x: rootTrail.x + ht, y: rootTrail.y, z: rootTrail.z },
      { x: tipTrail.x + ht, y: tipTrail.y, z: tipTrail.z },
      { x: tipLead.x + ht, y: tipLead.y, z: tipLead.z },
    ];
    for (const p of pts) mesh.verts.push(p);
    M.addFace(mesh, [base + 0, base + 3, base + 2, base + 1], color, { ...opts, doubleSided: true });
    M.addFace(mesh, [base + 4, base + 5, base + 6, base + 7], color, { ...opts, doubleSided: true });
    M.addFace(mesh, [base + 0, base + 4, base + 7, base + 3], color, { ...opts, doubleSided: true });
    M.addFace(mesh, [base + 1, base + 2, base + 6, base + 5], color, { ...opts, doubleSided: true });
    M.addFace(mesh, [base + 3, base + 7, base + 6, base + 2], color, { ...opts, doubleSided: true });
  };

  global.Math3D = M;
})(window);
