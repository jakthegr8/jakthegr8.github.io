// Builds index.html: the whole page, with its isometric drawings and the experience map.
// The page is edited here, not in index.html. Run:  node scripts/build-page.mjs && node scripts/stamp-assets.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const ROOT = new URL("../", import.meta.url), A = "img/", IMG = A + "arun-cutout.png";
// ---- isometric engine, light palette ----
const COS = Math.cos(Math.PI / 6), n1 = n => (+n.toFixed(1)).toString();
const iso = (x, y, z = 0) => [(x - y) * COS, (x + y) / 2 - z];
const pts = a => a.map(p => n1(p[0]) + "," + n1(p[1])).join(" ");
const FACES = { w: ["#ffffff", "#e2e2dc", "#c9c9c2", "#0d0d0c"], g: ["#d6d6d0", "#b8b8b1", "#9f9f98", "#0d0d0c"], b: ["#5c73ff", "#1f3bff", "#1730cc", "#0a1470"],
  k: ["#3a3a36", "#1f1f1d", "#0d0d0c", "#000"], l: ["#dfe4ff", "#b9c2ff", "#9aa7ff", "#1429c4"], p: ["#ffffff", "#ecece7", "#dcdcd6", "#0d0d0c"] };
const BLUE = "#1f3bff", INK = "#0d0d0c";
const quad = (a, fill, edge) => `<polygon points="${pts(a)}" fill="${fill}" stroke="${edge}" stroke-width="1.1" stroke-linejoin="round"/>`;
function box(x, y, z, w, d, h, c = "w") { const [t, l, r, e] = FACES[c], X = x + w, Y = y + d, Z = z + h;
  return quad([iso(x, Y, z), iso(X, Y, z), iso(X, Y, Z), iso(x, Y, Z)], l, e) + quad([iso(X, Y, z), iso(X, y, z), iso(X, y, Z), iso(X, Y, Z)], r, e) + quad([iso(x, y, Z), iso(X, y, Z), iso(X, Y, Z), iso(x, Y, Z)], t, e); }
const place = (m, x, y, z, s) => { const p = iso(x, y, z); return `<g transform="matrix(${m},${n1(p[0])},${n1(p[1])})">${s}</g>`; };
const c3 = COS.toFixed(3);
const onFace = (x, y, z, s) => place(`${c3},.5,0,1`, x, y, z, s), onTop = (x, y, z, s) => place(`${c3},.5,-${c3},.5`, x, y, z, s), at = (x, y, z, s) => place("1,0,0,1", x, y, z, s);
const check = (x, y, c, k = 1) => `<path transform="translate(${x} ${y}) rotate(-45) scale(${k})" d="M-14 0l10 11 20-24" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const orb = r => `<g class="bob"><circle r="${r * 1.6}" fill="${BLUE}" opacity=".28" style="filter: blur(${Math.max(4, r / 2.5 | 0)}px)"/><circle r="${r}" fill="#5c73ff" stroke="#0a1470" stroke-width="1.1"/><circle cx="${-r * .3}" cy="${-r * .32}" r="${r * .36}" fill="#fff"/></g>`;
const person = (x, y, z, k = 1) => at(x, y, z, `<g transform="scale(${k})" stroke="${INK}" stroke-width="1.2"><path d="M-13 0V-26a13 13 0 0 1 26 0V0a13 6.5 0 0 1-26 0Z" fill="#d6d6d0"/><circle cy="-51" r="11" fill="#fff"/></g>`);
const line = (x, y, w, c, k = 6) => `<path d="M${x} ${y}h${w}" stroke="${c}" stroke-width="${k}"/>`;
const closeTags = s => s.replace(/<(\w+)((?:[^<>"]|"[^"]*")*?)\/>/g, "<$1$2></$1>");
const svg = (vb, label, body, style) => closeTags(`<svg viewBox="${vb}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} style="${style}">${body}</svg>`);
const shadow = (r, on, dy) => `<polygon transform="translate(0,${dy})" points="${pts([iso(-r, -r), iso(r, -r), iso(r, r), iso(-r, r)])}" fill="${on ? BLUE : INK}" opacity="${on ? .3 : .12}" style="filter: blur(${r > 60 ? 14 : 9}px)"/>`;

// ---- the five Xiya platforms ----
const pad = box(-64, -64, 0, 128, 128, 12, "p") + onTop(-64, -64, 12, `<rect x="9" y="9" width="110" height="110" fill="none" stroke="${BLUE}" stroke-width="1.4" opacity=".4"/>`);
const scenes = [
  box(-38, -12, 12, 76, 7, 60, "k") + onFace(-38, -5, 72, `<rect x="5" y="5" width="66" height="50" fill="#eef0ff"/><circle cx="38" cy="24" r="9" fill="${BLUE}"/><path d="M20 55a18 18 0 0 1 36 0Z" fill="${BLUE}"/>`) + box(-38, 4, 12, 76, 40, 5, "g")
    + at(34, -12, 104, `<g class="bob"><path d="M-24 -30h48a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6h-34l-9 9v-9h-5a6 6 0 0 1-6-6v-16a6 6 0 0 1 6-6Z" fill="#fff" stroke="${INK}" stroke-width="1.2"/>` + [0, 1, 2].map(i => `<circle cx="${-13 + i * 13}" cy="-16" r="3.4" fill="${BLUE}"/>`).join("") + "</g>"),
  box(-46, -8, 12, 14, 16, 70, "g") + onFace(-32, 0, 82, `<rect width="64" height="70" fill="${BLUE}" opacity=".1"/><rect y="30" width="64" height="4" fill="${BLUE}"/>`) + box(32, -8, 12, 14, 16, 70, "g") + box(-46, -8, 82, 92, 16, 12, "w")
    + onFace(-13, 12, 60, `<rect width="30" height="30" fill="${BLUE}" stroke="#0a1470"/><path d="M7 15l6 7 11-14" stroke="#fff" stroke-width="4" fill="none"/>`),
  box(-44, -44, 12, 88, 88, 20, "b") + box(-24, -24, 32, 48, 48, 8, "l") + at(0, 0, 40, [0, 1.2].map(d => `<ellipse class="ring" rx="46" ry="26.6" fill="none" stroke="#ffffff" stroke-width="2" style="animation-delay: ${d}s"/>`).join("")) + at(0, 0, 88, orb(18)),
  box(-46, -34, 12, 22, 22, 30, "w") + box(-14, -34, 12, 22, 22, 52, "w") + box(18, -34, 12, 22, 22, 80, "b") + box(-46, 6, 12, 88, 42, 4, "w")
    + onTop(-46, 6, 16, [52, 40, 58].map((w, i) => `<path d="M8 ${9 + i * 12}h${w}" stroke="${INK}" stroke-width="3"/><rect x="72" y="${5 + i * 12}" width="8" height="8" fill="${BLUE}"/>`).join("")),
  person(-26, -30, 12) + person(26, -30, 12) + box(-40, -6, 12, 80, 42, 20, "w") + onTop(0, 15, 32, check(0, 0, BLUE)),
];
const cx = [130, 365, 600, 835, 1070], cy = cx.map((_, i) => 150 + (i % 2) * 235 * Math.tan(Math.PI / 6));
const road = cx.map((x, i) => x + "," + n1(cy[i])).join(" ");
let grid = ""; for (let i = -15; i <= 15; i++) grid += `M${pts([iso(i * 68, -950), iso(i * 68, 950)])}M${pts([iso(-950, i * 68), iso(950, i * 68)])}`;
const path5 = svg("0 0 1200 400", "Five linked platforms: a candidate joins on a laptop, a gate runs integrity checks, Xiya interviews by voice, a rubric is scored, and two people decide.",
  `<g class="fade"><path transform="translate(600,218)" d="${grid}" fill="none" stroke="${INK}" stroke-opacity=".09"/></g>
<polyline points="${road}" fill="none" stroke="#dcdcd6" stroke-width="26" stroke-linejoin="round"/>
<polyline class="flow" points="${road}" fill="none" stroke="${BLUE}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 12"/>
${[0, 2, 4, 1, 3].map(i => `<g transform="translate(${cx[i]},${n1(cy[i] - (i === 2 ? 10 : 0))})">${shadow(72, i === 2, i === 2 ? 34 : 24)}${pad}${scenes[i]}</g>`).join("")}`, "display: block; width: 100%; height: auto");

// ---- small glyphs ----
const mini = box(-50, -50, 0, 100, 100, 8, "p") + onTop(-50, -50, 8, `<rect x="7" y="7" width="86" height="86" fill="none" stroke="${BLUE}" stroke-width="1.2" opacity=".4"/>`);
const glyph = (body, w = 112) => svg("-96 -92 192 156", "", shadow(50, false, 16) + mini + body, `display: block; flex: none; width: ${w}px; height: auto; margin-left: -12px`);
const G = {
  story: box(-30, -22, 8, 60, 44, 6, "g") + box(-30, -22, 14, 60, 44, 6, "l") + box(-30, -22, 20, 60, 44, 6, "w") + onTop(-30, -22, 26, line(8, 10, 44, INK, 3) + line(8, 21, 36, INK, 3) + line(8, 32, 22, BLUE, 3)),
  cite: box(-32, -24, 8, 64, 48, 5, "w") + onTop(-32, -24, 13, line(8, 10, 40, INK, 3) + `<rect x="6" y="17" width="52" height="10" fill="#ffd02e"/>` + line(8, 22, 48, INK, 3) + line(8, 34, 30, INK, 3)) + box(12, 4, 13, 14, 14, 14, "b"),
  terminal: box(-28, -9, 8, 56, 5, 44, "k") + onFace(-28, -4, 52, `<rect x="4" y="4" width="48" height="36" fill="#1f1f1d"/>` + line(9, 13, 8, "#5c73ff", 3) + line(21, 13, 22, "#fff", 3) + line(9, 22, 30, "#fff", 3) + line(9, 31, 16, "#ffd02e", 3)) + box(-28, 3, 8, 56, 30, 4, "g"),
};

// ---- experience map: country slabs, a building per company, a route from the first to the last ----
const STEP = 3, STEPS = 8, LOOP = STEP * STEPS, SLAB = 10, D2R = Math.PI / 180;
const lit = i => `class="lit${i === STEPS - 1 ? " lit-end" : ""}" style="animation-delay: ${i * STEP}s"`;
const fromScreen = (sx, sy) => [(sx / COS + 2 * sy) / 2, (2 * sy - sx / COS) / 2];
// at: the lon/lat that sits on `pos` (screen x,y from the centre); k: units per degree. Sizes and places are schematic, not to scale.
const LANDS = {
  us: { name: "United States", at: [-97, 38.5], k: 6, pos: [-425, -160], lab: [-425, -92], pts: [[-124.7, 48.4], [-124.2, 43], [-124.2, 40.4], [-122.4, 37.2], [-120.6, 34.5], [-117.2, 32.6], [-114.7, 32.5], [-111, 31.3], [-108.2, 31.8], [-106.5, 31.8], [-104.5, 29.6], [-103, 29], [-101.4, 29.8], [-99.5, 27.5], [-97.3, 25.9], [-97.2, 27.8], [-94.8, 29.3], [-91.5, 29.3], [-89.5, 29.2], [-88.9, 30.3], [-85.5, 29.8], [-83.5, 29.9], [-82.8, 27.9], [-81.8, 26], [-81, 25.2], [-80.2, 25.8], [-80.4, 27.8], [-81.3, 30.5], [-80.9, 32], [-78.5, 33.9], [-75.6, 35.3], [-76, 37], [-74.9, 38.9], [-74, 40.6], [-71.9, 41.3], [-70, 41.7], [-70.8, 42.9], [-68.9, 44.3], [-67, 44.8], [-67.8, 47.1], [-69.2, 47.4], [-71.5, 45], [-74.7, 45], [-76.5, 43.6], [-79, 43.3], [-82.5, 41.7], [-82.4, 43.1], [-84.5, 46.5], [-88.4, 48.3], [-95.2, 49], [-123.3, 49]] },
  spain: { name: "Spain", at: [-3.5, 40], k: 14, pos: [-170, -200], lab: [-170, -146], pts: [[-9.2, 43.2], [-7.9, 43.8], [-5.8, 43.6], [-3.8, 43.5], [-1.8, 43.4], [0.7, 42.7], [3.2, 42.4], [3.2, 41.9], [2.2, 41.3], [0.9, 41], [0.3, 40], [-0.3, 39.4], [0.2, 38.8], [-0.6, 38], [-0.7, 37.6], [-1.9, 36.9], [-2.2, 36.7], [-4.4, 36.7], [-5.6, 36], [-6.4, 36.8], [-7.4, 37.2], [-7.4, 38.2], [-7, 38.9], [-7.3, 39.6], [-6.9, 40.2], [-6.8, 41], [-6.2, 41.6], [-6.6, 41.9], [-8.2, 42], [-8.9, 41.9], [-8.9, 42.6]] },
  uae: { name: "UAE", at: [54.2, 24.3], k: 30, pos: [-345, 80], lab: [-345, 138], pts: [[51.6, 24.1], [53, 24.2], [54.4, 24.5], [55.3, 25.3], [56, 25.9], [56.1, 26.1], [56.3, 25.6], [56.4, 24.9], [56.1, 24.7], [55.8, 24.2], [55.2, 22.7], [52.6, 22.9]] },
  india: { name: "India", at: [80, 21.5], k: 19, pos: [55, 28], lab: [-120, 188], pts: [[68.2, 23.7], [69, 22.3], [70.4, 20.8], [72.6, 21.2], [72.8, 19], [73.8, 15.5], [74.9, 12.8], [76.3, 9.5], [77.5, 8.1], [78.2, 8.9], [79.3, 10.3], [79.9, 12], [80.3, 13.3], [80.2, 15.5], [82.3, 16.7], [84.9, 19.2], [86.9, 20.9], [88.2, 21.7], [89, 26.3], [92, 26], [93.5, 24], [94.6, 25.5], [97, 27.8], [95, 29.2], [92, 27.8], [89, 27.3], [88.2, 26.6], [85, 26.7], [80.3, 28.7], [81, 30.2], [78.9, 31.2], [78.8, 34.5], [77, 35.5], [74, 34.7], [73.9, 32.8], [74.6, 31], [73, 29.5], [70.3, 28], [69.6, 26.6], [70.9, 24.4]] },
  china: { name: "China", at: [104, 36], k: 5.6, pos: [425, -165], lab: [425, -82], pts: [[73.6, 39.4], [78.7, 31.5], [81.5, 30.2], [86, 28], [88.9, 27.4], [92, 27.8], [97.3, 28.2], [98.6, 25], [97.6, 24], [99.2, 22], [101.5, 21.3], [102.1, 22.5], [105.3, 23.2], [106.7, 22], [108, 21.6], [110.3, 20.4], [111, 21.5], [113.5, 22.2], [116.7, 23.3], [118.6, 24.7], [119.9, 26.5], [121.6, 28.5], [121.9, 30.9], [120.8, 32.6], [119.3, 35], [120.3, 36.1], [122.5, 37], [120.8, 37.8], [118.9, 37.4], [117.7, 38.8], [119.5, 39.9], [121.2, 40.9], [121.5, 39], [124.2, 39.9], [126, 41.5], [128.3, 41.6], [130.6, 42.5], [131.2, 44.9], [134.8, 48.3], [130.5, 48.9], [127.5, 49.8], [125.9, 52.9], [123.6, 53.5], [120.9, 52.6], [120, 50], [116.7, 49.8], [115.6, 47.9], [119.8, 46.7], [117, 46.4], [111.9, 45.1], [111.4, 43.6], [104.5, 41.8], [97.2, 42.8], [96.3, 44], [91, 45.2], [90.9, 47], [87.8, 49.2], [85.6, 48], [82.6, 47.2], [80.2, 45], [80.2, 42.2], [73.8, 40]] },
  singapore: { name: "Singapore", at: [103.82, 1.35], k: 300, pos: [440, 205], lab: [440, 252], pts: [[103.6, 1.27], [103.68, 1.4], [103.75, 1.45], [103.9, 1.43], [104.03, 1.36], [103.97, 1.3], [103.87, 1.27], [103.75, 1.22]] },
};
const geo = (L, lon, lat) => { const [wx, wy] = fromScreen(...L.pos), q = L.k / (2 * COS), e = (lon - L.at[0]) * Math.cos(L.at[1] * D2R) * q, s = -(lat - L.at[1]) * q; return [wx + e + s, wy + s - e]; };
const hub = k => geo(LANDS[k], ...LANDS[k].at);
function slab(L) {
  const P = L.pts.map(p => geo(L, ...p)), top = pts(P.map(p => iso(...p, SLAB))); let area = 0, walls = "";
  P.forEach((p, i) => { const q = P[(i + 1) % P.length]; area += p[0] * q[1] - q[0] * p[1]; });
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], s = Math.sign(area), nx = (q[1] - p[1]) * s, ny = -(q[0] - p[0]) * s;
    if (nx + ny > 0) walls += `<polygon points="${pts([iso(...p, 0), iso(...q, 0), iso(...q, SLAB), iso(...p, SLAB)])}" fill="${ny > nx ? "#dadad3" : "#c2c2ba"}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`; });
  return { top, art: `<polygon points="${pts(P.map(p => iso(...p, 0)))}" transform="translate(7,12)" fill="${INK}" opacity=".09"/>${walls}<polygon points="${top}" fill="#ffffff" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>` };
}
const wins = (w, h, cols, rows, fill) => { let s = ""; const gw = w / cols, gh = h / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += `<rect x="${n1(i * gw + gw * .26)}" y="${n1(j * gh + gh * .26)}" width="${n1(gw * .48)}" height="${n1(gh * .48)}" fill="${fill}"/>`; return s; };
const onSide = (x, y, z, s) => place(`${c3},-.5,0,1`, x, y, z, s);
const tower = (cx, cy, w, d, h, c, rows) => { const x = cx - w / 2, y = cy - d / 2, glass = c === "b" ? "#ffffff" : c === "k" ? "#ffd02e" : "#3a3a36";
  return box(x, y, SLAB, w, d, h, c) + onFace(x, y + d, SLAB + h, wins(w, h, 2, rows, glass)) + onSide(x + w, y + d, SLAB + h, wins(d, h, 2, rows, glass)); };
const roof = (cx, cy, w, d, h, i) => `<polygon ${lit(i)} points="${pts([iso(cx - w / 2, cy - d / 2, SLAB + h), iso(cx + w / 2, cy - d / 2, SLAB + h), iso(cx + w / 2, cy + d / 2, SLAB + h), iso(cx - w / 2, cy + d / 2, SLAB + h)])}" fill="${BLUE}" stroke="#0a1470" stroke-width="1.1"/>`;
const glow = (cx, cy, r, i) => `<polygon ${lit(i)} points="${pts([iso(cx - r, cy - r, SLAB), iso(cx + r, cy - r, SLAB), iso(cx + r, cy + r, SLAB), iso(cx - r, cy + r, SLAB)])}" fill="${BLUE}" fill-opacity=".22" stroke="${BLUE}" stroke-width="1.5"/>`;
const TXT = `font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12" font-weight="600"`;
// A number badge that is always there; the company name opens beside it only while its step is lit.
// `left` opens the name on the left, where the right side would cover a neighbour's badge.
const tag = (num, name, steps, left) => { const w1 = num.length * 7 + 12, w2 = name.length * 7 + 16, nx = left ? -w1 / 2 - w2 : w1 / 2;
  return `<path d="M0 0V14" stroke="${INK}" stroke-width="1"/><rect x="${-w1 / 2}" y="-20" width="${w1}" height="20" fill="${INK}"/><text x="0" y="-6" text-anchor="middle" fill="#ffffff" ${TXT}>${num}</text>`
    + steps.map(i => `<g ${lit(i)}><rect x="${-w1 / 2}" y="-20" width="${w1}" height="20" fill="${BLUE}"/><text x="0" y="-6" text-anchor="middle" fill="#ffffff" ${TXT}>${num}</text><rect x="${nx}" y="-20" width="${w2}" height="20" fill="#ffffff" stroke="${BLUE}" stroke-width="1.5"/><text x="${nx + 8}" y="-6" fill="${INK}" ${TXT}>${name}</text></g>`).join(""); };
const STOPS = [
  { n: "01", name: "Lister · mobile-worx", land: "india", ll: [80.2, 13], steps: [0], b: [18, 18, 20, "w", 2] },
  { n: "02", name: "Wipro", land: "india", ll: [78.6, 18.2], steps: [1], b: [18, 18, 32, "w", 3] },
  { n: "03", name: "Accenture", land: "india", ll: [74, 19.6], steps: [2], b: [20, 20, 44, "w", 4] },
  { n: "04", name: "Francium", left: true, land: "india", ll: [77.4, 27.4], steps: [3], b: [20, 20, 28, "l", 2] },
  { n: "05–06", name: "Watermark Insights", land: "us", ll: [-98, 38.6], steps: [4, 5], b: [24, 20, 46, "w", 4] },
  { n: "07", name: "Independent", left: true, land: "india", ll: [76.8, 13], steps: [6], b: [16, 16, 14, "k", 1] },
  { n: "08", name: "Tulifo", land: "india", ll: [80, 22.4], steps: [7], b: [22, 22, 62, "b", 5] },
].map(s => { const [x, y] = geo(LANDS[s.land], ...s.ll); return { ...s, x, y, door: [x + 3, y + s.b[1] / 2 + 10] }; });
const stopOf = STOPS.flatMap((s, k) => s.steps.map(() => k)); // step index -> stop index
const doorPt = k => iso(...STOPS[k].door, SLAB), hubPt = k => iso(...hub(k), SLAB);
const routePts = STOPS.map((_, k) => doorPt(k)), seg = routePts.slice(1).map((p, k) => Math.hypot(p[0] - routePts[k][0], p[1] - routePts[k][1]));
const total = seg.reduce((a, b) => a + b, 0), along = routePts.map((_, k) => n1(seg.slice(0, k).reduce((a, b) => a + b, 0) / total * 100));
// The orb reaches stop i when step i starts, waits 60% of the step, then moves on.
const frames = prop => stopOf.map((k, i) => `${n1(i * 100 / STEPS)}%, ${n1((i + .6) * 100 / STEPS)}% { ${prop(along[k])} }`).join(" ") + ` 100% { ${prop(100)} }`;
const routeD = "M" + routePts.map(p => n1(p[0]) + " " + n1(p[1])).join("L");
const spoke = (a, b, i) => `<path ${lit(i)} d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}" fill="none" stroke="${BLUE}" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 7"/>`;
const VISITS = [[3, "uae", "Francium · 2018–21"], [3, "singapore", "Francium · 2018–21"], [3, "spain", "Francium · 2018–21"], [4, "china", "Watermark team"], [5, "china", "Watermark team"], [6, "uae", "M2, Dubai · 2025–26"], [6, "singapore", "Startups · 2025–26"], [6, "us", "Startups · 2025–26"]];
const slabs = Object.fromEntries(Object.keys(LANDS).map(k => [k, slab(LANDS[k])]));
const landArt = Object.keys(LANDS).map(k => slabs[k].art + VISITS.filter(v => v[1] === k).map(v => `<polygon ${lit(v[0])} points="${slabs[k].top}" fill="${BLUE}" fill-opacity=".16" stroke="${BLUE}" stroke-width="1.6" stroke-linejoin="round"/>`).join("")).join("");
const pins = ["spain", "uae", "singapore", "china"].map(k => { const [x, y] = hub(k); return box(x - 5, y - 5, SLAB, 10, 10, 12, "g") + VISITS.filter(v => v[1] === k).map(v => `<g ${lit(v[0])}>${box(x - 5, y - 5, SLAB, 10, 10, 12, "b")}</g>`).join(""); }).join("");
const landNames = Object.values(LANDS).map(L => `<text x="${L.lab[0]}" y="${L.lab[1]}" text-anchor="middle" fill="${INK}" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="2">${L.name.toUpperCase()}</text>`).join("")
  // a country with no building always says why it is on the map; a lit visit covers that line while its step plays
  + ["spain", "uae", "singapore", "china"].map(k => `<text x="${LANDS[k].lab[0]}" y="${LANDS[k].lab[1] + 17}" text-anchor="middle" fill="#5f5f59" ${TXT}>${[...new Set(VISITS.filter(v => v[1] === k).map(v => v[2].split(" · ")[0]))].join(" · ")}</text>`).join("")
  + VISITS.map(([i, k, t]) => `<g ${lit(i)}><rect x="${LANDS[k].lab[0] - 80}" y="${LANDS[k].lab[1] + 5}" width="160" height="17" fill="#f3f3ee"/><text x="${LANDS[k].lab[0]}" y="${LANDS[k].lab[1] + 17}" text-anchor="middle" fill="${BLUE}" ${TXT}>${t}</text></g>`).join("");
const spokes = VISITS.map(([i, k]) => spoke(doorPt(stopOf[i]), k === "us" ? doorPt(4) : hubPt(k), i)).join("");
const buildings = STOPS.map((s, k) => ({ k, s })).sort((a, b) => a.s.x + a.s.y - b.s.x - b.s.y).map(({ s }) => { const [w, d, h, c, rows] = s.b;
  return s.steps.map(i => glow(s.x, s.y, Math.max(w, d) / 2 + 9, i)).join("") + tower(s.x, s.y, w, d, h, c, rows) + (c === "b" ? "" : s.steps.map(i => roof(s.x, s.y, w, d, h, i)).join(""))
    + (s.n === "08" ? at(s.x, s.y, SLAB + h + 16, orb(9)) : "") + (s.n === "07" ? person(s.x + 16, s.y + 4, SLAB, .5) : ""); }).join("");
const tags = STOPS.map(s => at(s.x, s.y, SLAB + s.b[2] + (s.n === "08" ? 46 : 14), tag(s.n, s.name, s.steps, s.left))).join("");
const expMap = svg("-600 -292 1200 584", "A map of six countries drawn as raised islands. A building stands for each company, numbered 01 to 08, and a dotted route runs from the first company in Chennai in 2008 to Tulifo in 2026.",
  `<g class="fade"><path d="${grid}" fill="none" stroke="${INK}" stroke-opacity=".1"/></g>${landArt}
<path d="${routeD}" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 7"/>
<path class="trail" d="${routeD}" pathLength="100" fill="none" stroke="${BLUE}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100" stroke-dashoffset="0"/>
${spokes}${pins}${buildings}${landNames}${tags}
<text x="-592" y="270" fill="#5f5f59" ${TXT}>Route 2008 → 2026 · countries not to scale</text>
<g class="trav" style="offset-path: path('${routeD}'); offset-rotate: 0deg; offset-distance: 100%"><circle r="14" fill="${BLUE}" opacity=".25"/><circle r="6.5" fill="${BLUE}" stroke="#ffffff" stroke-width="2.5"/></g>`, "display: block; width: 100%; height: auto");

// ---- anu's agent team: people at both ends, agents on the three platforms between ----
const bot = (x, y, z, k = 1) => at(x, y, z, `<g transform="scale(${k})" stroke="#0a1470" stroke-width="1.2"><path d="M0 -62V-71" fill="none"/><circle cy="-73" r="3" fill="#ffffff"/><path d="M-13 0V-26a13 13 0 0 1 26 0V0a13 6.5 0 0 1-26 0Z" fill="${BLUE}"/><circle cy="-51" r="11" fill="#ffffff"/><circle cx="-4" cy="-52" r="1.9" fill="#0a1470" stroke="none"/><circle cx="4" cy="-52" r="1.9" fill="#0a1470" stroke="none"/></g>`);
const teamScenes = [
  box(-36, -22, 12, 62, 6, 58, "w") + onFace(-36, -16, 70, `<rect x="5" y="5" width="52" height="42" fill="#eef0ff"/><path d="M14 40V25l12-9 12 9v15Z" fill="none" stroke="${BLUE}" stroke-width="2.5" stroke-linejoin="round"/><rect x="36" y="27" width="20" height="20" fill="${BLUE}"/><path d="M40.5 37l4.5 5 8-10" fill="none" stroke="#ffffff" stroke-width="3"/>`) + person(30, 28, 12, .9),
  box(-22, -22, 12, 44, 44, 9, "l") + bot(0, 0, 21, 1.08),
  bot(-27, -26, 12) + bot(27, -26, 12) + box(-48, 0, 12, 96, 30, 16, "w") + [-38, 8].map(x => box(x, 8, 28, 30, 5, 22, "k") + onFace(x, 13, 50, `<rect x="3" y="3" width="24" height="16" fill="#1f1f1d"/>` + line(6, 8, 10, "#5c73ff", 2.5) + line(6, 14, 16, "#ffffff", 2.5))).join(""),
  bot(-27, -24, 12) + bot(27, -24, 12) + box(-44, 6, 12, 34, 34, 14, "w") + onTop(-27, 23, 26, check(0, 0, BLUE, .55)) + box(10, 6, 12, 34, 34, 14, "w") + onTop(10, 6, 26, `<rect x="9" y="15" width="16" height="12" fill="${BLUE}"/><path d="M12 15v-4a5 5 0 0 1 10 0v4" fill="none" stroke="${BLUE}" stroke-width="3"/>`),
  person(0, -30, 12) + box(-40, -6, 12, 80, 42, 20, "w") + onTop(0, 15, 32, check(0, 0, BLUE)),
];
const team5 = svg("0 0 1200 400", "Five linked platforms: you approve a design drawing, a tech lead agent, two senior developer agents at a desk, a QA agent and a security agent, and you again merging the pull request.",
  `<g class="fade"><path transform="translate(600,218)" d="${grid}" fill="none" stroke="${INK}" stroke-opacity=".09"/></g>
<polyline points="${road}" fill="none" stroke="#dcdcd6" stroke-width="26" stroke-linejoin="round"/>
<polyline class="flow" points="${road}" fill="none" stroke="${BLUE}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 12"/>
${[0, 2, 4, 1, 3].map(i => `<g transform="translate(${cx[i]},${n1(cy[i])})">${shadow(72, false, 24)}${pad}${teamScenes[i]}</g>`).join("")}`, "display: block; width: 100%; height: auto");

// ---- page ----
const MONO = "inherit", CODE = "'JetBrains Mono', ui-monospace, monospace", RULE = "rgba(11, 11, 10, 0.16)", MUT = "#5f5f59", BODY = "#2b2b28", TINT = "#f3f3ee", NIGHT = "#0b0b0a";
const wrap = "max-width: 1200px; margin: 0 auto; padding-left: clamp(20px, 4vw, 40px); padding-right: clamp(20px, 4vw, 40px); box-sizing: border-box";
const band = "padding-top: clamp(44px, 5.4vw, 72px); padding-bottom: clamp(44px, 5.4vw, 72px)";
const label = (t, c = MUT) => `<p style="margin: 0; font-family: ${MONO}; font-size: 12px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; color: ${c}">${t}</p>`;
const dot = `<span aria-hidden="true" style="display: inline-block; width: 9px; height: 9px; background: ${BLUE}; margin-right: 10px"></span>`;
const head = (tag, title, sub) => `<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 14px 48px"><div>${label(dot + tag, BLUE)}<h2 style="margin: 12px 0 0; font-size: clamp(34px, 4.4vw, 56px); line-height: 1.05; font-weight: 800; letter-spacing: -0.035em">${title}</h2></div>${sub ? `<p style="margin: 0; max-width: 25em; font-size: 18px; line-height: 1.45; color: ${MUT}">${sub}</p>` : ""}</div>`;
const KIND = { blue: `background: ${BLUE}; color: #ffffff; border: 2px solid ${BLUE}`, line: `border: 2px solid ${INK}; color: ${INK}`, white: `background: #ffffff; color: ${NIGHT}; border: 2px solid #ffffff`, ghost: `border: 2px solid #ffffff; color: #ffffff` };
const btn = (t, href, kind = "line") => `<a href="${href}" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 22px; box-sizing: border-box; font-size: 15px; font-weight: 600; text-decoration: none; ${KIND[kind]}">${t}</a>`;
const big = (n, t) => `<div style="flex: 1 1 150px"><div style="font-size: clamp(52px, 6.2vw, 84px); line-height: 0.95; font-weight: 800; letter-spacing: -0.04em; color: #ffffff">${n}</div><div style="margin-top: 10px; font-size: 15px; font-weight: 500; line-height: 1.4; color: #b4b4ad">${t}</div></div>`;
const result = (n, title, text, src) => `<div style="border-top: 4px solid ${INK}; padding-top: 18px"><div style="font-size: clamp(44px, 4.6vw, 62px); line-height: 1; font-weight: 800; letter-spacing: -0.04em; white-space: nowrap">${n}</div><h3 style="margin: 12px 0 0; font-size: 20px; line-height: 1.2; font-weight: 700; letter-spacing: -0.012em">${title}</h3><p style="margin: 6px 0 12px; font-size: 16px; line-height: 1.5; color: ${BODY}">${text}</p>${label(src, BLUE)}</div>`;
const DRAWN = { a11y: `<svg viewBox="0 0 24 24" width="62%" height="62%" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="1.6" fill="${INK}"></circle><path d="M5 9.5h14M12 9.5v5M12 14.5l-3.5 5.5M12 14.5l3.5 5.5"></path></g></svg>`, trophy: `<svg viewBox="0 0 24 24" width="62%" height="62%" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.5H5.5a2.6 2.6 0 0 0 2.7 4M16 5.5h2.5a2.6 2.6 0 0 1-2.7 4M12 13v4M8.5 19.5h7"></path></g></svg>` };
const mark = (slug, initials, size, mt = 0) => {
  const f = ["svg", "png"].map(e => `logo-${slug}.${e}`).find(n => existsSync(new URL(A + n, ROOT)));
  const inner = f ? `<img src="${A}${f}" alt="" loading="lazy" decoding="async" style="display: block; width: 100%; height: 100%; object-fit: contain">` : DRAWN[slug] || `<span style="font-size: ${Math.max(9, Math.round(size * 0.3))}px; font-weight: 800; letter-spacing: -0.02em; color: ${INK}">${initials}</span>`;
  return `<span aria-hidden="true" style="flex: none; display: flex; align-items: center; justify-content: center; width: ${size}px; height: ${size}px; margin-top: ${mt}px; box-sizing: border-box; padding: ${f ? Math.round(size * 0.12) : 0}px; background: #ffffff; border: 1px solid ${RULE}; overflow: hidden">${inner}</span>`;
};
const row = (t, r, m = "") => `<div style="flex: 1 1 auto; display: flex; align-items: center; gap: 12px; padding: 11px 0; border-top: 1px solid ${RULE}; font-size: 16px; font-weight: 500">${m}<span style="flex: 1 1 auto; min-width: 0">${t}</span><span style="flex: none; font-family: ${MONO}; font-size: 13px; font-weight: 400; line-height: 23px; color: ${MUT}">${r}</span></div>`;
const edu = (inst, prog, m = "") => `<div style="display: flex; align-items: center; gap: 14px; padding: 14px 0; border-top: 1px solid ${RULE}">${m}<div style="min-width: 0"><div style="font-size: 26px; line-height: 1.1; font-weight: 800; letter-spacing: -0.025em">${inst}</div><div style="margin-top: 4px; font-size: 16px; color: ${BODY}">${prog}</div></div></div>`;
const tour = (src, href, len, alt) => `<a href="${href}" aria-label="${alt}" style="position: relative; flex: 0 1 clamp(152px, 17vw, 248px); min-width: 0; display: block; border: 1px solid ${RULE}; background: ${TINT}; text-decoration: none"><img src="${A}${src}" alt="${alt}" width="352" height="198" loading="lazy" decoding="async" style="display: block; width: 100%; height: auto"><span style="position: absolute; left: 0; bottom: 0; padding: 3px 8px; background: ${NIGHT}; color: #ffffff; font-size: 12px; font-weight: 700; letter-spacing: 0.06em">▶ ${len}</span></a>`;
const work = (g, tag, title, text, links, media = "") => `<div style="background: #ffffff; border: 1px solid ${RULE}; padding: 12px 26px 22px; display: flex; flex-direction: column; gap: 6px"><div style="display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: clamp(98px, 9.7vw, 140px)">${glyph(G[g], 120)}${media}</div>${label(tag)}<h3 style="margin: 0; font-size: 22px; line-height: 1.2; font-weight: 700; letter-spacing: -0.015em">${title}</h3><p style="margin: 0; font-size: 16px; line-height: 1.5; color: ${BODY}">${text}</p><p style="margin: 4px 0 0; font-size: 14px; font-weight: 600; line-height: 2">${links.map(([t, u]) => `<a href="${u}" style="display: inline-block; margin-right: 18px">${t} ↗</a>`).join("")}</p></div>`;
const step = (n, t, on) => `<div style="border-top: ${on ? `3px solid ${BLUE}` : `1px solid ${RULE}`}; padding-top: ${on ? 8 : 10}px"><div style="font-size: 12px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: ${on ? BLUE : MUT}">${n}</div><div style="font-size: 15px; font-weight: 600; letter-spacing: -0.01em; color: ${on ? INK : MUT}">${t}</div></div>`;
const photo = (style, alt = "Portrait of Arun Kumar Jayakodi") => `<img src="${IMG}" alt="${alt}" style="${style}">`;
const isoGrid = svg("-260 -330 520 660", "", `<path d="${grid}" fill="none" stroke="#ffffff" stroke-opacity=".17" stroke-width="1.2"/>`, "position: absolute; left: 0; top: 0; width: 100%; height: 100%").replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
const LI = "https://www.linkedin.com/in/arunkumarjayakodi", GH = "https://github.com/jakthegr8", HF = "https://huggingface.co/Tulifo", MAIL = "mailto:iam.arunkumar.tech@gmail.com";
// schema.org data for search engines and AI agents; llms.txt and llms-full.txt carry the same profile as text
const SITE = "https://akj.is-a.dev/", cred = (name, url) => ({ "@type": "EducationalOccupationalCredential", name, ...(url && { url }) });
const LD = { "@context": "https://schema.org", "@type": "ProfilePage", url: SITE, mainEntity: { "@type": "Person", "@id": SITE + "#arun", name: "Arun Kumar Jayakodi", url: SITE, image: SITE + "img/arun.jpg",
  jobTitle: "Agentic AI Engineer, Co-Founder & CTO", description: "Agentic AI engineer, and co-founder and CTO of Tulifo, where he designed and built Xiya, a production voice AI agent that runs a full video interview while people make the final call. 18 years of software across six countries.",
  email: MAIL, address: { "@type": "PostalAddress", addressLocality: "Chennai", addressCountry: "IN" }, knowsLanguage: ["en", "ta"], worksFor: { "@type": "Organization", name: "Tulifo", url: "https://tulifo.com" },
  alumniOf: ["Indian Institute of Management Bangalore", "BITS Pilani", "Government College of Engineering, Bargur"].map(name => ({ "@type": "CollegeOrUniversity", name })),
  knowsAbout: ["Agentic AI", "Voice AI agents", "Model Context Protocol (MCP)", "LLM evaluation", "AI guardrails", "Retrieval", "LoRA fine-tuning", "Engineering management", "AWS", "TypeScript", "Python"],
  hasCredential: [cred("AWS Certified Solutions Architect – Professional"), cred("Oracle Agentic AI Certified Foundations Associate", "https://catalog-education.oracle.com/pls/certview/sharebadge?id=EBF4FBB1135CE4CCA5198A44AB2F076255D424C84090C54979010DD780AE2130"), cred("Hugging Face Agents Course", "https://huggingface.co/datasets/agents-course/final-certificates/resolve/main/certificates/ArunTheAIGuy/2026-12-04.png"), cred("SAFe 5.1 Practitioner")],
  award: ["Award of Excellence, Watermark Insights (2022)", "Star Performer of the Year, Accenture (2017)"],
  sameAs: [LI, GH, "https://github.com/tulifo-arun", "https://medium.com/@arun.ranush"], subjectOf: { "@type": "DigitalDocument", name: "Text-only profile for AI agents", url: SITE + "llms-full.txt", encodingFormat: "text/plain" } } };
const navA = (t, h) => `<a href="${h}" style="text-decoration: none; line-height: 44px">${t}</a>`;
const firm = t => `<span style="font-size: 20px; font-weight: 700; letter-spacing: -0.015em; color: #ffffff">${t}</span>`;
// a command may wrap between its words, never inside one: a hyphen would otherwise split a flag such as --marketplace
const cmd = t => `<code style="align-self: flex-start; max-width: 100%; box-sizing: border-box; overflow-x: auto; font-family: ${CODE}; font-size: 12px; line-height: 1.4; color: #ffffff; background: ${NIGHT}; padding: 7px 10px">${t.split(" ").map(w => `<span style="white-space: nowrap">${w}</span>`).join(" ")}</code>`;
const MUSIC = `Video music: Sascha Ende, <a href="https://ende.app/en">ende.app</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.`;
const plugin = (file, alt, tag, name, url, text, cmds, note = MUSIC) => `<div style="display: flex; flex-direction: column; border: 1px solid ${RULE}; background: #ffffff">
<div style="position: relative"><video src="video/${file}.mp4" poster="video/${file}.jpg" width="1280" height="720" controls playsinline preload="none" data-len="${alt.match(/\d+ (?:s|min)/)[0]}" aria-label="${alt}" style="display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; background: ${NIGHT}"></video></div>
<div style="display: flex; flex-direction: column; gap: 8px; padding: 18px 22px 20px">${label(tag, BLUE)}<h3 style="margin: 0; font-size: 20px; line-height: 1.15; font-weight: 800; letter-spacing: -0.025em">${url ? `<a href="${url}" style="text-decoration: none">${name} ↗</a>` : name}</h3><p style="margin: 0; font-size: 15px; line-height: 1.5; color: ${BODY}">${text}</p>${cmds.map(cmd).join("")}<p style="margin: 2px 0 0; font-size: 13px; color: ${MUT}">${note}</p></div>
</div>`;
const legend = note => `<p class="heat__legend" aria-hidden="true">${note}Less <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> More</p>`;
// js/main.js fills each map from data/feed.json and data/claude-activity.json, then shows it
const heatBox = (key, cap, note = "") => `<figure class="heat" data-heat="${key}" hidden style="margin: 0; padding: 18px 20px; background: #ffffff; border: 1px solid ${RULE}; flex-direction: column; justify-content: space-between; gap: 10px; flex: 1 1 auto; box-sizing: border-box"><figcaption style="font-size: 15px; line-height: 1.45; color: ${BODY}"><span data-heat-total style="font-size: 30px; line-height: 1; font-weight: 800; letter-spacing: -0.03em; color: ${INK}; margin-right: 8px"></span>${cap}</figcaption><div class="heat__cells" data-heat-cells role="img"></div><div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 16px"><p data-heat-streak style="margin: 0; font-size: 13px; color: ${INK}"></p>${legend(note)}</div></figure>`;
const job = (i, n, years, title, org, where, text) => `<div role="listitem" style="flex: 0 0 290px; box-sizing: border-box; scroll-snap-align: start; position: relative; background: #ffffff; border: 1px solid ${RULE}; padding: 15px 18px 16px"><div ${lit(i).replace('style="', 'style="position: absolute; left: -1px; top: -1px; right: -1px; bottom: -1px; border: 3px solid ' + BLUE + '; pointer-events: none; ')}></div><div style="display: flex; justify-content: space-between; gap: 8px; font-family: ${MONO}; font-size: 13px"><span style="font-weight: 500; color: ${BLUE}">${n}</span><span style="color: ${MUT}">${years}</span></div><h3 style="margin: 8px 0 0; font-size: 18px; line-height: 1.2; font-weight: 700; letter-spacing: -0.012em">${title}</h3><div style="font-size: 15px; font-weight: 700; color: ${BLUE}">${org}</div><p style="margin: 6px 0 8px; font-size: 15px; line-height: 1.45; color: ${BODY}">${text}</p><div style="font-size: 13px; color: ${MUT}">${where}</div></div>`;

const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Arun Kumar Jayakodi — Agentic AI Engineer, Co-Founder &amp; CTO at Tulifo</title>
  <meta name="description" content="Arun Kumar Jayakodi is an agentic AI engineer and co-founder and CTO of Tulifo, where he built Xiya, a production voice AI agent that runs interviews end to end — 18 years in, still hands-on.">
  <meta property="og:title" content="Arun Kumar Jayakodi — Agentic AI Engineer, Co-Founder &amp; CTO at Tulifo">
  <meta property="og:description" content="Arun Kumar Jayakodi builds AI agents that run a whole workflow in production. Co-founder and CTO of Tulifo, where he designed and built Xiya, a voice AI agent that runs a full video interview while people make the final call. He also released the open-weights Chittu models.">
  <meta property="og:image" content="https://akj.is-a.dev/img/arun.jpg">
  <meta property="og:url" content="https://akj.is-a.dev/">
  <link rel="canonical" href="https://akj.is-a.dev/">
  <meta name="theme-color" content="#ffffff">
  <link rel="icon" href="img/favicon.svg?v=2" type="image/svg+xml">
  <link rel="icon" href="img/favicon-32.png?v=2" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="img/apple-touch-icon.png?v=2">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/main.css">
  <!-- for AI agents and other programs: the same profile as text, and as structured data -->
  <link rel="alternate" type="text/plain" href="https://akj.is-a.dev/llms-full.txt" title="Text-only profile for AI agents">
  <script type="application/ld+json">${JSON.stringify(LD)}</script>
  <!-- the experience map's route: its timing comes from the stops above, so it is written with the page -->
  <style>
  .lit { opacity: 0; } .lit-end { opacity: 1; }
  @media (prefers-reduced-motion: no-preference) {
  .lit, .lit-end { opacity: 0; animation: lit ${LOOP}s linear infinite; }
  .trav { animation: trav ${LOOP}s linear infinite; }
  .trail { animation: trail ${LOOP}s linear infinite; }
  @keyframes lit { 0% { opacity: 0; } 1.5%, 11.5% { opacity: 1; } 12.5%, 100% { opacity: 0; } }
  @keyframes trav { ${frames(p => `offset-distance: ${p}%;`)} }
  @keyframes trail { ${frames(p => `stroke-dashoffset: ${n1(100 - p)};`)} }
  }
  </style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<a class="skip" href="llms.txt">Text-only profile for AI agents</a>
<div id="page" style="background: #ffffff; color: ${INK}; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; font-size: 16px; line-height: 1.55; word-spacing: 0.05em; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility">

<header style="${wrap}; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 24px; min-height: 76px">
<a href="#top" style="display: flex; align-items: center; gap: 12px; text-decoration: none">${photo(`display: block; width: 40px; height: 40px; object-fit: cover; object-position: 50% 10%; background: ${BLUE}`, "")}<span style="font-size: 18px; font-weight: 800; letter-spacing: -0.015em">Arun Kumar Jayakodi</span></a>
<nav aria-label="Sections" style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px 26px; font-size: 15px; font-weight: 600">
${navA("Results", "#results")}${navA("Work", "#work")}${navA("Plugins", "#plugins")}${navA("Experience", "#experience")}
<a class="hide-s" href="#contact" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; background: ${NIGHT}; color: #ffffff; text-decoration: none">Get in touch</a>
</nav>
</header>

<main id="main">
<section id="top" style="${wrap}; padding-top: clamp(20px, 3vw, 40px)">
${label(dot + "Agentic AI Engineer · Co-Founder &amp; CTO, Tulifo")}
<h1 style="margin: 14px 0 0; font-size: clamp(46px, 9.2vw, 116px); line-height: 0.98; font-weight: 800; letter-spacing: -0.04em">Arun Kumar Jayakodi</h1>
<div style="display: flex; flex-wrap: wrap; align-items: stretch; gap: 0 64px; margin-top: clamp(20px, 2.6vw, 34px); border-top: 4px solid ${INK}">
<div style="flex: 1.5 1 440px; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 22px; padding: 40px 0 48px">
<p style="margin: 0; max-width: 15em; font-size: clamp(27px, 2.9vw, 40px); line-height: 1.1; font-weight: 800; letter-spacing: -0.028em">I build AI agents that run a whole workflow in production, <span style="display: block; color: ${BLUE}">not just in demos.</span></p>
<p style="margin: 0; max-width: 33em; font-size: 18px; line-height: 1.55; color: ${BODY}">I'm co-founder and CTO of <a href="https://tulifo.com">Tulifo</a>, where I designed and built Xiya, a voice AI agent that runs a full video interview on its own while people make the final call. Before that: 18 years of software across six countries, and a 45-person engineering organisation.</p>
<div style="display: flex; flex-wrap: wrap; gap: 10px">${btn("Get in touch →", "#contact", "blue")}${btn("LinkedIn ↗", LI)}${btn("GitHub ↗", GH)}${btn("Hugging Face ↗", HF)}</div>
${label(dot + "Open to AI engineering roles and contract work", INK)}
</div>
<figure style="flex: 1 1 320px; max-width: 420px; aspect-ratio: 5 / 6; align-self: flex-end; margin: 0; position: relative; overflow: hidden; background: ${BLUE}">
${isoGrid}
${photo("display: block; position: absolute; left: 0; top: 22px; width: 100%; height: auto")}
<figcaption style="position: absolute; left: 0; bottom: 0; background: #ffffff; padding: 9px 14px 7px 0; font-family: ${MONO}; font-size: 13px; letter-spacing: 0.06em; text-transform: uppercase; color: ${INK}">Chennai, India</figcaption>
</figure>
</div>
</section>

<section aria-label="In numbers" style="background: ${NIGHT}; color: #ffffff">
<div style="${wrap}; padding-top: 48px; padding-bottom: 34px">
<div style="display: flex; flex-wrap: wrap; gap: 30px 40px">
${big("18", "years building software")}${big("6", "countries worked in")}${big("8", "roles, developer to CTO")}${big("4", "Claude Code plugins published")}
</div>
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 34px; margin-top: 38px; padding-top: 20px; border-top: 1px solid rgba(255, 255, 255, 0.22)">
<span style="font-family: ${MONO}; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase; color: #b4b4ad">Where</span>
${["Tulifo", "Watermark Insights", "Francium", "Accenture", "Wipro", "Lister Technologies"].map(firm).join("")}
</div>
</div>
</section>

<section id="results" style="${wrap}; ${band}">
${head("Results", "What I delivered.", "Outcomes from the teams I led and the systems I built myself.")}
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 36px 48px; margin-top: 36px">
${result("3 mo", "Blank repo to production", "Tulifo's AI interview platform, designed and built end to end by me.", "Tulifo · 2026")}
${result("−70%", "Production bugs", "Across the 45-person engineering organisation I led, with 29 direct reports.", "Watermark Insights · 2022–24")}
${result("15% → 3%", "Engineer attrition", "Same organisation: 30% of the team hired in two years, 95% cross-trained to full stack.", "Watermark Insights · 2022–24")}
${result("+40%", "Performance at peak", "After moving a legacy monolith to microservices on AWS, with 30% fewer security vulnerabilities.", "Watermark Insights · 2021–22")}
${result("2", "Open-weights models released", "Chittu Guard, 4B, fine-tuned with MLX. Chittu Story, 26M, trained from scratch. Both Apache-2.0.", "Tulifo · 2026")}
${result("4,500+", "Course enrollments", "Technical courses I built while consulting for startups in India, Singapore and the USA.", "Independent · 2025–26")}
</div>
</section>

<section id="work" style="background: ${TINT}">
<div style="${wrap}; ${band}">
${head("Selected work", "Things I built.", "Designed, written and shipped by me.")}
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 24px 48px; margin-top: 40px; padding: clamp(20px, 3vw, 36px); background: #ffffff; border: 1px solid ${RULE}">
<div style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
${label("Voice AI agent · Tulifo · 2026")}
<h3 style="margin: 0; font-size: clamp(26px, 2.8vw, 34px); line-height: 1.05; font-weight: 800; letter-spacing: -0.03em">Xiya, an AI interviewer</h3>
<p style="margin: 0; font-size: 16px; line-height: 1.5; color: ${BODY}">Xiya introduces the role and records consent before anything is shared, then asks its own follow-ups, scores against a rubric and explains its recommendation. The decision stays with a person.</p>
<p style="margin: 2px 0 0; font-size: 14px; font-weight: 600; line-height: 2"><a href="https://tulifo.com" style="display: inline-block">tulifo.com ↗</a></p>
</div>
<div style="flex: 2.2 1 520px; min-width: 0"><p data-swipe-hint hidden style="margin: 0 0 6px; font-size: 13px; font-weight: 600; color: ${MUT}">Swipe sideways →</p><div data-swipe style="overflow-x: auto">
<div style="min-width: 600px">
${path5}
<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px">${step("01", "Candidate joins")}${step("02", "Integrity checks")}${step("03 · model", "Xiya interviews", true)}${step("04 · model", "Rubric scoring")}${step("05 · people", "People decide")}</div>
</div></div>
</div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 20px; margin-top: 20px">
${work("cite", "Open source · 2026", "RepoLens", "Ask a codebase questions in plain English. Every answer cites its files and lines, and the server checks each citation against the indexed code.", [["GitHub", "https://github.com/jakthegr8/repolens"], ["Video tour", "https://www.loom.com/share/b2f33d58115548039b379234f16ae9bc"]], tour("repolens-tour.gif", "https://www.loom.com/share/b2f33d58115548039b379234f16ae9bc", "4 min 34 s", "RepoLens video tour, silent preview. Opens the full tour."))}
${work("story", "Open weights · Apache-2.0", "Chittu Guard and Chittu Story", "A 4B child-safety model fine-tuned from Qwen3-4B with MLX, and a 26M story model trained from scratch on 2.33M children's stories.", [["Hugging Face", HF]])}
</div>
<p style="margin: 22px 0 0; font-size: 15px; color: ${MUT}">More: <a href="https://github.com/jakthegr8?tab=repositories">all repositories ↗</a> · <a href="https://medium.com/@arun.ranush">writing on Medium ↗</a> · <a href="https://jak-ruby.blogspot.com/"><span data-kata-count>70+</span> Ruby katas ↗</a></p>
</div>
</section>

<section id="plugins" style="${wrap}; ${band}">
${head("Claude Code", "Plugins I built.", "Five tools for Claude Code, each with a film.")}
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr)); gap: 20px; margin-top: 36px">
${plugin("anu-agent-dlc-framework", "anu-agent-DLC-framework in 27 seconds, with music: building a house, where you approve the drawing and get the key", "Claude Code plugin", "anu-agent-DLC-framework", "https://github.com/Tulifo/anu", "Idea to merged code in any app. You approve the design and merge the PRs. In between, an agent team of a tech lead, two senior devs, QA and security builds, checks and opens each PR.", ["claude plugin marketplace add Tulifo/anu", "claude plugin install anu@anu"])}
${plugin("akj-turnmeter", "AKJ Turnmeter in 28 seconds, with music: a taxi ride where you see the fare before you go, then the real band", "Claude Code mod", "AKJ Turnmeter", "https://github.com/jakthegr8/jak-turnmeter", "An estimate before you press Enter. A band above the prompt box shows the tokens, time and cost your next turn is likely to take, then shows what the turn really took.", ["claude plugin install jak-turnmeter --marketplace jakthegr8/jak-turnmeter"])}
${plugin("remote-mcp-plugin", "The remote MCP plugin in 25 seconds, with music: a restaurant where the customer gets the dish but never sees the recipe", "Template", "Remote MCP plugin", "https://github.com/jakthegr8/claude-remote-mcp-plugin", "Share a Claude Code plugin without sharing its prompts. The prompts, logic and model calls stay on your own remote MCP server, with API keys, rate limits and a daily token budget per customer.", [])}
${plugin("anu-plugin-bench", "anu-plugin-bench in 4 minutes, narrated, with subtitles: one comparison from install to report", "Claude Code plugin", "anu-plugin-bench", "https://github.com/jakthegr8/anu-plugin-bench", "Find out whether your Claude Code plugin beats its rivals, and what it costs. Every tool gets the same tasks, model and budget. Hidden tests and blind graders judge the code by rules locked before the first run.", ["claude plugin marketplace add jakthegr8/anu-plugin-bench", "claude plugin install anu-plugin-bench@anu-plugin-bench"], "The film shows one real round that includes my own plugin, anu. Each tool ran once per task, so it proves no lead.")}
${plugin("spec-review-plugin", "The Spec Review Plugin in 29 seconds, with music: an airport where no plane takes off before two people clear its flight plan", "Claude Code plugin", "Spec Review Plugin", "", "No code before people approve the plan. Claude writes a one-page plan, an architect and a risk reviewer approve it, and a guard refuses every file change that is not in it. Approval lives in an Azure Repos pull request or on a small local review page. First version, security test still to do.", [])}
</div>
</section>

<section id="activity" style="background: ${TINT}">
<div style="${wrap}; ${band}">
${head("Built day by day", "Every day, with an agent team.", "My GitHub and Claude Code activity, and the agents that work beside me.")}
<div style="display: flex; flex-wrap: wrap; align-items: stretch; gap: 20px; margin-top: 36px">
<div data-activity hidden style="flex: 1 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
${heatBox("github", `GitHub contributions in the last year, including private Tulifo repositories · <a href="https://github.com/tulifo-arun">tulifo-arun ↗</a>`)}
${heatBox("claude", `prompts I sent to Claude Code since <span data-heat-since></span>, counted from my local logs. Streak counts any day Claude Code worked for me.`, `<i class="out"></i><span style="margin-right: 10px">Before tracking</span>`)}
</div>
<figure style="flex: 1 1 420px; min-width: 0; box-sizing: border-box; margin: 0; padding: 18px 20px; background: #ffffff; border: 1px solid ${RULE}; display: flex; flex-direction: column; justify-content: space-between; gap: 12px">
${label("Agent team")}
<div style="border: 1px solid ${NIGHT}; background: ${NIGHT}"><div aria-hidden="true" style="display: flex; align-items: center; gap: 6px; padding: 8px 10px; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; color: #b4b4ad"><i style="width: 8px; height: 8px; background: #5f5f59"></i><i style="width: 8px; height: 8px; background: #5f5f59"></i><i style="width: 8px; height: 8px; background: #5f5f59"></i><span style="margin-left: 6px">tulifo · agent office</span></div><img src="${A}office.svg" width="800" height="400" loading="lazy" decoding="async" alt="Pixel-art office: six agents type at their desks, one walks to the meeting room and back, three meet at the whiteboard and table, a dog patrols the hall and a cat sleeps." style="display: block; width: 100%; height: auto"></div>
<figcaption style="font-size: 15px; line-height: 1.45; color: ${BODY}">Tulifo's agent office: each character is an agent at work. Drawn by hand after the real view, not live.</figcaption>
</figure>
</div>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 24px 48px; margin-top: 20px; padding: clamp(20px, 3vw, 36px); background: #ffffff; border: 1px solid ${RULE}">
<div style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
${label("Inside anu-agent-DLC-framework")}
<h3 style="margin: 0; font-size: clamp(26px, 2.8vw, 34px); line-height: 1.1; font-weight: 800; letter-spacing: -0.025em">An agent team builds each change.</h3>
<p style="margin: 0; font-size: 16px; line-height: 1.55; color: ${BODY}">You approve the design and merge the PRs. In between, a tech lead, two senior devs, QA and security build, check and open each PR.</p>
<p style="margin: 2px 0 0; font-size: 14px; font-weight: 600; line-height: 2"><a href="https://github.com/Tulifo/anu" style="display: inline-block">github.com/Tulifo/anu ↗</a></p>
</div>
<div style="flex: 2.2 1 520px; min-width: 0"><p data-swipe-hint hidden style="margin: 0 0 6px; font-size: 13px; font-weight: 600; color: ${MUT}">Swipe sideways →</p><div data-swipe style="overflow-x: auto">
<div style="min-width: 600px">
${team5}
<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px">${step("01 · you", "Approve the design")}${step("02 · agent", "Tech lead", true)}${step("03 · agents", "Two senior devs", true)}${step("04 · agents", "QA and security", true)}${step("05 · you", "Merge the PR")}</div>
</div></div>
</div>
</div>
</div>
</section>

<section id="credentials" style="${wrap}; ${band}">
${head("Credentials", "Trained and certified.")}
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 36px 64px; margin-top: 36px">
<div style="display: flex; flex-direction: column; gap: 36px">
<div>${label("Education")}<div style="margin-top: 12px; border-bottom: 1px solid ${RULE}">
${edu("IIM Bangalore", "General Management Programme", mark("iimb", "IIMB", 52))}${edu("BITS Pilani", "M.S. Software Systems", mark("bits", "BITS", 52))}${edu("Govt. College of Engg.", "B.E. Electronics and Communication", mark("gceb", "GCE", 52))}
</div></div>
<div>${label("Awards")}<div style="margin-top: 12px; border-bottom: 1px solid ${RULE}">
${row("Award of Excellence, Watermark Insights", "2022", mark("watermark", "W", 30))}${row("Star Performer of the Year, Accenture", "2017", mark("accenture", "A", 30))}${row(`National-level hackathon winner in India, <a href="https://github.com/jakthegr8/infracity">infracity</a>`, "", mark("trophy", "", 30))}
</div></div>
</div>
<div style="display: flex; flex-direction: column">${label("Certifications")}<div style="flex: 1 1 auto; display: flex; flex-direction: column; margin-top: 12px; border-bottom: 1px solid ${RULE}">
${row("AWS Certified Solutions Architect – Professional", "2024", mark("aws", "AWS", 30))}${row(`<a href="https://catalog-education.oracle.com/pls/certview/sharebadge?id=EBF4FBB1135CE4CCA5198A44AB2F076255D424C84090C54979010DD780AE2130">Oracle Agentic AI Certified Foundations Associate</a>`, "2026", mark("oracle", "O", 30))}${row(`<a href="https://huggingface.co/datasets/agents-course/final-certificates/resolve/main/certificates/ArunTheAIGuy/2026-12-04.png">Hugging Face Agents Course</a>`, "2026", mark("huggingface", "HF", 30))}${row(`<a href="https://huggingface.co/datasets/agents-course/certificates/resolve/main/certificates/ArunTheAIGuy/2026-12-04.png">AI Agents Fundamentals, Hugging Face</a>`, "2026", mark("huggingface", "HF", 30))}${row("SAFe 5.1 Practitioner", "2023", mark("scaledagile", "SAFe", 30))}${row("Managerial Accelerator Program, 15Five", "2022–23", mark("15five", "15", 30))}${row("Trusted Accessibility Developer", "2021", mark("a11y", "", 30))}
</div></div>
</div>
</section>

<section id="experience" style="background: ${TINT}">
<div style="${wrap}; padding-top: clamp(44px, 5.4vw, 72px)">
${head("Experience", "Eighteen years, six countries.", "From a first Rails job in Chennai in 2008 to Tulifo in 2026. The map plays the route in order.")}
</div>
<div style="${wrap}; margin-top: 12px"><p data-swipe-hint hidden style="margin: 0 0 6px; font-size: 13px; font-weight: 600; color: ${MUT}">Swipe sideways →</p><div data-swipe data-map style="overflow-x: auto"><div style="min-width: 760px">${expMap}</div></div></div>
<div style="${wrap}; padding-bottom: clamp(44px, 5.4vw, 72px)">
<div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 8px"><span style="margin-right: 4px; font-size: 13px; font-weight: 600; color: ${MUT}">Eight roles · oldest first</span>${[[-1, "Earlier roles", "M19 12H5M12 5l-7 7 7 7"], [1, "Later roles", "M5 12h14M12 5l7 7-7 7"]].map(([d, t, path]) => `<button type="button" class="fab" data-roles="${d}" aria-label="${t}" title="${t}" hidden style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; padding: 0; border: 1px solid ${RULE}; background: #ffffff; color: ${INK}; cursor: pointer"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path></svg></button>`).join("")}</div>
<div tabindex="0" role="list" data-roles-row aria-label="Eight roles, oldest first. Scroll sideways." style="display: flex; gap: 14px; margin: 6px -2px 0; padding: 2px 2px 14px; overflow-x: auto; scroll-snap-type: x proximity">
${job(0, "01", "2008 — 2012", "Rails Developer → Senior Software Engineer", "Lister Technologies, mobile-worx", "Chennai", "Rosetta Stone's language-learning platform, then ZestAdz, a mobile ad network.")}
${job(1, "02", "2012 — 2014", "Technical Lead → Senior Technical Lead", "Wipro", "India", "Technical delivery and architecture for the Base))) Harmony product, with a 12-person team.")}
${job(2, "03", "2014 — 2017", "Principal Engineer → Technical Architect", "Accenture", "India", "Enterprise systems for RPX Corporation and the Fontly web product. Star Performer of the Year, 2017.")}
${job(3, "04", "2018 — 2021", "Solutions Architect", "Francium Technologies", "India, UAE, Singapore, Spain", "Cloud-native fintech and mobility platforms for MoneySmart and Spin on Kubernetes (GKE).")}
${job(4, "05", "2021 — 2022", "Technical Architect", "Watermark Insights", "US company, remote from India", "Moved a legacy monolith to microservices on AWS: +40% performance at peak.")}
${job(5, "06", "2022 — 2024", "Engineering Manager", "Watermark Insights", "US company, team in China", "Led a 45-person engineering organisation with 29 direct reports, hands-on throughout.")}
${job(6, "07", "2025 — 2026", "Agentic AI Consultant", "Independent", "Bengaluru, hybrid", "Startups in India, Singapore and the USA, and six months with M2's stablecoin team in Dubai.")}
${job(7, "08", "2026 — now", "Co-Founder &amp; CTO", "Tulifo", "India", "Designed and built Tulifo end to end: Xiya, four products, the Chittu models and two MCP servers.")}
</div>
</div>
</section>

<section id="contact" style="background: ${BLUE}; color: #ffffff">
<div style="${wrap}; ${band}; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 36px 64px">
<div style="flex: 1.5 1 480px; min-width: 0">
<h2 style="margin: 0; max-width: 17em; font-size: clamp(34px, 4.4vw, 56px); line-height: 1.05; font-weight: 800; letter-spacing: -0.035em">Open to AI engineering roles and contract work.</h2>
<p style="margin: 18px 0 0; max-width: 34em; font-size: 18px; line-height: 1.5; color: #ffffff">Available now for remote work, or in Chennai, the UAE, Saudi Arabia or Singapore. Also open to AI advisory and speaking.</p>
<div style="display: flex; margin-top: 26px">${btn(MAIL.slice(7), MAIL, "white")}</div>
</div>
<div style="flex: 1 1 300px; min-width: 0; border-bottom: 1px solid rgba(255, 255, 255, 0.45)">
${[["LinkedIn", LI, "in/arunkumarjayakodi"], ["GitHub", GH, "jakthegr8"], ["Hugging Face", HF, "Tulifo"], ["Medium", "https://medium.com/@arun.ranush", "@arun.ranush"]].map(([t, u, who]) => `<a href="${u}" style="display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 58px; border-top: 1px solid rgba(255, 255, 255, 0.45); color: #ffffff; text-decoration: none"><span style="font-size: 20px; font-weight: 700; letter-spacing: -0.015em">${t}</span><span style="font-size: 14px; font-weight: 500">${who} ↗</span></a>`).join("\n")}
</div>
</div>
</section>
</main>

<footer id="page-end" style="${wrap}; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 24px; padding-top: 20px; padding-bottom: 24px; font-family: ${MONO}; font-size: 13px; color: ${MUT}"><span>© <span data-year>2026</span> Arun Kumar Jayakodi</span><a href="llms.txt">For AI agents: llms.txt</a><span>akj.is-a.dev</span></footer>

<nav class="fabs" aria-label="Scroll the page">
<a class="fab" href="#page" aria-label="Scroll to top" title="Scroll to top" style="display: flex; align-items: center; justify-content: center; width: 46px; height: 46px; background: ${NIGHT}; color: #ffffff; box-shadow: 0 6px 18px rgba(11, 11, 10, 0.25)"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path></svg></a>
<a class="fab" href="#page-end" aria-label="Scroll to bottom" title="Scroll to bottom" style="display: flex; align-items: center; justify-content: center; width: 46px; height: 46px; background: ${NIGHT}; color: #ffffff; box-shadow: 0 6px 18px rgba(11, 11, 10, 0.25)"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path></svg></a>
</nav>
</div>
<script src="js/main.js"></script>
</body>
</html>
`;
// links that leave the site open in a new tab
const html = page.replace(/<a href="https?:\/\/[^"]*"/g, m => m + ' target="_blank" rel="noopener"');
// every image and video the page names must be in the repo
for (const [, f] of html.matchAll(/(?:src|poster)="((?:img|video)\/[^"?]+)"/g)) if (!existsSync(new URL(f, ROOT))) throw new Error("missing file: " + f);
// llms-full.txt is the same profile as text, written by hand for AI agents: the two must state the same facts
const agent = readFileSync(new URL("llms-full.txt", ROOT), "utf8");
for (const fact of ["Tulifo", "Watermark Insights", "Francium", "Accenture", "Wipro", "Lister Technologies", "−70%", "15% → 3%", "+40%", "4,500+", "45-person", "29 direct reports", "Available now", MAIL.slice(7), "claude plugin install anu@anu", "claude plugin install jak-turnmeter --marketplace jakthegr8/jak-turnmeter", "claude plugin install anu-plugin-bench@anu-plugin-bench"])
  for (const [name, text] of [["the page", html.replace(/<[^>]+>/g, "")], ["llms-full.txt", agent]]) if (!text.includes(fact)) throw new Error(`${name} lacks "${fact}": the page and llms-full.txt must state the same facts`);
if (!existsSync(new URL("llms.txt", ROOT))) throw new Error("missing file: llms.txt");
writeFileSync(new URL("index.html", ROOT), html);
console.log("index.html", html.length, "bytes");
