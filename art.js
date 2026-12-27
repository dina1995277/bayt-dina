/* art.js — كل الرسم SVG مسطّح. كل عنصر بيترسم من بيانات الاختيار (نوع + لون + لون تاني). */
'use strict';
const ART = (function () {
  const W = 400, H = 340, FLOOR_Y = 225;

  function shade(hex, amt) {
    const c = hex.replace('#', '');
    const n = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
    let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  /* ---------------- الحيوط ---------------- */
  function wall(opt) {
    const s = opt.style;
    if (s.type === 'old') {
      return `<rect width="${W}" height="${FLOOR_Y}" fill="#e3d7c3"/>
      <g opacity=".5"><ellipse cx="300" cy="60" rx="36" ry="22" fill="#c9b393"/>
      <ellipse cx="120" cy="44" rx="24" ry="14" fill="#cbb79a"/>
      <ellipse cx="252" cy="152" rx="30" ry="12" fill="#c8b596"/>
      <polygon points="182,18 214,16 208,46 178,44" fill="#d5c6ac"/>
      <path d="M70 30 l7 40 l-9 26" stroke="#bda98a" stroke-width="2.5" fill="none"/>
      <path d="M348 110 l-12 32 l8 26" stroke="#bda98a" stroke-width="2.5" fill="none"/></g>`;
    }
    let p = '';
    if (s.type === 'stripes') p = rep(12, i => `<rect x="${i * 34}" y="0" width="17" height="${FLOOR_Y}" fill="${s.accent}" opacity=".5"/>`);
    else if (s.type === 'wainscot') p = `<rect x="0" y="148" width="${W}" height="${FLOOR_Y - 148}" fill="${s.accent}"/>
      <rect x="0" y="146" width="${W}" height="3" fill="#ffffff" opacity=".65"/>`;
    else if (s.type === 'tiles') p = `<g stroke="${s.accent}" stroke-width="2" opacity=".9">${rep(10, i => `<line x1="0" y1="${i * 22}" x2="${W}" y2="${i * 22}"/>`)}${rep(10, i => `<line x1="${i * 42}" y1="0" x2="${i * 42}" y2="${FLOOR_Y}"/>`)}</g>`;
    else if (s.type === 'dots') p = rep(28, i => { const x = (i % 7) * 60 + 30, y = Math.floor(i / 7) * 50 + 25; return `<circle cx="${x}" cy="${y}" r="6" fill="${s.accent}" opacity=".7"/>`; }).toString();
    else if (s.type === 'half') p = `<rect x="0" y="118" width="${W}" height="${FLOOR_Y - 118}" fill="${s.accent}"/>
      <rect x="0" y="116" width="${W}" height="3" fill="#ffffff" opacity=".7"/>`;
    return `<rect width="${W}" height="${FLOOR_Y}" fill="${s.color}"/>${p}`;
  }

  function windowStyle(opt) {
    const s = opt.style, X = 40, Y = 44, Wd = 104, Ht = 86;
    const sill = `<rect x="${X - 8}" y="${Y + Ht}" width="${Wd + 16}" height="8" rx="4" fill="#e6dac6"/>`;
    if (s.type === 'old') {
      return `<g><rect x="${X}" y="${Y}" width="${Wd}" height="${Ht}" fill="#aeb9bd"/>
        <rect x="${X}" y="${Y}" width="${Wd}" height="${Ht}" fill="none" stroke="#a08e74" stroke-width="7"/>
        <path d="M${X} ${Y} l${Wd} ${Ht} M${X + Wd} ${Y} l-${Wd} ${Ht}" stroke="#8d9a9c" stroke-width="2"/>
        <polygon points="${X + 10},${Y + 6} ${X + 46},${Y + 4} ${X + 30},${Y + 34} ${X + 6},${Y + 30}" fill="#f4efe6" opacity=".75"/>
        <path d="M${X + 62} ${Y + 10} l10 16 l-8 14" stroke="#7d6a4f" stroke-width="2.5" fill="none"/>
        <path d="M${X - 6} ${Y + 4} l-10 -12" stroke="#a08e74" stroke-width="4"/>
        ${sill}</g>`;
    }
    const sky = `<rect x="${X}" y="${Y}" width="${Wd}" height="${Ht}" fill="${s.accent}"/>`;
    if (s.type === 'arch') {
      return `<g><path d="M${X} ${Y + Ht} v-${Ht - 30} a${Wd / 2} 30 0 0 1 ${Wd} 0 v${Ht - 30}z" fill="${s.accent}"/>
        <path d="M${X} ${Y + Ht} v-${Ht - 30} a${Wd / 2} 30 0 0 1 ${Wd} 0 v${Ht - 30}" fill="none" stroke="${s.color}" stroke-width="7"/>
        <line x1="${X + Wd / 2}" y1="${Y + 2}" x2="${X + Wd / 2}" y2="${Y + Ht}" stroke="${s.color}" stroke-width="5"/>
        ${sill}</g>`;
    }
    let bars = '';
    if (s.type === 'plain') bars = `<line x1="${X + Wd / 2}" y1="${Y}" x2="${X + Wd / 2}" y2="${Y + Ht}" stroke="${s.color}" stroke-width="5"/><line x1="${X}" y1="${Y + Ht / 2}" x2="${X + Wd}" y2="${Y + Ht / 2}" stroke="${s.color}" stroke-width="5"/>`;
    if (s.type === 'wood') bars = `<line x1="${X + Wd / 3}" y1="${Y}" x2="${X + Wd / 3}" y2="${Y + Ht}" stroke="${s.color}" stroke-width="6"/><line x1="${X + 2 * Wd / 3}" y1="${Y}" x2="${X + 2 * Wd / 3}" y2="${Y + Ht}" stroke="${s.color}" stroke-width="6"/>`;
    if (s.type === 'grid') bars = `<line x1="${X + Wd / 2}" y1="${Y}" x2="${X + Wd / 2}" y2="${Y + Ht}" stroke="${s.color}" stroke-width="4"/><line x1="${X}" y1="${Y + Ht / 2}" x2="${X + Wd}" y2="${Y + Ht / 2}" stroke="${s.color}" stroke-width="4"/><line x1="${X + Wd / 4}" y1="${Y}" x2="${X + Wd / 4}" y2="${Y + Ht}" stroke="${s.color}" stroke-width="2"/><line x1="${X + 3 * Wd / 4}" y1="${Y}" x2="${X + 3 * Wd / 4}" y2="${Y + Ht}" stroke="${s.color}" stroke-width="2"/>`;
    if (s.type === 'sliding') bars = `<line x1="${X + Wd / 2}" y1="${Y}" x2="${X + Wd / 2}" y2="${Y + Ht}" stroke="${s.color}" stroke-width="8"/><rect x="${X + 6}" y="${Y + Ht - 10}" width="${Wd / 2 - 8}" height="6" rx="3" fill="${s.color}"/><rect x="${X + Wd / 2 + 2}" y="${Y + Ht - 10}" width="${Wd / 2 - 8}" height="6" rx="3" fill="${s.color}"/>`;
    return `<g>${sky}<rect x="${X}" y="${Y}" width="${Wd}" height="${Ht}" fill="none" stroke="${s.color}" stroke-width="7"/>${bars}${sill}</g>`;
  }

  function ceiling(opt) {
    const s = opt.style;
    if (s.type === 'old') {
      return `<rect width="${W}" height="40" fill="#d9cdb8"/>
        <rect x="0" y="36" width="${W}" height="4" fill="#000" opacity=".09"/>
        <g opacity=".7"><path d="M46 6 l28 20 M186 4 l22 22 M304 8 l-20 20" stroke="#b9a98f" stroke-width="2" fill="none"/>
        <ellipse cx="126" cy="20" rx="26" ry="8" fill="#c9b79a"/></g>`;
    }
    let p = '<rect x="0" y="35" width="400" height="4" fill="#000" opacity=".07"/>';
    if (s.type === 'moulding') p = `<rect x="0" y="30" width="${W}" height="9" fill="${s.accent}"/>`;
    if (s.type === 'beams') p = rep(5, i => `<rect x="${i * 90 + 12}" y="0" width="11" height="38" fill="${s.accent}"/>`);
    if (s.type === 'coffer') p = `<g stroke="${s.accent}" stroke-width="2" opacity=".9">${rep(6, i => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="34"/>`)}<line x1="0" y1="33" x2="${W}" y2="33"/></g>`;
    return `<rect width="${W}" height="38" fill="${s.color}"/>${p}`;
  }

  /* ---------------- الأرضيات ---------------- */
  function floor(opt) {
    const s = opt.style, h = H - FLOOR_Y;
    if (s.type === 'old') {
      return `<rect x="0" y="${FLOOR_Y}" width="${W}" height="${h}" fill="#b99c7b"/>
      <g opacity=".6"><path d="M40 212 l30 26 l-14 30" stroke="#8d7454" stroke-width="3" fill="none"/>
      <path d="M210 208 l24 22 l-6 34 l22 22" stroke="#8d7454" stroke-width="3" fill="none"/>
      <path d="M320 216 l-18 30 l12 28" stroke="#8d7454" stroke-width="3" fill="none"/>
      <polygon points="150,240 186,236 182,272 146,268" fill="#a98d6c"/></g>`;
    }
    let p = '';
    if (s.type === 'planks') p = `<g stroke="${s.accent}" stroke-width="2" opacity=".85">${rep(7, i => `<line x1="0" y1="${FLOOR_Y + 14 + i * 14}" x2="${W}" y2="${FLOOR_Y + 14 + i * 14}"/>`)}${rep(9, i => `<line x1="${i * 48 + 12}" y1="${FLOOR_Y}" x2="${i * 48 + 12}" y2="${H}"/>`)}</g>`;
    else if (s.type === 'tiles') p = `<g stroke="${s.accent}" stroke-width="2" opacity=".8">${rep(4, i => `<line x1="0" y1="${FLOOR_Y + 24 + i * 24}" x2="${W}" y2="${FLOOR_Y + 24 + i * 24}"/>`)}${rep(14, i => `<line x1="${i * 30}" y1="${FLOOR_Y}" x2="${i * 30}" y2="${H}"/>`)}</g>`;
    else if (s.type === 'carpet') p = `<g opacity=".35">${rep(40, i => `<circle cx="${(i * 71) % 400}" cy="${FLOOR_Y + 8 + (i * 37) % 86}" r="3" fill="${s.accent}"/>`)}</g>`;
    else if (s.type === 'marble') p = `<g stroke="${s.accent}" stroke-width="3" fill="none" opacity=".7"><path d="M-10 240 q60 -22 120 4 t120 -6 t180 12"/><path d="M-10 272 q80 20 150 -8 t150 10"/></g>`;
    else if (s.type === 'terrazzo') p = `<g opacity=".7">${rep(46, i => `<circle cx="${(i * 53) % 396}" cy="${FLOOR_Y + 6 + (i * 29) % 88}" r="${2 + (i % 3)}" fill="${s.accent}"/>`)}</g>`;
    else if (s.type === 'chevron') p = `<g stroke="${s.accent}" stroke-width="2.5" opacity=".8" fill="none">${rep(7, i => `<path d="M${i * 60 - 30} ${H} l30 -44 l30 44"/>`)}</g>`;
    return `<rect x="0" y="${FLOOR_Y}" width="${W}" height="${h}" fill="${s.color}"/>${p}
      <rect x="0" y="${FLOOR_Y - 5}" width="${W}" height="8" fill="#f2ece0"/>`;
  }

  /* ---------------- الستاير ---------------- */
  function curtains(opt) {
    const s = opt.style;
    if (s.type === 'old') return `<g><line x1="30" y1="36" x2="154" y2="36" stroke="#c9b79c" stroke-width="4"/>
      <path d="M30 36 l16 46 l-10 8 l14 40 l-20 -6z" fill="#cdbba0"/>
      <path d="M150 36 l-14 40 l10 10 l-12 38 l20 -8z" fill="#cdbba0"/></g>`;
    const rod = `<line x1="26" y1="34" x2="158" y2="34" stroke="${shade(s.color, -40)}" stroke-width="4" stroke-linecap="round"/>`;
    const pleats = (x, w, y1, y2, c) => rep(3, i => `<line x1="${x + w / 4 * (i + 1)}" y1="${y1}" x2="${x + w / 4 * (i + 1)}" y2="${y2}" stroke="${shade(c, -25)}" stroke-width="2" opacity=".6"/>`);
    if (s.type === 'sheer') return `${rod}<g opacity=".55"><rect x="30" y="34" width="30" height="150" rx="6" fill="${s.color}"/><rect x="122" y="34" width="30" height="150" rx="6" fill="${s.color}"/></g>`;
    if (s.type === 'roman') return `${rod}<rect x="36" y="34" width="110" height="74" rx="6" fill="${s.color}"/>${rep(3, i => `<line x1="36" y1="${52 + i * 18}" x2="146" y2="${52 + i * 18}" stroke="${shade(s.color, -25)}" stroke-width="3" opacity=".7"/>`)}`;
    if (s.type === 'valance') return `${rod}<rect x="22" y="30" width="140" height="28" rx="6" fill="${s.color}"/><rect x="26" y="56" width="30" height="110" rx="6" fill="${shade(s.color, -10)}"/><rect x="128" y="56" width="30" height="110" rx="6" fill="${shade(s.color, -10)}"/>`;
    if (s.type === 'double') return `${rod}<rect x="24" y="34" width="42" height="160" rx="6" fill="${s.color}"/><rect x="114" y="34" width="42" height="160" rx="6" fill="${s.color}"/><rect x="36" y="34" width="18" height="160" fill="${s.accent}" opacity=".85"/><rect x="126" y="34" width="18" height="160" fill="${s.accent}" opacity=".85"/>`;
    if (s.type === 'cafe') return `${rod}<rect x="28" y="86" width="32" height="76" rx="6" fill="${s.color}"/><rect x="124" y="86" width="32" height="76" rx="6" fill="${s.color}"/>${pleats(28, 32, 92, 158, s.color)}`;
    return `${rod}<rect x="24" y="34" width="38" height="162" rx="6" fill="${s.color}"/><rect x="120" y="34" width="38" height="162" rx="6" fill="${s.color}"/>${pleats(24, 38, 40, 192, s.color)}${pleats(120, 38, 40, 192, s.color)}`;
  }

  /* ---------------- الإضاءة ---------------- */
  function light(opt) {
    const s = opt.style;
    const glow = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${s.accent}" opacity=".35"/>`;
    if (s.type === 'old') return `<g><line x1="200" y1="0" x2="200" y2="54" stroke="#b9a98f" stroke-width="3"/><circle cx="200" cy="60" r="7" fill="#cfc4b0"/><path d="M196 64 l4 6 l4 -6" stroke="#b9a98f" stroke-width="2" fill="none"/></g>`;
    if (s.type === 'pendant') return `${glow(200, 92, 70, 34)}<line x1="200" y1="0" x2="200" y2="56" stroke="${shade(s.color, -40)}" stroke-width="3"/><path d="M172 56 h56 l-10 24 h-36z" fill="${s.color}"/><circle cx="200" cy="84" r="6" fill="${s.accent}"/>`;
    if (s.type === 'chandelier') return `${glow(200, 96, 84, 40)}<line x1="200" y1="0" x2="200" y2="34" stroke="${shade(s.color, -40)}" stroke-width="3"/><line x1="160" y1="34" x2="240" y2="34" stroke="${shade(s.color, -40)}" stroke-width="3"/>${rep(3, i => { const x = 160 + i * 40; return `<line x1="${x}" y1="34" x2="${x}" y2="${62 + (i === 1 ? 8 : 0)}" stroke="${shade(s.color, -40)}" stroke-width="2"/><path d="M${x - 13} ${62 + (i === 1 ? 8 : 0)} h26 l-5 14 h-16z" fill="${s.color}"/><circle cx="${x}" cy="${80 + (i === 1 ? 8 : 0)}" r="4" fill="${s.accent}"/>`; })}`;
    if (s.type === 'sconce') return `${glow(60, 96, 34, 40)}${glow(340, 96, 34, 40)}${rep(2, i => { const x = i ? 340 : 60; return `<rect x="${x - 4}" y="66" width="8" height="14" fill="${shade(s.color, -40)}"/><path d="M${x - 18} 80 h36 l-7 16 h-22z" fill="${s.color}"/>`; })}`;
    if (s.type === 'floorlamp') return `${glow(350, 120, 40, 40)}<rect x="347" y="106" width="6" height="98" fill="${shade(s.color, -40)}"/><path d="M322 106 h56 l-9 -26 h-38z" fill="${s.color}"/><ellipse cx="350" cy="204" rx="20" ry="5" fill="${shade(s.color, -30)}"/>`;
    if (s.type === 'lantern') return `${glow(200, 84, 56, 34)}<line x1="200" y1="0" x2="200" y2="30" stroke="${shade(s.color, -40)}" stroke-width="3"/><path d="M200 30 l24 16 v30 l-24 16 l-24 -16 v-30z" fill="${s.color}" stroke="${shade(s.color, -40)}" stroke-width="2"/><circle cx="200" cy="62" r="7" fill="${s.accent}"/>`;
    return `${glow(200, 60, 96, 40)}<rect x="132" y="8" width="136" height="12" rx="6" fill="${s.color}"/><rect x="150" y="20" width="100" height="4" rx="2" fill="${s.accent}" opacity=".8"/>`;
  }

  /* ---------------- العفش (قطعة قطعة) ---------------- */
  function oldPiece(shape) {
    if (shape === 'stove') {
      return `<g transform="rotate(-1.2 105 180)"><rect x="62" y="150" width="86" height="56" rx="6" fill="#8d8578"/>
        <rect x="68" y="158" width="74" height="26" rx="4" fill="#6f6a60"/>
        <circle cx="86" cy="146" r="9" fill="#5f5a52"/><circle cx="118" cy="146" r="9" fill="#5f5a52"/>
        <ellipse cx="106" cy="172" rx="16" ry="8" fill="#8a6a4f" opacity=".8"/>
        <rect x="70" y="192" width="8" height="12" fill="#6f6a60"/><rect x="132" y="192" width="8" height="12" fill="#6f6a60"/></g>`;
    }
    return `<g transform="rotate(-1.6 200 185)"><rect x="130" y="156" width="140" height="48" rx="8" fill="#a08d74"/>
      <rect x="142" y="166" width="52" height="28" rx="5" fill="#93805f"/>
      <path d="M196 178 l24 12 l-8 10" stroke="#7d6a4f" stroke-width="3" fill="none"/>
      <ellipse cx="240" cy="180" rx="20" ry="8" fill="#8a7860"/>
      <rect x="136" y="202" width="10" height="10" fill="#7d6a4f"/>
      <rect x="252" y="202" width="10" height="10" fill="#7d6a4f"/></g>`;
  }

  function pSofa(c, a, v) {
    const d = shade(c, -18), l = shade(c, 14);
    let g = `<rect x="104" y="148" width="186" height="44" rx="12" fill="${c}"/>
      <rect x="112" y="184" width="170" height="22" rx="8" fill="${d}"/>
      <rect x="94" y="160" width="18" height="46" rx="8" fill="${d}"/>
      <rect x="282" y="160" width="18" height="46" rx="8" fill="${d}"/>
      <rect x="124" y="156" width="50" height="26" rx="8" fill="${a}"/>
      <rect x="182" y="156" width="50" height="26" rx="8" fill="${a}"/>
      <rect x="112" y="204" width="10" height="10" rx="2" fill="#8b6f4e"/>
      <rect x="272" y="204" width="10" height="10" rx="2" fill="#8b6f4e"/>`;
    if (v === 2) g += `<rect x="112" y="204" width="86" height="34" rx="8" fill="${l}"/><rect x="124" y="212" width="60" height="18" rx="6" fill="${a}"/>`;
    if (v === 1) g += `<rect x="238" y="156" width="50" height="26" rx="8" fill="${shade(a, 8)}"/>`;
    return g;
  }

  function pTable(c, a, v) {
    const legs = v === 2 ? `<rect x="296" y="220" width="5" height="24" fill="${a}"/><rect x="360" y="220" width="5" height="24" fill="${a}"/>`
      : `<rect x="290" y="218" width="11" height="28" rx="3" fill="${a}"/><rect x="360" y="218" width="11" height="28" rx="3" fill="${a}"/>`;
    return `<g><rect x="282" y="202" width="98" height="14" rx="5" fill="${c}"/>${legs}
      <rect x="316" y="182" width="15" height="20" rx="3" fill="${shade(c, -18)}"/>
      <circle cx="323" cy="178" r="7" fill="#9fb59c"/></g>`;
  }

  function pBed(c, a, v) {
    let g = `<rect x="98" y="120" width="20" height="90" rx="8" fill="${c}"/>
      <rect x="118" y="158" width="184" height="36" rx="8" fill="${a}"/>
      <rect x="118" y="184" width="184" height="18" rx="6" fill="${shade(a, -14)}"/>
      <rect x="128" y="148" width="44" height="18" rx="8" fill="#fbf8f1"/>
      <rect x="178" y="148" width="44" height="18" rx="8" fill="#fbf8f1"/>
      <rect x="126" y="202" width="10" height="10" fill="#9c8158"/>
      <rect x="284" y="202" width="10" height="10" fill="#9c8158"/>`;
    if (v === 2) g = `<g><rect x="104" y="58" width="8" height="152" fill="${c}"/><rect x="296" y="58" width="8" height="152" fill="${c}"/><rect x="100" y="52" width="208" height="10" rx="4" fill="${c}"/>${g}</g>`;
    return g;
  }

  function pWardrobe(c, a, v) {
    return `<g><rect x="306" y="104" width="86" height="100" rx="5" fill="${c}"/>
      <rect x="312" y="112" width="36" height="84" rx="3" fill="${shade(c, -8)}"/>
      <rect x="352" y="112" width="34" height="84" rx="3" fill="${shade(c, -8)}"/>
      <circle cx="345" cy="156" r="3.5" fill="${a}"/><circle cx="355" cy="156" r="3.5" fill="${a}"/>
      <rect x="304" y="100" width="90" height="8" rx="3" fill="${shade(c, -14)}"/>
      <rect x="314" y="204" width="8" height="10" fill="#8b6f4e"/><rect x="376" y="204" width="8" height="10" fill="#8b6f4e"/></g>`;
  }

  function pStove(c, a, v) {
    return `<g><rect x="62" y="148" width="88" height="58" rx="6" fill="${c}"/>
      <rect x="68" y="170" width="76" height="30" rx="4" fill="${shade(c, -22)}"/>
      <rect x="74" y="176" width="64" height="6" rx="3" fill="${shade(c, 18)}" opacity=".8"/>
      <circle cx="86" cy="146" r="9" fill="${a}"/><circle cx="124" cy="146" r="9" fill="${a}"/>
      <circle cx="86" cy="146" r="4" fill="${shade(a, -30)}"/><circle cx="124" cy="146" r="4" fill="${shade(a, -30)}"/>
      ${rep(3, i => `<circle cx="${78 + i * 20}" cy="160" r="4" fill="${shade(c, -35)}"/>`)}
      <rect x="70" y="200" width="8" height="10" fill="${shade(c, -30)}"/><rect x="134" y="200" width="8" height="10" fill="${shade(c, -30)}"/></g>`;
  }

  function pCounter(c, a, v) {
    return `<g><rect x="150" y="146" width="240" height="10" rx="4" fill="${a}"/>
      <rect x="154" y="156" width="232" height="52" rx="4" fill="${c}"/>
      ${rep(3, i => `<rect x="${160 + i * 78}" y="162" width="68" height="40" rx="3" fill="${shade(c, -10)}"/><rect x="${188 + i * 78}" y="166" width="10" height="4" rx="2" fill="${shade(c, -45)}"/>`)}
      <rect x="252" y="136" width="56" height="8" rx="4" fill="#c8ccce"/>
      <rect x="266" y="120" width="6" height="18" fill="#b9bec1"/>
      <rect x="166" y="60" width="150" height="42" rx="4" fill="${shade(c, 8)}"/>
      ${rep(2, i => `<rect x="${172 + i * 76}" y="66" width="70" height="30" rx="3" fill="${shade(c, -6)}"/>`)}</g>`;
  }

  function pBunk(c, a, v) {
    return `<g><rect x="96" y="92" width="8" height="118" fill="${c}"/><rect x="224" y="92" width="8" height="118" fill="${c}"/>
      <rect x="100" y="114" width="128" height="16" rx="5" fill="${a}"/><rect x="100" y="158" width="128" height="16" rx="5" fill="${a}"/>
      <rect x="106" y="104" width="34" height="12" rx="6" fill="#fbf8f1"/><rect x="106" y="148" width="34" height="12" rx="6" fill="#fbf8f1"/>
      ${rep(3, i => `<rect x="196" y="${100 + i * 22}" width="30" height="4" rx="2" fill="${shade(c, -22)}"/>`)}
      <rect x="192" y="92" width="6" height="118" fill="${shade(c, -22)}"/></g>`;
  }

  function pDesk(c, a, v) {
    return `<g><rect x="248" y="150" width="120" height="9" rx="3" fill="${c}"/>
      <rect x="252" y="159" width="8" height="50" fill="${shade(c, -18)}"/><rect x="356" y="159" width="8" height="50" fill="${shade(c, -18)}"/>
      <rect x="272" y="122" width="42" height="28" rx="4" fill="${a}"/>
      <rect x="300" y="112" width="6" height="12" fill="${shade(c, -30)}"/><circle cx="303" cy="110" r="6" fill="${a}"/>
      <rect x="330" y="168" width="26" height="26" rx="4" fill="${shade(c, -8)}"/></g>`;
  }

  function pVanity(c, a, v) {
    return `<g><rect x="252" y="150" width="130" height="12" rx="4" fill="${a}"/>
      <rect x="258" y="162" width="118" height="46" rx="4" fill="${c}"/>
      ${rep(2, i => `<rect x="${264 + i * 58}" y="168" width="50" height="34" rx="3" fill="${shade(c, -10)}"/>`)}
      <ellipse cx="317" cy="150" rx="40" ry="11" fill="${shade(c, 18)}"/>
      <ellipse cx="317" cy="148" rx="30" ry="7" fill="#eef4f6"/>
      <rect x="313" y="116" width="8" height="18" fill="${shade(c, -30)}"/>
      <rect x="272" y="58" width="90" height="54" rx="6" fill="#e7eff2" stroke="${shade(c, -10)}" stroke-width="4"/></g>`;
  }

  function pTub(c, a, v) {
    return `<g><path d="M76 168 h176 v22 a22 22 0 0 1 -22 22 h-132 a22 22 0 0 1 -22 -22z" fill="${c}"/>
      <ellipse cx="164" cy="168" rx="88" ry="11" fill="${shade(c, -10)}"/>
      <ellipse cx="164" cy="166" rx="74" ry="7" fill="#e9f1f4"/>
      <rect x="90" y="212" width="10" height="10" rx="3" fill="${a}"/><rect x="228" y="212" width="10" height="10" rx="3" fill="${a}"/>
      <path d="M76 168 q-14 -28 8 -42" stroke="${a}" stroke-width="6" fill="none"/></g>`;
  }

  function pChair(c, a, v) {
    return `<g><rect x="120" y="120" width="14" height="88" rx="6" fill="${c}"/>
      <rect x="120" y="150" width="86" height="14" rx="5" fill="${c}"/>
      <rect x="196" y="150" width="14" height="58" rx="6" fill="${c}"/>
      <rect x="126" y="132" width="66" height="10" rx="4" fill="${a}"/>
      <rect x="134" y="164" width="10" height="34" fill="${shade(c, -18)}"/>
      <rect x="190" y="164" width="10" height="34" fill="${shade(c, -18)}"/></g>`;
  }
  function pPlanter(c, a, v) {
    return `<g><path d="M250 176 h72 l-8 34 h-56z" fill="${c}"/><rect x="246" y="170" width="80" height="10" rx="4" fill="${shade(c, -14)}"/>
      <path d="M286 170 v-40" stroke="#5f7a58" stroke-width="5"/>
      <ellipse cx="268" cy="136" rx="20" ry="11" fill="${a}" transform="rotate(-24 268 136)"/>
      <ellipse cx="306" cy="128" rx="20" ry="11" fill="${a}" transform="rotate(24 306 128)"/>
      <ellipse cx="286" cy="110" rx="15" ry="20" fill="${shade(a, 12)}"/></g>`;
  }

  function albumIcon(kind, color) {
    const wrap = inner => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    if (kind === 'key') return wrap(`<circle cx="22" cy="24" r="11" fill="none" stroke="${color}" stroke-width="6"/><path d="M30 32 l18 18" stroke="${color}" stroke-width="6"/><path d="M42 44 l6 -6" stroke="${color}" stroke-width="6"/>`);
    if (kind === 'vase') return wrap(`<path d="M24 16 h16 l-3 12 q10 10 4 24 h-18 q-6 -14 4 -24z" fill="${color}"/><rect x="22" y="12" width="20" height="6" rx="3" fill="${shade(color, -25)}"/>`);
    if (kind === 'pan') return wrap(`<circle cx="30" cy="34" r="17" fill="${color}"/><rect x="45" y="30" width="16" height="8" rx="4" fill="${shade(color, -25)}"/>`);
    if (kind === 'toy') return wrap(`<rect x="16" y="24" width="32" height="24" rx="4" fill="${color}"/><circle cx="26" cy="34" r="4" fill="#fff"/><circle cx="38" cy="34" r="4" fill="#fff"/><path d="M16 24 l8 -8 h16 l8 8z" fill="${shade(color, -20)}"/>`);
    if (kind === 'cup') return wrap(`<path d="M18 22 h24 v16 q0 8 -12 8 q-12 0 -12 -8z" fill="${color}"/><path d="M42 26 q10 4 4 14" stroke="${shade(color, -25)}" stroke-width="4" fill="none"/>`);
    if (kind === 'plant') return wrap(`<path d="M24 34 h16 l-3 16 h-10z" fill="${shade(color, -20)}"/><ellipse cx="24" cy="28" rx="10" ry="6" fill="${color}" transform="rotate(-25 24 28)"/><ellipse cx="40" cy="26" rx="10" ry="6" fill="${color}" transform="rotate(25 40 26)"/>`);
    if (kind === 'star') return wrap(`<path d="M32 12l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="${color}"/>`);
    if (kind === 'heart') return wrap(`<path d="M32 48 C10 34 16 18 26 18 q6 0 6 6 q0 -6 6 -6 q10 0 16 12 q-8 12 -22 18z" fill="${color}"/>`);
    if (kind === 'mirror') return wrap(`<ellipse cx="32" cy="32" rx="18" ry="22" fill="${color}" stroke="${shade(color, -30)}" stroke-width="4"/><path d="M24 22 q8 -6 14 -2" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`);
    return wrap(`<ellipse cx="32" cy="36" rx="24" ry="12" fill="#fbf8f1" stroke="${shade(color, -20)}" stroke-width="3"/><ellipse cx="32" cy="32" rx="14" ry="7" fill="${color}"/>`);
  }

  const PIECES = { sofa: pSofa, table: pTable, bed: pBed, wardrobe: pWardrobe,
    stove: pStove, counter: pCounter, bunk: pBunk, desk: pDesk, vanity: pVanity, tub: pTub,
    chair: pChair, planter: pPlanter };

  function piece(opt) {
    const s = opt.style;
    if (s.type === 'old') return '';
    const f = PIECES[s.type];
    return f ? f(s.color, s.accent, s.variant || 0) : '';
  }

  /* ---------------- الديكور ---------------- */
  function decor(opt) {
    const s = opt.style;
    if (s.type === 'old') return '';
    if (s.type === 'rugRound') return `<ellipse cx="200" cy="258" rx="130" ry="30" fill="${s.color}" stroke="${s.accent}" stroke-width="4"/><ellipse cx="200" cy="258" rx="104" ry="22" fill="none" stroke="${s.accent}" stroke-width="2" opacity=".7"/>`;
    if (s.type === 'rugRect') return `<rect x="86" y="230" width="228" height="58" rx="10" fill="${s.color}" stroke="${s.accent}" stroke-width="4"/><rect x="100" y="240" width="200" height="38" rx="6" fill="none" stroke="${s.accent}" stroke-width="2" opacity=".7"/>`;
    if (s.type === 'plant') return `<g><path d="M330 200 h34 l-6 26 h-22z" fill="${s.accent}"/><path d="M347 200 v-40" stroke="#5f7a58" stroke-width="4"/><ellipse cx="336" cy="166" rx="18" ry="10" fill="${s.color}" transform="rotate(-24 336 166)"/><ellipse cx="358" cy="158" rx="18" ry="10" fill="${s.color}" transform="rotate(24 358 158)"/><ellipse cx="347" cy="142" rx="14" ry="18" fill="${shade(s.color, 10)}"/></g>`;
    if (s.type === 'art') return `<g><rect x="248" y="52" width="76" height="58" rx="4" fill="${s.color}" stroke="${s.accent}" stroke-width="5"/><circle cx="272" cy="76" r="10" fill="${s.accent}" opacity=".7"/><path d="M252 100 l22 -22 l18 16 l14 -12 l14 18z" fill="${shade(s.color, -18)}"/></g>`;
    if (s.type === 'shelf') return `<g><rect x="240" y="96" width="104" height="8" rx="3" fill="${s.accent}"/><rect x="240" y="134" width="104" height="8" rx="3" fill="${s.accent}"/>${rep(4, i => `<rect x="${248 + i * 22}" y="${68 + (i % 2) * 4}" width="14" height="${28 - (i % 2) * 4}" rx="2" fill="${['#c98d8a', '#9fb59c', '#cfdae2', '#d9bfa6'][i]}"/>`)}${rep(2, i => `<rect x="${252 + i * 40}" y="${112}" width="26" height="22" rx="3" fill="${shade(s.color, i ? 8 : -8)}"/>`)}</g>`;
    if (s.type === 'basket') return `<g><path d="M300 202 h48 l-6 26 h-36z" fill="${s.color}"/><path d="M306 202 q18 -22 36 0" stroke="${s.accent}" stroke-width="4" fill="none"/><line x1="306" y1="214" x2="342" y2="214" stroke="${s.accent}" stroke-width="2"/></g>`;
    if (s.type === 'mirror') return `<g><ellipse cx="200" cy="90" rx="42" ry="48" fill="${s.color}" stroke="${s.accent}" stroke-width="5"/><path d="M180 70 q14 -12 30 -4" stroke="#ffffff" stroke-width="4" fill="none" opacity=".8"/></g>`;
    return '';
  }

  function scene(room, sel) {
    const get = (key) => {
      const el = room.elements.find(e => e.key === key);
      return (el && el.options.find(o => o.id === sel[key])) || { style: { type: 'old' } };
    };
    const pieces = room.elements.filter(e => e.kind === 'piece');
    const oldAny = room.id === 'kitchen' ? oldPiece('stove') : oldPiece('');
    const pieceLayer = pieces.map(p => piece(get(p.key))).join('');
    const emptyLayer = pieces.every(p => sel[p.key] === 'old') ? oldAny : '';
    const ceil = room.elements.find(e => e.key === 'ceiling');
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${room.name}">
      ${wall(get('wall'))}${ceil ? ceiling(get('ceiling')) : ''}${windowStyle(get('window'))}${floor(get('floor'))}
      <g transform="translate(0 14)">${decor(get('decor'))}</g>
      <g transform="translate(0 20)">${emptyLayer}${pieceLayer}</g>
      ${curtains(get('curtains'))}${light(get('light'))}
    </svg>`;
  }

  function house() {
    return `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="150" width="160" height="6" rx="3" fill="#e2d6c2"/>
      <path d="M100 18 L186 84 H14z" fill="#c9a48f"/>
      <rect x="34" y="84" width="132" height="66" fill="#f0e7d8"/>
      <rect x="86" y="106" width="28" height="44" rx="3" fill="#9fb59c"/>
      <rect x="46" y="98" width="26" height="24" rx="3" fill="#cfdae2" stroke="#e8ddc9" stroke-width="3"/>
      <rect x="128" y="98" width="26" height="24" rx="3" fill="#cfdae2" stroke="#e8ddc9" stroke-width="3"/>
      <circle cx="108" cy="128" r="2.5" fill="#8b6f4e"/>
      <path d="M150 60 q10 -14 22 -8" stroke="#9fb59c" stroke-width="4" fill="none"/></svg>`;
  }


  /* ---------------- كأس البطولة (صفحة البداية) ---------------- */
  function trophy() {
    return `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="كأس">
      <ellipse cx="100" cy="152" rx="58" ry="9" fill="#e6dcc9"/>
      <path d="M58 40 h84 v26 a42 42 0 0 1 -84 0z" fill="#e0b45c"/>
      <path d="M58 46 h84 v14 h-84z" fill="#e6c67f"/>
      <path d="M58 46 a26 20 0 0 0 0 40 v-40z" fill="none" stroke="#c9a14a" stroke-width="7"/>
      <path d="M142 46 a26 20 0 0 1 0 40 v-40z" fill="none" stroke="#c9a14a" stroke-width="7"/>
      <rect x="92" y="106" width="16" height="22" fill="#c9a14a"/>
      <rect x="74" y="126" width="52" height="12" rx="5" fill="#c9a14a"/>
      <rect x="64" y="138" width="72" height="12" rx="6" fill="#b8944f"/>
      <path d="M100 54 l6 12 l13 2 l-10 9 l3 13 l-12 -7 l-12 7 l3 -13 l-10 -9 l13 -2z" fill="#fff8e8" opacity=".9"/>
      <path d="M40 34 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" fill="#e0b45c" opacity=".85"/>
      <path d="M162 30 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z" fill="#e0b45c" opacity=".85"/>
    </svg>`;
  }

  /* ---------------- أيقونات الأكل ---------------- */
  function ingredient(id, color) {
    const wrap = (inner) => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    const c = color || '#c9a97e';
    switch (id) {
      case 'tomato': return wrap(`<circle cx="32" cy="36" r="20" fill="${c}"/><path d="M32 18 q-6 -8 -14 -6 q6 6 8 8" fill="#7e9478"/><path d="M32 18 q6 -8 14 -6 q-6 6 -8 8" fill="#7e9478"/><circle cx="25" cy="30" r="3" fill="#ffffff" opacity=".35"/>`);
      case 'egg': return wrap(`<ellipse cx="32" cy="34" rx="20" ry="24" fill="${c}"/><circle cx="32" cy="34" r="10" fill="#e8b64c"/>`);
      case 'onion': return wrap(`<circle cx="32" cy="36" r="20" fill="${c}"/><circle cx="32" cy="36" r="13" fill="none" stroke="#c9b79a" stroke-width="3"/><path d="M32 16 q4 -8 10 -10" stroke="#9fb59c" stroke-width="3" fill="none"/>`);
      case 'pasta': return wrap(`<path d="M18 44 q14 -24 28 -6 q10 12 -6 16 q-16 4 -14 -10" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M22 20 q16 -6 24 6" fill="none" stroke="${shade(c, -18)}" stroke-width="5" stroke-linecap="round"/>`);
      case 'lentils': return wrap(`<g fill="${c}">${rep(9, i => `<circle cx="${18 + (i % 3) * 14}" cy="${24 + Math.floor(i / 3) * 13}" r="6"/>`)}</g>`);
      case 'lemon': return wrap(`<ellipse cx="32" cy="34" rx="21" ry="17" fill="${c}"/><path d="M52 34 l6 -4 v8z" fill="${shade(c, -20)}"/><circle cx="24" cy="28" r="3" fill="#ffffff" opacity=".5"/>`);
      case 'flour': return wrap(`<path d="M20 22 h24 l4 28 h-32z" fill="${c}"/><rect x="24" y="16" width="16" height="8" rx="3" fill="${shade(c, -18)}"/><line x1="22" y1="38" x2="42" y2="38" stroke="${shade(c, -25)}" stroke-width="3"/>`);
      case 'sugar': return wrap(`<rect x="16" y="26" width="18" height="18" rx="3" fill="${c}" stroke="${shade(c, -20)}" stroke-width="2"/><rect x="32" y="34" width="16" height="16" rx="3" fill="${shade(c, 6)}" stroke="${shade(c, -20)}" stroke-width="2"/>`);
      case 'banana': return wrap(`<path d="M18 20 q6 26 30 24 q10 -2 8 -10 q-16 6 -30 -18z" fill="${c}"/><path d="M18 20 l-4 -6" stroke="${shade(c, -25)}" stroke-width="4"/>`);
      case 'apple': return wrap(`<circle cx="32" cy="38" r="18" fill="${c}"/><path d="M32 20 v-8" stroke="#8b6f4e" stroke-width="4"/><path d="M34 16 q10 -8 14 0 q-10 4 -14 2z" fill="#7e9478"/>`);
      default: return wrap(`<circle cx="32" cy="34" r="18" fill="${c}"/>`);
    }
  }

  function dishPlate(dish) {
    const c = dish.color || '#d9bfa6';
    return `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="112" rx="78" ry="26" fill="#efe6d6"/>
      <ellipse cx="100" cy="106" rx="72" ry="24" fill="#fbf8f1" stroke="#e2d6c2" stroke-width="3"/>
      <ellipse cx="100" cy="98" rx="44" ry="22" fill="${c}"/>
      <ellipse cx="92" cy="92" rx="20" ry="10" fill="${shade(c, 22)}" opacity=".7"/>
      <circle cx="126" cy="94" r="6" fill="#9fb59c"/>
      <circle cx="76" cy="100" r="5" fill="#c98d8a"/>
      <circle cx="108" cy="104" r="4" fill="#e8d07a"/>
    </svg>`;
  }

  function starIcon() {
    return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z" fill="#e0b45c"/></svg>`;
  }


  /* ---------------- مشاهد الألعاب الصغيرة ---------------- */
  function family() {
    const girl = (x, y, sc, dress) => `<g transform="translate(${x} ${y}) scale(${sc})">
      <circle cx="0" cy="0" r="11" fill="#e8c9a8"/>
      <path d="M-9 -6 q9 -10 18 0 q2 -8 -9 -9 q-11 1 -9 9z" fill="#5b4636"/>
      <circle cx="-4" cy="0" r="1.8" fill="#3c3a35"/><circle cx="4" cy="0" r="1.8" fill="#3c3a35"/>
      <path d="M-3 5 q3 3 6 0" stroke="#3c3a35" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M-11 12 q11 -6 22 0 l4 26 h-30z" fill="${dress}"/>
      <rect x="-7" y="38" width="6" height="14" rx="3" fill="#e8c9a8"/>
      <rect x="1" y="38" width="6" height="14" rx="3" fill="#e8c9a8"/></g>`;
    return `<g>${girl(78, 150, 1, '#d9a8a0')}${girl(112, 162, 0.72, '#9fb59c')}${girl(136, 166, 0.6, '#cfdae2')}</g>`;
  }

  function messyRoom() {
    return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      ${wall({ style: { type: 'old' } })}
      ${windowStyle({ style: { type: 'plain', color: '#f2ece0', accent: '#dbe9f0' } })}
      ${floor({ style: { type: 'old' } })}
      <g transform="translate(0 20)">${pSofa('#9aa3a6', '#c9cfd0', 0)}${pTable('#b98a5e', '#d9c3a5', 0)}${family()}</g>
    </svg>`;
  }

  function spotIcon(kind) {
    const wrap = inner => `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    if (kind === 'stain') return wrap(`<path d="M12 30 q-4 -12 8 -14 q10 -2 14 6 q6 10 -6 14 q-12 3 -16 -6z" fill="#8d7a5e" opacity=".8"/><circle cx="30" cy="22" r="3" fill="#7d6a4f" opacity=".6"/>`);
    if (kind === 'cup') return wrap(`<rect x="12" y="16" width="20" height="20" rx="4" fill="#dfe7e4"/><path d="M32 22 q8 3 4 12" stroke="#b9c8c2" stroke-width="4" fill="none"/>`);
    if (kind === 'box') return wrap(`<rect x="10" y="18" width="28" height="20" rx="3" fill="#c9a97e"/><path d="M10 18 l6 -6 h16 l6 6z" fill="#b8935f"/>`);
    if (kind === 'toy') return wrap(`<circle cx="24" cy="26" r="12" fill="#d8a7a7"/><path d="M12 20 q12 -10 24 0" stroke="#c98d8d" stroke-width="3" fill="none"/>`);
    return wrap(`<path d="M16 14 h10 v14 q0 6 6 6 q6 0 6 -6 v-8" stroke="#b9c8c2" stroke-width="6" fill="none" stroke-linecap="round"/>`);
  }

  function diffScene(v) {
    // الفروق صغيرة ومش واضحة: عصفورة في الشباك، لون الكوباية، شمس اللوحة، لوح أرضية، لمبة اللمبة.
    const lamp = `<line x1="200" y1="0" x2="200" y2="54" stroke="#8b7a5e" stroke-width="3"/>
      <path d="M170 54 h60 l-11 26 h-38z" fill="#f2d98a"/>
      <circle cx="200" cy="84" r="7" fill="${v ? '#cfe0ea' : '#f7ecc2'}"/>`;
    const plant = `<g><path d="M326 196 h38 l-7 30 h-24z" fill="#c98d6a"/><path d="M345 196 v-42" stroke="#5f7a58" stroke-width="4"/><ellipse cx="332" cy="160" rx="19" ry="11" fill="#7e9478" transform="rotate(-24 332 160)"/><ellipse cx="358" cy="152" rx="19" ry="11" fill="#8fae86" transform="rotate(24 358 152)"/><ellipse cx="345" cy="134" rx="14" ry="19" fill="#9fc096"/></g>`;
    const rug = `<ellipse cx="200" cy="256" rx="126" ry="28" fill="#e0c7a8" stroke="#c3a37f" stroke-width="4"/><ellipse cx="200" cy="256" rx="96" ry="19" fill="none" stroke="#c3a37f" stroke-width="2"/>`;
    const art = `<g><rect x="246" y="50" width="80" height="60" rx="4" fill="#fdf8ee" stroke="#b98a5e" stroke-width="6"/>
      <circle cx="272" cy="74" r="11" fill="${v ? '#9fb8c4' : '#d9a05e'}"/><path d="M252 102 l20 -20 l16 14 l14 -12 l16 18z" fill="#9fb59c"/></g>`;
    const win = `<g><rect x="36" y="42" width="112" height="92" fill="#cfe3ee"/>
      <rect x="36" y="42" width="112" height="92" fill="none" stroke="#f7f3ec" stroke-width="8"/>
      <line x1="92" y1="42" x2="92" y2="134" stroke="#f7f3ec" stroke-width="6"/>
      <line x1="36" y1="88" x2="148" y2="88" stroke="#f7f3ec" stroke-width="6"/>
      <circle cx="66" cy="66" r="11" fill="#f6e7b8" opacity=".85"/>
      ${v ? '' : '<path d="M110 56 q4 -4 8 0 q4 -4 8 0" stroke="#7e8f96" stroke-width="2.5" fill="none"/>'}
      <rect x="28" y="132" width="128" height="9" rx="4" fill="#e6dac6"/>
      <g><rect x="99" y="118" width="15" height="14" rx="2" fill="${v ? '#7e9fb5' : '#c9b6a0'}"/>
        <path d="M114 121 q7 2 3 8" stroke="${v ? '#7e9fb5' : '#c9b6a0'}" stroke-width="3" fill="none"/></g></g>`;
    const tile = `<rect x="12" y="225" width="48" height="14" fill="${v ? '#b08b5f' : '#c9a071'}"/>`;
    return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      ${wall({ style: { type: 'stripes', color: '#dbe5d6', accent: '#c3d3bd' } })}
      ${win}${floor({ style: { type: 'planks', color: '#c9a071', accent: '#a97c50' } })}${tile}
      <g transform="translate(0 18)">${rug}${pSofa('#8ea3a8', '#d7dfe0', 0)}${plant}</g>${art}${lamp}
    </svg>`;
  }




  /* ---------------- محل البيتزا ---------------- */
  function shopScene() {
    return `<svg viewBox="0 0 400 240" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="240" fill="#f4ecdd"/>
      <rect x="0" y="0" width="400" height="150" fill="#e8ddc9"/>
      <rect x="0" y="150" width="400" height="90" fill="#c9a071"/>
      <g stroke="#a97c50" stroke-width="2" opacity=".6">
        <line x1="0" y1="172" x2="400" y2="172"/><line x1="0" y1="196" x2="400" y2="196"/><line x1="0" y1="220" x2="400" y2="220"/>
        <line x1="60" y1="150" x2="60" y2="240"/><line x1="150" y1="150" x2="150" y2="240"/><line x1="240" y1="150" x2="240" y2="240"/><line x1="330" y1="150" x2="330" y2="240"/>
      </g>
      <rect x="0" y="126" width="400" height="12" fill="#b98a5e"/>
      <g><rect x="24" y="40" width="120" height="86" rx="6" fill="#b9c8c2"/>
        <rect x="34" y="52" width="100" height="26" rx="4" fill="#8d9a96"/>
        <circle cx="52" cy="104" r="9" fill="#e0a86a"/><circle cx="78" cy="104" r="9" fill="#e0a86a"/><circle cx="104" cy="104" r="9" fill="#e0a86a"/>
        <rect x="36" y="92" width="96" height="6" rx="3" fill="#7e8b87"/></g>
      <g><rect x="196" y="34" width="180" height="10" rx="3" fill="#c9a071"/>
        <rect x="204" y="20" width="20" height="14" rx="3" fill="#d9a8a8"/><rect x="232" y="18" width="20" height="16" rx="3" fill="#9fb59c"/>
        <rect x="260" y="22" width="20" height="12" rx="3" fill="#e6c79a"/><rect x="288" y="18" width="20" height="16" rx="3" fill="#cfdae2"/>
        <rect x="196" y="62" width="180" height="10" rx="3" fill="#c9a071"/>
        <rect x="204" y="48" width="20" height="14" rx="3" fill="#e6c79a"/><rect x="232" y="46" width="20" height="16" rx="3" fill="#d9a8a8"/>
        <rect x="260" y="50" width="20" height="12" rx="3" fill="#9fb59c"/></g>
      <g><rect x="150" y="112" width="112" height="14" rx="6" fill="#f2ece0" stroke="#d9cdb8" stroke-width="2"/>
        <circle cx="176" cy="108" r="7" fill="#d9825f"/><circle cx="206" cy="106" r="7" fill="#e6c79a"/><circle cx="236" cy="108" r="7" fill="#d9a86a"/></g>
    </svg>`;
  }
  /* ---------------- صور الذاكرة (٢٤ صورة مختلفة) ---------------- */
  function fruit(kind) {
    const box = inner => `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    if (kind === 'apple') return box(`<circle cx="30" cy="34" r="18" fill="#d96b6b"/><path d="M30 16 q2 -8 8 -10" stroke="#7e9478" stroke-width="4" fill="none"/><ellipse cx="40" cy="12" rx="7" ry="4" fill="#7e9478" transform="rotate(-20 40 12)"/>`);
    if (kind === 'banana') return box(`<path d="M14 20 q10 30 34 24 q-6 8 -18 6 q-18 -4 -20 -26z" fill="#e6c86a"/>`);
    if (kind === 'orange') return box(`<circle cx="30" cy="34" r="17" fill="#e6a24a"/><circle cx="30" cy="34" r="12" fill="#f0b76a"/><path d="M30 18 v-6" stroke="#7e9478" stroke-width="4"/>`);
    if (kind === 'grapes') return box(`<circle cx="24" cy="26" r="7" fill="#8a6fa8"/><circle cx="36" cy="26" r="7" fill="#8a6fa8"/><circle cx="30" cy="36" r="7" fill="#8a6fa8"/><circle cx="20" cy="38" r="7" fill="#8a6fa8"/><circle cx="40" cy="38" r="7" fill="#8a6fa8"/><path d="M30 18 v-6" stroke="#7e9478" stroke-width="4"/>`);
    if (kind === 'strawberry') return box(`<path d="M30 20 q16 0 16 14 q0 14 -16 20 q-16 -6 -16 -20 q0 -14 16 -14z" fill="#d96b6b"/><path d="M22 18 h16 l-8 6z" fill="#7e9478"/>`);
    if (kind === 'cherry') return box(`<circle cx="22" cy="40" r="9" fill="#c85a5a"/><circle cx="40" cy="42" r="9" fill="#c85a5a"/><path d="M22 31 q4 -14 16 -16 M40 33 q-4 -12 -2 -18" stroke="#7e9478" stroke-width="3" fill="none"/>`);
    if (kind === 'lemon') return box(`<ellipse cx="30" cy="34" rx="17" ry="13" fill="#f0d36a"/><path d="M13 34 h-4 M47 34 h4" stroke="#d9b93f" stroke-width="3"/>`);
    return box(`<circle cx="30" cy="34" r="16" fill="#7eae6a"/><circle cx="30" cy="34" r="11" fill="#d96b6b"/>`);
  }
  function memoryPool() {
    const kinds = ['key', 'vase', 'pan', 'toy', 'mirror', 'plate', 'cup', 'star'];
    const colors = ['#c9a86a', '#cfdae2', '#8d9694', '#e6cdc9', '#cfdae2', '#e0a86a', '#9fb59c', '#e0b45c'];
    const out = kinds.map((k, i) => ({ id: 'a' + i, svg: albumIcon(k, colors[i]) }));
    ['sofa', 'table', 'chair', 'lamp', 'rug', 'plant', 'picture', 'shelf'].forEach((k, i) => out.push({ id: 'f' + i, svg: furn(k) }));
    ['apple', 'banana', 'orange', 'grapes', 'strawberry', 'cherry', 'lemon', 'melon'].forEach((k, i) => out.push({ id: 'r' + i, svg: fruit(k) }));
    return out;
  }
  /* ---------------- غرفة فاضية + أوضاع الأثاث ---------------- */
  function tidyRoom() {
    return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      ${wall({ style: { type: 'stripes', color: '#dbe5d6', accent: '#c3d3bd' } })}
      ${floor({ style: { type: 'planks', color: '#c9a071', accent: '#a97c50' } })}
      <g><rect x="36" y="42" width="112" height="92" fill="#cfe3ee"/>
        <rect x="36" y="42" width="112" height="92" fill="none" stroke="#f7f3ec" stroke-width="8"/>
        <line x1="92" y1="42" x2="92" y2="134" stroke="#f7f3ec" stroke-width="6"/>
        <line x1="36" y1="88" x2="148" y2="88" stroke="#f7f3ec" stroke-width="6"/>
        <rect x="28" y="132" width="128" height="9" rx="4" fill="#e6dac6"/></g>
    </svg>`;
  }
  function furn(kind) {
    const box = inner => `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
    if (kind === 'sofa') return box(`<rect x="6" y="22" width="48" height="20" rx="6" fill="#8ea3a8"/><rect x="10" y="14" width="40" height="14" rx="5" fill="#a8bcbf"/><rect x="2" y="26" width="8" height="16" rx="4" fill="#7b8f94"/><rect x="50" y="26" width="8" height="16" rx="4" fill="#7b8f94"/><rect x="12" y="40" width="6" height="8" rx="2" fill="#8b6f4e"/><rect x="42" y="40" width="6" height="8" rx="2" fill="#8b6f4e"/>`);
    if (kind === 'table') return box(`<rect x="6" y="20" width="48" height="8" rx="3" fill="#c9a071"/><rect x="12" y="28" width="6" height="22" rx="2" fill="#a97c50"/><rect x="42" y="28" width="6" height="22" rx="2" fill="#a97c50"/>`);
    if (kind === 'chair') return box(`<rect x="16" y="10" width="28" height="24" rx="4" fill="#b98a5e"/><rect x="14" y="32" width="32" height="8" rx="3" fill="#c9a071"/><rect x="16" y="40" width="6" height="12" rx="2" fill="#a97c50"/><rect x="38" y="40" width="6" height="12" rx="2" fill="#a97c50"/>`);
    if (kind === 'lamp') return box(`<line x1="30" y1="4" x2="30" y2="18" stroke="#8b7a5e" stroke-width="3"/><path d="M16 18 h28 l-5 16 h-18z" fill="#f2d98a"/><circle cx="30" cy="40" r="5" fill="#f7ecc2"/><rect x="24" y="46" width="12" height="4" rx="2" fill="#8b7a5e"/>`);
    if (kind === 'rug') return box(`<ellipse cx="30" cy="32" rx="26" ry="14" fill="#e0c7a8" stroke="#c3a37f" stroke-width="3"/><ellipse cx="30" cy="32" rx="16" ry="8" fill="none" stroke="#c3a37f" stroke-width="2"/>`);
    if (kind === 'plant') return box(`<path d="M20 34 h20 l-4 20 h-12z" fill="#c98d6a"/><ellipse cx="22" cy="24" rx="10" ry="6" fill="#7e9478" transform="rotate(-24 22 24)"/><ellipse cx="38" cy="20" rx="10" ry="6" fill="#8fae86" transform="rotate(24 38 20)"/><ellipse cx="30" cy="14" rx="7" ry="10" fill="#9fc096"/>`);
    if (kind === 'picture') return box(`<rect x="10" y="10" width="40" height="32" rx="3" fill="#fdf8ee" stroke="#b98a5e" stroke-width="5"/><circle cx="22" cy="22" r="5" fill="#d9a05e"/><path d="M14 38 l12 -12 l9 8 l8 -6 l9 10z" fill="#9fb59c"/>`);
    if (kind === 'shelf') return box(`<rect x="8" y="12" width="44" height="36" rx="3" fill="#c9a071"/><rect x="12" y="18" width="36" height="4" fill="#a97c50"/><rect x="12" y="30" width="36" height="4" fill="#a97c50"/><rect x="16" y="12" width="5" height="6" fill="#8ea3a8"/><rect x="24" y="12" width="5" height="6" fill="#d9a8a8"/><rect x="34" y="24" width="5" height="6" fill="#9fb59c"/>`);
    return box(`<circle cx="30" cy="30" r="18" fill="#cfdae2"/>`);
  }
  /* ---------------- صور البازل (١٢ صورة مختلفة) ---------------- */
  const PIC_W = 400, PIC_H = 300;
  function pic(bg, inner) {
    return `<svg viewBox="0 0 ${PIC_W} ${PIC_H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${PIC_W}" height="${PIC_H}" fill="${bg}"/>${inner}</svg>`;
  }
  function puzzlePic(k) {
    const list = [
      () => pic('#cfe4ee', `<circle cx="316" cy="64" r="34" fill="#f6e7b8"/>
        <rect x="0" y="176" width="400" height="124" fill="#9dc3cf"/>
        <path d="M0 200 q60 -14 120 0 t120 0 t160 0 v100 H0z" fill="#87b2c0"/>
        <path d="M150 176 l0 -70 l64 70z" fill="#f7f3ec"/><path d="M150 176 h74 l-10 16 h-64z" fill="#c98d6a"/>
        <circle cx="96" cy="96" r="16" fill="#fdf8ee" opacity=".8"/><circle cx="126" cy="92" r="22" fill="#fdf8ee" opacity=".8"/>`),
      () => pic('#dbe5d6', `<rect x="0" y="220" width="400" height="80" fill="#b9cfa6"/>
        <rect x="120" y="130" width="150" height="94" fill="#f0e7d8"/><path d="M108 130 l87 -58 l87 58z" fill="#c9a48f"/>
        <rect x="176" y="170" width="38" height="54" fill="#9fb59c"/><rect x="140" y="150" width="26" height="26" fill="#cfe3ee"/>
        <rect x="224" y="150" width="26" height="26" fill="#cfe3ee"/>
        <rect x="316" y="196" width="14" height="44" fill="#8b6f4e"/><circle cx="323" cy="176" r="42" fill="#7e9478"/>
        <circle cx="300" cy="196" r="26" fill="#8fae86"/>`),
      () => pic('#efe0d2', `<ellipse cx="200" cy="196" rx="86" ry="56" fill="#c9b6a0"/>
        <circle cx="200" cy="126" r="58" fill="#c9b6a0"/>
        <path d="M158 88 l-8 -46 l40 26z" fill="#c9b6a0"/><path d="M242 88 l8 -46 l-40 26z" fill="#c9b6a0"/>
        <circle cx="180" cy="120" r="7" fill="#3c3a35"/><circle cx="220" cy="120" r="7" fill="#3c3a35"/>
        <path d="M200 138 l-10 8 h20z" fill="#d99a8f"/>
        <path d="M186 152 q14 10 28 0" stroke="#3c3a35" stroke-width="3" fill="none"/>
        <path d="M114 200 q-40 -10 -44 26" stroke="#c9b6a0" stroke-width="14" fill="none"/>`),
      () => pic('#e7eef2', `<rect x="0" y="210" width="400" height="90" fill="#c8d4d0"/>
        <rect x="70" y="150" width="260" height="58" rx="18" fill="#d9825f"/>
        <path d="M130 150 l30 -44 h90 l30 44z" fill="#e6b3a0"/>
        <rect x="150" y="116" width="48" height="32" fill="#cfe3ee"/><rect x="212" y="116" width="48" height="32" fill="#cfe3ee"/>
        <circle cx="130" cy="208" r="26" fill="#4d5654"/><circle cx="130" cy="208" r="10" fill="#d8d4c8"/>
        <circle cx="274" cy="208" r="26" fill="#4d5654"/><circle cx="274" cy="208" r="10" fill="#d8d4c8"/>`),
      () => pic('#f6e9e4', `<ellipse cx="200" cy="238" rx="120" ry="18" fill="#e8d8cf"/>
        <rect x="118" y="150" width="164" height="88" rx="8" fill="#e6c79a"/>
        <rect x="118" y="150" width="164" height="22" fill="#f2dfc2"/>
        <path d="M118 176 q20 14 40 0 t40 0 t40 0 t44 0 v-26 h-164z" fill="#e8a9a0"/>
        <circle cx="168" cy="138" r="10" fill="#d9825f"/><circle cx="200" cy="130" r="10" fill="#d9825f"/><circle cx="232" cy="138" r="10" fill="#d9825f"/>
        <rect x="196" y="100" width="6" height="30" fill="#f6e7b8"/>`),
      () => pic('#e6efe2', `<rect x="0" y="236" width="400" height="64" fill="#b9cfa6"/>
        <path d="M200 236 v-96" stroke="#5f7a58" stroke-width="8"/>
        <circle cx="200" cy="118" r="30" fill="#e0a8a8"/><circle cx="164" cy="150" r="24" fill="#e6b3a0"/>
        <circle cx="236" cy="150" r="24" fill="#d9b0c8"/>
        <path d="M200 190 q-46 -6 -58 -40" stroke="#5f7a58" stroke-width="6" fill="none"/>
        <path d="M200 206 q46 -6 58 -40" stroke="#5f7a58" stroke-width="6" fill="none"/>
        <ellipse cx="140" cy="150" rx="18" ry="10" fill="#7e9478" transform="rotate(-24 140 150)"/>`),
      () => pic('#cfe4ee', `<path d="M0 240 q100 -30 200 0 t200 0 v60 H0z" fill="#9dc3cf"/>
        <ellipse cx="190" cy="150" rx="96" ry="58" fill="#e0a86a"/>
        <path d="M286 150 l58 -34 v68z" fill="#d9a05e"/>
        <circle cx="150" cy="132" r="10" fill="#fdf8ee"/><circle cx="150" cy="132" r="4" fill="#3c3a35"/>
        <path d="M190 96 q22 -22 40 0" stroke="#c98d6a" stroke-width="6" fill="none"/>
        <circle cx="86" cy="90" r="12" fill="#fdf8ee" opacity=".7"/><circle cx="320" cy="70" r="8" fill="#fdf8ee" opacity=".7"/>`),
      () => pic('#f2efe4', `<circle cx="330" cy="70" r="40" fill="#f6e7b8"/>
        <path d="M60 170 q30 -34 60 0" stroke="#8b9a8f" stroke-width="6" fill="none"/>
        <path d="M150 130 q26 -30 52 0" stroke="#8b9a8f" stroke-width="6" fill="none"/>
        <path d="M240 190 q30 -34 60 0" stroke="#8b9a8f" stroke-width="6" fill="none"/>
        <path d="M0 240 q100 -24 200 0 t200 0 v60 H0z" fill="#b9cfa6"/>
        <rect x="180" y="196" width="12" height="54" fill="#8b6f4e"/>`),
      () => pic('#3f4a52', `<circle cx="150" cy="110" r="54" fill="#f6e7b8"/><circle cx="176" cy="94" r="48" fill="#3f4a52"/>
        <circle cx="290" cy="70" r="5" fill="#fdf8ee"/><circle cx="330" cy="120" r="4" fill="#fdf8ee"/>
        <circle cx="250" cy="140" r="6" fill="#fdf8ee"/><circle cx="90" cy="190" r="4" fill="#fdf8ee"/>
        <circle cx="330" cy="210" r="5" fill="#fdf8ee"/><circle cx="200" cy="220" r="4" fill="#fdf8ee"/>
        <path d="M0 260 q100 -26 200 0 t200 0 v40 H0z" fill="#4d5654"/>`),
      () => pic('#e7eef2', `<path d="M120 220 q40 -40 80 0" stroke="#b9c8c2" stroke-width="4" fill="none"/>
        <ellipse cx="200" cy="120" rx="70" ry="80" fill="#d9825f"/>
        <ellipse cx="200" cy="120" rx="30" ry="80" fill="#e6a08a"/>
        <rect x="188" y="198" width="24" height="16" rx="4" fill="#c98d6a"/>
        <path d="M120 220 q80 40 160 0" stroke="#b9c8c2" stroke-width="4" fill="none"/>
        <ellipse cx="200" cy="250" rx="56" ry="24" fill="#c9a071"/>`),
      () => pic('#f6e9e4', `<path d="M170 150 l30 120 l30 -120z" fill="#e6c79a"/>
        <circle cx="200" cy="120" r="52" fill="#e0a8a8"/>
        <circle cx="176" cy="86" r="34" fill="#f2dfc2"/><circle cx="226" cy="86" r="34" fill="#e6b3a0"/>
        <circle cx="200" cy="60" r="26" fill="#d9b0c8"/>
        <path d="M150 200 h100" stroke="#c98d6a" stroke-width="6"/>`),
      () => pic('#dbe5d6', `<rect x="0" y="228" width="400" height="72" fill="#b9cfa6"/>
        <rect x="0" y="252" width="400" height="10" fill="#8b9a8f"/>
        <rect x="60" y="150" width="240" height="76" rx="10" fill="#8ea3a8"/>
        <rect x="80" y="166" width="44" height="34" fill="#cfe3ee"/><rect x="140" y="166" width="44" height="34" fill="#cfe3ee"/>
        <rect x="200" y="166" width="44" height="34" fill="#cfe3ee"/>
        <rect x="300" y="176" width="60" height="50" rx="8" fill="#c98d6a"/>
        <circle cx="100" cy="230" r="16" fill="#4d5654"/><circle cx="170" cy="230" r="16" fill="#4d5654"/>
        <circle cx="240" cy="230" r="16" fill="#4d5654"/><circle cx="300" cy="230" r="16" fill="#4d5654"/>`),
    ];
    return list[((k % list.length) + list.length) % list.length]();
  }

  /* ---------------- المزرعة والأشخاص ---------------- */
  function animal(kind) {
    if (kind === 'sheep') return `<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="52" cy="48" rx="26" ry="19" fill="#e8e2d4" stroke="#cfc6b2" stroke-width="1.5"/>
      <circle cx="36" cy="36" r="9" fill="#efeade" stroke="#cfc6b2" stroke-width="1.2"/>
      <circle cx="48" cy="31" r="9" fill="#efeade" stroke="#cfc6b2" stroke-width="1.2"/>
      <circle cx="60" cy="31" r="9" fill="#efeade" stroke="#cfc6b2" stroke-width="1.2"/>
      <circle cx="70" cy="39" r="9" fill="#efeade" stroke="#cfc6b2" stroke-width="1.2"/>
      <circle cx="28" cy="42" r="10" fill="#4a443f"/>
      <circle cx="24" cy="40" r="2.2" fill="#fff"/>
      <ellipse cx="20" cy="47" rx="4" ry="3" fill="#c9a97e"/>
      <path d="M36 64 v13 M50 64 v13 M62 64 v13 M74 64 v13" stroke="#4a443f" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;
    if (kind === 'cow') return `<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="46" rx="32" ry="20" fill="#f4f1ea"/><ellipse cx="50" cy="52" rx="20" ry="12" fill="#e8e2d6"/>
      <circle cx="24" cy="32" r="14" fill="#f4f1ea"/><ellipse cx="18" cy="30" rx="5" ry="4" fill="#d9c3a5"/>
      <circle cx="22" cy="29" r="2.4" fill="#3c3a35"/><circle cx="30" cy="29" r="2.4" fill="#3c3a35"/>
      <ellipse cx="30" cy="40" rx="7" ry="5" fill="#e6c1bb"/>
      <rect x="34" y="60" width="6" height="16" rx="3" fill="#e8e2d6"/><rect x="60" y="60" width="6" height="16" rx="3" fill="#e8e2d6"/>
      <ellipse cx="62" cy="34" rx="10" ry="7" fill="#8d9694"/><ellipse cx="76" cy="40" rx="7" ry="5" fill="#8d9694"/></svg>`;
    return `<svg viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="52" rx="24" ry="20" fill="#f6f1e4"/><circle cx="34" cy="34" r="12" fill="#f6f1e4"/>
      <path d="M26 24 q6 -10 12 -2" stroke="#c98d6a" stroke-width="4" fill="none"/>
      <circle cx="31" cy="32" r="2.2" fill="#3c3a35"/><path d="M22 38 l-8 3 l8 3z" fill="#d9a05e"/>
      <path d="M46 74 l-6 8 M58 74 l6 8" stroke="#d9a05e" stroke-width="3"/>
      <ellipse cx="70" cy="46" rx="14" ry="10" fill="#fbf8f1" transform="rotate(-20 70 46)"/></svg>`;
  }

  function farmScene() {
    return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="300" fill="#dcebe4"/>
      <rect x="0" y="0" width="400" height="120" fill="#cfe4ee"/>
      <circle cx="330" cy="40" r="22" fill="#f6e7b8"/>
      <rect x="0" y="120" width="400" height="180" fill="#c7d9b8"/>
      <path d="M0 160 q100 -30 200 0 t200 0 v140 H0z" fill="#b9cfa6"/>
      <rect x="40" y="96" width="110" height="70" rx="4" fill="#c98d6a"/>
      <path d="M34 96 l61 -44 l61 44z" fill="#b5705a"/>
      <rect x="76" y="126" width="38" height="40" rx="3" fill="#f4efe6"/>
      <rect x="40" y="166" width="110" height="8" fill="#a86a4f"/>
      ${rep(6, i => `<rect x="${i * 70 + 6}" y="200" width="8" height="40" fill="#d9c3a5"/>`)}
      <rect x="0" y="196" width="400" height="8" fill="#d9c3a5"/>
    </svg>`;
  }

  function person(color, kind) {
    const hat = kind === 'hijab'
      ? `<path d="M-13 -2 q13 -18 26 0 q4 22 -13 22 q-17 0 -13 -22z" fill="${color}"/>`
      : `<path d="M-12 -4 q12 -14 24 0 q-12 -6 -24 0z" fill="${color}"/>`;
    return `<svg viewBox="0 0 80 90" xmlns="http://www.w3.org/2000/svg">
      <circle cx="40" cy="34" r="18" fill="#e8c9a8"/>${hat}
      <circle cx="34" cy="34" r="2.4" fill="#3c3a35"/><circle cx="46" cy="34" r="2.4" fill="#3c3a35"/>
      <path d="M35 42 q5 4 10 0" stroke="#3c3a35" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M22 56 q18 -8 36 0 l6 32 h-48z" fill="${color}"/></svg>`;
  }

  return { scene, house, trophy, shade, ingredient, dishPlate, starIcon, albumIcon, messyRoom, family, spotIcon, diffScene, farmScene, animal, person, ceiling, puzzlePic, tidyRoom, furn, memoryPool, shopScene };
})();
