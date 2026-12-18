/* Hogwarts Chronicles (remastered) — artwork and visual effects.
   Everything on screen is drawn here in code as inline SVG: no image files.
   ART = pictures (crests, scenes, creatures, icons). FX = feedback (toasts, floaters, duel effects). */

const ART = (() => {
  let uidCount = 0;
  const uid = (p) => `${p}${++uidCount}`;
  // Small repeatable random generator so scenery looks the same on every render.
  const rng = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const n = (v) => Number(v).toFixed(1);
  const svg = (viewBox, body, cls = "", attrs = "") =>
    `<svg class="${cls}" viewBox="${viewBox}" ${attrs} aria-hidden="true" focusable="false">${body}</svg>`;

  // ---------- Line icons (24x24, inherit text colour) ----------
  const ICONS = {
    explore: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    classes: '<path d="M3 5.5c3-1.2 6-1.2 9 .5 3-1.7 6-1.7 9-.5v13c-3-1.2-6-1.2-9 .5-3-1.700-6-1.700-9-.5z"/><path d="M12 6v13"/>',
    potions: '<path d="M9 3h6M10 3v5.500L5.200 17a3 3 0 0 0 2.600 4.500h8.400a3 3 0 0 0 2.600-4.500L14 8.500V3"/><path d="M7.500 15h9"/>',
    duel: '<path d="M4 20L17.500 6.500M20 20L6.500 6.500"/><path d="M18.500 2.500v3M17 4h3M5.500 2.500v3M4 4h3"/>',
    quests: '<path d="M8 3h10a2 2 0 0 1 2 2v12"/><path d="M8 3a2 2 0 0 0-2 2v12H4v1.500A2.500 2.500 0 0 0 6.500 21H17a3 3 0 0 0 3-3v-1H9v1.500"/><path d="M10 8h6M10 12h4"/>',
    trial: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.500H5a3 3 0 0 0 3 4M16 5.500h3a3 3 0 0 1-3 4M12 13v4M8.500 20.500h7M10 17h4"/>',
    spellbook: '<path d="M6 3h11a1 1 0 0 1 1 1v15H7a2 2 0 0 0 0 2h11"/><path d="M6 3a1 1 0 0 0-1 1v15"/><path d="M12 7l1.100 2.300 2.500.3-1.900 1.700.5 2.500-2.200-1.300-2.200 1.300.5-2.500-1.900-1.700 2.500-.3z"/>',
    heart: '<path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>',
    focus: '<path d="M12 3c3 4.500 5.500 7.300 5.500 10.500a5.500 5.500 0 0 1-11 0C6.500 10.300 9 7.500 12 3z"/>',
    coin: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500v9M14.500 9.500h-3.500a1.800 1.800 0 0 0 0 3.600h2a1.800 1.800 0 0 1 0 3.600H9.500"/>',
    hourglass: '<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    attack: '<path d="M13 3L5 13.500h6l-1 7.500 8-10.500h-6z"/>',
    shield: '<path d="M12 3l7 2.500v6c0 4.500-3 7.500-7 9.500-4-2-7-5-7-9.500v-6z"/>',
    heal: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/>',
    utility: '<circle cx="12" cy="12" r="3.500"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>'
  };
  const icon = (name, cls = "") =>
    `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;

  // ---------- House crests ----------
  const SHIELD = "M50 3 L93 13 V54 C93 80 73 96 50 106 C27 96 7 80 7 54 V13 Z";
  const EMBLEMS = {
    gryffindor: () => {
      let mane = "";
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        mane += `<circle cx="${n(50 + Math.cos(a) * 21)}" cy="${n(51 + Math.sin(a) * 21)}" r="7.500" fill="#d9912c"/>`;
      }
      return `${mane}<circle cx="50" cy="51" r="21" fill="#e5a93c"/>
        <circle cx="36" cy="36" r="6" fill="#e5a93c"/><circle cx="64" cy="36" r="6" fill="#e5a93c"/>
        <circle cx="36" cy="36" r="2.800" fill="#7f1416"/><circle cx="64" cy="36" r="2.800" fill="#7f1416"/>
        <ellipse cx="50" cy="53" rx="15" ry="16.500" fill="#f6cf7a"/>
        <ellipse cx="50" cy="61" rx="8" ry="6.500" fill="#fdebbd"/>
        <path d="M45.500 55.500h9l-4.500 5z" fill="#5a0d10"/>
        <path d="M50 60.500v3M50 63.500q-3 3-6 1M50 63.500q3 3 6 1" stroke="#5a0d10" stroke-width="1.400" fill="none" stroke-linecap="round"/>
        <path d="M39 47l7 2.500M61 47l-7 2.500" stroke="#5a0d10" stroke-width="1.800" stroke-linecap="round"/>
        <ellipse cx="43" cy="51" rx="1.900" ry="2.300" fill="#5a0d10"/><ellipse cx="57" cy="51" rx="1.900" ry="2.300" fill="#5a0d10"/>`;
    },
    hufflepuff: () => `
        <circle cx="33" cy="36" r="6.500" fill="#241d11"/><circle cx="67" cy="36" r="6.500" fill="#241d11"/>
        <circle cx="33" cy="36" r="3" fill="#f4ecd6"/><circle cx="67" cy="36" r="3" fill="#f4ecd6"/>
        <path d="M50 82 C37 77 25 60 27 45 C29 32 40 27 50 27 C60 27 71 32 73 45 C75 60 63 77 50 82 Z" fill="#f4ecd6"/>
        <path d="M38 29 C32 41 35 58 45 73 L49.500 68 C44 55 43 41 45.500 27.500 Z" fill="#241d11"/>
        <path d="M62 29 C68 41 65 58 55 73 L50.500 68 C56 55 57 41 54.500 27.500 Z" fill="#241d11"/>
        <circle cx="40" cy="50" r="2.200" fill="#f4ecd6"/><circle cx="60" cy="50" r="2.200" fill="#f4ecd6"/>
        <ellipse cx="50" cy="77" rx="5" ry="3.800" fill="#241d11"/>`,
    slytherin: () => `
        <path d="M33 78 C60 83 74 68 59 57 C44 46 35 41 45 31 C53 23 67 26 68 35" fill="none" stroke="#bfc9d1" stroke-width="8.500" stroke-linecap="round"/>
        <path d="M33 78 C60 83 74 68 59 57 C44 46 35 41 45 31 C53 23 67 26 68 35" fill="none" stroke="#7f8f99" stroke-width="2" stroke-dasharray="1.500 6" stroke-linecap="round"/>
        <ellipse cx="68.500" cy="37" rx="6" ry="7.500" fill="#e3e9ed"/>
        <circle cx="66" cy="36" r="1.300" fill="#155431"/><circle cx="71" cy="36" r="1.300" fill="#155431"/>
        <path d="M68.500 44v5l-2.500 3M68.500 49l2.500 3" stroke="#ff6b7a" stroke-width="1.400" fill="none" stroke-linecap="round"/>`,
    ravenclaw: () => {
      const wing = '<path d="M47 52 C40 35 28 28 13 30 C18 35 20 39 20 43 C26 42 29 46 29 50 C35 49 39 53 43 61 Z" fill="#c88a4b"/><path d="M20 43q5-3 9-1M29 50q5-3 9 0" stroke="#8a5a2c" stroke-width="1" fill="none"/>';
      return `${wing}<g transform="translate(100 0) scale(-1 1)">${wing}</g>
        <path d="M44 74 L50 92 L56 74 Z" fill="#a9713a"/>
        <path d="M50 40 C57 45 59 58 50 80 C41 58 43 45 50 40 Z" fill="#dba463"/>
        <circle cx="50" cy="35" r="7.500" fill="#ecc793"/>
        <path d="M50 37l-3.200 3.500 3.200 6 3.200-6z" fill="#f6d98a" stroke="#8a5a2c" stroke-width=".6"/>
        <circle cx="46.800" cy="34" r="1.300" fill="#10254a"/><circle cx="53.200" cy="34" r="1.300" fill="#10254a"/>`;
    }
  };
  function crest(houseId, cls = "") {
    const h = (typeof GAME_DATA !== "undefined" && GAME_DATA.houses[houseId]) || null;
    const field = h ? h.color : "#2a2f52";
    const emblem = h
      ? EMBLEMS[houseId]()
      : '<path d="M50 28l6.500 14 15 2-11 10.500 2.700 15L50 62l-13.200 7.500 2.700-15-11-10.500 15-2z" fill="#e3b95b"/>';
    return svg(
      "0 0 100 109",
      `<path d="${SHIELD}" fill="${field}" stroke="#f1d38a" stroke-width="3" stroke-linejoin="round"/>
       <path d="M50 3 L93 13 V54 C93 80 73 96 50 106 Z" fill="#000" opacity=".16"/>
       <path d="M50 10.500 L86 19 V54 C86 75 69 89 50 98 C31 89 14 75 14 54 V19 Z" fill="none" stroke="#f1d38a" stroke-opacity=".45" stroke-width="1"/>
       ${emblem}`,
      `crest ${cls}`
    );
  }

  // ---------- Wand ----------
  const WAND_REACH = { "10_supple": 304, "11_springy": 326, "125_unyielding": 362, "135_rigid": 392 };
  const WAND_BEND = { "10_supple": 9, "11_springy": 5, "125_unyielding": 1.500, "135_rigid": 0 };
  function wand({ wood = null, core = null, length = null } = {}, cls = "") {
    const g = uid("wood");
    const tipX = length ? WAND_REACH[length.id] || 340 : 340;
    const bend = length ? WAND_BEND[length.id] || 0 : 4;
    const c = wood ? wood.colors : ["#3c3a46", "#55525f", "#6d6a78"];
    const glow = core ? core.glowColor : null;
    const midX = (112 + tipX) / 2;
    const shaft = `M112 53.500 Q${midX} ${55.500 - bend} ${tipX} ${58 - bend / 2} L${tipX} ${62 - bend / 2} Q${midX} ${64.500 - bend} 112 66.500 Z`;
    const tipY = 60 - bend / 2;
    let sparks = "";
    if (glow) {
      const r = rng(11);
      for (let i = 0; i < 7; i++) {
        const x = tipX + 8 + r() * 34 - 12, y = tipY - 26 + r() * 52, s = 1 + r() * 2.200;
        sparks += `<path class="twinkle" style="--d:${n(r() * 2.400)}s" d="M${n(x)} ${n(y - s * 2)}l${n(s * 0.5)} ${n(s * 1.500)} ${n(s * 1.500)} ${n(s * 0.5)}-${n(s * 1.500)} ${n(s * 0.5)}-${n(s * 0.5)} ${n(s * 1.500)}-${n(s * 0.5)}-${n(s * 1.500)}-${n(s * 1.500)}-${n(s * 0.5)} ${n(s * 1.500)}-${n(s * 0.5)}z" fill="${glow}"/>`;
      }
    }
    return svg(
      "0 0 420 120",
      `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/>
        </linearGradient></defs>
       ${glow ? `<circle cx="${tipX}" cy="${tipY}" r="30" fill="${glow}" opacity=".16"/><circle cx="${tipX}" cy="${tipY}" r="15" fill="${glow}" opacity=".3"/>` : ""}
       <path d="${shaft}" fill="url(#${g})" stroke="#150d08" stroke-width="1.300" ${wood ? "" : 'stroke-dasharray="5 4" fill-opacity=".45"'}/>
       ${wood ? `<path d="M130 58 Q${midX} ${58.500 - bend} ${tipX - 20} ${59.500 - bend / 2}" stroke="#000" stroke-opacity=".28" stroke-width="1" fill="none"/>` : ""}
       ${glow ? `<path d="M118 60 Q${midX} ${60 - bend} ${tipX} ${tipY}" stroke="${glow}" stroke-opacity=".75" stroke-width="1.400" fill="none" stroke-dasharray="2 7" class="core-flow"/>` : ""}
       <path d="M30 60 C30 50 38 49 46 50 C60 44 78 46 92 51 C100 50 108 51 112 53.500 V66.500 C108 69 100 70 92 69 C78 74 60 76 46 70 C38 71 30 70 30 60 Z" fill="${wood ? c[0] : "#33313c"}" stroke="#150d08" stroke-width="1.300"/>
       <path d="M46 50v20M92 51v18M102 51.500v17" stroke="#e3b95b" stroke-width="2.200" stroke-linecap="round"/>
       <path d="M56 54 C66 51 76 52 84 55" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none" stroke-linecap="round"/>
       <circle cx="30.500" cy="60" r="4.500" fill="#e3b95b" stroke="#150d08" stroke-width="1"/>
       ${glow ? `<circle cx="${tipX}" cy="${tipY}" r="4.200" fill="#fffbe8"/>` : ""}${sparks}`,
      `wand-art ${cls}`,
      'role="img"'
    );
  }

  // ---------- Location scenes (400x200) ----------
  function stars(seed, count, maxY, width = 400) {
    const r = rng(seed);
    let out = "";
    for (let i = 0; i < count; i++) {
      out += `<circle class="twinkle" style="--d:${n(r() * 4)}s" cx="${n(r() * width)}" cy="${n(r() * maxY)}" r="${n(0.4 + r() * 0.9)}" fill="#fff" opacity="${n(0.35 + r() * 0.6)}"/>`;
    }
    return out;
  }
  const SCENES = {
    great_hall: () => {
      const g = uid("gh"), w = uid("ghw");
      const r = rng(7);
      let candles = "";
      for (let i = 0; i < 13; i++) {
        const x = 22 + i * 29 + r() * 10, y = 40 + r() * 50, h = 9 + r() * 6;
        candles += `<g class="bob" style="--d:${n(r() * 3)}s"><circle cx="${n(x + 1.500)}" cy="${n(y - 3)}" r="10" fill="#ffc861" opacity=".14"/><rect x="${n(x)}" y="${n(y)}" width="3" height="${n(h)}" rx="1" fill="#f3e6c4"/><ellipse class="flame" cx="${n(x + 1.500)}" cy="${n(y - 3)}" rx="1.900" ry="3.600" fill="#ffd27a"/></g>`;
      }
      const win = (x, s = 1) =>
        `<path d="M${x} 150 V${150 - 70 * s} Q${x + 17 * s} ${150 - 108 * s} ${x + 34 * s} ${150 - 70 * s} V150 Z" fill="url(#${w})"/><path d="M${x + 17 * s} ${150 - 96 * s} V150 M${x} ${150 - 46 * s} H${x + 34 * s}" stroke="#161a3c" stroke-width="2"/>`;
      return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1233"/><stop offset=".55" stop-color="#241b4d"/><stop offset="1" stop-color="#3a2230"/></linearGradient>
        <linearGradient id="${w}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc4ff" stop-opacity=".9"/><stop offset="1" stop-color="#4b5fae" stop-opacity=".35"/></linearGradient></defs>
        <rect width="400" height="200" fill="url(#${g})"/>${stars(3, 46, 78)}
        <path d="M0 150 V96 Q40 60 80 96 Q120 60 160 96 Q200 46 240 96 Q280 60 320 96 Q360 60 400 96 V150 Z" fill="#161a3c" opacity=".9"/>
        ${win(23)}${win(103)}${win(175, 1.450)}${win(263)}${win(343)}
        <rect y="150" width="400" height="50" fill="#1a1322"/>
        <path d="M150 200 L186 150 H214 L250 200 Z" fill="#ffcf7a" opacity=".1"/>
        <path d="M20 200 L132 152 H168 L112 200 Z" fill="#553420"/><path d="M380 200 L268 152 H232 L288 200 Z" fill="#553420"/>
        <path d="M20 200 L132 152 H168" stroke="#7a4d2e" stroke-width="2" fill="none"/><path d="M380 200 L268 152 H232" stroke="#7a4d2e" stroke-width="2" fill="none"/>
        ${candles}`;
    },
    library: () => {
      const g = uid("lb");
      const r = rng(21);
      const cols = ["#7a2e2e", "#2e5a7a", "#3f6b45", "#8a6a2c", "#5a3a78", "#8a4a2a", "#2d4a5e", "#6e2f4a"];
      let shelves = "";
      for (let row = 0; row < 4; row++) {
        const y = 18 + row * 44;
        let x = 6;
        while (x < 394) {
          const bw = 5 + r() * 7, bh = 24 + r() * 12;
          const inWindow = x > 168 && x < 232 && row < 3;
          if (!inWindow) shelves += `<rect x="${n(x)}" y="${n(y + 36 - bh)}" width="${n(bw - 1)}" height="${n(bh)}" rx="1" fill="${cols[Math.floor(r() * cols.length)]}" opacity="${n(0.7 + r() * 0.3)}"/>`;
          x += bw;
        }
        shelves += `<rect x="0" y="${y + 36}" width="400" height="5" fill="#3a2414"/>`;
      }
      return `<defs><radialGradient id="${g}" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#4a2f1b"/><stop offset="1" stop-color="#170e08"/></radialGradient></defs>
        <rect width="400" height="200" fill="url(#${g})"/>${shelves}
        <path d="M166 150 V60 Q200 14 234 60 V150 Z" fill="#101638" stroke="#3a2414" stroke-width="5"/>
        <circle cx="210" cy="62" r="13" fill="#f4edcf" opacity=".92"/><circle cx="215" cy="58" r="11" fill="#101638"/>
        <path d="M200 26 V150 M166 100 H234" stroke="#3a2414" stroke-width="3"/>
        <path d="M300 196 L322 40 M336 196 L334 40" stroke="#8a6238" stroke-width="4" stroke-linecap="round"/>
        <path d="M304 168h32M308 138h27M312 108h23M316 78h19" stroke="#8a6238" stroke-width="3"/>
        <rect y="188" width="400" height="12" fill="#22140b"/>
        <rect x="58" y="160" width="86" height="8" rx="2" fill="#5a3a20"/><rect x="66" y="168" width="6" height="24" fill="#3a2414"/><rect x="130" y="168" width="6" height="24" fill="#3a2414"/>
        <circle cx="100" cy="140" r="34" fill="#ffc861" opacity=".13"/>
        <path d="M94 160 v-14 h12 v14 z" fill="#c9a14a"/><path d="M90 146 h20 l-5 -12 h-10 z" fill="#ffd98a"/>
        <g class="bob"><path d="M118 118 l16 -5 16 5 v10 l-16 -5 -16 5 z" fill="#e9dcb8"/><path d="M134 113 v10" stroke="#8a6238" stroke-width="1"/></g>`;
    },
    forbidden_forest: () => {
      const g = uid("ff");
      const r = rng(5);
      const layer = (count, fill, wMin, wMax, op) => {
        let out = "";
        for (let i = 0; i < count; i++) {
          const x = (i / count) * 400 + r() * 30 - 10, w = wMin + r() * (wMax - wMin);
          out += `<path d="M${n(x)} 200 L${n(x + w * 0.25)} 0 H${n(x + w * 0.75)} L${n(x + w)} 200 Z" fill="${fill}" opacity="${op}"/>`;
          if (r() > 0.45) out += `<path d="M${n(x + w * 0.6)} ${n(60 + r() * 60)} l${n(18 + r() * 20)} ${n(-14 - r() * 14)}" stroke="${fill}" stroke-width="${n(2 + r() * 3)}" stroke-linecap="round" opacity="${op}"/>`;
        }
        return out;
      };
      let flies = "";
      for (let i = 0; i < 12; i++) flies += `<circle class="twinkle" style="--d:${n(r() * 3)}s" cx="${n(r() * 400)}" cy="${n(70 + r() * 110)}" r="${n(1 + r() * 1.200)}" fill="#e8ff9a"/>`;
      return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2a33"/><stop offset=".6" stop-color="#103a35"/><stop offset="1" stop-color="#07130f"/></linearGradient></defs>
        <rect width="400" height="200" fill="url(#${g})"/>
        <circle cx="292" cy="52" r="46" fill="#d9f2ff" opacity=".1"/><circle cx="292" cy="52" r="26" fill="#eef8ff" opacity=".92"/>
        <circle cx="284" cy="46" r="5" fill="#cfe3f0" opacity=".6"/><circle cx="300" cy="60" r="3.500" fill="#cfe3f0" opacity=".6"/>
        ${layer(11, "#1b4a44", 10, 20, 0.55)}
        <ellipse cx="200" cy="150" rx="230" ry="22" fill="#bfe8df" opacity=".1"/>
        ${layer(8, "#0f2b29", 16, 30, 0.9)}
        <ellipse cx="120" cy="176" rx="200" ry="18" fill="#bfe8df" opacity=".09"/>
        ${layer(5, "#050d0c", 26, 44, 1)}
        <ellipse cx="231" cy="128" rx="2.600" ry="1.700" fill="#ffd34d"/><ellipse cx="241" cy="128" rx="2.600" ry="1.700" fill="#ffd34d"/>
        ${flies}<path d="M0 200 V186 Q60 176 120 188 T260 186 T400 184 V200 Z" fill="#040908"/>`;
    },
    hogsmeade: () => {
      const g = uid("hm");
      const r = rng(33);
      const house = (x, w, h, lean) => {
        const top = 164 - h;
        return `<path d="M${x} 164 V${top} L${x + w / 2 + lean} ${top - h * 0.55} L${x + w} ${top} V164 Z" fill="#2a2140"/>
          <path d="M${x - 5} ${top + 3} L${x + w / 2 + lean} ${top - h * 0.55 - 4} L${x + w + 5} ${top + 3} L${x + w + 3} ${top + 9} L${x + w / 2 + lean} ${top - h * 0.55 + 6} L${x - 3} ${top + 9} Z" fill="#eaf2ff"/>
          <rect x="${x + w * 0.18}" y="${top + h * 0.3}" width="${w * 0.22}" height="${h * 0.26}" fill="#ffc861"/><rect x="${x + w * 0.6}" y="${top + h * 0.3}" width="${w * 0.22}" height="${h * 0.26}" fill="#ffb347"/>
          <rect x="${x + w * 0.4}" y="${164 - h * 0.36}" width="${w * 0.2}" height="${h * 0.36}" fill="#5a3a20"/>
          <rect x="${x + w * 0.7}" y="${top - h * 0.46}" width="7" height="${h * 0.3}" fill="#2a2140"/><rect x="${x + w * 0.7 - 2}" y="${top - h * 0.5}" width="11" height="4" fill="#eaf2ff"/>`;
      };
      let snow = "";
      for (let i = 0; i < 34; i++) snow += `<circle class="snow" style="--d:${n(r() * 6)}s;--x:${n(r() * 14 - 7)}px" cx="${n(r() * 400)}" cy="${n(r() * 200 - 20)}" r="${n(0.8 + r() * 1.300)}" fill="#fff" opacity="${n(0.5 + r() * 0.5)}"/>`;
      return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a44"/><stop offset=".7" stop-color="#2b2f66"/><stop offset="1" stop-color="#4a4a86"/></linearGradient></defs>
        <rect width="400" height="200" fill="url(#${g})"/>${stars(9, 30, 90)}
        <path d="M0 150 Q70 96 150 132 T300 116 T400 128 V200 H0 Z" fill="#3b3f78"/>
        ${house(22, 62, 54, -3)}${house(98, 50, 70, 4)}${house(160, 74, 50, -2)}${house(246, 54, 76, 3)}${house(310, 68, 56, -4)}
        <path d="M0 200 V162 Q80 152 160 164 T320 160 T400 164 V200 Z" fill="#eaf2ff"/>
        <path d="M0 200 V178 Q100 168 200 180 T400 176 V200 Z" fill="#cfdcf5"/>
        <path d="M84 110 Q92 122 100 110 M148 96 Q156 108 164 96 M234 104 Q242 116 250 104" stroke="#ffd98a" stroke-width="1" fill="none" opacity=".7"/>
        ${snow}`;
    },
    room_requirement: () => {
      const g = uid("rr"), d = uid("rrd");
      const r = rng(13);
      let bricks = "";
      for (let row = 0; row < 9; row++) for (let col = 0; col < 9; col++) {
        const x = col * 48 - (row % 2) * 24, y = row * 20;
        bricks += `<rect x="${x + 1}" y="${y + 1}" width="46" height="18" rx="2" fill="#000" opacity="${n(0.05 + r() * 0.16)}"/>`;
      }
      const dummy = (x, flip) => `<g transform="translate(${x} 0) scale(${flip} 1)">
          <rect x="-3" y="120" width="6" height="64" fill="#3a2a1c"/><path d="M-22 184h44l-6 8h-32z" fill="#2a1e14"/>
          <rect x="-16" y="98" width="32" height="46" rx="10" fill="#8a6a44"/><circle cx="0" cy="84" r="12" fill="#a07c50"/>
          <path d="M-16 108l-18 10M16 108l22-6" stroke="#8a6a44" stroke-width="7" stroke-linecap="round"/>
          <circle cx="0" cy="120" r="9" fill="none" stroke="#c9392f" stroke-width="2.500"/><circle cx="0" cy="120" r="3" fill="#c9392f"/></g>`;
      let motes = "";
      for (let i = 0; i < 16; i++) motes += `<circle class="twinkle" style="--d:${n(r() * 3)}s" cx="${n(150 + r() * 100)}" cy="${n(40 + r() * 140)}" r="${n(0.8 + r() * 1.400)}" fill="#ffe9a8"/>`;
      return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3447"/><stop offset="1" stop-color="#1d1826"/></linearGradient>
        <radialGradient id="${d}" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#fff1c2"/><stop offset=".5" stop-color="#e3b95b"/><stop offset="1" stop-color="#7a4d1c"/></radialGradient></defs>
        <rect width="400" height="200" fill="url(#${g})"/>${bricks}
        <ellipse cx="200" cy="120" rx="120" ry="110" fill="#ffd98a" opacity=".1"/>
        <path d="M150 190 V84 Q200 20 250 84 V190 Z" fill="#241a12" stroke="#e3b95b" stroke-width="3"/>
        <path class="pulse" d="M158 190 V88 Q200 34 242 88 V190 Z" fill="url(#${d})" opacity=".85"/>
        <path d="M200 48 V190" stroke="#241a12" stroke-width="3"/>
        <path d="M166 100 q17 -22 34 -26 M234 100 q-17 -22 -34 -26 M166 130h28M206 130h28M166 160h28M206 160h28" stroke="#241a12" stroke-width="2" fill="none" opacity=".55"/>
        <circle cx="192" cy="140" r="3" fill="#241a12"/><circle cx="208" cy="140" r="3" fill="#241a12"/>
        ${dummy(72, 1)}${dummy(330, -1)}${motes}<rect y="190" width="400" height="10" fill="#120e18"/>`;
    }
  };
  function scene(id, cls = "") {
    const draw = SCENES[id] || SCENES.great_hall;
    return svg("0 0 400 200", draw(), `scene ${cls}`, 'preserveAspectRatio="xMidYMid slice"');
  }

  // Castle skyline used behind the first screens.
  function castle() {
    const r = rng(42);
    const towers = [[250, 46, 150, 60], [300, 70, 100, 0], [372, 34, 190, 70], [410, 90, 120, 0], [500, 54, 230, 90], [556, 120, 140, 0], [640, 40, 170, 64], [682, 86, 110, 0], [770, 50, 200, 80], [822, 70, 90, 0], [894, 36, 140, 56]];
    let out = "", lights = "";
    towers.forEach(([x, w, h, roof]) => {
      const top = 300 - h;
      out += `<rect x="${x}" y="${top}" width="${w}" height="${h}"/>`;
      if (roof) out += `<path d="M${x - 5} ${top} L${x + w / 2} ${top - roof} L${x + w + 5} ${top} Z"/>`;
      else for (let bx = x; bx < x + w - 4; bx += 14) out += `<rect x="${bx}" y="${top - 7}" width="8" height="8"/>`;
      for (let i = 0; i < Math.round(h / 34); i++) {
        if (r() > 0.4) lights += `<rect class="twinkle" style="--d:${n(r() * 5)}s" x="${n(x + 8 + r() * (w - 22))}" y="${n(top + 14 + r() * (h - 70))}" width="5" height="9" rx="2.500" fill="#ffd27a"/>`;
      }
    });
    return svg(
      "0 0 1200 300",
      `<path d="M0 300 V250 Q140 190 300 230 Q420 150 600 170 Q790 150 900 220 Q1060 190 1200 250 V300 Z" fill="#090b16"/>
       <g fill="#0d1020">${out}</g>${lights}
       <path d="M0 300 V276 Q200 250 420 272 T860 268 T1200 280 V300 Z" fill="#07080f"/>`,
      "castle",
      'preserveAspectRatio="xMidYMax slice"'
    );
  }

  // ---------- Duel figures (200x220) ----------
  const shadow = '<ellipse cx="100" cy="208" rx="62" ry="8" fill="#000" opacity=".45"/>';
  const wraith = ({ cloak = "#141826", glow = "#a8dcff", crown = false } = {}) => `${shadow}
      <ellipse cx="100" cy="196" rx="74" ry="14" fill="${glow}" opacity=".1"/>
      <g class="bob">
      <path d="M100 18 C74 18 62 40 62 64 C62 92 46 118 34 150 C44 148 48 160 44 176 C56 168 60 182 62 198 C72 186 80 196 84 208 C92 196 100 198 104 210 C110 196 120 194 126 204 C130 188 142 186 150 194 C148 176 156 166 166 164 C152 124 138 96 138 64 C138 40 126 18 100 18 Z" fill="${cloak}" stroke="${glow}" stroke-opacity=".3" stroke-width="1.500"/>
      <path d="M84 96 C80 130 76 160 78 196 M116 96 C122 130 124 160 122 196 M100 100 V200" stroke="#000" stroke-opacity=".4" stroke-width="3" fill="none"/>
      <path d="M100 30 C84 30 76 46 76 62 C76 80 88 94 100 94 C112 94 124 80 124 62 C124 46 116 30 100 30 Z" fill="#04050a"/>
      <ellipse class="pulse" cx="91" cy="60" rx="4.500" ry="2.600" fill="${glow}"/><ellipse class="pulse" cx="109" cy="60" rx="4.500" ry="2.600" fill="${glow}"/>
      <ellipse cx="100" cy="78" rx="5" ry="6.500" fill="#000" stroke="${glow}" stroke-opacity=".35"/>
      <path d="M62 108 C46 110 34 120 24 134 M28 128l-9 1M26 132l-8 6M27 136l-4 8" stroke="#93a3b8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M138 108 C154 110 166 120 176 134 M172 128l9 1M174 132l8 6M173 136l4 8" stroke="#93a3b8" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${crown ? '<path d="M78 30l3-15 9 9 10-15 10 15 9-9 3 15z" fill="#c9b26a" stroke="#6b5a2a" stroke-width="1"/>' : ""}
      </g>`;
  const duelist = ({ robe = "#1c1a2b", trim = "#7d6bd6", mask = "#d9d4c7", glow = "#9cff6b", core = false } = {}) => `${shadow}
      <path d="M100 58 C84 58 74 70 70 90 L46 204 H154 L130 90 C126 70 116 58 100 58 Z" fill="${robe}"/>
      <path d="M86 96 L74 204 M114 96 L126 204" stroke="#000" stroke-opacity=".35" stroke-width="3"/>
      <path d="M100 76 V204" stroke="${trim}" stroke-width="3" opacity=".8"/>
      <path d="M100 12 C80 12 68 30 68 50 C68 64 82 76 100 76 C118 76 132 64 132 50 C132 30 120 12 100 12 Z" fill="${robe}" stroke="${trim}" stroke-opacity=".5"/>
      <path d="M100 30 C90 30 84 38 84 49 C84 61 92 69 100 69 C108 69 116 61 116 49 C116 38 110 30 100 30 Z" fill="${mask}"/>
      <path d="M88 47q5-3.500 9 1M103 48q4-4.500 9-1" stroke="#0b0b12" stroke-width="2.600" fill="none" stroke-linecap="round"/>
      <path d="M100 53v9M95 61q5 3 10 0" stroke="#0b0b12" stroke-width="1" fill="none" opacity=".55"/>
      ${core ? `<circle class="pulse" cx="100" cy="112" r="9" fill="${glow}"/><circle cx="100" cy="112" r="16" fill="${glow}" opacity=".2"/><circle cx="80" cy="96" r="2" fill="${trim}"/><circle cx="120" cy="96" r="2" fill="${trim}"/>` : `<circle cx="100" cy="82" r="4" fill="${trim}"/>`}
      <path d="M80 96 L42 110" stroke="${robe}" stroke-width="13" stroke-linecap="round"/><path d="M80 96 L42 110" stroke="#fff" stroke-opacity=".06" stroke-width="13" stroke-linecap="round"/>
      <circle cx="40" cy="111" r="5.500" fill="${mask}"/>
      <path d="M38 110 L8 98" stroke="#2b1a10" stroke-width="3.200" stroke-linecap="round"/>
      <circle cx="8" cy="98" r="12" fill="${glow}" opacity=".22"/><circle class="pulse" cx="8" cy="98" r="5" fill="${glow}"/>`;
  const pixie = (x, y, s, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})"><g class="bob" style="--d:${n((x % 7) / 4)}s">
      <ellipse cx="-9" cy="-6" rx="11" ry="5" fill="#cfeeff" opacity=".6" transform="rotate(-32 -9 -6)"/><ellipse cx="9" cy="-6" rx="11" ry="5" fill="#cfeeff" opacity=".6" transform="rotate(32 9 -6)"/>
      <path d="M-3 12l-2 9M3 12l2 9" stroke="#2f7fe0" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="0" cy="4" rx="5" ry="9" fill="#2f7fe0"/>
      <path d="M-5.500-11l-6-7 7 3zM5.500-11l6-7-7 3z" fill="#57a5f7"/><circle cx="0" cy="-8" r="6.800" fill="#57a5f7"/>
      <circle cx="-2.400" cy="-8.600" r="1.400" fill="#0b1030"/><circle cx="2.400" cy="-8.600" r="1.400" fill="#0b1030"/>
      <path d="M-2.800-5q2.800 2.400 5.600 0" stroke="#0b1030" stroke-width="1" fill="none" stroke-linecap="round"/></g></g>`;
  const FIGURES = {
    pixie: () => `<ellipse cx="100" cy="208" rx="62" ry="6" fill="#000" opacity=".3"/>${pixie(60, 52, 1)}${pixie(148, 58, 1.100, -1)}${pixie(100, 82, 2)}${pixie(48, 128, 1.350)}${pixie(152, 134, 1.450, -1)}${pixie(102, 166, 1.200)}`,
    boggart: () => `${shadow}
      <path d="M46 204 V48 Q100 20 154 48 V204 Z" fill="#3b2416" stroke="#1d110a" stroke-width="3"/>
      <path d="M54 198 V54 Q78 42 98 40 V198 Z" fill="#573621"/><path d="M62 190 V62 Q78 54 90 52 V190 Z" fill="none" stroke="#3b2416" stroke-width="2"/>
      <circle cx="91" cy="124" r="3.200" fill="#e3b95b"/>
      <path d="M104 198 V40 Q122 42 134 50 V192 Z" fill="#07050c"/>
      <path d="M134 50 L152 64 V204 L134 192 Z" fill="#6e482c" stroke="#1d110a" stroke-width="2"/>
      <ellipse class="pulse" cx="113" cy="98" rx="4" ry="5.500" fill="#f4f1ff"/><ellipse class="pulse" cx="125" cy="100" rx="3.500" ry="5" fill="#f4f1ff"/>
      <circle cx="113.500" cy="99" r="1.600" fill="#07050c"/><circle cx="125" cy="101" r="1.400" fill="#07050c"/>
      <path d="M133 118q9-4 11 2M133 127q10-3 12 3M133 136q9-2 11 4" stroke="#1a1026" stroke-width="4.500" stroke-linecap="round" fill="none"/>
      <path class="wisp" d="M110 196 C88 176 66 182 58 154 C52 132 78 122 68 98" fill="none" stroke="#8b6bd6" stroke-width="8" stroke-linecap="round" opacity=".45"/>
      <path class="wisp" style="--d:1.200s" d="M118 196 C104 170 86 160 92 136 C96 120 84 110 88 92" fill="none" stroke="#b79cf0" stroke-width="4" stroke-linecap="round" opacity=".4"/>`,
    acromantula: () => {
      const legs = [[[54, 66], [20, 118]], [[40, 98], [12, 160]], [[44, 136], [22, 198]], [[64, 162], [54, 206]]];
      let l = "";
      legs.forEach(([k, f], i) => {
        l += `<path d="M90 ${116 + i * 6} L${k[0]} ${k[1]} L${f[0]} ${f[1]}" /><path d="M110 ${116 + i * 6} L${200 - k[0]} ${k[1]} L${200 - f[0]} ${f[1]}" />`;
      });
      return `${shadow}<g fill="none" stroke="#1b1426" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${l}</g>
        <ellipse cx="100" cy="154" rx="36" ry="32" fill="#241a33"/><path d="M92 140l8 12 8-12-8 34z" fill="#b3324a"/>
        <path d="M70 146q30-18 60 0" stroke="#3a2b52" stroke-width="3" fill="none"/>
        <ellipse cx="100" cy="110" rx="23" ry="19" fill="#30224a"/>
        <g fill="#ff4d5e" class="pulse"><circle cx="90" cy="104" r="3.800"/><circle cx="110" cy="104" r="3.800"/><circle cx="96" cy="97" r="2.600"/><circle cx="104" cy="97" r="2.600"/><circle cx="83" cy="110" r="2.100"/><circle cx="117" cy="110" r="2.100"/><circle cx="93" cy="112" r="1.800"/><circle cx="107" cy="112" r="1.800"/></g>
        <path d="M93 124q-4 10 3 15M107 124q4 10-3 15" stroke="#d9d0e6" stroke-width="3.200" fill="none" stroke-linecap="round"/>`;
    },
    dementor: () => wraith(),
    skrewt: () => {
      let seg = "";
      [[152, 20], [128, 34], [102, 42], [76, 36], [54, 24]].forEach(([x, h], i) => {
        seg += `<path d="M${x - 28} 186 Q${x} ${150 - h * 1.600} ${x + 28} 186 Z" fill="${["#6b5f57", "#786b62", "#85776c", "#786b62", "#6b5f57"][i]}" stroke="#2a2422" stroke-width="2"/>`;
      });
      return `${shadow}
        <g class="flame"><path d="M168 170 q26-14 30-42 q4 22 2 34 q-12 0-12 14 q-8-10-20-6z" fill="#ff8a3c"/><path d="M172 172 q16-8 20-24 q2 12 0 20 q-8 2-8 8z" fill="#ffd27a"/></g>
        <path d="M150 150 C182 128 180 84 150 76 C136 72 128 82 134 92" fill="none" stroke="#786b62" stroke-width="10" stroke-linecap="round"/>
        <path d="M134 92l-13-1 9-11z" fill="#efe7d6"/>
        <g stroke="#3a322e" stroke-width="5" stroke-linecap="round"><path d="M60 186l-8 16M84 188l-4 16M110 188l2 16M136 186l8 16M160 182l10 16"/></g>
        ${seg}
        <ellipse cx="36" cy="172" rx="18" ry="15" fill="#544a44" stroke="#2a2422" stroke-width="2"/>
        <path d="M22 176l-12 6M24 182l-9 10M30 186l-4 12" stroke="#efe7d6" stroke-width="3" stroke-linecap="round"/>
        <circle cx="198" cy="124" r="2" fill="#ffd27a" class="twinkle"/><circle cx="188" cy="112" r="1.500" fill="#ffd27a" class="twinkle" style="--d:.8s"/>`;
    },
    death_eater_scout: () => duelist(),
    trial_y1: () => `${shadow}
      <path d="M48 206 h104 l-8 -16 h-88 z" fill="#4c5163"/><rect x="60" y="176" width="80" height="14" rx="3" fill="#666c82"/>
      <path d="M70 176 C70 150 92 140 96 118 C84 124 70 126 60 118 L48 104 C46 96 52 90 58 86 L84 56 L86 34 L100 50 C130 54 148 88 144 132 C142 152 134 164 134 176 Z" fill="#8990a6" stroke="#2c3040" stroke-width="3" stroke-linejoin="round"/>
      <path d="M100 50 C122 60 134 90 130 130 C128 150 122 164 122 176 H134 C134 164 142 152 144 132 C148 88 130 54 100 50 Z" fill="#000" opacity=".2"/>
      <path d="M104 52l11-5-3 12 12-1-5 11 12 3-7 9 10 7-9 7" fill="none" stroke="#2c3040" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="80" cy="77" r="9" fill="#ffd27a" opacity=".25"/><circle class="pulse" cx="80" cy="77" r="4.200" fill="#ffd27a"/>
      <circle cx="56" cy="98" r="2.200" fill="#2c3040"/><path d="M52 109q8 4 16 0" stroke="#2c3040" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M92 132l10 14M108 96l-6 12 8 6" stroke="#2c3040" stroke-width="1.500" fill="none" opacity=".7"/>`,
    trial_y2: () => `${shadow}<g opacity=".94">
      <ellipse cx="110" cy="190" rx="66" ry="17" fill="#1b4f33"/><ellipse cx="108" cy="172" rx="50" ry="15" fill="#226240"/>
      <path d="M134 172 C154 132 122 112 106 94 C94 80 98 60 112 52" fill="none" stroke="#2f8a57" stroke-width="27" stroke-linecap="round"/>
      <path d="M134 172 C154 132 122 112 106 94 C94 80 98 60 112 52" fill="none" stroke="#174a2e" stroke-width="27" stroke-dasharray="3 13" opacity=".55"/>
      <path d="M102 34l5-15 6 12 6-13 4 17z" fill="#2f8a57" stroke="#174a2e" stroke-width="1.500"/>
      <path d="M114 64 C98 68 66 64 48 52 C60 36 92 28 120 36 C131 40 128 60 114 64 Z" fill="#37a065" stroke="#174a2e" stroke-width="2"/>
      <path d="M60 57l2 11 5-9zM73 60l2 10 5-9z" fill="#f4f1e6"/>
      <ellipse cx="92" cy="45" rx="12" ry="9" fill="#ffe14d" opacity=".22"/><ellipse class="pulse" cx="92" cy="45" rx="6.500" ry="4.500" fill="#ffe14d"/><ellipse cx="92" cy="45" rx="1.500" ry="4.500" fill="#111"/>
      <path d="M48 52l-15 2-6-5M33 54l-6 5" stroke="#ff6b7a" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
    trial_y3: () => wraith({ cloak: "#0f1420", glow: "#c9b8ff", crown: true }),
    trial_y4: () => `${shadow}
      <path d="M112 102 C140 60 178 58 190 76 C172 80 170 92 178 102 C162 102 158 114 164 124 C148 120 136 124 126 134 Z" fill="#e8cb86"/>
      <path d="M124 110q22-22 48-26M132 120q18-12 34-14" stroke="#a9823c" stroke-width="1.500" fill="none"/>
      <path d="M166 192 C190 182 190 150 174 140" stroke="#b8924c" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M68 204 V122 C68 102 86 92 104 94 C142 98 162 132 162 204 Z" fill="#c9a45c"/>
      <ellipse cx="136" cy="178" rx="30" ry="28" fill="#b8924c"/><ellipse cx="128" cy="204" rx="24" ry="7" fill="#d4b06a"/>
      <rect x="60" y="132" width="17" height="72" rx="8" fill="#d9b672"/><rect x="83" y="142" width="15" height="62" rx="7" fill="#b8924c"/>
      <ellipse cx="66" cy="204" rx="13" ry="6" fill="#d9b672"/><ellipse cx="90" cy="204" rx="12" ry="6" fill="#b8924c"/>
      <path d="M80 40 C56 40 52 62 54 84 L44 120 H66 L64 86 H98 L98 120 H114 L106 84 C108 62 104 40 80 40 Z" fill="#27458a"/>
      <path d="M58 60h44M55 72h50M53 96h12M99 96h13M50 108h15M99 108h14" stroke="#e3b95b" stroke-width="2.500"/>
      <ellipse cx="80" cy="76" rx="17" ry="20" fill="#e6c488"/>
      <ellipse class="pulse" cx="73" cy="73" rx="3.200" ry="2.200" fill="#fff3b0"/><ellipse class="pulse" cx="87" cy="73" rx="3.200" ry="2.200" fill="#fff3b0"/>
      <path d="M80 76v7M75 88q5 2.500 10 0" stroke="#7a5a26" stroke-width="1.500" fill="none" stroke-linecap="round"/>
      <path d="M72 44l8-10 8 10z" fill="#e3b95b"/>`,
    trial_y5: () => duelist({ robe: "#39414f", trim: "#e3b95b", mask: "#aeb8c6", glow: "#6ad1ff", core: true }),
    trial_y6: () => duelist({ robe: "#232b22", trim: "#7fae7a", mask: "#b9c9b2", glow: "#b6ff8a" }),
    trial_y7: () => wraith({ cloak: "#1a0f24", glow: "#ff6b8e", crown: true }),
    unknown: () => duelist({ robe: "#2a2233", trim: "#e3b95b", mask: "#d9d4c7", glow: "#ffb347" })
  };
  function enemy(id, cls = "") {
    const draw = FIGURES[id] || FIGURES.unknown;
    return svg("0 0 200 220", draw(), `figure ${cls}`);
  }
  function wizard({ house = "#6b5bd6", accent = "#e3b95b", glow = "#ffd966", wood = "#7c4b2b" } = {}, cls = "") {
    return svg(
      "0 0 170 220",
      `<ellipse cx="80" cy="208" rx="50" ry="8" fill="#000" opacity=".45"/>
       <path d="M80 70 C62 70 54 84 50 104 L32 206 H128 L112 104 C108 84 98 70 80 70 Z" fill="#1b2040" stroke="#2c335e" stroke-width="1.500"/>
       <path d="M80 80 L71 206 H91 Z" fill="#11142b"/>
       <path d="M64 100 L52 150" stroke="#1b2040" stroke-width="12" stroke-linecap="round"/><circle cx="51" cy="153" r="5.500" fill="#e9c7a0"/>
       <circle cx="80" cy="52" r="17" fill="#e9c7a0"/><circle cx="89" cy="51" r="1.800" fill="#2a1a12"/>
       <path d="M62 70 q18 12 36 0 v11 q-18 12 -36 0 z" fill="${house}"/><path d="M66 82 l-5 36 h13 l3 -33 z" fill="${house}"/>
       <path d="M62.500 104h13M61.500 112h13M71 74v11M84 76v11M93 74v10" stroke="${accent}" stroke-width="2.600"/>
       <ellipse cx="80" cy="38" rx="31" ry="7.500" fill="#1d2248"/>
       <path d="M58 37 C66 16 78 0 102 5 C93 11 98 22 102 37 Z" fill="#1d2248"/>
       <path d="M59 32 q21 8 43 0 l1 5.500 q-22 8.500 -45 0 z" fill="${house}"/>
       <path d="M100 102 L134 84" stroke="#1b2040" stroke-width="13" stroke-linecap="round"/><circle cx="136" cy="83" r="5.800" fill="#e9c7a0"/>
       <path d="M136 83 L160 64" stroke="${wood}" stroke-width="3.400" stroke-linecap="round"/>
       <circle cx="160" cy="64" r="13" fill="${glow}" opacity=".22"/><circle class="pulse" cx="160" cy="64" r="4.600" fill="${glow}"/>`,
      `figure ${cls}`
    );
  }
  function arena() {
    const arch = (x) => `<path d="M${x} 250 V120 Q${x + 50} 40 ${x + 100} 120 V250 Z" fill="#14173a"/><path d="M${x + 12} 250 V126 Q${x + 50} 64 ${x + 88} 126 V250 Z" fill="#0d102a"/>`;
    const torch = (x) => `<path d="M${x - 4} 150h8l-2 26h-4z" fill="#5a4630"/><circle cx="${x}" cy="138" r="34" fill="#ffb347" opacity=".13"/><path class="flame" d="M${x - 7} 150 q-3 -12 7 -22 q0 8 5 10 q4 6 -1 12 z" fill="#ffb347"/><path class="flame" d="M${x - 3} 150 q-1 -6 3 -11 q3 5 1 11 z" fill="#ffe9a8"/>`;
    return svg(
      "0 0 800 320",
      `<rect width="800" height="320" fill="#1a1d45"/>${stars(17, 40, 110, 800)}
       ${arch(40)}${arch(190)}${arch(350)}${arch(510)}${arch(660)}
       <circle cx="400" cy="130" r="26" fill="#eef4ff" opacity=".85"/><circle cx="400" cy="130" r="52" fill="#cfe0ff" opacity=".1"/>
       <path d="M164 60h36v74l-18 -12 -18 12z" style="fill:var(--house,#5b4bc4)"/><path d="M600 60h36v74l-18 -12 -18 12z" style="fill:var(--house,#5b4bc4)"/>
       <path d="M164 60h36M600 60h36" stroke="#e3b95b" stroke-width="4"/>
       ${torch(320)}${torch(480)}
       <rect y="250" width="800" height="70" fill="#10122a"/>
       <path d="M60 320 L190 258 H610 L740 320 Z" fill="#2a2458"/><path d="M90 320 L205 264 H595 L710 320" fill="none" stroke="#e3b95b" stroke-opacity=".55" stroke-width="2"/>
       <ellipse cx="190" cy="300" rx="110" ry="16" fill="#fff" opacity=".05"/><ellipse cx="610" cy="300" rx="110" ry="16" fill="#fff" opacity=".05"/>
       <g fill="#e3b95b" opacity=".35"><circle cx="400" cy="290" r="9"/><circle cx="405" cy="287" r="8" fill="#2a2458" opacity="1"/><path d="M330 284l2 5 5 .6-3.800 3.400 1.100 5-4.300-2.600-4.300 2.600 1.100-5-3.800-3.400 5-.6zM470 284l2 5 5 .6-3.800 3.400 1.100 5-4.300-2.600-4.300 2.600 1.100-5-3.800-3.400 5-.6z"/></g>`,
      "arena-art",
      'preserveAspectRatio="xMidYMax slice"'
    );
  }

  // ---------- Potions ----------
  function cauldron() {
    let bubbles = "";
    [[72, 0], [92, 0.7], [112, 1.300], [130, 0.4], [102, 1.900], [84, 2.300]].forEach(([x, d], i) => {
      bubbles += `<circle class="bubble" style="--d:${d}s" cx="${x}" cy="82" r="${3 + (i % 3) * 1.500}"/>`;
    });
    return svg(
      "0 0 200 200",
      `<g class="steam"><path d="M76 62 q-10 -14 0 -26 q10 -12 0 -26"/><path style="--d:.9s" d="M102 58 q-10 -14 0 -26 q10 -12 0 -24"/><path style="--d:1.700s" d="M128 62 q-10 -14 0 -26 q10 -12 0 -26"/></g>
       <path d="M58 190 l34 -10 M142 190 l-34 -10" stroke="#4a2f1b" stroke-width="9" stroke-linecap="round"/>
       <g class="flame"><path d="M70 188 q-6 -18 8 -30 q0 12 8 14 q2 -16 14 -26 q-2 16 10 24 q4 -8 2 -14 q14 12 8 32 z" fill="#ff8a3c"/><path d="M84 188 q-2 -10 6 -16 q2 8 8 8 q2 -8 8 -12 q4 10 0 20 z" fill="#ffd27a"/></g>
       <path d="M54 160 l-10 24 M146 160 l10 24" stroke="#0c0d14" stroke-width="8" stroke-linecap="round"/>
       <path d="M34 84 C28 132 52 170 100 170 C148 170 172 132 166 84 Z" fill="#1d2032" stroke="#0c0d14" stroke-width="3"/>
       <path d="M48 98 C46 126 58 148 78 158" stroke="#40456a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>
       <ellipse cx="100" cy="84" rx="70" ry="16" fill="#2c3050" stroke="#0c0d14" stroke-width="3"/>
       <ellipse class="brew" cx="100" cy="84" rx="59" ry="11"/>
       <ellipse cx="86" cy="81" rx="20" ry="3" fill="#fff" opacity=".18"/>
       <g class="bubbles">${bubbles}</g>
       <path d="M28 96 q-12 6 -6 20 M172 96 q12 6 6 20" stroke="#0c0d14" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      "cauldron-art"
    );
  }
  function flask(color = "#45c486", cls = "") {
    return svg(
      "0 0 48 48",
      `<rect x="19.500" y="2.500" width="9" height="5.500" rx="1.500" fill="#8a6238"/>
       <path d="M21 8v10L10.800 34.500A5.500 5.500 0 0 0 15.500 43h17a5.500 5.500 0 0 0 4.700-8.500L27 18V8z" fill="rgba(255,255,255,.07)" stroke="#d9d4c7" stroke-width="2" stroke-linejoin="round"/>
       <path d="M17.200 28h13.600l4.700 7.600a3.500 3.500 0 0 1-3 5.400h-17a3.500 3.500 0 0 1-3-5.400z" fill="${color}"/>
       <circle cx="20" cy="35" r="1.800" fill="#fff" opacity=".5"/><circle cx="26.500" cy="32" r="1.200" fill="#fff" opacity=".45"/><path d="M23.500 11v6" stroke="#fff" stroke-opacity=".35" stroke-width="1.500" stroke-linecap="round"/>`,
      `flask ${cls}`
    );
  }
  const INGREDIENTS = {
    dittany: '<path d="M16 29 C16 20 15 12 17 4" stroke="#4f9f6c" stroke-width="1.800" fill="none" stroke-linecap="round"/><g fill="#7fd6a0"><ellipse cx="10.500" cy="21" rx="6" ry="3" transform="rotate(28 10.500 21)"/><ellipse cx="22" cy="17" rx="6" ry="3" transform="rotate(-30 22 17)"/><ellipse cx="11" cy="12" rx="5" ry="2.600" transform="rotate(26 11 12)"/><ellipse cx="21.500" cy="8" rx="4.500" ry="2.400" transform="rotate(-32 21.500 8)"/></g>',
    fluxweed: '<path d="M16 29 C16 22 14 16 17 11 C20 6 26 8 24 13 C23 16 19 15 20 12" stroke="#b9e6c8" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M16 24 C11 24 8 21 7 17 C12 17 15 19 16 24Z M16 21 C20 21 23 19 24 16 C20 16 17 17 16 21Z" fill="#8fd0a8"/><circle cx="8" cy="8" r="2.200" fill="#eef6d8"/>',
    boomslang_skin: '<path d="M5 9 C12 3 22 6 25 12 C28 18 22 26 13 27 C9 27.500 6 25 7 22 C14 23 19 19 18 15 C17 11 11 11 8 14 Z" fill="#5fae6a" stroke="#2f6b3c" stroke-width="1.200"/><path d="M11 8l3 3-3 3M17 8l3 3-3 3M22 14l2 3-3 2M16 22l3-2 1 3" stroke="#2f6b3c" stroke-width="1" fill="none"/>',
    lacewing_flies: '<g fill="#bff5e2" opacity=".85" stroke="#5fb89a" stroke-width=".8"><ellipse cx="9" cy="12" rx="8" ry="3.600" transform="rotate(24 9 12)"/><ellipse cx="23" cy="12" rx="8" ry="3.600" transform="rotate(-24 23 12)"/><ellipse cx="10" cy="20" rx="6.500" ry="3" transform="rotate(-16 10 20)"/><ellipse cx="22" cy="20" rx="6.500" ry="3" transform="rotate(16 22 20)"/></g><ellipse cx="16" cy="17" rx="2.200" ry="8" fill="#3d7a52"/><circle cx="16" cy="8" r="2.600" fill="#3d7a52"/><path d="M15 6l-3-4M17 6l3-4" stroke="#3d7a52" stroke-width="1" stroke-linecap="round"/>',
    unicorn_hair_strand: '<path d="M5 26 C8 14 16 22 17 13 C18 6 25 9 27 4" stroke="#eef2ff" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M7 27 C11 17 18 24 20 15" stroke="#b8c4ee" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M24 15l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1zM9 6l.7 1.800 1.800.7-1.800.7-.7 1.800-.7-1.800-1.800-.7 1.800-.7z" fill="#fff"/>',
    ashwinder_egg: '<circle cx="16" cy="18" r="12" fill="#ff8a3c" opacity=".22"/><path d="M16 5 C22 5 25.500 13 25.500 19 A9.500 9.500 0 0 1 6.500 19 C6.500 13 10 5 16 5 Z" fill="#d9603a" stroke="#7a2a16" stroke-width="1.200"/><path d="M11 15l3 3-2 3 4 2M19 11l-2 4 3 2" stroke="#ffd27a" stroke-width="1.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="12.500" cy="11" rx="2" ry="3" fill="#fff" opacity=".25"/>'
  };
  const ingredient = (id) => svg("0 0 32 32", INGREDIENTS[id] || INGREDIENTS.dittany, "ing-icon");

  const CLASS_ART = {
    charms: '<path d="M22 60 C34 30 50 18 64 14 C62 30 52 48 30 60 Z" fill="#eef2ff"/><path d="M22 60 C36 40 48 28 64 14" stroke="#9aa8d8" stroke-width="1.500" fill="none"/><path d="M34 44l-6-2M42 36l-6-3M50 28l-5-4M40 50l2 6M48 42l3 5" stroke="#9aa8d8" stroke-width="1.200"/><path d="M18 64l-6 6" stroke="#eef2ff" stroke-width="2.500" stroke-linecap="round"/><g fill="#ffd966"><path class="twinkle" d="M18 24l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/><path class="twinkle" style="--d:1s" d="M60 48l1.200 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200z"/></g><path d="M14 74 q26 -10 52 0" stroke="#9ad0ff" stroke-width="1.500" fill="none" stroke-dasharray="2 4" opacity=".7"/>',
    dada: '<path d="M40 8l26 9v20c0 17-11 28-26 35-15-7-26-18-26-35V17z" fill="#27407a" stroke="#e3b95b" stroke-width="2.500" stroke-linejoin="round"/><path d="M40 8v64c15-7 26-18 26-35V17z" fill="#000" opacity=".18"/><path d="M40 24l4.500 9.500 10.500 1.300-7.700 7.200 2 10.300L40 47l-9.300 5.300 2-10.300-7.700-7.200 10.500-1.300z" fill="#f6d98a"/><circle cx="40" cy="40" r="34" fill="none" stroke="#7fd4ff" stroke-width="1.500" stroke-dasharray="3 6" opacity=".6" class="pulse"/>',
    potions: '<path d="M24 20 q-6 -8 0 -14 M40 18 q-6 -8 0 -14 M56 20 q-6 -8 0 -14" stroke="#7be3a4" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/><path d="M14 34 C12 56 22 72 40 72 C58 72 68 56 66 34 Z" fill="#1d2032" stroke="#0c0d14" stroke-width="2"/><ellipse cx="40" cy="34" rx="28" ry="7" fill="#2c3050" stroke="#0c0d14" stroke-width="2"/><ellipse cx="40" cy="34" rx="23" ry="4.500" fill="#45c486"/><circle cx="32" cy="32" r="2.500" fill="#9af0c4"/><circle cx="46" cy="35" r="1.800" fill="#9af0c4"/><path d="M24 70l-4 8M56 70l4 8" stroke="#0c0d14" stroke-width="4" stroke-linecap="round"/>'
  };
  const classArt = (id) => svg("0 0 80 80", CLASS_ART[id] || CLASS_ART.charms, "class-art");

  // Wax seal with a rank letter or symbol.
  const seal = (label = "✦") =>
    svg(
      "0 0 100 100",
      `<path d="M50 4 C60 4 62 12 70 14 C80 16 88 14 90 24 C92 32 98 38 96 48 C94 58 98 64 92 72 C86 80 86 88 76 90 C66 92 60 98 50 96 C40 98 34 92 24 90 C14 88 14 80 8 72 C2 64 6 58 4 48 C2 38 8 32 10 24 C12 14 20 16 30 14 C38 12 40 4 50 4 Z" fill="currentColor"/>
       <circle cx="50" cy="50" r="31" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="3"/><circle cx="50" cy="50" r="31" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1" transform="translate(-1 -1)"/>
       <text x="50" y="65" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="44" fill="#fff" fill-opacity=".92">${label}</text>`,
      "seal"
    );

  const SPELL_COLORS = {
    lumos: "#fff2b8", wingardium: "#9ad0ff", protego: "#7fd4ff", expelliarmus: "#ff6b6b", incendio: "#ff9a3c",
    episkey: "#7be3a4", stupefy: "#ff4d6d", patronum: "#e6f4ff", reducto: "#c084fc", fiendfyre_ward: "#ffd166"
  };
  const spellColor = (id) => SPELL_COLORS[id] || "#ffd966";

  return { icon, crest, wand, scene, castle, enemy, wizard, arena, cauldron, flask, ingredient, classArt, seal, spellColor };
})();

const FX = (() => {
  const $ = (id) => document.getElementById(id);
  const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Toasts ----------
  function toast(message) {
    const wrap = $("toasts");
    if (!wrap) return;
    const t = document.createElement("div");
    const kind = /Level Up|Completed|Passed Year|Graduated|Aced|Defeated/.test(message)
      ? "good"
      : /Not enough|Retreated|grazed|miscast|worn off|capped/i.test(message)
      ? "warn"
      : "info";
    t.className = `toast toast-${kind}`;
    t.textContent = message;
    wrap.appendChild(t);
    while (wrap.children.length > 3) wrap.firstElementChild.remove();
    setTimeout(() => t.classList.add("leaving"), 3800);
    setTimeout(() => t.remove(), 4200);
  }

  // ---------- Floating numbers ----------
  function floatAt(target, text, cls = "") {
    if (!target) return;
    const r = target.getBoundingClientRect();
    if (!r.width) return;
    const f = document.createElement("span");
    f.className = `floater ${cls}`;
    f.textContent = text;
    f.style.left = `${r.left + r.width / 2}px`;
    f.style.top = `${r.bottom}px`;
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1300);
  }
  const signed = (v) => (v > 0 ? `+${v}` : `${v}`);
  function reward({ xp = 0, galleons = 0, points = 0, hp = 0, mp = 0 }) {
    const hits = [[xp, "hud-xp-text", " XP", "xp"], [galleons, "hud-galleons", " G", "gold"], [points, "hud-points", " pts", "gold"], [hp, "hud-hp", " HP", "hp"], [mp, "hud-mp", " Focus", "mp"]];
    hits.forEach(([value, id, unit, cls]) => {
      if (!value) return;
      floatAt($(id), signed(value) + unit, `${cls}${value < 0 ? " neg" : ""}`);
      const chip = $(id) && $(id).closest(".hud-chip, .hud-level");
      if (chip) {
        chip.classList.remove("bump");
        void chip.offsetWidth;
        chip.classList.add("bump");
      }
    });
  }

  function levelUp(level) {
    const box = $("levelup");
    if (!box) return;
    const spells = GAME_DATA.spells.filter((s) => s.unlockLevel === level).map((s) => s.name);
    $("levelup-level").textContent = `Level ${level}`;
    $("levelup-note").textContent = spells.length ? `New spell learned: ${spells.join(", ")}` : "HP and Focus restored · stats increased";
    box.classList.remove("show");
    void box.offsetWidth;
    box.classList.add("show");
    clearTimeout(levelUp.timer);
    levelUp.timer = setTimeout(() => box.classList.remove("show"), 2400);
  }

  // Replays a CSS animation on an element (rank stamp, brewing cauldron, sparks...).
  function replay(el, cls, ms = 1500) {
    if (typeof el === "string") el = $(el);
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    if (ms) setTimeout(() => el.classList.remove(cls), ms);
  }

  // ---------- Duel effects (purely cosmetic: the result is already decided) ----------
  let clock = 0;
  const later = (fn) => setTimeout(fn, clock);
  function turn() { clock = 0; }
  function number(side, text, cls) {
    const layer = $("fx-layer");
    if (!layer) return;
    const s = document.createElement("span");
    s.className = `dmg dmg-${side} ${cls || ""}`;
    s.textContent = text;
    layer.appendChild(s);
    setTimeout(() => s.remove(), 1200);
  }
  function bolt(to, color, onHit) {
    const layer = $("fx-layer");
    if (!layer || calm()) return onHit();
    const b = document.createElement("span");
    b.className = `bolt bolt-to-${to}`;
    b.style.setProperty("--c", color);
    layer.appendChild(b);
    setTimeout(() => { b.remove(); onHit(); }, 360);
  }
  function playerCast(spellId, { dmg, crit }) {
    const color = ART.spellColor(spellId);
    later(() => {
      replay("fx-player", "is-casting", 400);
      bolt("enemy", color, () => {
        replay("fx-enemy", "is-hit", 450);
        number("enemy", `-${dmg}`, crit ? "crit" : "");
      });
    });
    clock += 620;
  }
  function playerAura(kind, text) {
    later(() => {
      replay("fx-player", `aura-${kind}`, 800);
      if (text) number("player", text, kind);
    });
    clock += 320;
  }
  function enemyStatus(text) {
    later(() => number("enemy", text, "status"));
    clock += 200;
  }
  function enemyAttack({ dmg = 0, dodged = false, shielded = false }) {
    later(() => {
      replay("fx-enemy", "is-casting", 400);
      bolt("player", "#b79cf0", () => {
        if (dodged) return number("player", "Dodged!", "status");
        replay("fx-player", shielded ? "is-blocking" : "is-hit", 450);
        number("player", `-${dmg}`, shielded ? "blocked" : "hurt");
      });
    });
    clock += 560;
  }
  function reflect(dmg) {
    later(() => { replay("fx-enemy", "is-hit", 450); number("enemy", `-${dmg}`, "status"); });
    clock += 200;
  }

  return { toast, reward, levelUp, replay, turn, playerCast, playerAura, enemyStatus, enemyAttack, reflect, calm };
})();

// Fill the picture slots that index.html leaves empty (scripts load at the end of <body>, so the page exists).
document.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = ART.icon(el.dataset.icon); });
document.querySelectorAll("[data-seal]").forEach((el) => { el.innerHTML = ART.seal(el.dataset.seal); });
document.getElementById("backdrop-castle").innerHTML = ART.castle();
document.getElementById("duel-backdrop").innerHTML = ART.arena();
document.getElementById("cauldron").innerHTML = ART.cauldron();
document.querySelector(".transition-sigil").innerHTML = ART.icon("star");
