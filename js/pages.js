/* Coloring Book drawings: mandalas and picture-book animals.
   Each region is a fillable path in a 400 by 400 picture. A region with `m`
   is the same shape mirrored across the middle. `line` is a stroke (lashes, whiskers,
   a sleepy lid). `base` keeps eyes ink-dark and sparkles white until you color them. */
(function () {
'use strict';
function hslToHex(h, s, l) {
    const ss = s / 100;
    const ll = l / 100;
    const k = (n) => (n + h / 30) % 12;
    const a = ss * Math.min(ll, 1 - ll);
    const f = (n) => ll - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const to = (x) => Math.round(x * 255).toString(16).padStart(2, "0");
    return "#" + to(f(0)) + to(f(8)) + to(f(4));
}
function hexToHsl(hex) {
    const m = hex.replace("#", "");
    const r = parseInt(m.slice(0, 2), 16) / 255;
    const g = parseInt(m.slice(2, 4), 16) / 255;
    const b = parseInt(m.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r)
            h = (g - b) / d + (g < b ? 6 : 0);
        else if (max === g)
            h = (b - r) / d + 2;
        else
            h = (r - g) / d + 4;
        h *= 60;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}
const hx = (c) => hslToHex(c[0], c[1], c[2]);
const hs = (c, a) => `hsl(${c[0]} ${c[1]}% ${c[2]}%${a === undefined ? "" : ` / ${a}`})`;
const PAPER = hx([45, 60, 98]);
const INK = hx([235, 18, 18]);
const WHITE = hx([0, 0, 100]);
const SWATCH_HSL = [
    [0, 80, 55], [15, 90, 60], [32, 95, 55], [45, 95, 58], [55, 90, 65], [80, 60, 50],
    [120, 45, 45], [150, 55, 55], [175, 60, 45], [195, 75, 55], [210, 80, 45], [230, 60, 60],
    [260, 55, 60], [280, 50, 50], [300, 50, 65], [330, 75, 65], [345, 80, 80], [20, 40, 35],
    [30, 45, 70], [40, 60, 88], [200, 50, 88], [0, 0, 100], [0, 0, 60], [0, 0, 15],
];
const SWATCHES = SWATCH_HSL.map(hx);
const SWATCH_NAMES = [
    "Red", "Red orange", "Orange", "Golden yellow", "Lemon yellow", "Lime green",
    "Green", "Mint green", "Teal", "Sky blue", "Blue", "Periwinkle",
    "Purple", "Violet", "Orchid", "Hot pink", "Pink", "Brown",
    "Tan", "Cream", "Pale blue", "White", "Gray", "Black",
];
/* A friendly name for any crayon color: the tin's own names first, then a simple
   "light / dark + hue" name for magic-crayon and recent colors. */
function nameColor(hex) {
    const h6 = String(hex || "").toLowerCase();
    const i = SWATCHES.indexOf(h6);
    if (i >= 0) return SWATCH_NAMES[i];
    if (!/^#[0-9a-f]{6}$/.test(h6)) return "Color";
    const [h, s, l] = hexToHsl(h6);
    if (l >= 96) return "White";
    if (l <= 10) return "Black";
    if (s < 12) return l >= 70 ? "Light gray" : l <= 30 ? "Dark gray" : "Gray";
    let base;
    if (h < 15 || h >= 345) base = l >= 75 ? "pink" : "red";
    else if (h < 42) base = l < 42 ? "brown" : "orange";
    else if (h < 68) base = "yellow";
    else if (h < 95) base = "lime green";
    else if (h < 165) base = "green";
    else if (h < 190) base = "teal";
    else if (h < 250) base = "blue";
    else if (h < 290) base = "purple";
    else base = "pink";
    const tone = l >= 78 ? "Light " : l <= 30 ? "Dark " : "";
    const name = tone + base;
    return name.charAt(0).toUpperCase() + name.slice(1);
}
const TAU = Math.PI * 2;
const CX = 200;
const fx = (n) => n.toFixed(1);
const P = (r, a) => `${fx(CX + r * Math.cos(a))} ${fx(CX + r * Math.sin(a))}`;
const BG = "M0 0H400V400H0Z";
function E(cx, cy, rx, ry) {
    return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
}
const Cc = (cx, cy, r) => E(cx, cy, r, r);
function seg(r0, r1, a0, a1) {
    const lg = a1 - a0 > Math.PI ? 1 : 0;
    return `M${P(r0, a0)}L${P(r1, a0)}A${r1} ${r1} 0 ${lg} 1 ${P(r1, a1)}L${P(r0, a1)}A${r0} ${r0} 0 ${lg} 0 ${P(r0, a0)}Z`;
}
function petal(a, r0, r1, w) {
    const d = r1 - r0;
    return `M${P(r0, a)}C${P(r0 + d * 0.2, a - w * 0.36)} ${P(r0 + d * 0.5, a - w * 0.92)} ${P(r1 - d * 0.18, a - w * 0.22)}C${P(r1 - d * 0.05, a - w * 0.06)} ${P(r1 + d * 0.02, a)} ${P(r1 - d * 0.18, a + w * 0.22)}C${P(r0 + d * 0.5, a + w * 0.92)} ${P(r0 + d * 0.2, a + w * 0.36)} ${P(r0, a)}Z`;
}
function crystalArm(a, r0, r1) {
    const d = r1 - r0;
    const b0 = r0 + d * 0.32;
    const b1 = r0 + d * 0.52;
    const b2 = r0 + d * 0.7;
    const shaft = 0.048;
    const barb = 0.16;
    return `M${P(r0, a - shaft)}L${P(b0, a - shaft)}L${P(b0 + d * 0.07, a - barb)}L${P(b1, a - shaft)}L${P(b1 + d * 0.06, a - barb * 0.72)}L${P(b2, a - shaft)}L${P(r1, a)}L${P(b2, a + shaft)}L${P(b1 + d * 0.06, a + barb * 0.72)}L${P(b1, a + shaft)}L${P(b0 + d * 0.07, a + barb)}L${P(b0, a + shaft)}L${P(r0, a + shaft)}Z`;
}
function starAt(cx, cy, n, ro, ri, off = 0) {
    let s = "";
    for (let i = 0; i < n * 2; i++) {
        const a = off - Math.PI / 2 + (i * Math.PI) / n;
        const r = i % 2 === 0 ? ro : ri;
        s += (i === 0 ? "M" : "L") + fx(cx + r * Math.cos(a)) + " " + fx(cy + r * Math.sin(a));
    }
    return s + "Z";
}
function hex(cx, cy, r) {
    let s = "";
    for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        s += (i === 0 ? "M" : "L") + fx(cx + r * Math.cos(a)) + " " + fx(cy + r * Math.sin(a));
    }
    return s + "Z";
}
function ringSegs(out, r0, r1, n, off, gA, gB) {
    for (let i = 0; i < n; i++) {
        const a0 = off - Math.PI / 2 + (i * TAU) / n;
        out.push({ d: seg(r0, r1, a0, a0 + TAU / n), g: i % 2 ? gB : gA });
    }
}
function petals(out, n, r0, r1, w, off, g) {
    for (let i = 0; i < n; i++)
        out.push({ d: petal(off - Math.PI / 2 + (i * TAU) / n, r0, r1, w), g });
}
function dots(out, n, r, size, off, g) {
    for (let i = 0; i < n; i++) {
        const a = off - Math.PI / 2 + (i * TAU) / n;
        out.push({ d: Cc(CX + r * Math.cos(a), CX + r * Math.sin(a), size), g });
    }
}
function triRays(out, n, r0, r1, w, off, g) {
    for (let i = 0; i < n; i++) {
        const a = off - Math.PI / 2 + (i * TAU) / n;
        out.push({ d: `M${P(r0, a - w)}L${P(r1, a)}L${P(r0, a + w)}Z`, g });
    }
}
const ring = (r, g) => ({ d: Cc(CX, CX, r), g });
function annulus(r0, r1) {
    return seg(r0, r1, 0, Math.PI) + seg(r0, r1, Math.PI, TAU);
}
function scallops(o, n, rad, size, off, g) {
    for (let i = 0; i < n; i++) {
        const a = off - Math.PI / 2 + (i * TAU) / n;
        const cx = CX + rad * Math.cos(a);
        const cy = CX + rad * Math.sin(a);
        o.push({ d: E(cx, cy, size * 0.78, size), g });
    }
}
function cuteFace() {
    return [
        { d: E(184, 198, 9, 11), base: "ink", g: "faceEye" },
        { d: E(216, 198, 9, 11), base: "ink", g: "faceEye" },
        { d: Cc(187, 194, 3.2), base: "white", g: "faceHl" },
        { d: Cc(219, 194, 3.2), base: "white", g: "faceHl" },
        { d: smileMouth(200, 214, 10), g: "faceMouth" },
    ];
}
/* Layered, even, and radial. Outer pieces are drawn last so each one stays tappable. */
function lotus() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 70, 180, 0.22, 0, "outer");
    petals(o, 8, 36, 112, 0.2, TAU / 16, "inner");
    o.push(ring(36, "core"));
    o.push(...cuteFace());
    scallops(o, 8, 180, 14, TAU / 16, "bead");
    return o;
}
function compass() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 68, 178, 0.13, 0, "ray");
    petals(o, 8, 68, 148, 0.13, TAU / 16, "rayB");
    scallops(o, 8, 132, 13, 0, "bead");
    o.push(ring(76, "disk"));
    o.push({ d: softStar(CX, CX, 58), g: "star" });
    o.push(ring(20, "core"));
    return o;
}
function sunWheel() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 12, 82, 186, 0.16, 0, "ray");
    petals(o, 12, 50, 118, 0.15, TAU / 24, "rayB");
    o.push(ring(54, "disk"));
    o.push(ring(22, "core"));
    scallops(o, 12, 168, 12, TAU / 24, "bead");
    return o;
}
function garden() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 56, 166, 0.22, 0, "petal");
    scallops(o, 8, 176, 16, TAU / 16, "bub");
    petals(o, 8, 32, 106, 0.2, TAU / 16, "petalB");
    o.push(ring(38, "core"));
    o.push(...cuteFace());
    return o;
}
function snowflake() {
    const o = [{ d: BG, g: "bg" }];
    for (let i = 0; i < 6; i++)
        o.push({ d: crystalArm(-Math.PI / 2 + (i * TAU) / 6, 42, 184), g: "arm" });
    for (let i = 0; i < 6; i++)
        o.push({ d: crystalArm(-Math.PI / 2 + TAU / 12 + (i * TAU) / 6, 28, 112), g: "armB" });
    scallops(o, 6, 170, 13, 0, "drop");
    o.push(ring(32, "disk"));
    o.push(ring(14, "core"));
    return o;
}
const R = (d, extra) => ({ d, ...extra });
const L = (d) => ({ d, line: true });
/* ---- extra mandala shapes ---- */
function around(o, n, off, g, fn) {
    for (let i = 0; i < n; i++)
        o.push({ d: fn(off - Math.PI / 2 + (i * TAU) / n), g });
}
function heartP(a, r0, r1, w) {
    const d = r1 - r0;
    const m = r0 + d * 0.52;
    return `M${P(r0, a)}C${P(m, a - w * 1.35)} ${P(r1 + d * 0.08, a - w * 1.15)} ${P(r1 - d * 0.08, a)}C${P(r1 + d * 0.08, a + w * 1.15)} ${P(m, a + w * 1.35)} ${P(r0, a)}Z`;
}
function diamond(a, r0, r1, w) {
    const m = (r0 + r1) / 2;
    return `M${P(r0, a)}L${P(m, a - w)}L${P(r1, a)}L${P(m, a + w)}Z`;
}
function swirl(a, r0, r1, w, t) {
    const d = r1 - r0;
    return `M${P(r0, a)}C${P(r0 + d * 0.2, a - w * 0.62)} ${P(r0 + d * 0.52, a - w * 0.95)} ${P(r1 - d * 0.16, a + t * 0.4 - w * 0.12)}C${P(r1 + d * 0.01, a + t)} ${P(r1 - d * 0.1, a + t + w * 0.2)} ${P(r1 - d * 0.3, a + t + w * 0.06)}C${P(r0 + d * 0.46, a + w * 0.68)} ${P(r0 + d * 0.14, a + w * 0.24)} ${P(r0, a)}Z`;
}
function heartBloom() {
    const o = [{ d: BG, g: "bg" }];
    around(o, 8, 0, "heart", (a) => heartP(a, 86, 174, 0.26));
    around(o, 8, TAU / 16, "heartB", (a) => heartP(a, 44, 114, 0.24));
    o.push(ring(46, "disk"));
    o.push({ d: heart(CX, CX + 4, 26), g: "coreHeart" });
    scallops(o, 8, 180, 13, TAU / 16, "bead");
    return o;
}
function kaleido() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 68, 178, 0.26, 0, "a");
    petals(o, 8, 44, 122, 0.24, TAU / 16, "b");
    scallops(o, 8, 150, 14, 0, "bead");
    o.push(ring(46, "disk"));
    o.push({ d: softStar(CX, CX, 32), g: "star" });
    o.push(ring(15, "core"));
    return o;
}
function spiral() {
    const o = [{ d: BG, g: "bg" }];
    around(o, 8, 0, "swirl", (a) => swirl(a, 84, 182, 0.26, 0.38));
    around(o, 8, TAU / 16, "swirlB", (a) => swirl(a, 38, 110, 0.28, 0.34));
    o.push(ring(34, "disk"));
    o.push(ring(15, "core"));
    return o;
}
function gearRose() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 12, 80, 174, 0.18, 0, "petal");
    petals(o, 8, 38, 98, 0.24, TAU / 16, "petalB");
    scallops(o, 12, 180, 12, TAU / 24, "bead");
    o.push(ring(34, "disk"));
    o.push(ring(15, "core"));
    return o;
}
function lattice() {
    const o = [{ d: BG, g: "bg" }];
    around(o, 8, 0, "gem", (a) => `M${P(146, a)}C${P(160, a - 0.16)} ${P(176, a - 0.12)} ${P(190, a)}C${P(176, a + 0.12)} ${P(160, a + 0.16)} ${P(146, a)}Z`);
    around(o, 8, TAU / 16, "gemB", (a) => `M${P(92, a)}C${P(108, a - 0.2)} ${P(128, a - 0.14)} ${P(146, a)}C${P(128, a + 0.14)} ${P(108, a + 0.2)} ${P(92, a)}Z`);
    petals(o, 8, 38, 102, 0.22, 0, "petal");
    o.push(ring(40, "disk"));
    o.push({ d: heart(CX, CX + 2, 20), g: "coreHeart" });
    return o;
}

/* Picture-book animals. Each friend keeps a recognizable silhouette,
   natural ears, muzzle, paws, tail, wings, or beak, and a cozy scene. */
const pair = (d, x) => [R(d, x), R(d, { ...x, m: true })];
function heart(cx, cy, s) {
    return `M${cx} ${cy + s * 0.9}C${cx - s * 1.4} ${cy} ${cx - s * 0.9} ${cy - s * 1.1} ${cx} ${cy - s * 0.4}C${cx + s * 0.9} ${cy - s * 1.1} ${cx + s * 1.4} ${cy} ${cx} ${cy + s * 0.9}Z`;
}
function smileMouth(cx, cy, w) {
    return `M${cx - w} ${cy}Q${cx} ${cy + w * 1.2} ${cx + w} ${cy}Q${cx} ${cy + w * 0.42} ${cx - w} ${cy}Z`;
}
function softStar(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r : r * 0.46;
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    let d = "";
    for (let i = 0; i < pts.length; i++) {
        const prev = pts[(i + pts.length - 1) % pts.length];
        const cur = pts[i];
        const next = pts[(i + 1) % pts.length];
        const start = [(prev[0] + cur[0]) / 2, (prev[1] + cur[1]) / 2];
        const end = [(cur[0] + next[0]) / 2, (cur[1] + next[1]) / 2];
        if (i === 0)
            d += `M${fx(start[0])} ${fx(start[1])}`;
        d += `Q${fx(cur[0])} ${fx(cur[1])} ${fx(end[0])} ${fx(end[1])}`;
    }
    return d + "Z";
}
function ellRot(cx, cy, rx, ry, rot) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const x0 = cx - rx * c;
    const y0 = cy - rx * s;
    const x1 = cx + rx * c;
    const y1 = cy + rx * s;
    const deg = ((rot * 180) / Math.PI).toFixed(1);
    return `M${fx(x0)} ${fx(y0)}A${fx(rx)} ${fx(ry)} ${deg} 1 0 ${fx(x1)} ${fx(y1)}A${fx(rx)} ${fx(ry)} ${deg} 1 0 ${fx(x0)} ${fx(y0)}Z`;
}
function pawBits(cx, cy, s, ang) {
    const bits = [R(ellRot(cx - Math.cos(ang) * s * 0.2, cy - Math.sin(ang) * s * 0.2, s * 0.7, s * 0.52, ang), { g: "pad" })];
    for (let i = -1; i <= 1; i++) {
        const a = ang + i * 0.62;
        bits.push(R(ellRot(cx + Math.cos(a) * s * 0.72, cy + Math.sin(a) * s * 0.72, s * 0.38, s * 0.3, a), { g: "toe" }));
    }
    return bits;
}
function pawParade() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 90, 176, 0.2, TAU / 16, "petal");
    for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 6;
        o.push(...pawBits(CX + 108 * Math.cos(a), CX + 108 * Math.sin(a), 38, a));
    }
    o.push(R(heart(CX, CX + 6, 28), { g: "heart" }));
    return o;
}
function starHearts() {
    const o = [{ d: BG, g: "bg" }];
    around(o, 8, 0, "heart", (a) => heartP(a, 94, 176, 0.24));
    for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + TAU / 16 + (i * TAU) / 8;
        o.push({ d: softStar(CX + 128 * Math.cos(a), CX + 128 * Math.sin(a), 20), g: "star" });
    }
    around(o, 8, TAU / 16, "heartB", (a) => heart(CX + 72 * Math.cos(a), CX + 72 * Math.sin(a), 16));
    o.push({ d: softStar(CX, CX, 38), g: "core" });
    o.push(ring(15, "dot"));
    return o;
}
function sweetBloom() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 64, 180, 0.22, 0, "petal");
    petals(o, 8, 32, 114, 0.2, TAU / 16, "petalB");
    scallops(o, 8, 168, 13, TAU / 16, "bead");
    o.push(ring(42, "disk"));
    o.push(...cuteFace());
    around(o, 6, 0, "heart", (a) => heart(CX + 92 * Math.cos(a), CX + 92 * Math.sin(a), 13));
    return o;
}

function omegaMouth(cx, cy, w) {
    return `M${cx - w} ${cy}C${cx - w * 0.55} ${cy + w * 0.9} ${cx - w * 0.2} ${cy + w * 0.9} ${cx} ${cy + w * 0.2}C${cx + w * 0.2} ${cy + w * 0.9} ${cx + w * 0.55} ${cy + w * 0.9} ${cx + w} ${cy}C${cx + w * 0.45} ${cy + w * 0.42} ${cx + w * 0.16} ${cy + w * 0.48} ${cx} ${cy + w * 0.32}C${cx - w * 0.16} ${cy + w * 0.48} ${cx - w * 0.45} ${cy + w * 0.42} ${cx - w} ${cy}Z`;
}
function uMouth(cx, cy, w) {
    return `M${cx - w} ${cy}C${cx - w} ${cy + w * 1.35} ${cx + w} ${cy + w * 1.35} ${cx + w} ${cy}C${cx + w * 0.45} ${cy + w * 0.62} ${cx - w * 0.45} ${cy + w * 0.62} ${cx - w} ${cy}Z`;
}
/* Smooth closed cubic. A point [x, y, 1] is a corner (ear tip, beak). */
function smooth(pts, t = 0.16) {
    const n = pts.length;
    let d = "";
    for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % n];
        const p3 = pts[(i + 2) % n];
        const sharpIn = !!p1[2];
        const sharpOut = !!p2[2];
        let c1x, c1y, c2x, c2y;
        if (sharpIn) {
            c1x = p1[0] + (p2[0] - p1[0]) * 0.12;
            c1y = p1[1] + (p2[1] - p1[1]) * 0.12;
        } else {
            const tt = sharpOut ? 0.1 : t;
            c1x = p1[0] + (p2[0] - p0[0]) * tt;
            c1y = p1[1] + (p2[1] - p0[1]) * tt;
        }
        if (sharpOut) {
            c2x = p2[0] + (p1[0] - p2[0]) * 0.12;
            c2y = p2[1] + (p1[1] - p2[1]) * 0.12;
        } else {
            const tt = sharpIn ? 0.1 : t;
            c2x = p2[0] - (p3[0] - p1[0]) * tt;
            c2y = p2[1] - (p3[1] - p1[1]) * tt;
        }
        if (i === 0) d += `M${fx(p1[0])} ${fx(p1[1])}`;
        d += `C${fx(c1x)} ${fx(c1y)} ${fx(c2x)} ${fx(c2y)} ${fx(p2[0])} ${fx(p2[1])}`;
    }
    return d + "Z";
}
function ribbon(pts, w0, w1) {
    const left = [];
    const right = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(n - 1, i + 1)];
        let dx = next[0] - prev[0];
        let dy = next[1] - prev[1];
        const len = Math.hypot(dx, dy) || 1;
        dx /= len;
        dy /= len;
        const w = w0 + (w1 - w0) * (n === 1 ? 0 : i / (n - 1));
        left.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
        right.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
    }
    return smooth(left.concat(right.reverse()), 0.14);
}
function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    return d;
}
function lobe(ang, center, width, amp, power) {
    const x = angDiff(ang, center) / width;
    if (x <= -1 || x >= 1) return 0;
    return amp * Math.pow((1 + Math.cos(Math.PI * x)) * 0.5, power);
}
function ellipseR(ang, side, top, bot) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const sy = s < 0 ? top : bot;
    return 1 / Math.sqrt((c * c) / (side * side) + (s * s) / (sy * sy));
}
/* Sitting friend: rounder head, neck, chest, haunches, and feet, with optional ears. */
function uprightPath(opt) {
    if (opt.bodyPath) return opt.bodyPath;
    const cx = opt.cx ?? 200;
    const cy = opt.cy ?? 176;
    const hw = opt.side ?? 70;
    const top = opt.top ?? 62;
    const bot = opt.bot ?? 112;
    const earH = opt.earH ?? 0;
    const spread = opt.spread ?? 0.4;
    const earW = Math.max(9, (opt.earW ?? 0.2) * hw * 1.35);
    const paw = opt.paw ?? 8;
    const tilt = opt.tilt || 0;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const pts = [];
    const add = (x, y, sharp) => {
        const dx = x - cx;
        const dy = y - cy;
        const p = [cx + dx * ct - dy * st, cy + dx * st + dy * ct];
        if (sharp) p[2] = 1;
        pts.push(p);
    };
    add(cx, cy - top);
    if (earH && opt.earRound) {
        add(cx + hw * 0.42, cy - top * 0.62);
        add(cx + hw * 0.62, cy - top - earH * 0.42);
        add(cx + hw * 0.86, cy - top - earH);
        add(cx + hw * 1.08, cy - top - earH * 0.28);
        add(cx + hw * 0.98, cy - top * 0.18);
    } else if (earH) {
        add(cx + hw * 0.34, cy - top * 0.78);
        add(cx + hw * (0.4 + spread) + earW * 0.06, cy - top - earH * 0.96, 1);
        add(cx + hw * 0.92, cy - top * 0.18);
    } else {
        add(cx + hw * 0.68, cy - top * 0.68);
        add(cx + hw * 0.96, cy - top * 0.12);
    }
    add(cx + hw * 0.86, cy + top * 0.22);
    add(cx + hw * 0.58, cy + top * 0.58);
    add(cx + hw + 8, cy + bot * 0.38);
    add(cx + hw + 14, cy + bot * 0.74);
    add(cx + 28 + paw * 0.2, cy + bot + 2);
    add(cx, cy + bot + 6);
    add(cx - 28 - paw * 0.2, cy + bot + 2);
    add(cx - hw - 14, cy + bot * 0.74);
    add(cx - hw - 8, cy + bot * 0.38);
    add(cx - hw * 0.58, cy + top * 0.58);
    add(cx - hw * 0.86, cy + top * 0.22);
    if (earH && opt.earRound) {
        add(cx - hw * 0.98, cy - top * 0.18);
        add(cx - hw * 1.08, cy - top - earH * 0.28);
        add(cx - hw * 0.86, cy - top - earH);
        add(cx - hw * 0.62, cy - top - earH * 0.42);
        add(cx - hw * 0.42, cy - top * 0.62);
    } else if (earH) {
        add(cx - hw * 0.92, cy - top * 0.18);
        add(cx - hw * (0.4 + spread) - earW * 0.06, cy - top - earH * 0.96, 1);
        add(cx - hw * 0.34, cy - top * 0.78);
    } else {
        add(cx - hw * 0.96, cy - top * 0.12);
        add(cx - hw * 0.68, cy - top * 0.68);
    }
    (opt.lobes || []).forEach(() => {});
    return smooth(pts, 0.15);
}
function innerEarAt(opt, side) {
    if (opt.earPos) {
        const p = opt.earPos;
        const rot = p.rot != null ? (side < 0 ? p.rot : Math.PI - p.rot) : -Math.PI / 2 + side * 0.18;
        const cx = 200 + side * p.dx;
        const cy = p.y;
        const c = Math.cos(rot);
        const s = Math.sin(rot);
        const pt = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
        const len = p.len * 0.62;
        const wid = Math.max(4.5, p.wid * 0.62);
        const tip = pt(len, 0);
        tip[2] = 1;
        return smooth([pt(-len * 0.35, wid), tip, pt(-len * 0.35, -wid), pt(-len * 0.7, 0)], 0.08);
    }
    const cx = opt.cx ?? 200;
    const cy = opt.cy ?? 176;
    const hw = opt.side ?? 70;
    const top = opt.top ?? 62;
    const earH = opt.earH ?? 28;
    const spread = opt.spread ?? 0.4;
    const longEar = (opt.earH ?? 0) > 50;
    const ex = longEar ? cx + side * 30 : cx + side * hw * (0.36 + spread * 0.72);
    const ey = longEar ? cy - top - 28 : cy - top - earH * 0.48;
    const len = Math.max(11, Math.min(40, earH * (longEar ? 0.62 : 0.5)));
    const wid = Math.max(5.5, len * (opt.earRound ? 0.58 : 0.34));
    return feather(ex, ey, len, wid, -Math.PI / 2 + side * 0.18);
}
function sitBody(pts) {
    return smooth(pts, 0.12);
}
function feather(cx, cy, len, wid, rot) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const p = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
    const tip = p(len, 0);
    tip[2] = 1;
    return smooth([p(-len * 0.2, 0), p(len * 0.2, wid), tip, p(len * 0.2, -wid)], 0.18);
}
function fluffyCloud(cx, cy, s) {
    const w = s;
    return `M${fx(cx - w)} ${fx(cy + s * 0.1)}C${fx(cx - w * 1.08)} ${fx(cy - s * 0.38)} ${fx(cx - w * 0.7)} ${fx(cy - s * 0.88)} ${fx(cx - w * 0.32)} ${fx(cy - s * 0.4)}C${fx(cx - w * 0.18)} ${fx(cy - s * 1.12)} ${fx(cx + w * 0.22)} ${fx(cy - s * 1.14)} ${fx(cx + w * 0.3)} ${fx(cy - s * 0.42)}C${fx(cx + w * 0.5)} ${fx(cy - s * 0.96)} ${fx(cx + w * 1.1)} ${fx(cy - s * 0.42)} ${fx(cx + w)} ${fx(cy + s * 0.12)}C${fx(cx + w * 0.52)} ${fx(cy + s * 0.42)} ${fx(cx - w * 0.48)} ${fx(cy + s * 0.44)} ${fx(cx - w)} ${fx(cy + s * 0.1)}Z`;
}
function rayDrop(cx, cy, ang) {
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const px = -uy;
    const py = ux;
    const r0 = 22;
    const r1 = 44;
    const w = 5.4;
    const a = [cx + ux * r0 + px * w, cy + uy * r0 + py * w];
    const b = [cx + ux * r0 - px * w, cy + uy * r0 - py * w];
    const tip = [cx + ux * r1, cy + uy * r1, 1];
    const m = (r0 + r1) * 0.5;
    return smooth([a, [cx + ux * m + px * w * 0.7, cy + uy * m + py * w * 0.7], tip, [cx + ux * m - px * w * 0.7, cy + uy * m - py * w * 0.7], b], 0.14);
}
function sunPretty(cx, cy) {
    const o = [R(Cc(cx, cy, 15), { g: "sun" })];
    for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 8;
        o.push(R(rayDrop(cx, cy, a), { g: "ray" }));
    }
    return o;
}
function grassyHill(y) {
    return `M0 ${fx(y + 18)}C40 ${fx(y - 8)} 70 ${fx(y + 10)} 110 ${fx(y - 2)}C150 ${fx(y - 16)} 190 ${fx(y + 6)} 230 ${fx(y - 10)}C280 ${fx(y - 18)} 320 ${fx(y + 4)} 360 ${fx(y - 6)}C380 ${fx(y - 12)} 400 ${fx(y)} 400 ${fx(y + 2)}V400H0Z`;
}
function waterPath(y) {
    return `M0 ${fx(y)}C50 ${fx(y - 16)} 110 ${fx(y + 10)} 170 ${fx(y - 8)}C230 ${fx(y - 18)} 290 ${fx(y + 8)} 350 ${fx(y - 10)}C380 ${fx(y - 6)} 400 ${fx(y)} 400 ${fx(y + 4)}V400H0Z`;
}
function leafPretty(cx, cy, s, rot) {
    return feather(cx, cy, s, s * 0.38, rot);
}
function bladePretty(x, y, h, lean) {
    return smooth([
        [x - 6, y],
        [x + lean * 0.3 - 4, y - h * 0.5],
        [x + lean, y - h, 1],
        [x + lean * 0.35 + 5, y - h * 0.48],
        [x + 6, y],
    ], 0.14);
}
function petalBlob(cx, cy, ang, len, wid) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const p = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
    return smooth([
        p(len * 0.18, 0),
        p(len * 0.58, wid * 0.92),
        p(len, wid * 0.12),
        p(len * 0.58, -wid * 0.92),
    ], 0.2);
}
function flowerAt(cx, cy, len) {
    const o = [];
    for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 5;
        o.push(R(petalBlob(cx, cy, a, len, len * 0.42), { g: "petal" }));
    }
    o.push(R(Cc(cx, cy, Math.max(10, len * 0.3)), { g: "core" }));
    return o;
}
function hollyAt(cx, cy) {
    return [
        R(leafPretty(cx - 12, cy, 20, -0.9), { g: "leaf" }),
        R(leafPretty(cx + 14, cy - 2, 20, 0.8), { g: "leaf" }),
        R(Cc(cx, cy + 12, 10), { g: "berry" }),
        R(Cc(cx + 14, cy + 18, 10), { g: "berry" }),
        R(Cc(cx + 2, cy + 26, 10), { g: "berry" }),
    ];
}
function perch(y) {
    return smooth([
        [-4, y], [70, y - 10], [150, y + 2], [230, y - 8], [310, y + 2], [404, y - 6],
        [404, y + 14], [300, y + 16], [210, y + 20], [120, y + 14], [20, y + 16], [-4, y + 12],
    ], 0.12);
}
function flakeShape(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 12; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 6;
        const rad = i % 2 === 0 ? r : r * 0.42;
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    return smooth(pts, 0.12);
}
function pineShape(cx, top, bot, w) {
    const h = bot - top;
    return smooth([
        [cx, top, 1],
        [cx + w * 0.38, top + h * 0.28],
        [cx + w * 0.22, top + h * 0.3],
        [cx + w * 0.58, top + h * 0.58],
        [cx + w * 0.34, top + h * 0.6],
        [cx + w * 0.72, bot],
        [cx - w * 0.72, bot],
        [cx - w * 0.34, top + h * 0.6],
        [cx - w * 0.58, top + h * 0.58],
        [cx - w * 0.22, top + h * 0.3],
        [cx - w * 0.38, top + h * 0.28],
    ], 0.08);
}
function prettyScene(kind, opt) {
    opt = opt || {};
    const o = [R(BG, { g: "bg" })];
    const flip = !!opt.flip;
    if (kind === "night") {
        const mx = flip ? 328 : 62;
        o.push(R(Cc(mx, 54, 24), { g: "moon" }));
        o.push(R(Cc(mx - 7, 48, 9), { g: "crater" }));
        o.push(R(fluffyCloud(flip ? 180 : 168, 46, 32), { g: "cloud" }));
        o.push(R(softStar(flip ? 64 : 332, 40, 14), { g: "star" }));
        o.push(R(softStar(flip ? 40 : 294, 86, 11), { g: "star" }));
    } else {
        o.push(...sunPretty(flip ? 64 : 338, 50));
        o.push(R(fluffyCloud(flip ? 292 : 74, 48, 36), { g: "cloud" }));
    }
    if (kind === "sea" || kind === "swim") {
        o.push(R(waterPath(148), { g: "water" }));
        o.push(R(grassyHill(318), { g: "sand" }));
        o.push(R(leafPretty(36, 286, 24, -0.5), { g: "weed" }));
        o.push(R(leafPretty(362, 292, 22, 0.7), { g: "weed" }));
        o.push(R(Cc(44, 112, 11), { g: "bub" }));
        o.push(R(Cc(352, 118, 12), { g: "bub" }));
    } else if (kind === "pond") {
        o.push(R(grassyHill(248), { g: "bank" }));
        o.push(R(waterPath(308), { g: "water" }));
        o.push(...flowerAt(58, 328, 16));
        o.push(R(leafPretty(348, 262, 20, 0.6), { g: "leaf" }));
        o.push(R(bladePretty(32, 270, 44, -8), { g: "reed" }));
        o.push(R(bladePretty(364, 274, 38, 8), { g: "reed" }));
    } else if (kind === "snow" || kind === "ice") {
        o.push(R(grassyHill(300), { g: "snow" }));
        if (kind === "snow") o.push(...hollyAt(flip ? 336 : 52, 268));
        o.push(R(flakeShape(flip ? 210 : 150, 40, 12), { g: "flake" }));
        o.push(R(flakeShape(flip ? 260 : 100, 96, 13), { g: "flake" }));
    } else if (kind === "night") {
        o.push(R(grassyHill(308), { g: "ground" }));
        o.push(R(leafPretty(36, 286, 18, -0.5), { g: "leaf" }));
        o.push(...flowerAt(40, 332, 14));
    } else if (kind === "beach") {
        o.push(R(grassyHill(304), { g: "sand" }));
        o.push(R(softStar(46, 332, 13), { g: "star" }));
        o.push(R(leafPretty(358, 278, 18, 0.5), { g: "leaf" }));
        o.push(R(bladePretty(34, 312, 30, -6), { g: "grass" }));
    } else {
        o.push(R(grassyHill(318), { g: "ground" }));
        o.push(R(bladePretty(30, 332, 42, -8), { g: "grass" }));
        o.push(R(bladePretty(56, 340, 32, 6), { g: "grass" }));
        o.push(R(bladePretty(342, 334, 38, 7), { g: "grass" }));
        o.push(R(bladePretty(370, 342, 30, -5), { g: "grass" }));
        o.push(...flowerAt(46, 308, 17));
        o.push(...flowerAt(356, 316, 16));
        o.push(R(leafPretty(26, 262, 16, -0.7), { g: "leaf" }));
        o.push(R(leafPretty(376, 258, 16, 0.8), { g: "leaf" }));
    }
    return o;
}
function lashLine(cx, y, dx, er, sleepy, sides) {
    let d = "";
    for (const s of sides) {
        const ex = cx + s * dx;
        d += `M${fx(ex - er * 0.5)} ${fx(y - er * 0.85)}Q${fx(ex)} ${fx(y - er * 1.12)} ${fx(ex + er * 0.52)} ${fx(y - er * 0.82)}`;
        if (sleepy)
            d += `M${fx(ex - er * 0.6)} ${fx(y + er * 0.08)}Q${fx(ex)} ${fx(y + er * 0.42)} ${fx(ex + er * 0.6)} ${fx(y + er * 0.08)}`;
    }
    return d;
}
function whiskers(cx, cy, len, side) {
    let d = "";
    const list = side ? [side] : [-1, 1];
    for (const s of list) {
        d += `M${fx(cx + s * 18)} ${fx(cy - 5)}Q${fx(cx + s * len * 0.55)} ${fx(cy - 14)} ${fx(cx + s * len)} ${fx(cy - 7)}`;
        d += `M${fx(cx + s * 18)} ${fx(cy + 1)}Q${fx(cx + s * len * 0.6)} ${fx(cy)} ${fx(cx + s * len)} ${fx(cy + 5)}`;
        d += `M${fx(cx + s * 16)} ${fx(cy + 6)}Q${fx(cx + s * len * 0.5)} ${fx(cy + 9)} ${fx(cx + s * len * 0.78)} ${fx(cy + 11)}`;
    }
    return d;
}
function kawaiiFace(opt) {
    const y = opt.ey ?? 184;
    const dx = opt.dx ?? 28;
    const er = Math.min(opt.er ?? 12.5, 12.5);
    const cx = opt.cx ?? 200;
    const mouth = opt.mouth ?? "w";
    const sides = opt.eyes === 1 ? [opt.side || 1] : [-1, 1];
    const hr = Math.min(6.5, Math.max(4.5, er * 0.32));
    const hr2 = Math.max(3.4, Math.min(5, er * 0.24));
    const o = [];
    for (const s of sides) {
        const ex = cx + s * dx;
        o.push(R(E(ex + s * er * 1.15, y + er * 1.05, Math.max(12, er * 0.7), Math.max(8, er * 0.42)), { g: "blush" }));
        o.push(R(E(ex, y, er * 0.78, er * 0.92), { base: "ink", g: "eye" }));
        if (opt.sleepy)
            o.push(R(E(ex, y - er * 0.08, er * 0.86, er * 0.38), { g: "lid" }));
        const hy = opt.sleepy ? y + er * 0.18 : y - er * 0.22;
        o.push(R(Cc(ex + er * 0.18, hy, hr), { base: "white", g: "hl" }));
        if (!opt.sleepy)
            o.push(R(Cc(ex - er * 0.28, y + er * 0.28, hr2), { base: "white", g: "hl2" }));
    }
    o.push(L(lashLine(cx, y, dx, er, !!opt.sleepy, sides)));
    if (opt.nose) {
        const nx = cx + (opt.noseX || 0);
        const ny = opt.noseY != null ? opt.noseY : y + er * 1.05;
        const s = opt.nose;
        const d = opt.noseShape === "tri"
            ? smooth([[nx, ny + s * 0.7, 1], [nx - s, ny - s * 0.2], [nx + s, ny - s * 0.2]], 0.12)
            : E(nx, ny, s, s * (opt.noseShape === "wide" ? 0.62 : 0.75));
        o.push(R(d, { g: "nose" }));
    }
    if (mouth !== "none") {
        const mx = cx + (opt.mouthX || 0);
        const my = opt.my != null ? opt.my : y + er * 1.42;
        const w = opt.mw || 12;
        const d = mouth === "u" ? uMouth(mx, my, w) : mouth === "w" ? omegaMouth(mx, my, w) : smileMouth(mx, my, w);
        o.push(R(d, { g: "mouth" }));
        if (opt.tongue)
            o.push(R(E(mx, my + w * 0.85, Math.max(12, w * 0.62), Math.max(10, w * 0.48)), { g: "tongue" }));
    }
    if (opt.whisker)
        o.push(L(whiskers(cx + (opt.whiskerX || 0), opt.wy != null ? opt.wy : y + er * 0.95, opt.whisker, opt.eyes === 1 ? (opt.side || 1) : 0)));
    return o;
}
function faceOn(o, opt) {
    const face = opt.face || {};
    const cy = opt.cy ?? 176;
    const er = Math.min(face.er || 15, 15);
    const ey = face.ey != null ? face.ey : cy + 8;
    o.push(...kawaiiFace(Object.assign({
        cx: opt.cx ?? 200,
        ey: ey,
        dx: 26,
        er: 12.5,
        mouth: "w",
        mw: 11,
        nose: 7,
        noseShape: "tri",
        noseY: ey + Math.round(er * 1.05),
        my: ey + Math.round(er * 1.38),
    }, face)));
}
function bellyAt(opt) {
    const cx = opt.cx ?? 200;
    const cy = (opt.cy ?? 176) + 52;
    return smooth([
        [cx, cy - 18],
        [cx + 24, cy - 2],
        [cx + 20, cy + 20],
        [cx, cy + 28],
        [cx - 20, cy + 20],
        [cx - 24, cy - 2],
    ], 0.18);
}
function curlTail(cx, cy, side) {
    const s = side || 1;
    return ribbon([
        [cx + s * 36, cy + 48],
        [cx + s * 72, cy + 78],
        [cx + s * 104, cy + 52],
        [cx + s * 96, cy + 18],
        [cx + s * 68, cy + 10],
    ], 12, 8);
}
function bowAt(x, y) {
    return [
        R(`M${x} ${y}C${x - 14} ${y - 20} ${x - 32} ${y - 10} ${x - 26} ${y + 2}C${x - 32} ${y + 14} ${x - 12} ${y + 22} ${x} ${y}Z`, { g: "bow" }),
        R(`M${x} ${y}C${x + 14} ${y - 20} ${x + 32} ${y - 10} ${x + 26} ${y + 2}C${x + 32} ${y + 14} ${x + 12} ${y + 22} ${x} ${y}Z`, { g: "bow" }),
        R(Cc(x, y, 8), { g: "knot" }),
    ];
}
function scarfOn(y) {
    return [
        R(smooth([
            [128, y], [200, y - 14], [272, y], [264, y + 20], [200, y + 12], [136, y + 20],
        ], 0.16), { g: "scarf" }),
        R(ribbon([[248, y + 12], [274, y + 54], [256, y + 80]], 11, 9), { g: "scarf" }),
    ];
}
function mitten(cx, cy, side) {
    const s = side || -1;
    return smooth([
        [cx, cy + 8],
        [cx + s * 8, cy - 20],
        [cx + s * 24, cy - 30],
        [cx + s * 34, cy - 12],
        [cx + s * 22, cy + 10],
        [cx + s * 8, cy + 14],
    ], 0.16);
}
function putBody(o, opt) {
    (opt.behind || []).forEach((part) => o.push(part));
    o.push(R(uprightPath(opt), { g: "body" }));
    if (opt.belly !== false)
        o.push(R(bellyAt(opt), { g: "belly" }));
    if (opt.earH) {
        o.push(R(innerEarAt(opt, -1), { g: "ear" }));
        o.push(R(innerEarAt(opt, 1), { g: "ear" }));
    }
    (opt.marks || []).forEach((part) => o.push(part));
}
const CAT = { earH: 28, earW: 0.22, spread: 0.4, side: 68, top: 62, bot: 112, paw: 8 };
const BUN = { earH: 78, earW: 0.22, spread: 0.22, side: 62, top: 56, bot: 114, paw: 7 };
const BEAR = { earH: 16, earW: 0.4, spread: 0.62, side: 72, top: 62, bot: 110, paw: 9 };
const FOX = { earH: 38, earW: 0.18, spread: 0.34, side: 64, top: 58, bot: 108, paw: 7 };
function catBody() {
    return sitBody([
        [200, 148], [176, 140], [150, 136, 1],
        [140, 112], [132, 90, 1], [162, 112], [184, 134, 1],
        [158, 158], [136, 182], [126, 212], [130, 246],
        [150, 274], [176, 290], [200, 296], [224, 290],
        [250, 274], [270, 246], [274, 212], [264, 182],
        [242, 160], [216, 134, 1], [238, 112], [268, 90, 1],
        [260, 112], [250, 136, 1], [224, 140],
    ]);
}
function cat() {
    const o = prettyScene("meadow");
    const opt = Object.assign({ cy: 168, bodyPath: catBody(), earPos: { dx: 42, y: 126, len: 14, wid: 7, rot: -1.85 } }, CAT);
    o.push(R(curlTail(200, 176, 1), { g: "tail" }));
    putBody(o, opt);
    o.push(R(mitten(118, 214, -1), { g: "paw" }));
    o.push(R(ribbon([[168, 248], [156, 278]], 7, 6), { g: "stripe" }));
    o.push(R(ribbon([[232, 252], [244, 282]], 7, 6), { g: "stripe" }));
    faceOn(o, { cy: 168, face: { whisker: 36, nose: 7, noseShape: "tri", ey: 162, dx: 24 } });
    o.push(...bowAt(108, 158));
    return o;
}
function bunnyBody() {
    return sitBody([
        [162, 74, 1], [150, 100], [144, 128, 1], [132, 156],
        [120, 184], [116, 218], [128, 252], [160, 278],
        [200, 286], [240, 278], [272, 252], [284, 218],
        [280, 184], [268, 156], [256, 128, 1], [250, 100],
        [238, 74, 1], [220, 104], [214, 126, 1], [200, 140], [186, 126, 1], [180, 104],
    ]);
}
function bunny() {
    const o = prettyScene("meadow", { flip: true });
    const opt = Object.assign({ cy: 178, bodyPath: bunnyBody(), earPos: { dx: 34, y: 112, len: 16, wid: 6, rot: -1.62 } }, BUN);
    o.push(R(smooth([
        [258, 236], [286, 220], [304, 242], [280, 262], [254, 250],
    ], 0.16), { g: "tail" }));
    putBody(o, opt);
    o.push(...flowerAt(92, 248, 16));
    faceOn(o, { cy: 178, face: { whisker: 32, nose: 7, noseShape: "tri", ey: 172, dx: 22 } });
    o.push(...bowAt(228, 118));
    return o;
}
function bearBody() {
    return sitBody([
        [200, 112], [164, 104], [138, 124], [126, 154],
        [122, 184], [136, 206],
        [112, 228], [104, 262], [118, 292],
        [112, 316], [136, 328], [164, 318], [172, 292],
        [200, 286],
        [228, 292], [236, 318], [264, 328], [288, 316],
        [282, 292], [296, 262], [288, 228],
        [264, 206], [278, 184], [274, 154], [262, 124], [236, 104],
    ]);
}
function bear() {
    const o = prettyScene("meadow");
    const opt = Object.assign({ cy: 172, belly: false, bodyPath: bearBody() }, BEAR, { earH: 0 });
    o.push(R(roundEar(142, 118, 20), { g: "ear" }));
    o.push(R(roundEar(258, 118, 20), { g: "ear" }));
    putBody(o, opt);
    o.push(R(roundEar(142, 120, 10), { g: "ear" }));
    o.push(R(roundEar(258, 120, 10), { g: "ear" }));
    o.push(R(smooth([
        [200, 198], [228, 206], [230, 232], [200, 242], [170, 232], [172, 206],
    ], 0.16), { g: "muzzle" }));
    o.push(R(smooth([
        [300, 286, 1], [318, 304], [312, 328], [300, 336], [288, 328], [282, 304],
    ], 0.16), { g: "berry" }));
    o.push(R(leafPretty(290, 286, 12, -0.7), { g: "calyx" }));
    o.push(R(leafPretty(310, 284, 12, 0.6), { g: "calyx" }));
    faceOn(o, { cy: 172, face: { nose: 8, noseShape: "wide", mouth: "smile", mw: 12, whisker: 0, ey: 168, dx: 24 } });
    return o;
}
function foxBody() {
    return sitBody([
        [200, 150], [176, 142], [148, 138, 1],
        [136, 112], [128, 86, 1], [160, 110], [186, 136, 1],
        [156, 160], [134, 188], [124, 218], [128, 252],
        [150, 278], [176, 294], [200, 300], [224, 294],
        [250, 278], [272, 252], [276, 218], [266, 188],
        [244, 162], [214, 136, 1], [240, 110], [272, 86, 1],
        [264, 112], [252, 138, 1], [224, 142],
    ]);
}
function fox() {
    const o = prettyScene("meadow", { flip: true });
    const opt = Object.assign({ cy: 172, bodyPath: foxBody(), earPos: { dx: 40, y: 128, len: 14, wid: 7, rot: -1.85 } }, FOX);
    o.push(R(ribbon([
        [226, 246], [278, 286], [332, 268], [358, 228], [340, 206],
    ], 26, 16), { g: "tail" }));
    o.push(R(smooth([
        [340, 218], [364, 214], [366, 238], [338, 242],
    ], 0.16), { g: "tip" }));
    putBody(o, opt);
    o.push(R(smooth([
        [200, 214], [226, 226], [218, 256], [182, 250], [176, 224],
    ], 0.16), { g: "belly" }));
    faceOn(o, { cy: 172, face: { whisker: 32, nose: 7, noseShape: "tri", ey: 166, dx: 22 } });
    return o;
}
function puppyBody() {
    return sitBody([
        [200, 114], [168, 104], [144, 122], [130, 152],
        [124, 182], [138, 204],
        [114, 226], [106, 260], [120, 290],
        [114, 316], [138, 328], [166, 318], [174, 292],
        [200, 286],
        [226, 292], [234, 318], [262, 328], [286, 316],
        [280, 290], [294, 260], [286, 226],
        [262, 204], [276, 182], [270, 152], [256, 122], [232, 104],
    ]);
}
function puppy() {
    const o = prettyScene("meadow");
    const opt = { cy: 172, side: 68, top: 62, bot: 110, earH: 0, paw: 8, bodyPath: puppyBody() };
    o.push(R(smooth([
        [138, 142], [104, 150], [90, 196], [108, 238], [140, 214], [150, 168],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [262, 142], [296, 150], [310, 196], [292, 238], [260, 214], [250, 168],
    ], 0.16), { g: "ear" }));
    putBody(o, opt);
    o.push(R(ribbon([[246, 246], [296, 262], [322, 226], [304, 198]], 11, 8), { g: "tail" }));
    o.push(R(smooth([
        [158, 228], [200, 216], [242, 228], [234, 244], [166, 244],
    ], 0.14), { g: "collar" }));
    o.push(R(Cc(200, 250, 10), { g: "tag" }));
    faceOn(o, { cy: 172, face: { mouth: "smile", tongue: true, mw: 12, whisker: 28, nose: 8, noseShape: "wide", ey: 166, dx: 24 } });
    return o;
}
function pandaBody() {
    return sitBody([
        [200, 122], [166, 112], [140, 132], [126, 162],
        [118, 200], [124, 238], [150, 268], [200, 280],
        [250, 268], [276, 238], [282, 200], [274, 162],
        [260, 132], [234, 112],
    ]);
}
function panda() {
    const o = prettyScene("forest");
    const opt = { cy: 176, side: 70, top: 62, bot: 110, earH: 0, paw: 8, bodyPath: pandaBody() };
    o.push(R(roundEar(142, 116, 22), { g: "ear" }));
    o.push(R(roundEar(258, 116, 22), { g: "ear" }));
    putBody(o, opt);
    o.push(R(smooth([
        [132, 230], [112, 246], [116, 296], [146, 304], [156, 264], [154, 234],
    ], 0.16), { g: "limb" }));
    o.push(R(smooth([
        [268, 230], [288, 246], [284, 296], [254, 304], [244, 264], [246, 234],
    ], 0.16), { g: "limb" }));
    o.push(R(smooth([
        [154, 160], [186, 148], [196, 188], [166, 202], [138, 182],
    ], 0.16), { g: "patch" }));
    o.push(R(smooth([
        [246, 160], [214, 148], [204, 188], [234, 202], [262, 182],
    ], 0.16), { g: "patch" }));
    o.push(R(limbBamboo(336, 150, 250), { g: "bamboo" }));
    o.push(R(leafPretty(352, 168, 18, 0.9), { g: "leaf" }));
    o.push(R(leafPretty(318, 196, 16, 2.4), { g: "leaf" }));
    faceOn(o, { cy: 176, face: { ey: 172, er: 14, dx: 26, nose: 9, noseShape: "wide", mouth: "smile", my: 214, noseY: 196 } });
    return o;
}
function roundEar(cx, cy, s) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 10;
        pts.push([cx + Math.cos(a) * s, cy + Math.sin(a) * s * 0.94]);
    }
    return smooth(pts, 0.12);
}
function limbBamboo(x, y, h) {
    return smooth([
        [x - 8, y], [x + 8, y], [x + 9, y + h], [x - 9, y + h],
    ], 0.08);
}
function hamsterBody() {
    return sitBody([
        [200, 116], [168, 108], [146, 96], [132, 114], [140, 136],
        [118, 158], [112, 186], [128, 208],
        [104, 230], [98, 264], [112, 292],
        [108, 316], [132, 328], [160, 318], [168, 292],
        [200, 286],
        [232, 292], [240, 318], [268, 328], [292, 316],
        [288, 292], [302, 264], [296, 230],
        [272, 208], [288, 186], [282, 158], [260, 136],
        [268, 114], [254, 96], [232, 108],
    ]);
}
function hamster() {
    const o = prettyScene("meadow");
    const opt = { cy: 182, side: 70, top: 60, bot: 104, earH: 22, earW: 0.3, spread: 0.5, paw: 7, earRound: true, bodyPath: hamsterBody(), earPos: { dx: 48, y: 122, len: 12, wid: 8, rot: -1.2 } };
    putBody(o, opt);
    o.push(R(smooth([[162, 196], [138, 192], [134, 214], [160, 222], [172, 208]], 0.16), { g: "pouch" }));
    o.push(R(smooth([[238, 196], [262, 192], [266, 214], [240, 222], [228, 208]], 0.16), { g: "pouch" }));
    o.push(R(feather(318, 292, 18, 10, 0.3), { g: "seed" }));
    o.push(...zee(40, 130, 32));
    faceOn(o, { cy: 182, face: { sleepy: true, mouth: "w", mw: 11, nose: 7, whisker: 26, er: 15, ey: 176, dx: 22 } });
    return o;
}
function redpanda() {
    const o = prettyScene("meadow", { flip: true });
    const opt = Object.assign({ cy: 172, bodyPath: foxBody(), earPos: { dx: 40, y: 128, len: 14, wid: 7, rot: -1.85 } }, FOX, { earH: 34, spread: 0.38 });
    o.push(R(ribbon([[230, 226], [288, 252], [332, 214], [320, 172]], 15, 12), { g: "tail" }));
    o.push(R(ribbon([[266, 240], [298, 230]], 9, 8), { g: "stripe" }));
    o.push(R(ribbon([[298, 208], [322, 192]], 9, 8), { g: "stripe" }));
    putBody(o, opt);
    o.push(R(smooth([[160, 168], [188, 160], [192, 188], [162, 196], [148, 180]], 0.16), { g: "mask" }));
    o.push(R(smooth([[240, 168], [212, 160], [208, 188], [238, 196], [252, 180]], 0.16), { g: "mask" }));
    faceOn(o, { cy: 172, face: { whisker: 30, nose: 7, ey: 166, dx: 22 } });
    return o;
}
function koala() {
    const o = prettyScene("meadow");
    const opt = {
        cy: 176, side: 68, top: 60, bot: 106, earH: 0, paw: 8,
        bodyPath: sitBody([
            [200, 114], [166, 106], [142, 126], [130, 156],
            [126, 186], [140, 208],
            [114, 230], [106, 264], [120, 294],
            [114, 318], [138, 330], [166, 320], [174, 294],
            [200, 288],
            [226, 294], [234, 320], [262, 330], [286, 318],
            [280, 294], [294, 264], [286, 230],
            [260, 208], [274, 186], [270, 156], [258, 126], [234, 106],
        ]),
    };
    o.push(R(roundEar(112, 142, 34), { g: "ear" }));
    o.push(R(roundEar(288, 142, 34), { g: "ear" }));
    o.push(R(smooth([[360, 150], [382, 144], [390, 230], [366, 240], [348, 214], [346, 162]], 0.16), { g: "trunk" }));
    o.push(R(leafPretty(340, 168, 18, -1.2), { g: "leaf" }));
    o.push(R(leafPretty(394, 176, 16, 0.9), { g: "leaf" }));
    o.push(R(leafPretty(378, 142, 14, -0.25), { g: "leaf" }));
    putBody(o, opt);
    o.push(R(roundEar(112, 144, 16), { g: "inner" }));
    o.push(R(roundEar(288, 144, 16), { g: "inner" }));
    o.push(R(smooth([
        [200, 196], [226, 204], [224, 232], [200, 240], [176, 232], [174, 204],
    ], 0.16), { g: "nose" }));
    faceOn(o, { face: { nose: 0, mouth: "smile", my: 232, mw: 12, ey: 174, er: 15, dx: 24 } });
    return o;
}
function mouse() {
    const o = prettyScene("meadow");
    const opt = {
        cy: 186, side: 58, top: 54, bot: 94, earH: 0, paw: 7,
        bodyPath: sitBody([
            [200, 130], [174, 122], [154, 142], [146, 168],
            [142, 196], [154, 216],
            [128, 238], [120, 270], [132, 298],
            [126, 318], [148, 330], [174, 320], [182, 296],
            [200, 290],
            [218, 296], [226, 320], [252, 330], [274, 318],
            [268, 298], [280, 270], [272, 238],
            [246, 216], [258, 196], [254, 168], [246, 142], [226, 122],
        ]),
    };
    o.push(R(roundEar(132, 156, 34), { g: "ear" }));
    o.push(R(roundEar(268, 156, 34), { g: "ear" }));
    o.push(R(ribbon([[236, 268], [300, 286], [344, 250], [332, 210]], 7, 5), { g: "tail" }));
    putBody(o, opt);
    o.push(R(roundEar(128, 156, 18), { g: "inner" }));
    o.push(R(roundEar(272, 156, 18), { g: "inner" }));
    o.push(R(smooth([[330, 300], [312, 282], [324, 256], [356, 262], [362, 294], [344, 314]], 0.16), { g: "cheese" }));
    o.push(R(Cc(332, 278, 10), { g: "hole" }));
    o.push(R(Cc(348, 296, 10), { g: "hole" }));
    faceOn(o, { cy: 186, face: { er: 14, dx: 20, whisker: 34, nose: 6, noseShape: "tri", mw: 10, ey: 180 } });
    return o;
}
function pigletBody() {
    return sitBody([
        [200, 136], [170, 126], [150, 116],
        [124, 98], [104, 112], [112, 136], [138, 144], [158, 128],
        [140, 158], [128, 196], [124, 232], [136, 262],
        [124, 292], [116, 316], [140, 328], [166, 318], [174, 294],
        [200, 288],
        [226, 294], [234, 318], [260, 328], [284, 316],
        [276, 292], [264, 262], [276, 232], [272, 196], [260, 158], [242, 128],
        [262, 144], [288, 136], [296, 112], [276, 98],
        [250, 116], [230, 126],
    ]);
}
function piglet() {
    const o = prettyScene("meadow");
    const opt = { cy: 174, side: 70, top: 62, bot: 108, earH: 20, earW: 0.2, spread: 0.46, paw: 7, bodyPath: pigletBody(), earPos: { dx: 50, y: 120, len: 16, wid: 9, rot: -1.85 } };
    o.push(R(ribbon([[246, 226], [296, 210], [314, 238], [288, 254], [266, 236]], 8, 7), { g: "tail" }));
    putBody(o, opt);
    o.push(R(smooth([
        [200, 188], [228, 196], [230, 220], [200, 228], [170, 220], [172, 196],
    ], 0.14), { g: "snout" }));
    o.push(R(E(188, 210, 7, 9), { g: "nostril" }));
    o.push(R(E(212, 210, 7, 9), { g: "nostril" }));
    faceOn(o, { face: { nose: 0, mouth: "none", ey: 172, er: 15, dx: 24 } });
    return o;
}
function deerBody() {
    return sitBody([
        [200, 124], [172, 114], [146, 92], [128, 112], [140, 148],
        [124, 168], [116, 200], [120, 234], [132, 262],
        [122, 292], [114, 316], [138, 328], [164, 318], [172, 294],
        [200, 288],
        [228, 294], [236, 318], [262, 328], [286, 316],
        [278, 292], [268, 262], [280, 234], [284, 200],
        [276, 168], [260, 148], [272, 112], [254, 92], [228, 114],
    ]);
}
function deer() {
    const o = prettyScene("meadow");
    const opt = { cy: 178, side: 62, top: 58, bot: 106, earH: 30, earW: 0.16, spread: 0.58, paw: 6, bodyPath: deerBody(), earPos: { dx: 52, y: 118, len: 28, wid: 11, rot: -1.15 } };
    o.push(R(ribbon([[174, 140], [166, 104], [158, 70], [154, 46]], 5.2, 2.4), { g: "antler" }));
    o.push(R(ribbon([[164, 98], [142, 78], [136, 58]], 4.2, 2.2), { g: "tine" }));
    o.push(R(ribbon([[226, 140], [234, 104], [242, 70], [246, 46]], 5.2, 2.4), { g: "antler" }));
    o.push(R(ribbon([[236, 98], [258, 78], [264, 58]], 4.2, 2.2), { g: "tine" }));
    putBody(o, opt);
    o.push(R(Cc(154, 248, 11), { g: "spot" }));
    o.push(R(Cc(246, 248, 11), { g: "spot" }));
    faceOn(o, { cy: 178, face: { er: 14, dx: 22, nose: 8, noseShape: "wide", mouth: "u", mw: 10, ey: 172 } });
    return o;
}
function unicornBody() {
    return sitBody([
        [200, 148], [176, 140], [152, 136, 1],
        [142, 114], [134, 94, 1], [164, 114], [184, 134, 1],
        [156, 160], [138, 196], [132, 232], [144, 266],
        [168, 288], [200, 296], [232, 288], [256, 266],
        [268, 232], [262, 196], [244, 162], [216, 134, 1],
        [236, 114], [266, 94, 1], [258, 114], [248, 136, 1],
        [224, 140],
    ]);
}
function unicorn() {
    const o = prettyScene("garden");
    const opt = { cy: 178, side: 66, top: 60, bot: 108, earH: 22, earW: 0.16, spread: 0.3, paw: 7, bodyPath: unicornBody(), earPos: { dx: 38, y: 128, len: 12, wid: 6, rot: -1.85 } };
    o.push(R(curlTail(200, 186, -1), { g: "tail" }));
    putBody(o, opt);
    o.push(R(feather(124, 206, 22, 10, -2.6), { g: "mane" }));
    o.push(R(feather(136, 166, 20, 10, -2.1), { g: "mane" }));
    o.push(R(feather(152, 132, 18, 9, -1.7), { g: "mane" }));
    o.push(R(ribbon([[200, 118], [198, 92], [206, 68]], 8, 5), { g: "horn" }));
    o.push(R(ribbon([[192, 100], [208, 94]], 4.5, 4.5), { g: "band" }));
    o.push(R(ribbon([[194, 82], [208, 76]], 4.5, 4.5), { g: "band" }));
    faceOn(o, { cy: 178, face: { nose: 8, mouth: "smile", mw: 12, ey: 172, dx: 22 } });
    o.push(...bowAt(232, 148));
    return o;
}
function snowpuff() {
    const o = prettyScene("snow");
    const opt = {
        cy: 184, side: 68, top: 60, bot: 106, earH: 0, paw: 7,
        bodyPath: sitBody([
            [200, 132], [170, 122], [146, 140], [132, 170],
            [124, 208], [130, 246], [154, 276], [200, 288],
            [246, 276], [270, 246], [276, 208], [268, 170],
            [254, 140], [230, 122],
        ]),
    };
    o.push(R(ribbon([[246, 258], [306, 276], [344, 242], [328, 212]], 16, 12), { g: "tail" }));
    o.push(R(smooth([[332, 204], [354, 200], [356, 224], [330, 228]], 0.16), { g: "tip" }));
    putBody(o, opt);
    o.push(R(smooth([
        [136, 122], [200, 108], [264, 122], [256, 138], [200, 130], [144, 138],
    ], 0.14), { g: "brim" }));
    o.push(R(smooth([
        [168, 116], [176, 76], [200, 58], [224, 76], [232, 116], [200, 104],
    ], 0.16), { g: "hat" }));
    o.push(R(Cc(200, 52, 12), { g: "pom" }));
    o.push(R(roundEar(140, 154, 15), { g: "ear" }));
    o.push(R(roundEar(260, 154, 15), { g: "ear" }));
    o.push(...scarfOn(232));
    o.push(R(mitten(116, 208, -1), { g: "paw" }));
    faceOn(o, { face: { whisker: 28, nose: 7, er: 15, ey: 188, dx: 24 } });
    return o;
}
function penguinBody() {
    return smooth([
        [200, 82], [232, 94], [252, 126], [260, 170], [258, 220],
        [244, 262], [220, 290], [200, 298], [180, 290], [156, 262],
        [142, 220], [140, 170], [148, 126], [168, 94],
    ], 0.14);
}
function pebbleBody() {
    return smooth([
        [200, 108], [232, 118], [254, 146], [264, 186], [266, 230],
        [258, 274], [236, 310], [200, 326], [164, 310], [142, 274],
        [134, 230], [136, 186], [146, 146], [168, 118],
    ], 0.16);
}
function penguin() {
    const o = prettyScene("ice", { flip: true });
    const opt = { cy: 186, side: 62, top: 70, bot: 112, earH: 0, paw: 0, belly: true, bodyPath: penguinBody() };
    o.push(R(smooth([
        [148, 156], [128, 184], [124, 228], [138, 262], [156, 250], [160, 196], [156, 164],
    ], 0.14), { g: "wing" }));
    o.push(R(smooth([
        [252, 156], [272, 184], [276, 228], [262, 262], [244, 250], [240, 196], [244, 164],
    ], 0.14), { g: "wing" }));
    putBody(o, opt);
    o.push(R(smooth([[200, 196, 1], [180, 214], [220, 214]], 0.12), { g: "beak" }));
    o.push(...scarfOn(240));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 14, ey: 168, dx: 22 } });
    return o;
}
function owlBody() {
    return smooth([
        [200, 94], [234, 106], [260, 138], [272, 178],
        [266, 218], [246, 252], [200, 268], [154, 252],
        [134, 218], [128, 178], [140, 138], [166, 106],
    ], 0.15);
}
function owl() {
    const o = prettyScene("night");
    o.push(R(perch(300), { g: "branch" }));
    const opt = { cy: 176, side: 64, top: 78, bot: 96, earH: 34, earW: 0.18, spread: 0.34, paw: 0, bodyPath: owlBody(), earPos: { dx: 34, y: 96, len: 28, wid: 13, rot: -1.42 } };
    o.push(R(smooth([
        [140, 164], [114, 186], [108, 214], [118, 236], [112, 250], [132, 262], [150, 250], [160, 214], [152, 176],
    ], 0.14), { g: "wing" }));
    o.push(R(smooth([
        [260, 164], [286, 186], [292, 214], [282, 236], [288, 250], [268, 262], [250, 250], [240, 214], [248, 176],
    ], 0.14), { g: "wing" }));
    putBody(o, opt);
    o.push(R(smooth([
        [200, 142], [240, 154], [232, 198], [200, 192], [168, 198], [160, 154],
    ], 0.16), { g: "disc" }));
    o.push(R(feather(172, 224, 20, 8, 1.3), { g: "feather" }));
    o.push(R(feather(228, 224, 20, 8, 1.85), { g: "feather" }));
    o.push(R(smooth([[200, 186, 1], [188, 202], [212, 202]], 0.1), { g: "beak" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 14, dx: 24, ey: 168 } });
    return o;
}
function robinBody() {
    return smooth([
        [198, 128], [214, 108], [242, 104], [262, 122], [266, 148],
        [252, 168], [268, 188], [272, 220], [250, 248], [210, 262],
        [168, 250], [140, 220], [132, 184], [146, 152], [170, 134],
    ], 0.12);
}
function robin() {
    const o = prettyScene("snow", { flip: true });
    o.push(R(perch(292), { g: "branch" }));
    const opt = { cy: 176, side: 64, top: 58, bot: 86, earH: 0, paw: 0, belly: false, cx: 188, bodyPath: robinBody() };
    o.push(R(feather(124, 196, 34, 10, 2.85), { g: "tail" }));
    o.push(R(feather(128, 220, 30, 9, 2.35), { g: "tail" }));
    putBody(o, Object.assign({}, opt, { tilt: 0 }));
    o.push(R(smooth([
        [156, 176], [128, 196], [136, 230], [168, 224], [174, 192],
    ], 0.16), { g: "wing" }));
    o.push(R(feather(142, 222, 18, 7, -0.2), { g: "feather" }));
    o.push(R(smooth([
        [214, 176], [248, 172], [252, 214], [220, 236], [188, 216], [190, 180],
    ], 0.16), { g: "breast" }));
    o.push(R(smooth([[262, 136, 1], [292, 146], [262, 156]], 0.08), { g: "beak" }));
    o.push(R(smooth([[188, 250], [182, 278], [178, 294], [200, 296], [202, 278], [198, 250]], 0.1), { g: "leg" }));
    o.push(R(smooth([[216, 252], [222, 278], [220, 296], [242, 294], [236, 278], [230, 250]], 0.1), { g: "leg" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 11, dx: 14, ey: 132, cx: 228 } });
    return o;
}
function duckBody() {
    return smooth([
        [178, 108], [206, 92], [230, 108], [234, 134],
        [220, 152], [236, 168], [278, 180], [314, 204],
        [318, 236], [292, 262], [230, 276], [164, 268],
        [122, 240], [112, 206], [132, 178], [158, 166],
        [164, 140], [166, 120],
    ], 0.12);
}
function duck() {
    const o = prettyScene("pond");
    const opt = { cy: 176, side: 62, top: 56, bot: 90, earH: 0, paw: 0, bodyPath: duckBody() };
    o.push(R(feather(96, 214, 30, 11, 2.75), { g: "tail" }));
    putBody(o, opt);
    o.push(R(smooth([
        [168, 196], [136, 214], [144, 248], [184, 240], [192, 208],
    ], 0.16), { g: "wing" }));
    o.push(R(feather(150, 238, 16, 7, -0.2), { g: "feather" }));
    o.push(R(smooth([
        [226, 136], [268, 128], [300, 142], [276, 158], [228, 156],
    ], 0.14), { g: "bill" }));
    o.push(R(smooth([
        [228, 156], [274, 158], [258, 174], [230, 170],
    ], 0.14), { g: "bill" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 12, ey: 128, dx: 14, cx: 196 } });
    o.push(...bowAt(188, 100));
    return o;
}
function chickBody() {
    return smooth([
        [200, 100], [226, 110], [242, 132], [244, 156],
        [232, 174], [252, 196], [258, 226], [240, 252],
        [200, 264], [160, 252], [142, 226], [148, 196],
        [168, 174], [156, 156], [158, 132], [174, 110],
    ], 0.12);
}
function chick() {
    const o = prettyScene("meadow");
    const opt = { cy: 176, side: 58, top: 56, bot: 86, earH: 0, paw: 0, bodyPath: chickBody() };
    o.push(R(smooth([
        [128, 268], [156, 252], [200, 260], [244, 252], [272, 270], [258, 312], [142, 312],
    ], 0.14), { g: "shell" }));
    putBody(o, opt);
    o.push(R(smooth([
        [150, 188], [124, 206], [132, 236], [160, 228], [166, 200],
    ], 0.16), { g: "wing" }));
    o.push(R(smooth([[200, 156, 1], [188, 170], [212, 170]], 0.1), { g: "beak" }));
    o.push(R(smooth([[176, 252], [168, 300], [188, 304], [190, 252]], 0.12), { g: "leg" }));
    o.push(R(smooth([[210, 252], [212, 304], [232, 300], [224, 252]], 0.12), { g: "leg" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 12, ey: 138, dx: 16 } });
    return o;
}
function frog() {
    const o = prettyScene("pond");
    o.push(R(smooth([
        [156, 214], [96, 196], [62, 228], [78, 274], [124, 286], [158, 258], [164, 228],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [244, 214], [304, 196], [338, 228], [322, 274], [276, 286], [242, 258], [236, 228],
    ], 0.14), { g: "leg" }));
    const opt = {
        cy: 220, side: 96, top: 42, bot: 52, earH: 0, paw: 0,
        bodyPath: smooth([
            [200, 188], [168, 176], [150, 146], [128, 162], [112, 196],
            [98, 222], [112, 254], [156, 274], [200, 280],
            [244, 274], [288, 254], [302, 222],
            [288, 196], [272, 162], [250, 146], [232, 176],
        ], 0.12),
    };
    putBody(o, opt);
    o.push(R(Cc(164, 236, 11), { g: "spot" }));
    o.push(R(Cc(232, 248, 10), { g: "spot" }));
    faceOn(o, { cy: 214, face: { ey: 176, dx: 40, er: 13, mouth: "smile", mw: 22, my: 228, tongue: true, nose: 0 } });
    return o;
}
function fish() {
    const o = prettyScene("sea");
    o.push(R(smooth([
        [124, 176], [78, 138, 1], [104, 188], [74, 242, 1], [126, 214], [112, 196],
    ], 0.12), { g: "tail" }));
    o.push(R(smooth([
        [318, 188], [292, 150], [230, 128], [164, 142], [118, 172], [108, 202], [126, 232], [184, 252], [258, 240], [304, 214],
    ], 0.12), { g: "body" }));
    o.push(R(smooth([[176, 138], [206, 78, 1], [248, 136], [210, 150]], 0.1), { g: "fin" }));
    o.push(R(feather(230, 200, 26, 12, 1.1), { g: "fin" }));
    o.push(R(smooth([[268, 156], [252, 188], [266, 218], [280, 188]], 0.14), { g: "gill" }));
    o.push(R(Cc(176, 190, 11), { g: "scale" }));
    o.push(R(Cc(210, 176, 11), { g: "scale" }));
    o.push(R(Cc(206, 214, 11), { g: "scale" }));
    faceOn(o, { face: { eyes: 1, side: 1, cx: 268, ey: 180, dx: 8, er: 13, mouth: "smile", my: 200, mw: 12, nose: 0 } });
    return o;
}
function butterfly() {
    const o = prettyScene("meadow");
    const upper = smooth([
        [192, 166], [170, 118], [132, 78], [88, 62], [52, 84], [34, 122], [42, 158], [72, 180], [118, 186], [160, 178], [190, 170],
    ], 0.1);
    const lower = smooth([
        [188, 180], [150, 206], [108, 242], [78, 276], [86, 308], [122, 318], [156, 292], [180, 248], [190, 210], [192, 194],
    ], 0.1);
    o.push(R(upper, { g: "wing" }), R(upper, { g: "wing", m: true }));
    o.push(R(lower, { g: "wing" }), R(lower, { g: "wing", m: true }));
    o.push(R(Cc(104, 136, 13), { g: "spot" }), R(Cc(104, 136, 13), { g: "spot", m: true }));
    o.push(R(Cc(124, 262, 12), { g: "spot" }), R(Cc(124, 262, 12), { g: "spot", m: true }));
    o.push(R(smooth([
        [200, 132], [212, 148], [210, 196], [206, 248], [200, 272], [194, 248], [190, 196], [188, 148],
    ], 0.16), { g: "body" }));
    o.push(R(ribbon([[190, 138], [172, 78]], 5, 4), { g: "antenna" }));
    o.push(R(ribbon([[210, 138], [228, 78]], 5, 4), { g: "antenna" }));
    o.push(R(Cc(168, 70, 9), { g: "antenna" }));
    o.push(R(Cc(232, 70, 9), { g: "antenna" }));
    faceOn(o, { face: { cx: 200, ey: 150, dx: 9, er: 10, mouth: "smile", my: 164, mw: 8, nose: 0 } });
    o.push(...bowAt(200, 124));
    return o;
}
function turtle() {
    const o = prettyScene("beach");
    o.push(R(smooth([[118, 250], [86, 236], [78, 268], [112, 278], [136, 262]], 0.16), { g: "leg" }));
    o.push(R(smooth([[282, 250], [314, 236], [322, 268], [288, 278], [264, 262]], 0.16), { g: "leg" }));
    o.push(R(smooth([[150, 286], [132, 300], [156, 318], [180, 300]], 0.14), { g: "leg" }));
    o.push(R(smooth([[250, 286], [268, 300], [244, 318], [220, 300]], 0.14), { g: "leg" }));
    o.push(R(ribbon([[124, 268], [86, 286]], 7, 6), { g: "tail" }));
    o.push(R(smooth([
        [200, 128], [282, 164], [290, 228], [248, 286], [152, 286], [110, 228], [118, 164],
    ], 0.16), { g: "shell" }));
    o.push(R(smooth([[200, 188], [226, 204], [214, 232], [186, 232], [174, 204]], 0.16), { g: "scute" }));
    o.push(R(smooth([[200, 150], [224, 158], [220, 182], [180, 182], [176, 158]], 0.14), { g: "scute" }));
    o.push(R(smooth([[152, 176], [174, 168], [182, 192], [158, 204], [140, 188]], 0.14), { g: "scute" }));
    o.push(R(smooth([[248, 176], [226, 168], [218, 192], [242, 204], [260, 188]], 0.14), { g: "scute" }));
    o.push(R(smooth([[160, 230], [184, 220], [190, 244], [164, 252], [148, 236]], 0.14), { g: "scute" }));
    o.push(R(smooth([[240, 230], [216, 220], [210, 244], [236, 252], [252, 236]], 0.14), { g: "scute" }));
    o.push(R(smooth([[292, 196], [328, 186], [338, 220], [306, 234], [284, 214]], 0.16), { g: "head" }));
    faceOn(o, { face: { eyes: 1, side: 1, cx: 312, ey: 206, dx: 6, er: 12, mouth: "smile", my: 222, mw: 10, nose: 0 } });
    return o;
}
function elephant() {
    const o = prettyScene("meadow", { flip: true });
    o.push(R(smooth([
        [128, 152], [86, 118], [52, 148], [48, 196], [72, 236], [112, 228], [136, 188],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [272, 152], [314, 118], [348, 148], [352, 196], [328, 236], [288, 228], [264, 188],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([[98, 166], [80, 150], [94, 196], [116, 188]], 0.14), { g: "inner" }));
    o.push(R(smooth([[302, 166], [320, 150], [306, 196], [284, 188]], 0.14), { g: "inner" }));
    const opt = {
        cy: 180, side: 66, top: 60, bot: 106, earH: 0, paw: 8,
        bodyPath: sitBody([
            [200, 124], [168, 114], [144, 134], [132, 164],
            [124, 202], [130, 240], [154, 270], [200, 282],
            [246, 270], [270, 240], [276, 202], [268, 164],
            [256, 134], [232, 114],
        ]),
    };
    o.push(R(ribbon([[246, 246], [298, 276], [284, 232]], 9, 7), { g: "tail" }));
    putBody(o, opt);
    o.push(R(ribbon([[200, 204], [188, 258], [210, 308], [186, 332]], 12, 9), { g: "trunk" }));
    o.push(R(ribbon([[170, 214], [152, 248]], 6, 5), { g: "tusk" }));
    o.push(R(ribbon([[220, 214], [240, 246]], 6, 5), { g: "tusk" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 13, ey: 168, dx: 22 } });
    return o;
}
function axolotl() {
    const o = prettyScene("swim");
    o.push(R(smooth([[150, 176], [70, 150], [40, 196], [78, 240], [150, 220]], 0.16), { g: "fin" }));
    o.push(R(smooth([
        [286, 158], [324, 168], [336, 196], [318, 224], [268, 236], [188, 232], [154, 204], [176, 168], [236, 152],
    ], 0.16), { g: "body" }));
    o.push(R(smooth([
        [332, 158], [346, 136], [362, 116], [374, 112], [378, 124],
        [368, 138], [360, 148], [368, 156], [352, 164], [336, 168],
    ], 0.22), { g: "gill" }));
    o.push(R(smooth([
        [336, 182], [356, 172], [376, 168], [388, 176], [384, 188],
        [370, 192], [382, 200], [368, 208], [348, 202], [336, 194],
    ], 0.22), { g: "gill" }));
    o.push(R(smooth([
        [330, 208], [346, 220], [362, 236], [370, 250], [360, 258],
        [348, 248], [338, 252], [328, 238], [324, 222],
    ], 0.22), { g: "gill" }));
    o.push(R(smooth([[176, 236], [160, 268], [184, 276], [196, 246]], 0.14), { g: "leg" }));
    o.push(R(smooth([[230, 238], [236, 270], [258, 274], [250, 244]], 0.14), { g: "leg" }));
    faceOn(o, { face: { cx: 286, ey: 190, dx: 16, er: 12, mouth: "smile", my: 214, mw: 14, tongue: true, nose: 0 } });
    return o;
}
function otterBody() {
    return sitBody([
        [200, 128], [170, 118], [148, 108], [134, 126], [142, 146],
        [120, 170], [112, 204], [118, 238], [132, 266],
        [120, 294], [140, 316], [168, 308], [176, 284],
        [200, 278],
        [224, 284], [232, 308], [260, 316], [280, 294],
        [268, 266], [282, 238], [288, 204], [280, 170], [258, 146],
        [266, 126], [252, 108], [230, 118],
    ]);
}
function otter() {
    const o = prettyScene("swim", { flip: true });
    const opt = { cy: 180, side: 68, top: 58, bot: 104, earH: 18, earW: 0.24, spread: 0.48, paw: 7, earRound: true, bodyPath: otterBody(), earPos: { dx: 46, y: 126, len: 11, wid: 7, rot: -1.15 } };
    o.push(R(ribbon([[162, 226], [104, 246], [76, 208], [108, 184]], 13, 10), { g: "tail" }));
    putBody(o, opt);
    o.push(R(smooth([[286, 250], [258, 280], [300, 300], [324, 268], [310, 246]], 0.16), { g: "shell" }));
    faceOn(o, { cy: 180, face: { whisker: 30, nose: 7, ey: 174, dx: 22 } });
    return o;
}
function sloth() {
    const o = prettyScene("meadow");
    o.push(R(perch(78), { g: "branch" }));
    o.push(R(leafPretty(64, 64, 18, -0.4), { g: "leaf" }));
    o.push(R(leafPretty(320, 58, 20, 0.5), { g: "leaf" }));
    o.push(R(ribbon([[156, 86], [152, 178]], 12, 13), { g: "arm" }));
    o.push(R(ribbon([[244, 86], [248, 178]], 12, 13), { g: "arm" }));
    o.push(R(feather(136, 74, 16, 7, -2.4), { g: "claw" }));
    o.push(R(feather(150, 66, 16, 7, -1.7), { g: "claw" }));
    o.push(R(feather(164, 72, 16, 7, -1.0), { g: "claw" }));
    o.push(R(feather(236, 72, 16, 7, -2.1), { g: "claw" }));
    o.push(R(feather(250, 64, 16, 7, -1.5), { g: "claw" }));
    o.push(R(feather(264, 72, 16, 7, -0.9), { g: "claw" }));
    const opt = {
        cy: 206, side: 66, top: 58, bot: 92, earH: 0, paw: 6,
        bodyPath: sitBody([
            [200, 154], [172, 146], [150, 164], [138, 192],
            [132, 226], [140, 258], [164, 282], [200, 292],
            [236, 282], [260, 258], [268, 226], [262, 192],
            [250, 164], [228, 146],
        ]),
    };
    putBody(o, opt);
    o.push(R(smooth([[168, 190], [232, 190], [226, 212], [174, 212]], 0.14), { g: "mask" }));
    o.push(...zee(46, 140, 30));
    faceOn(o, { face: { cy: 206, ey: 200, sleepy: true, mouth: "u", mw: 11, nose: 0, er: 13, dx: 20 } });
    return o;
}
function hedgehog() {
    const o = prettyScene("meadow");
    for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.92 + i * 0.26;
        o.push(R(feather(200 + Math.cos(a) * 70, 188 + Math.sin(a) * 48, 30, 9, a), { g: "quill" }));
    }
    const opt = {
        cy: 190, side: 66, top: 56, bot: 98, earH: 12, earW: 0.22, spread: 0.46, paw: 7, earRound: true,
        bodyPath: sitBody([
            [200, 140], [172, 132], [152, 124], [140, 142], [146, 162],
            [124, 182], [116, 210], [130, 232],
            [108, 252], [102, 282], [116, 308],
            [112, 324], [136, 332], [162, 322], [170, 298],
            [200, 292],
            [230, 298], [238, 322], [264, 332], [288, 324],
            [284, 308], [298, 282], [292, 252],
            [270, 232], [284, 210], [276, 182], [254, 162],
            [260, 142], [248, 124], [228, 132],
        ]),
        earPos: { dx: 42, y: 148, len: 10, wid: 7, rot: -1.15 },
    };
    putBody(o, opt);
    o.push(R(smooth([[170, 206], [148, 198], [142, 218], [168, 224], [180, 212]], 0.14), { g: "muzzle" }));
    faceOn(o, { face: { ey: 192, er: 13, dx: 20, nose: 8, noseShape: "tri", noseX: -16, noseY: 206, whisker: 24, whiskerX: -8, wy: 212, my: 218, mw: 10 } });
    return o;
}
function seal() {
    const o = prettyScene("beach");
    o.push(R(Cc(78, 150, 22), { g: "ball" }));
    o.push(R(softStar(78, 150, 12), { g: "star" }));
    o.push(R(smooth([
        [148, 236], [112, 252], [118, 278], [154, 270], [164, 246],
    ], 0.16), { g: "flipper" }));
    o.push(R(smooth([
        [292, 214], [328, 198], [342, 222], [318, 246], [286, 236],
    ], 0.16), { g: "flipper" }));
    o.push(R(smooth([
        [136, 178], [196, 152], [268, 160], [314, 188], [326, 220], [292, 254], [210, 266], [142, 240], [122, 204],
    ], 0.14), { g: "body" }));
    o.push(R(smooth([[206, 196], [256, 188], [264, 228], [208, 242], [168, 224], [174, 198]], 0.16), { g: "belly" }));
    o.push(R(Cc(264, 178, 11), { g: "spot" }));
    o.push(R(Cc(296, 204, 10), { g: "spot" }));
    faceOn(o, { face: { eyes: 1, side: -1, cx: 156, ey: 192, dx: 8, er: 13, mouth: "smile", my: 214, mw: 12, nose: 8, noseX: -20, noseY: 204, whisker: 28, whiskerX: -12, wy: 208 } });
    return o;
}
function zee(x, y, w) {
    const h = Math.round(w * 0.7);
    return [
        R(`M${x} ${y}H${x + w}V${y + 11}H${x}Z`, { g: "zzz" }),
        R(ribbon([[x + w - 4, y + 6], [x + 4, y + h]], 7, 7), { g: "zzz" }),
        R(`M${x} ${y + h}H${x + w}V${y + h + 11}H${x}Z`, { g: "zzz" }),
    ];
}
function gingerbread() {
    const o = prettyScene("snow");
    o.push(R(ribbon([[132, 214], [88, 176], [68, 198]], 16, 13), { g: "arm" }));
    o.push(R(ribbon([[268, 214], [312, 176], [332, 198]], 16, 13), { g: "arm" }));
    o.push(R(smooth([[168, 272], [154, 330], [190, 334], [202, 276]], 0.16), { g: "leg" }));
    o.push(R(smooth([[198, 276], [210, 334], [246, 330], [232, 272]], 0.16), { g: "leg" }));
    const opt = {
        cy: 198, side: 70, top: 72, bot: 92, earH: 0, paw: 0, belly: false,
        bodyPath: smooth([
            [200, 112], [248, 128], [268, 168], [262, 214], [248, 258], [200, 272],
            [152, 258], [138, 214], [132, 168], [152, 128],
        ], 0.16),
    };
    putBody(o, opt);
    o.push(R(smooth([
        [146, 158], [166, 126], [200, 112], [234, 126], [254, 158], [230, 148], [200, 134], [170, 148],
    ], 0.18), { g: "icing" }));
    o.push(R(Cc(74, 192, 13), { g: "icing" }));
    o.push(R(Cc(326, 192, 13), { g: "icing" }));
    o.push(R(Cc(200, 250, 13), { g: "button" }));
    o.push(R(Cc(200, 282, 13), { g: "button" }));
    o.push(R(heart(336, 318, 13), { g: "candy" }));
    o.push(R(Cc(64, 324, 14), { g: "gumdrop" }));
    o.push(...bowAt(270, 128));
    faceOn(o, { cy: 198, face: { nose: 0, mouth: "smile", mw: 12, er: 14, ey: 188, dx: 24, my: 226, whisker: 0 } });
    return o;
}
function pebble() {
    const o = prettyScene("snow");
    o.push(R(flakeShape(156, 34, 12), { g: "flake" }));
    o.push(R(flakeShape(40, 124, 10), { g: "flake" }));
    o.push(R(flakeShape(364, 112, 11), { g: "flake" }));
    o.push(R(smooth([
        [64, 328], [130, 300], [200, 292], [280, 304], [348, 332], [300, 358], [100, 356],
    ], 0.16), { g: "drift" }));
    o.push(R(smooth([
        [148, 168], [118, 198], [108, 246], [118, 292], [142, 304], [154, 278], [156, 220], [152, 176],
    ], 0.16), { g: "flipper" }));
    o.push(R(smooth([
        [252, 168], [282, 198], [292, 246], [282, 292], [258, 304], [246, 278], [244, 220], [248, 176],
    ], 0.16), { g: "flipper" }));
    const opt = { cy: 198, side: 68, top: 72, bot: 96, earH: 0, paw: 0, bodyPath: pebbleBody() };
    putBody(o, opt);
    o.push(R(smooth([[156, 286], [146, 326], [186, 330], [196, 288]], 0.16), { g: "leg" }));
    o.push(R(smooth([[204, 288], [214, 330], [254, 326], [244, 286]], 0.16), { g: "leg" }));
    o.push(R(smooth([
        [146, 132], [170, 112], [200, 104], [230, 112], [254, 132], [236, 124], [200, 116], [164, 124],
    ], 0.16), { g: "muff" }));
    o.push(R(smooth([[148, 128], [158, 114], [174, 118], [168, 132], [152, 134]], 0.2), { g: "muff" }));
    o.push(R(smooth([[252, 128], [242, 114], [226, 118], [232, 132], [248, 134]], 0.2), { g: "muff" }));
    o.push(R(Cc(156, 122, 4), { g: "pom" }));
    o.push(R(Cc(244, 122, 4), { g: "pom" }));
    o.push(...scarfOn(248));
    o.push(R(smooth([[200, 214, 1], [180, 232], [220, 232]], 0.1), { g: "beak" }));
    faceOn(o, { cy: 198, face: { mouth: "none", nose: 0, er: 14, ey: 176, dx: 24 } });
    return o;
}
function fawn() {
    const o = prettyScene("snow");
    o.push(R(softStar(48, 108, 11), { g: "star" }));
    o.push(R(softStar(168, 36, 10), { g: "star" }));
    o.push(R(pineShape(118, 168, 248, 42), { g: "pine" }));
    o.push(R(pineShape(118, 204, 264, 36), { g: "pine" }));
    o.push(R(ribbon([[118, 256], [118, 286]], 5, 5), { g: "trunk" }));
    o.push(R(pineShape(338, 228, 314, 40), { g: "pine" }));
    o.push(R(ribbon([[338, 304], [338, 332]], 5, 5), { g: "trunk" }));
    o.push(R(smooth([
        [78, 330], [140, 308], [200, 300], [270, 310], [332, 334], [286, 356], [120, 354],
    ], 0.16), { g: "drift" }));
    o.push(R(ribbon([[176, 148], [166, 110], [158, 74], [154, 50]], 5.2, 2.4), { g: "antler" }));
    o.push(R(ribbon([[164, 104], [142, 84], [136, 64]], 4.2, 2.2), { g: "tine" }));
    o.push(R(ribbon([[224, 148], [234, 110], [242, 74], [246, 50]], 5.2, 2.4), { g: "antler" }));
    o.push(R(ribbon([[236, 104], [258, 84], [264, 64]], 4.2, 2.2), { g: "tine" }));
    const opt = {
        cy: 200, side: 70, top: 64, bot: 92, earH: 26, earW: 0.18, spread: 0.52, paw: 0,
        bodyPath: sitBody([
            [200, 144], [174, 136], [146, 108], [128, 128], [140, 162],
            [126, 186], [120, 218], [130, 250], [158, 276], [200, 286],
            [242, 276], [270, 250], [280, 218], [274, 186], [260, 162],
            [272, 128], [254, 108], [226, 136],
        ]),
        earPos: { dx: 54, y: 136, len: 28, wid: 11, rot: -1.18 },
    };
    putBody(o, opt);
    o.push(R(Cc(166, 242, 8), { g: "spot" }));
    o.push(R(Cc(234, 238, 7), { g: "spot" }));
    o.push(R(Cc(200, 262, 7), { g: "spot" }));
    o.push(R(smooth([[160, 278], [148, 318], [184, 320], [192, 280]], 0.16), { g: "leg" }));
    o.push(R(smooth([[208, 280], [216, 320], [252, 318], [240, 278]], 0.16), { g: "leg" }));
    o.push(R(smooth([
        [150, 248], [200, 238], [250, 248], [242, 264], [200, 256], [158, 264],
    ], 0.16), { g: "collar" }));
    o.push(R(Cc(200, 268, 10), { g: "bell" }));
    faceOn(o, { cy: 200, face: { mouth: "u", mw: 10, nose: 0, er: 14, ey: 184, dx: 24 } });
    o.push(R(Cc(200, 228, 10), { g: "nose" }));
    return o;
}
function kit() {
    const o = prettyScene("snow");
    o.push(R(smooth([
        [88, 352], [160, 322], [250, 314], [340, 344], [290, 368], [120, 366],
    ], 0.16), { g: "drift" }));
    o.push(R(smooth([
        [232, 278], [278, 246], [328, 238], [366, 262], [372, 300], [340, 332], [286, 328], [246, 304],
    ], 0.16), { g: "tail" }));
    o.push(R(smooth([
        [348, 268], [372, 258], [380, 286], [354, 298],
    ], 0.16), { g: "tip" }));
    const opt = {
        cy: 186, side: 66, top: 62, bot: 104, earH: 34, earW: 0.18, spread: 0.36, paw: 0, belly: false,
        bodyPath: sitBody([
            [200, 156], [176, 148], [150, 144, 1],
            [138, 118], [130, 94, 1], [162, 116], [188, 142, 1],
            [154, 166], [134, 196], [126, 226], [130, 258],
            [150, 284], [176, 298], [200, 302], [224, 298],
            [250, 284], [270, 258], [274, 226], [266, 196],
            [246, 168], [212, 142, 1], [238, 116], [270, 94, 1],
            [262, 118], [250, 144, 1], [224, 148],
        ]),
        earPos: { dx: 38, y: 132, len: 13, wid: 6, rot: -1.85 },
    };
    putBody(o, opt);
    o.push(R(smooth([
        [166, 188], [200, 176], [234, 188], [226, 222], [200, 234], [174, 222],
    ], 0.16), { g: "muzzle" }));
    o.push(R(smooth([[160, 286], [150, 326], [184, 328], [192, 288]], 0.14), { g: "leg" }));
    o.push(R(smooth([[208, 288], [216, 328], [250, 326], [240, 286]], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [132, 232], [118, 214], [102, 214], [96, 232], [112, 246], [130, 244],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [268, 232], [282, 214], [298, 214], [304, 232], [288, 246], [270, 244],
    ], 0.16), { g: "paw" }));
    o.push(...scarfOn(252));
    faceOn(o, { cy: 186, face: { whisker: 22, nose: 7, noseShape: "tri", er: 14, ey: 164, dx: 22, mouth: "w", mw: 10, my: 206 } });
    return o;
}
function cub() {
    const o = prettyScene("snow");
    o.push(R(softStar(168, 34, 10), { g: "star" }));
    o.push(R(softStar(246, 68, 9), { g: "star" }));
    o.push(R(smooth([
        [72, 350], [150, 322], [248, 312], [340, 342], [292, 368], [112, 366],
    ], 0.16), { g: "drift" }));
    const opt = {
        cy: 196, side: 72, top: 64, bot: 98, earH: 0, paw: 0, belly: false,
        bodyPath: sitBody([
            [200, 140], [168, 130], [144, 150], [132, 180],
            [126, 216], [132, 250], [156, 278], [200, 290],
            [244, 278], [268, 250], [274, 216], [268, 180],
            [256, 150], [232, 130],
        ]),
    };
    putBody(o, opt);
    o.push(R(smooth([
        [152, 118], [174, 78], [200, 66], [226, 78], [248, 118], [226, 106], [200, 92], [174, 106],
    ], 0.16), { g: "hat" }));
    o.push(R(smooth([
        [150, 112], [200, 100], [250, 112], [244, 132], [200, 122], [156, 132],
    ], 0.16), { g: "brim" }));
    o.push(R(Cc(200, 58, 13), { g: "pom" }));
    o.push(R(roundEar(136, 148, 20), { g: "ear" }));
    o.push(R(roundEar(264, 148, 20), { g: "ear" }));
    o.push(R(Cc(136, 150, 9), { g: "ear" }));
    o.push(R(Cc(264, 150, 9), { g: "ear" }));
    o.push(R(smooth([
        [160, 188], [200, 176], [240, 188], [234, 226], [200, 238], [166, 226],
    ], 0.16), { g: "muzzle" }));
    o.push(R(smooth([
        [122, 228], [104, 244], [112, 286], [150, 294], [168, 262], [154, 232],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [278, 228], [296, 244], [288, 286], [250, 294], [232, 262], [246, 232],
    ], 0.16), { g: "paw" }));
    o.push(R(E(120, 258, 7, 8), { g: "pad" }));
    o.push(R(E(134, 272, 7, 8), { g: "pad" }));
    o.push(R(E(118, 274, 8, 6), { g: "pad" }));
    o.push(R(E(280, 258, 7, 8), { g: "pad" }));
    o.push(R(E(266, 272, 7, 8), { g: "pad" }));
    o.push(R(E(282, 274, 8, 6), { g: "pad" }));
    o.push(R(smooth([[156, 286], [144, 328], [182, 332], [192, 288]], 0.14), { g: "leg" }));
    o.push(R(smooth([[208, 288], [218, 332], [256, 328], [246, 286]], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [166, 232, 1], [234, 232, 1], [234, 288, 1], [166, 288, 1],
    ], 0.06), { g: "gift" }));
    o.push(R(smooth([
        [194, 232], [206, 232], [206, 288], [194, 288],
    ], 0.04), { g: "ribbon" }));
    o.push(R(smooth([
        [166, 254], [234, 254], [234, 268], [166, 268],
    ], 0.04), { g: "ribbon" }));
    o.push(...bowAt(200, 226));
    faceOn(o, { cy: 196, face: { whisker: 0, nose: 8, noseShape: "wide", er: 14, ey: 164, dx: 24, mouth: "w", mw: 10, my: 206 } });
    return o;
}
function crescentMoon(cx, cy, r) {
    return smooth([
        [cx + r * 0.08, cy - r],
        [cx - r * 0.78, cy - r * 0.5],
        [cx - r * 0.9, cy],
        [cx - r * 0.78, cy + r * 0.5],
        [cx + r * 0.08, cy + r],
        [cx - r * 0.12, cy + r * 0.38],
        [cx - r * 0.22, cy],
        [cx - r * 0.12, cy - r * 0.38],
    ], 0.2);
}
function owlet() {
    const o = [R(BG, { g: "bg" })];
    o.push(R(crescentMoon(72, 64, 32), { g: "moon" }));
    o.push(R(softStar(156, 40, 11), { g: "star" }));
    o.push(R(softStar(300, 58, 10), { g: "star" }));
    o.push(R(softStar(236, 28, 8), { g: "star" }));
    o.push(R(grassyHill(328), { g: "snow" }));
    o.push(R(perch(300), { g: "branch" }));
    const opt = { cy: 186, side: 64, top: 58, bot: 86, earH: 0, paw: 0, belly: false, bodyPath: owlBody() };
    putBody(o, opt);
    o.push(R(smooth([
        [142, 172], [114, 192], [110, 220], [118, 242], [112, 254], [132, 264], [150, 250], [158, 214], [152, 184],
    ], 0.14), { g: "wing" }));
    o.push(R(smooth([
        [258, 172], [286, 192], [290, 220], [282, 242], [288, 254], [268, 264], [250, 250], [242, 214], [248, 184],
    ], 0.14), { g: "wing" }));
    o.push(R(smooth([
        [158, 118], [148, 78, 1], [176, 96], [178, 122],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [242, 118], [252, 78, 1], [224, 96], [222, 122],
    ], 0.16), { g: "ear" }));
    o.push(R(E(200, 172, 48, 42), { g: "disc" }));
    o.push(R(feather(170, 230, 18, 8, 1.15), { g: "feather" }));
    o.push(R(feather(200, 242, 16, 7, 1.55), { g: "feather" }));
    o.push(R(feather(230, 230, 18, 8, 1.95), { g: "feather" }));
    o.push(...scarfOn(242));
    o.push(R(smooth([[168, 258], [158, 290], [184, 294], [190, 260]], 0.14), { g: "leg" }));
    o.push(R(smooth([[210, 260], [216, 294], [242, 290], [232, 258]], 0.14), { g: "leg" }));
    o.push(R(smooth([[152, 286], [140, 298], [162, 302], [170, 290]], 0.12), { g: "claw" }));
    o.push(R(smooth([[230, 290], [238, 302], [260, 298], [248, 286]], 0.12), { g: "claw" }));
    o.push(R(smooth([[200, 190, 1], [186, 208], [214, 208]], 0.1), { g: "beak" }));
    faceOn(o, { cy: 186, face: { mouth: "none", nose: 0, er: 14, ey: 160, dx: 22 } });
    return o;
}
function flakeBlob(cx, cy, r) {
    return flakeShape(cx, cy, r);
}
function pup() {
    const o = prettyScene("snow");
    o.push(R(flakeBlob(150, 52, 13), { g: "flake" }));
    o.push(R(flakeBlob(292, 86, 11), { g: "flake" }));
    o.push(R(Cc(336, 148, 11), { g: "bub" }));
    o.push(R(Cc(108, 132, 8), { g: "bub" }));
    o.push(R(smooth([
        [70, 286], [140, 258], [230, 250], [320, 262], [372, 292], [330, 328], [180, 340], [86, 318],
    ], 0.16), { g: "ice" }));
    o.push(R(smooth([
        [300, 214], [348, 186], [372, 206], [346, 228], [312, 222],
    ], 0.16), { g: "flipper" }));
    o.push(R(smooth([
        [292, 228], [338, 236], [356, 262], [318, 268], [286, 248],
    ], 0.16), { g: "flipper" }));
    const opt = {
        cy: 196, side: 88, top: 62, bot: 70, earH: 0, paw: 0, belly: false,
        bodyPath: smooth([
            [118, 188], [168, 156], [230, 150], [286, 168], [318, 206], [304, 246],
            [246, 268], [176, 262], [124, 236], [108, 208],
        ], 0.16),
    };
    putBody(o, opt);
    o.push(R(smooth([
        [124, 214], [100, 236], [112, 266], [148, 256], [150, 228],
    ], 0.16), { g: "flipper" }));
    o.push(R(smooth([
        [170, 228], [158, 256], [180, 276], [206, 260], [198, 234],
    ], 0.16), { g: "flipper" }));
    o.push(R(smooth([
        [146, 188], [200, 172], [254, 188], [246, 212], [200, 204], [154, 212],
    ], 0.16), { g: "scarf" }));
    o.push(R(smooth([[172, 178], [188, 178], [192, 214], [176, 214]], 0.08), { g: "stripe" }));
    o.push(R(smooth([[212, 178], [228, 178], [224, 214], [208, 214]], 0.08), { g: "stripe" }));
    o.push(R(ribbon([[252, 198], [292, 222], [310, 262]], 12, 9), { g: "scarf" }));
    o.push(R(smooth([
        [168, 176], [200, 164], [232, 176], [226, 206], [200, 216], [174, 206],
    ], 0.16), { g: "muzzle" }));
    faceOn(o, { cy: 196, face: { whisker: 26, nose: 7, noseShape: "wide", er: 14, ey: 164, dx: 24, mouth: "w", mw: 9, my: 192 } });
    return o;
}
function snowbun() {
    const o = prettyScene("snow");
    o.push(R(flakeBlob(158, 46, 12), { g: "flake" }));
    o.push(R(flakeBlob(304, 78, 10), { g: "flake" }));
    o.push(R(softStar(228, 32, 9), { g: "star" }));
    o.push(R(softStar(118, 88, 8), { g: "star" }));
    o.push(R(pineShape(328, 186, 260, 38), { g: "pine" }));
    o.push(R(ribbon([[328, 250], [328, 286]], 5, 5), { g: "trunk" }));
    o.push(R(smooth([
        [70, 320], [140, 286], [240, 278], [340, 298], [300, 348], [110, 350],
    ], 0.16), { g: "drift" }));
    o.push(R(Cc(312, 236, 20), { g: "tail" }));
    const opt = {
        cy: 196, side: 70, top: 60, bot: 94, earH: 0, paw: 0, belly: false,
        bodyPath: sitBody([
            [200, 142], [168, 136], [146, 154], [132, 184], [128, 218],
            [140, 250], [168, 272], [200, 278], [232, 272], [260, 250],
            [272, 218], [268, 184], [254, 154], [232, 136],
        ]),
    };
    putBody(o, opt);
    o.push(R(smooth([
        [156, 128], [174, 90], [200, 76], [226, 90], [244, 128], [226, 116], [200, 102], [174, 116],
    ], 0.16), { g: "hat" }));
    o.push(R(smooth([
        [154, 116], [200, 104], [246, 116], [240, 136], [200, 126], [160, 136],
    ], 0.16), { g: "brim" }));
    o.push(R(Cc(200, 68, 13), { g: "pom" }));
    o.push(R(smooth([
        [154, 132], [142, 112], [128, 126], [122, 162], [124, 204], [136, 228], [150, 214], [156, 176], [160, 146],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [142, 152], [134, 176], [136, 204], [146, 208], [152, 180], [148, 156],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [246, 132], [258, 112], [272, 126], [278, 162], [276, 204], [264, 228], [250, 214], [244, 176], [240, 146],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [258, 152], [266, 176], [264, 204], [254, 208], [248, 180], [252, 156],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [150, 232], [200, 220], [250, 232], [242, 254], [200, 246], [158, 254],
    ], 0.16), { g: "scarf" }));
    o.push(R(smooth([[174, 226], [190, 226], [192, 252], [176, 252]], 0.08), { g: "stripe" }));
    o.push(R(smooth([[212, 226], [228, 226], [224, 252], [208, 252]], 0.08), { g: "stripe" }));
    o.push(R(ribbon([[244, 244], [276, 270], [266, 300]], 10, 8), { g: "scarf" }));
    o.push(R(smooth([
        [166, 254], [154, 274], [170, 292], [196, 284], [190, 256],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [210, 256], [204, 284], [230, 292], [246, 274], [234, 254],
    ], 0.16), { g: "paw" }));
    faceOn(o, { cy: 196, face: { whisker: 0, nose: 6, noseShape: "wide", er: 14, ey: 164, dx: 22, mouth: "smile", mw: 10, my: 198 } });
    return o;
}
function kitten() {
    const o = prettyScene("snow");
    o.push(R(softStar(148, 46, 10), { g: "star" }));
    o.push(R(softStar(304, 68, 9), { g: "star" }));
    o.push(R(flakeBlob(236, 40, 11), { g: "flake" }));
    o.push(...hollyAt(64, 292));
    o.push(R(Cc(78, 188, 14), { g: "bell" }));
    o.push(R(smooth([
        [140, 214], [248, 210], [262, 244], [258, 282],
        [252, 312], [238, 332], [268, 346], [314, 340],
        [348, 352], [334, 374], [286, 366], [232, 352],
        [176, 358], [138, 336], [124, 300], [126, 252], [128, 230],
    ], 0.12), { g: "stocking" }));
    o.push(R(smooth([
        [304, 326], [342, 322], [366, 344], [350, 370], [310, 364], [294, 344],
    ], 0.12), { g: "toe" }));
    o.push(R(smooth([
        [150, 154], [168, 124], [200, 112], [232, 124], [250, 154], [242, 192], [200, 204], [158, 192],
    ], 0.16), { g: "head" }));
    o.push(R(smooth([
        [158, 136], [146, 108], [154, 78, 1], [176, 96], [180, 124],
    ], 0.12), { g: "ear" }));
    o.push(R(smooth([
        [242, 136], [254, 108], [246, 78, 1], [224, 96], [220, 124],
    ], 0.12), { g: "ear" }));
    o.push(R(smooth([
        [162, 126], [156, 104], [160, 88, 1], [172, 102], [172, 120],
    ], 0.12), { g: "ear" }));
    o.push(R(smooth([
        [238, 126], [244, 104], [240, 88, 1], [228, 102], [228, 120],
    ], 0.12), { g: "ear" }));
    o.push(R(smooth([
        [118, 198], [150, 180], [200, 172], [252, 180], [274, 200],
        [266, 228], [200, 216], [126, 228],
        [108, 214], [96, 196], [112, 184], [128, 196],
    ], 0.16), { g: "cuff" }));
    o.push(R(smooth([
        [150, 196], [134, 214], [148, 234], [176, 226], [172, 200],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [228, 200], [224, 226], [252, 234], [266, 214], [250, 196],
    ], 0.16), { g: "paw" }));
    faceOn(o, { face: { whisker: 24, nose: 6, noseShape: "wide", er: 13, ey: 146, dx: 22, mouth: "smile", mw: 9, my: 174, wy: 158 } });
    return o;
}
function bao() {
    const o = prettyScene("snow");
    o.push(R(flakeBlob(150, 48, 12), { g: "flake" }));
    o.push(R(softStar(304, 62, 10), { g: "star" }));
    o.push(R(softStar(236, 34, 8), { g: "star" }));
    o.push(R(roundEar(146, 136, 20), { g: "ear" }));
    o.push(R(roundEar(254, 136, 20), { g: "ear" }));
    const opt = {
        cy: 192, side: 72, top: 62, bot: 94, earH: 0, paw: 0, belly: false,
        bodyPath: sitBody([
            [200, 138], [168, 128], [144, 148], [132, 178],
            [126, 214], [132, 248], [156, 276], [200, 286],
            [244, 276], [268, 248], [274, 214], [268, 178],
            [256, 148], [232, 128],
        ]),
    };
    putBody(o, opt);
    o.push(R(smooth([
        [136, 164], [176, 150], [188, 190], [158, 206], [128, 186],
    ], 0.16), { g: "patch" }));
    o.push(R(smooth([
        [264, 164], [224, 150], [212, 190], [242, 206], [272, 186],
    ], 0.16), { g: "patch" }));
    o.push(R(smooth([
        [122, 210], [100, 232], [112, 266], [148, 258], [152, 224],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [278, 210], [300, 232], [288, 266], [252, 258], [248, 224],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [160, 286], [148, 324], [184, 328], [194, 288],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [206, 288], [216, 328], [252, 324], [240, 286],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [164, 228, 1], [236, 228, 1], [236, 288, 1], [164, 288, 1],
    ], 0.06), { g: "gift" }));
    o.push(R(smooth([
        [194, 228], [206, 228], [206, 288], [194, 288],
    ], 0.04), { g: "ribbon" }));
    o.push(R(smooth([
        [164, 250], [236, 250], [236, 264], [164, 264],
    ], 0.04), { g: "ribbon" }));
    o.push(...bowAt(200, 222));
    faceOn(o, { cy: 192, face: { whisker: 0, nose: 7, noseShape: "wide", er: 13, ey: 170, dx: 24, mouth: "smile", mw: 10, my: 206 } });
    return o;
}
/* A baby squirrel at the end of the book. Earlier pages stay as they are. */
function squirrel() {
    const o = [R(BG, { g: "bg" })];
    o.push(R(fluffyCloud(72, 50, 32), { g: "cloud" }));
    o.push(R(grassyHill(324), { g: "snow" }));
    o.push(R(flakeShape(158, 40, 11), { g: "flake" }));
    o.push(R(flakeShape(228, 58, 10), { g: "flake" }));
    o.push(R(flakeShape(286, 36, 9), { g: "flake" }));
    o.push(R(flakeShape(118, 84, 8), { g: "flake" }));
    o.push(R("M44 316C78 304 124 310 172 304C224 297 276 306 322 300C346 297 360 304 362 316C364 328 350 336 322 338C272 342 214 336 160 340C108 344 66 338 46 328C36 322 36 320 44 316Z", { g: "branch" }));
    o.push(R("M48 314C90 302 136 308 184 302C236 295 288 304 334 300C346 304 338 312 312 314C262 318 206 314 154 318C108 322 68 320 50 316C46 315 46 314 48 314Z", { g: "snow" }));
    o.push(R("M92 308C86 292 94 278 108 276C116 284 112 298 102 310C96 314 92 312 92 308Z", { g: "twig" }));
    o.push(...hollyAt(312, 314));
    o.push(R("M206 274C222 292 246 308 272 310C268 318 286 318 292 310C318 306 342 292 356 270C364 276 372 266 368 256C376 230 376 200 368 172C376 168 374 156 366 152C356 128 340 108 320 94C324 86 314 80 306 84C286 74 264 76 248 92C232 106 230 128 246 140C262 128 288 126 310 144C334 164 342 198 334 234C324 272 292 296 254 300C228 302 210 290 206 274Z", { g: "tail" }));
    o.push(R("M222 282C248 300 286 304 318 286C342 270 354 240 354 208C340 232 326 258 298 276C270 292 240 292 222 282Z", { g: "fur" }));
    o.push(R("M268 292C300 290 330 268 344 234C352 210 350 182 338 160C332 186 324 214 304 240C288 260 274 278 268 292Z", { g: "fur" }));
    o.push(R("M312 230C332 210 342 182 336 154C324 170 318 192 308 214C304 224 306 230 312 230Z", { g: "fur" }));
    o.push(R("M318 156C334 136 334 112 316 98C304 114 306 136 318 156Z", { g: "fur" }));
    o.push(R("M128 176C118 166 120 150 134 142C142 124 160 112 182 114C206 116 220 134 218 154C216 170 208 182 198 190C214 202 226 222 228 248C230 276 214 298 186 304C156 310 132 294 126 268C120 244 126 218 136 200C130 192 126 184 128 176Z", { g: "body" }));
    o.push(R("M188 262C206 250 224 258 226 276C222 292 202 300 184 294C172 288 174 272 188 262Z", { g: "leg" }));
    o.push(R("M108 308C114 298 128 292 146 292C150 286 158 286 160 292C168 288 176 290 178 296C196 298 208 306 202 314C186 322 150 324 124 318C110 314 104 312 108 308Z", { g: "foot" }));
    o.push(R("M176 214C200 220 216 240 214 266C212 288 192 300 172 294C156 288 150 266 156 244C160 228 166 218 176 214Z", { g: "haunch" }));
    o.push(R("M142 214C158 204 174 212 176 232C178 256 168 278 152 284C138 278 132 254 136 232C138 222 138 216 142 214Z", { g: "belly" }));
    o.push(R("M150 126C146 116 152 106 162 106C172 108 174 118 168 126C162 130 154 130 150 126Z", { g: "ear" }));
    o.push(R("M182 124C186 114 194 106 204 108C212 114 210 124 202 130C192 132 184 130 182 124Z", { g: "ear" }));
    o.push(R("M156 120C154 114 158 110 164 112C168 116 164 122 158 122C156 122 156 121 156 120Z", { g: "ear" }));
    o.push(R("M192 118C194 112 200 110 204 114C204 120 200 124 194 122C192 120 192 119 192 118Z", { g: "ear" }));
    o.push(R("M160 108C158 102 162 98 166 100C168 104 164 108 160 108Z", { g: "tuft" }));
    o.push(R("M202 108C204 102 210 100 212 104C212 108 208 112 204 112C202 110 202 109 202 108Z", { g: "tuft" }));
    o.push(R("M138 164C148 156 162 160 164 172C162 184 148 188 138 182C132 176 132 168 138 164Z", { g: "cheek" }));
    o.push(R("M122 160C132 152 146 154 150 164C150 176 140 184 128 182C118 178 116 168 122 160Z", { g: "muzzle" }));
    o.push(R("M146 206C136 198 126 202 126 212C128 222 138 226 148 222C154 216 154 210 146 206Z", { g: "paw" }));
    o.push(R("M168 208C178 200 190 204 190 214C188 224 178 228 168 224C162 218 162 212 168 208Z", { g: "paw" }));
    o.push(R("M128 214C124 210 126 206 130 206C134 208 134 214 130 216C128 216 128 215 128 214Z", { g: "finger" }));
    o.push(R("M136 220C132 216 134 212 138 212C142 214 142 220 138 222C136 222 136 221 136 220Z", { g: "finger" }));
    o.push(R("M176 220C180 216 184 216 186 220C186 224 182 226 178 224C176 222 176 221 176 220Z", { g: "finger" }));
    o.push(R("M148 208C158 200 172 202 176 212C176 226 166 236 154 234C144 230 142 218 148 208Z", { g: "nut" }));
    o.push(R("M146 204C156 194 172 196 178 206C174 214 160 216 148 212C144 208 144 206 146 204Z", { g: "cap" }));
    o.push(R(E(146, 176, 10, 7), { g: "blush" }));
    o.push(R(E(156, 152, 9, 10), { base: "ink", g: "eye" }));
    o.push(R(Cc(159, 148, 3.2), { base: "white", g: "hl" }));
    o.push(R(Cc(152, 156, 2), { base: "white", g: "hl2" }));
    o.push(R(E(126, 166, 4.4, 3.4), { g: "nose" }));
    o.push(R(smileMouth(136, 176, 6), { g: "mouth" }));
    o.push(L(whiskers(132, 168, 16, -1)));
    return o;
}
/* A baby hedgehog at the end of the book. Earlier pages stay as they are. */
function hoglet() {
    const o = [R(BG, { g: "bg" })];
    o.push(R(fluffyCloud(70, 50, 30), { g: "cloud" }));
    o.push(R(grassyHill(318), { g: "snow" }));
    o.push(R(flakeShape(156, 42, 11), { g: "flake" }));
    o.push(R(flakeShape(230, 64, 10), { g: "flake" }));
    o.push(R(flakeShape(292, 40, 9), { g: "flake" }));
    o.push(R("M118 292C168 278 236 276 292 286C318 292 328 308 312 318C268 330 196 332 142 322C112 316 104 302 118 292Z", { g: "nest" }));
    o.push(R("M214 168C248 142 292 138 322 158C348 176 356 210 346 244C336 276 308 296 274 300C246 302 222 288 214 262C206 236 204 196 214 168Z", { g: "coat" }));
    [[248, 176, -0.55], [276, 164, -0.28], [304, 168, 0.02], [328, 184, 0.32]].forEach((s) => {
        o.push(R(feather(s[0], s[1], 20, 6.5, s[2]), { g: "spine" }));
    });
    [[244, 206, -0.35], [274, 196, -0.08], [304, 200, 0.22], [330, 216, 0.5]].forEach((s) => {
        o.push(R(feather(s[0], s[1], 20, 6.5, s[2]), { g: "spine" }));
    });
    [[246, 236, -0.15], [276, 228, 0.12], [306, 232, 0.4], [328, 248, 0.68]].forEach((s) => {
        o.push(R(feather(s[0], s[1], 18, 6, s[2]), { g: "spine" }));
    });
    [[252, 264, 0.08], [280, 258, 0.32], [308, 262, 0.58]].forEach((s) => {
        o.push(R(feather(s[0], s[1], 16, 5.5, s[2]), { g: "spine" }));
    });
    o.push(R("M132 196C118 184 120 164 136 154C148 136 170 128 192 134C214 140 226 158 222 178C218 196 206 208 190 214C206 226 214 248 208 270C200 292 176 304 150 300C124 296 108 276 112 252C116 230 124 214 132 196Z", { g: "body" }));
    o.push(R(E(176, 128, 11, 12), { g: "ear" }));
    o.push(R(E(208, 132, 10, 11), { g: "ear" }));
    o.push(R(E(176, 129, 5.5, 6.5), { g: "ear" }));
    o.push(R(E(208, 133, 5, 6), { g: "ear" }));
    o.push(R("M128 188C140 178 156 182 158 194C156 206 142 212 130 206C122 200 122 192 128 188Z", { g: "cheek" }));
    o.push(R("M108 176C120 166 138 168 144 180C144 194 132 204 118 200C106 196 102 184 108 176Z", { g: "snout" }));
    o.push(R("M146 232C136 224 126 228 126 238C128 248 138 252 148 246C154 240 154 234 146 232Z", { g: "paw" }));
    o.push(R("M168 236C178 228 190 232 190 242C188 252 178 256 168 250C162 244 162 238 168 236Z", { g: "paw" }));
    o.push(...hollyAt(168, 248));
    o.push(R(E(142, 198, 9, 6), { g: "blush" }));
    o.push(R(E(158, 172, 8.5, 9.5), { base: "ink", g: "eye" }));
    o.push(R(Cc(161, 168, 3), { base: "white", g: "hl" }));
    o.push(R(Cc(154, 176, 1.8), { base: "white", g: "hl2" }));
    o.push(R(E(112, 182, 4.2, 3.4), { g: "nose" }));
    o.push(R(smileMouth(124, 192, 6), { g: "mouth" }));
    o.push(L(whiskers(120, 186, 14, -1)));
    return o;
}
/* A baby lamb at the end of the book. Earlier pages stay as they are. */
function lamb() {
    const o = [R(BG, { g: "bg" })];
    o.push(R(fluffyCloud(68, 48, 30), { g: "cloud" }));
    o.push(R(grassyHill(318), { g: "snow" }));
    o.push(R(pineShape(56, 198, 296, 32), { g: "pine" }));
    o.push(R(ribbon([[56, 288], [56, 322]], 5, 5), { g: "trunk" }));
    o.push(R(pineShape(348, 190, 290, 34), { g: "pine" }));
    o.push(R(ribbon([[348, 282], [348, 318]], 5, 5), { g: "trunk" }));
    o.push(R(flakeShape(148, 40, 11), { g: "flake" }));
    o.push(R(flakeShape(214, 62, 10), { g: "flake" }));
    o.push(R(flakeShape(286, 38, 9), { g: "flake" }));
    o.push(R(flakeShape(112, 86, 8), { g: "flake" }));
    o.push(R("M156 268C150 286 148 308 154 322C162 328 174 326 178 316C176 300 174 282 170 268C166 262 158 262 156 268Z", { g: "leg" }));
    o.push(R("M186 270C182 290 182 312 188 324C196 330 208 328 210 318C208 300 206 282 202 270C198 264 188 264 186 270Z", { g: "leg" }));
    o.push(R("M214 270C212 290 214 312 220 324C228 330 240 328 242 318C240 300 236 282 230 270C226 264 216 264 214 270Z", { g: "leg" }));
    o.push(R("M244 268C248 286 252 308 248 322C240 328 228 326 224 316C226 300 230 282 234 268C238 262 244 262 244 268Z", { g: "leg" }));
    o.push(R("M152 318C158 314 172 314 176 322C174 330 160 332 152 328C148 324 148 320 152 318Z", { g: "hoof" }));
    o.push(R("M186 320C192 316 206 316 210 324C208 332 194 334 186 330C182 326 182 322 186 320Z", { g: "hoof" }));
    o.push(R("M218 320C224 316 238 316 242 324C240 332 226 334 218 330C214 326 214 322 218 320Z", { g: "hoof" }));
    o.push(R("M226 318C232 314 246 314 250 322C248 330 234 332 226 328C222 324 222 320 226 318Z", { g: "hoof" }));
    o.push(R("M132 214C118 200 120 178 136 166C132 150 148 138 164 144C172 128 194 124 208 136C224 128 244 138 246 154C262 160 270 178 260 192C274 206 270 228 254 238C266 254 256 276 236 282C228 296 206 300 190 290C172 298 150 290 144 274C126 268 118 248 128 232C118 222 122 210 132 214Z", { g: "fleece" }));
    o.push(R("M176 188C168 176 176 162 190 158C206 154 220 164 222 178C224 192 214 204 200 206C186 208 176 200 176 188Z", { g: "neck" }));
    o.push(R("M164 148C154 132 162 112 180 106C198 100 218 110 222 128C226 146 214 162 196 166C178 170 166 160 164 148Z", { g: "face" }));
    o.push(R("M166 124C160 112 168 100 180 102C184 92 198 90 206 100C216 94 228 102 226 114C234 120 230 132 220 134C210 128 196 126 184 132C174 136 166 132 166 124Z", { g: "wool" }));
    o.push(R("M158 140C136 132 118 144 120 162C128 172 148 168 160 154C164 146 162 140 158 140Z", { g: "ear" }));
    o.push(R("M222 138C244 130 262 142 258 160C250 170 230 166 220 152C216 144 218 138 222 138Z", { g: "ear" }));
    o.push(R("M178 150C186 144 202 144 208 152C206 164 196 170 186 166C178 162 174 154 178 150Z", { g: "muzzle" }));
    o.push(R("M168 196C182 188 210 188 222 198C218 210 200 216 182 212C172 208 164 202 168 196Z", { g: "ribbon" }));
    o.push(R("M184 208C174 204 170 214 176 222C184 228 196 226 200 216C200 208 192 206 184 208Z", { g: "bow" }));
    o.push(R("M198 210C208 206 214 214 210 222C202 228 190 226 188 216C188 210 194 208 198 210Z", { g: "bow" }));
    o.push(R(Cc(194, 232, 9), { g: "bell" }));
    o.push(R(E(176, 154, 7, 4.5), { g: "blush" }));
    o.push(R(E(210, 154, 7, 4.5), { g: "blush" }));
    o.push(R(E(180, 138, 6.4, 7.4), { base: "ink", g: "eye" }));
    o.push(R(E(206, 138, 6.4, 7.4), { base: "ink", g: "eye" }));
    o.push(R(Cc(182, 135, 2.2), { base: "white", g: "hl" }));
    o.push(R(Cc(208, 135, 2.2), { base: "white", g: "hl" }));
    o.push(R(Cc(178, 141, 1.4), { base: "white", g: "hl2" }));
    o.push(R(Cc(204, 141, 1.4), { base: "white", g: "hl2" }));
    o.push(R(E(193, 156, 3.4, 2.6), { g: "nose" }));
    o.push(R(smileMouth(193, 164, 6), { g: "mouth" }));
    o.push(L("M172 132Q180 128 188 132"));
    o.push(L("M198 132Q206 128 214 132"));
    return o;
}
/* Baby Reindeer is already page 45, so Christmas Eve adds a moose calf instead. */
function moose() {
    const o = [R(BG, { g: "bg" })];
    o.push(R(fluffyCloud(68, 44, 28), { g: "cloud" }));
    o.push(R(grassyHill(322), { g: "snow" }));
    o.push(R(pineShape(50, 188, 298, 28), { g: "pine" }));
    o.push(R(ribbon([[50, 290], [50, 324]], 5, 5), { g: "trunk" }));
    o.push(R(pineShape(352, 180, 294, 30), { g: "pine" }));
    o.push(R(ribbon([[352, 286], [352, 322]], 5, 5), { g: "trunk" }));
    o.push(R(flakeShape(146, 38, 10), { g: "flake" }));
    o.push(R(flakeShape(214, 56, 9), { g: "flake" }));
    o.push(R(flakeShape(292, 34, 8), { g: "flake" }));
    o.push(R(flakeShape(326, 78, 7), { g: "flake" }));
    o.push(R(smooth([
        [276, 166], [292, 156], [304, 164], [300, 178], [286, 182], [274, 174],
    ], 0.18), { g: "tail" }));
    /* Far legs sit behind the near pair. Hind hocks point back; front knees bend forward. */
    o.push(R(smooth([
        [258, 206], [266, 232], [272, 254], [276, 270], [270, 282], [264, 296], [262, 312], [256, 320],
        [248, 318], [250, 304], [246, 288], [242, 268], [244, 244], [248, 220],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [186, 210], [178, 236], [172, 256], [168, 272], [174, 284], [180, 298], [182, 314], [188, 322],
        [196, 320], [194, 306], [198, 290], [202, 268], [200, 244], [196, 222],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [240, 210], [244, 236], [246, 258], [244, 274], [250, 286], [244, 300], [242, 316], [236, 324],
        [228, 322], [230, 308], [226, 292], [222, 270], [224, 246], [228, 222],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [166, 214], [158, 240], [152, 260], [150, 276], [156, 288], [162, 302], [164, 316], [170, 324],
        [178, 322], [176, 308], [180, 292], [184, 270], [182, 246], [176, 224],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([[248, 316], [262, 314], [268, 320], [262, 328], [250, 328], [246, 322]], 0.2), { g: "hoof" }));
    o.push(R(smooth([[226, 320], [240, 318], [246, 324], [240, 332], [228, 332], [224, 326]], 0.2), { g: "hoof" }));
    o.push(R(smooth([[180, 318], [194, 316], [200, 322], [194, 330], [182, 330], [178, 324]], 0.2), { g: "hoof" }));
    o.push(R(smooth([[162, 320], [176, 318], [182, 324], [176, 332], [164, 332], [160, 326]], 0.2), { g: "hoof" }));
    o.push(R(smooth([
        [160, 200], [152, 176], [160, 150], [182, 136], [206, 128], [234, 132],
        [262, 142], [282, 158], [290, 180], [286, 204], [270, 218],
        [240, 226], [206, 224], [178, 216], [162, 206],
    ], 0.08), { g: "body" }));
    o.push(R(smooth([
        [150, 168], [136, 150], [134, 130], [146, 114], [164, 112], [178, 126],
        [184, 146], [176, 166], [160, 176],
    ], 0.16), { g: "neck" }));
    o.push(R(smooth([
        [108, 140], [102, 122], [112, 106], [132, 98], [152, 104], [162, 120],
        [160, 140], [146, 154], [126, 156], [112, 148],
    ], 0.16), { g: "head" }));
    o.push(R(smooth([
        [118, 128], [100, 124], [80, 128], [60, 138], [46, 150], [42, 160],
        [48, 170], [64, 174], [86, 170], [106, 158], [118, 144],
    ], 0.08), { g: "muzzle" }));
    o.push(R(feather(122, 102, 32, 12, -2.5), { g: "ear" }));
    o.push(R(feather(148, 98, 34, 13, -1.25), { g: "ear" }));
    o.push(R(feather(122, 102, 17, 6, -2.5), { g: "innerear" }));
    o.push(R(feather(148, 98, 18, 6.5, -1.25), { g: "innerear" }));
    o.push(R(ribbon([[140, 150], [156, 142], [174, 148], [184, 160]], 6.5, 5.5), { g: "scarf" }));
    o.push(R(smooth([[168, 158], [176, 172], [172, 190], [162, 198], [156, 184], [160, 166]], 0.16), { g: "scarf" }));
    o.push(R(Cc(154, 176, 7.2), { g: "bell" }));
    o.push(R(E(118, 134, 5.6, 3.2), { g: "blush" }));
    o.push(R(E(126, 122, 4.8, 5.8), { base: "ink", g: "eye" }));
    o.push(R(Cc(128, 119, 1.7), { base: "white", g: "hl" }));
    o.push(R(Cc(124, 125, 1.1), { base: "white", g: "hl2" }));
    o.push(R(E(50, 158, 3.8, 2.8), { g: "nose" }));
    o.push(R(smileMouth(68, 166, 6), { g: "mouth" }));
    o.push(L("M118 114Q126 110 134 114"));
    o.push(L("M256 320V327"));
    o.push(L("M234 324V331"));
    o.push(L("M188 322V329"));
    o.push(L("M170 324V331"));
    return o;
}
/* Christmas Day: a sea otter pup floating on its back. Pages 1–56 stay as they are. */
function seaotter() {
    const o = [R(BG, { g: "bg" })];
    o.push(R(fluffyCloud(64, 40, 26), { g: "cloud" }));
    o.push(R(waterPath(258), { g: "water" }));
    o.push(R(ribbon([[42, 268], [34, 228], [48, 190], [36, 154], [50, 122]], 5.6, 3.2), { g: "kelp" }));
    o.push(R(leafPretty(58, 168, 20, 0.95), { g: "kelp" }));
    o.push(R(leafPretty(28, 206, 18, -2.45), { g: "kelp" }));
    o.push(R(leafPretty(54, 136, 16, 0.55), { g: "kelp" }));
    o.push(R(ribbon([[78, 292], [138, 284], [198, 294]], 3.6, 3), { g: "ripple" }));
    o.push(R(ribbon([[214, 322], [276, 314], [340, 324]], 3.6, 3), { g: "ripple" }));
    o.push(R(ribbon([[108, 348], [178, 340], [250, 350]], 3.4, 2.8), { g: "ripple" }));
    /* Thick tail lies flat on the water and tapers to the right. */
    o.push(R(smooth([
        [304, 238], [334, 242], [360, 250], [378, 260], [382, 272],
        [370, 282], [346, 276], [322, 264], [302, 252],
    ], 0.12), { g: "tail" }));
    /* One webbed hind foot pokes up behind the floating body. */
    o.push(R(smooth([
        [286, 210], [278, 180], [284, 150], [300, 132], [320, 128],
        [336, 142], [340, 168], [330, 194], [308, 212],
    ], 0.12), { g: "flipper" }));
    o.push(R(smooth([
        [148, 176], [166, 166], [182, 174], [180, 194], [164, 206], [146, 198], [140, 184],
    ], 0.16), { g: "neck" }));
    /* Body stretches across the water; the waterline cuts the lower edge. */
    o.push(R(smooth([
        [150, 208], [160, 178], [192, 160], [236, 154], [280, 162],
        [314, 184], [328, 212], [320, 242], [288, 260], [240, 268],
        [192, 260], [158, 240], [146, 220],
    ], 0.1), { g: "body" }));
    o.push(R(smooth([
        [190, 194], [224, 182], [264, 188], [284, 208], [276, 230],
        [242, 242], [204, 236], [182, 216],
    ], 0.12), { g: "belly" }));
    o.push(R(smooth([
        [182, 170], [192, 160], [204, 164], [200, 176], [188, 180], [180, 174],
    ], 0.18), { g: "fur" }));
    /* Rounded otter head: broad flat-ish crown, slightly lifted on the left. */
    o.push(R(smooth([
        [74, 146], [72, 124], [88, 106], [116, 98], [148, 100],
        [172, 116], [178, 140], [168, 164], [142, 176], [108, 174], [82, 160],
    ], 0.1), { g: "head" }));
    o.push(R(smooth([
        [84, 146], [72, 142], [68, 154], [76, 164], [88, 162], [90, 150],
    ], 0.18), { g: "fur" }));
    o.push(R(smooth([
        [164, 142], [178, 138], [182, 150], [174, 160], [162, 158], [160, 146],
    ], 0.18), { g: "fur" }));
    /* Small rounded ears sit low on the sides of the head. */
    o.push(R(smooth([
        [82, 128], [76, 118], [84, 110], [96, 112], [98, 124], [90, 132],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [164, 124], [172, 114], [184, 118], [186, 130], [176, 136], [166, 130],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [102, 148], [94, 160], [104, 172], [126, 176], [148, 170], [154, 156], [138, 146],
    ], 0.14), { g: "muzzle" }));
    o.push(R(smooth([
        [98, 152], [92, 162], [100, 172], [114, 172], [116, 160], [108, 150],
    ], 0.16), { g: "pad" }));
    o.push(R(smooth([
        [136, 150], [134, 160], [142, 172], [156, 170], [158, 158], [148, 148],
    ], 0.16), { g: "pad" }));
    o.push(R("M210 190H258V224H210Z", { g: "gift" }));
    o.push(R(ribbon([[234, 190], [234, 224]], 3.2, 3.2), { g: "ribbon" }));
    o.push(R(ribbon([[210, 207], [258, 207]], 3.2, 3.2), { g: "ribbon" }));
    o.push(R("M234 188C224 174 208 180 212 190C208 200 222 204 234 188Z", { g: "bow" }));
    o.push(R("M234 188C244 174 260 180 256 190C260 200 246 204 234 188Z", { g: "bow" }));
    o.push(R(Cc(234, 188, 4.4), { g: "knot" }));
    o.push(R(smooth([
        [202, 198], [190, 204], [192, 218], [206, 222], [214, 212], [212, 200],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [266, 198], [278, 204], [276, 218], [262, 222], [254, 212], [256, 200],
    ], 0.16), { g: "paw" }));
    o.push(R(E(102, 142, 5.2, 3), { g: "blush" }));
    o.push(R(E(154, 140, 5.2, 3), { g: "blush" }));
    o.push(R(E(110, 128, 6.6, 7.6), { base: "ink", g: "eye" }));
    o.push(R(E(142, 126, 6.6, 7.6), { base: "ink", g: "eye" }));
    o.push(R(Cc(112, 125, 2.2), { base: "white", g: "hl" }));
    o.push(R(Cc(144, 123, 2.2), { base: "white", g: "hl" }));
    o.push(R(Cc(108, 131, 1.2), { base: "white", g: "hl2" }));
    o.push(R(Cc(140, 129, 1.2), { base: "white", g: "hl2" }));
    o.push(R(E(126, 154, 3.4, 2.5), { g: "nose" }));
    o.push(R(smileMouth(126, 164, 5), { g: "mouth" }));
    o.push(L("M102 120Q110 116 118 120"));
    o.push(L("M134 118Q142 114 150 118"));
    o.push(L("M90 158Q76 152 62 156"));
    o.push(L("M90 162Q74 162 60 168"));
    o.push(L("M92 166Q78 170 66 178"));
    o.push(L("M160 156Q174 150 188 154"));
    o.push(L("M160 160Q176 160 190 166"));
    o.push(L("M158 164Q172 168 184 176"));
    o.push(L("M296 152Q310 162 318 176"));
    o.push(L("M306 144Q320 156 328 172"));
    o.push(L("M316 140Q330 152 336 170"));
    return o;
}
/* Boxing Day: a baby koala hugging a eucalyptus branch. Pages 1–57 stay as they are. */
function babykoala() {
    const o = [R(BG, { g: "bg" })];
    o.push(R(fluffyCloud(62, 38, 26), { g: "cloud" }));
    o.push(R(grassyHill(334), { g: "ground" }));
    /* Thick eucalyptus trunk stays visible beside the koala. */
    o.push(R(smooth([
        [268, 42], [292, 48], [302, 78], [296, 124], [304, 176],
        [298, 230], [306, 284], [298, 332], [270, 338], [258, 300],
        [266, 248], [258, 194], [266, 140], [258, 90], [256, 52],
    ], 0.08), { g: "branch" }));
    o.push(R(leafPretty(246, 70, 30, -2.4), { g: "leaf" }));
    o.push(R(leafPretty(322, 62, 32, -0.45), { g: "leaf" }));
    o.push(R(leafPretty(344, 112, 28, 0.4), { g: "leaf" }));
    o.push(R(leafPretty(332, 286, 26, 0.9), { g: "leaf" }));
    o.push(R(leafPretty(82, 210, 28, -1.15), { g: "leaf" }));
    o.push(R(leafPretty(58, 250, 24, 2.4), { g: "leaf" }));
    /* Far arm reaches around the back of the trunk. */
    o.push(R(smooth([
        [206, 176], [236, 164], [272, 170], [298, 190], [300, 214],
        [278, 228], [248, 220], [220, 200], [206, 186],
    ], 0.12), { g: "arm" }));
    o.push(R(smooth([
        [286, 200], [302, 206], [304, 222], [288, 232], [272, 224], [272, 208],
    ], 0.16), { g: "paw" }));
    /* Sturdy sitting body, narrower at the shoulders and wider at the hips. */
    o.push(R(smooth([
        [124, 216], [118, 186], [134, 162], [164, 150], [198, 152],
        [226, 170], [238, 200], [234, 236], [212, 266], [174, 278],
        [138, 270], [118, 244],
    ], 0.1), { g: "body" }));
    o.push(R(smooth([
        [148, 202], [174, 192], [202, 200], [208, 228], [190, 252],
        [160, 252], [142, 230],
    ], 0.12), { g: "belly" }));
    /* Hind legs hang and grip, with clawed feet. */
    o.push(R(smooth([
        [138, 252], [120, 270], [118, 294], [134, 310], [158, 308],
        [170, 288], [162, 262],
    ], 0.12), { g: "leg" }));
    o.push(R(smooth([
        [192, 258], [186, 280], [194, 302], [218, 310], [236, 294],
        [232, 270], [214, 254],
    ], 0.12), { g: "leg" }));
    o.push(R(smooth([
        [128, 296], [118, 308], [126, 320], [146, 322], [160, 312], [152, 298],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [202, 298], [194, 310], [204, 322], [226, 322], [238, 310], [228, 298],
    ], 0.16), { g: "paw" }));
    /* Near arm wraps across the chest and holds the trunk. */
    o.push(R(smooth([
        [136, 180], [150, 196], [176, 214], [210, 222], [246, 216],
        [258, 232], [240, 246], [200, 244], [162, 230], [138, 208], [132, 188],
    ], 0.12), { g: "arm" }));
    o.push(R(smooth([
        [246, 220], [262, 226], [264, 242], [248, 252], [232, 244], [232, 228],
    ], 0.16), { g: "paw" }));
    /* Broad koala head, cheeks wider than the crown. */
    o.push(R(smooth([
        [114, 168], [106, 142], [120, 116], [148, 102], [182, 100],
        [212, 114], [226, 142], [220, 170], [198, 190], [164, 196],
        [132, 188], [116, 174],
    ], 0.1), { g: "head" }));
    /* Big fluffy ears sit on the sides of the head. */
    o.push(R(smooth([
        [124, 134], [94, 124], [80, 98], [88, 70], [114, 56],
        [142, 66], [150, 94], [140, 122],
    ], 0.12), { g: "ear" }));
    o.push(R(smooth([
        [194, 120], [204, 88], [226, 64], [256, 66], [272, 92],
        [264, 122], [238, 138], [210, 132],
    ], 0.12), { g: "ear" }));
    o.push(R(smooth([
        [120, 112], [108, 104], [108, 90], [120, 84], [130, 92],
        [128, 106],
    ], 0.16), { g: "innerear" }));
    o.push(R(smooth([
        [216, 108], [222, 94], [236, 88], [246, 98], [242, 112],
        [228, 116],
    ], 0.16), { g: "innerear" }));
    o.push(R(feather(92, 80, 10, 5.4, -2.55), { g: "tuft" }));
    o.push(R(feather(114, 62, 9, 5, -1.85), { g: "tuft" }));
    o.push(R(feather(136, 66, 8, 4.6, -1.1), { g: "tuft" }));
    o.push(R(feather(234, 72, 9, 5, -0.95), { g: "tuft" }));
    o.push(R(feather(258, 88, 10, 5.2, -0.3), { g: "tuft" }));
    o.push(R(feather(260, 112, 8, 4.6, 0.35), { g: "tuft" }));
    /* Broad dark nose, wider than it is tall. */
    o.push(R(smooth([
        [146, 144], [136, 158], [142, 176], [166, 184], [192, 176],
        [198, 156], [182, 142], [162, 138],
    ], 0.1), { g: "nose" }));
    o.push(R(E(134, 160, 6.2, 3.4), { g: "blush" }));
    o.push(R(E(202, 156, 6, 3.3), { g: "blush" }));
    o.push(R(E(142, 134, 5.6, 6.6), { base: "ink", g: "eye" }));
    o.push(R(E(188, 130, 5.4, 6.4), { base: "ink", g: "eye" }));
    o.push(R(Cc(144, 131, 2), { base: "white", g: "hl" }));
    o.push(R(Cc(190, 127, 1.9), { base: "white", g: "hl" }));
    o.push(R(Cc(140, 137, 1.1), { base: "white", g: "hl2" }));
    o.push(R(Cc(186, 133, 1.1), { base: "white", g: "hl2" }));
    o.push(R(smileMouth(166, 190, 6), { g: "mouth" }));
    o.push(L("M134 126Q142 122 150 126"));
    o.push(L("M180 122Q188 118 196 122"));
    o.push(L("M240 234Q246 240 246 246"));
    o.push(L("M248 232Q254 238 254 244"));
    o.push(L("M256 228Q262 234 262 240"));
    o.push(L("M282 212Q288 218 288 224"));
    o.push(L("M290 210Q296 216 296 222"));
    o.push(L("M296 206Q302 212 302 218"));
    o.push(L("M130 310Q126 318 128 322"));
    o.push(L("M140 312Q138 320 140 324"));
    o.push(L("M150 310Q150 318 152 322"));
    o.push(L("M208 312Q206 320 208 324"));
    o.push(L("M218 314Q218 322 220 326"));
    o.push(L("M228 310Q230 318 232 322"));
    return o;
}
const PAGES = [
    { id: "lotus", name: "Lotus Bloom", kind: "mandala", regions: lotus() },
    { id: "compass", name: "Star Compass", kind: "mandala", regions: compass() },
    { id: "sun", name: "Sun Wheel", kind: "mandala", regions: sunWheel() },
    { id: "garden", name: "Bubble Garden", kind: "mandala", regions: garden() },
    { id: "snow", name: "Snowflake", kind: "mandala", regions: snowflake() },
    { id: "hearts", name: "Heart Bloom", kind: "mandala", regions: heartBloom() },
    { id: "kaleido", name: "Kaleidoscope", kind: "mandala", regions: kaleido() },
    { id: "spiral", name: "Spiral Swirl", kind: "mandala", regions: spiral() },
    { id: "gear", name: "Gear Rose", kind: "mandala", regions: gearRose() },
    { id: "lattice", name: "Diamond Lattice", kind: "mandala", regions: lattice() },
    { id: "paw", name: "Paw Parade", kind: "mandala", fresh: true, regions: pawParade() },
    { id: "starheart", name: "Star Hearts", kind: "mandala", fresh: true, regions: starHearts() },
    { id: "bloom", name: "Sweet Bloom", kind: "mandala", fresh: true, regions: sweetBloom() },
    { id: "cat", name: "Kitty", kind: "animal", regions: cat() },
    { id: "fish", name: "Fishy", kind: "animal", regions: fish() },
    { id: "owl", name: "Owl", kind: "animal", regions: owl() },
    { id: "butterfly", name: "Butterfly", kind: "animal", regions: butterfly() },
    { id: "turtle", name: "Turtle", kind: "animal", regions: turtle() },
    { id: "elephant", name: "Elephant", kind: "animal", regions: elephant() },
    { id: "bunny", name: "Bunny", kind: "animal", regions: bunny() },
    { id: "panda", name: "Panda", kind: "animal", regions: panda() },
    { id: "fox", name: "Fox", kind: "animal", regions: fox() },
    { id: "penguin", name: "Penguin", kind: "animal", regions: penguin() },
    { id: "unicorn", name: "Unicorn", kind: "animal", regions: unicorn() },
    { id: "hamster", name: "Hamster", kind: "animal", fresh: true, regions: hamster() },
    { id: "redpanda", name: "Red Panda", kind: "animal", fresh: true, regions: redpanda() },
    { id: "axolotl", name: "Axolotl", kind: "animal", fresh: true, regions: axolotl() },
    { id: "otter", name: "Otter", kind: "animal", fresh: true, regions: otter() },
    { id: "koala", name: "Koala", kind: "animal", fresh: true, regions: koala() },
    { id: "sloth", name: "Sloth", kind: "animal", fresh: true, regions: sloth() },
    { id: "frog", name: "Frog", kind: "animal", fresh: true, regions: frog() },
    { id: "duck", name: "Duck", kind: "animal", fresh: true, regions: duck() },
    { id: "puppy", name: "Puppy", kind: "animal", fresh: true, regions: puppy() },
    { id: "bear", name: "Bear", kind: "animal", fresh: true, regions: bear() },
    { id: "hedgehog", name: "Hedgehog", kind: "animal", fresh: true, regions: hedgehog() },
    { id: "seal", name: "Seal", kind: "animal", fresh: true, regions: seal() },
    { id: "chick", name: "Chick", kind: "animal", fresh: true, regions: chick() },
    { id: "piglet", name: "Piglet", kind: "animal", fresh: true, regions: piglet() },
    { id: "deer", name: "Deer", kind: "animal", fresh: true, regions: deer() },
    { id: "mouse", name: "Mouse", kind: "animal", fresh: true, regions: mouse() },
    { id: "snowpuff", name: "Snow Puff", kind: "animal", fresh: true, regions: snowpuff() },
    { id: "robin", name: "Robin", kind: "animal", fresh: true, regions: robin() },
    { id: "gingerbread", name: "Gingerbread", kind: "animal", fresh: true, regions: gingerbread() },
    { id: "pebble", name: "Baby Penguin", kind: "animal", fresh: true, regions: pebble() },
    { id: "fawn", name: "Baby Reindeer", kind: "animal", fresh: true, regions: fawn() },
    { id: "kit", name: "Baby Fox", kind: "animal", fresh: true, regions: kit() },
    { id: "cub", name: "Baby Polar Bear", kind: "animal", fresh: true, regions: cub() },
    { id: "owlet", name: "Baby Owl", kind: "animal", fresh: true, regions: owlet() },
    { id: "pup", name: "Baby Seal", kind: "animal", fresh: true, regions: pup() },
    { id: "snowbun", name: "Baby Bunny", kind: "animal", fresh: true, regions: snowbun() },
    { id: "kitten", name: "Baby Kitten", kind: "animal", fresh: true, regions: kitten() },
    { id: "bao", name: "Baby Panda", kind: "animal", fresh: true, regions: bao() },
    { id: "squirrel", name: "Baby Squirrel", kind: "animal", fresh: true, regions: squirrel() },
    { id: "hoglet", name: "Baby Hedgehog", kind: "animal", fresh: true, regions: hoglet() },
    { id: "lamb", name: "Baby Lamb", kind: "animal", fresh: true, regions: lamb() },
    { id: "moose", name: "Baby Moose", kind: "animal", fresh: true, regions: moose() },
    { id: "seaotter", name: "Baby Otter", kind: "animal", fresh: true, regions: seaotter() },
    { id: "joey", name: "Baby Koala", kind: "animal", fresh: true, regions: babykoala() },
];
/* A printed page number is fixed: page n is always this drawing, and no drawing is on two pages. */
PAGES.forEach(function (page, index) { page.number = index + 1; });
window.CB_BOOK = PAGES.map(function (page) {
    return { number: page.number, id: page.id, name: page.name, kind: page.kind };
});
/* ---------------- canvas drawing ---------------- */
const pathCache = new Map();
function getPath(d, mirror) {
    const key = (mirror ? "m" : "n") + d;
    let p = pathCache.get(key);
    if (!p) {
        const base = new Path2D(d);
        if (mirror) {
            p = new Path2D();
            p.addPath(base, new DOMMatrix([-1, 0, 0, 1, 400, 0]));
        }
        else
            p = base;
        pathCache.set(key, p);
    }
    return p;
}
function regionColor(r, f) {
    if (f)
        return f;
    if (r.base === "ink")
        return INK;
    return r.base === "white" ? WHITE : PAPER;
}
function drawPage(ctx, page, fills, px, lw, glow) {
    const s = px / 400;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    const stroke = lw * 2;
    page.regions.forEach((r, i) => {
        const path = getPath(r.d, !!r.m);
        ctx.lineWidth = stroke;
        if (r.line) {
            ctx.stroke(path);
            return;
        }
        ctx.save();
        if (r.clip)
            ctx.clip(getPath(r.clip, !!r.m));
        const paint = fills[i] ?? null;
        if (typeof paint === "string" && paint.indexOf("pat:") === 0)
            paintPattern(ctx, path, paint);
        else {
            ctx.fillStyle = regionColor(r, paint);
            ctx.fill(path);
        }
        /* Find blanks: a shape with no color yet gets a soft wash that the caller pulses. */
        if (glow && !paint && glow.alpha > 0) {
            ctx.globalAlpha = glow.alpha;
            ctx.fillStyle = glow.color || "#ffd34d";
            ctx.fill(path);
            ctx.globalAlpha = 1;
        }
        ctx.stroke(path);
        ctx.restore();
    });
}
function mixHex(ink, paper, t) {
    const ch = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    const v = (i) => Math.round(ch(ink, i) * (1 - t) + ch(paper, i) * t);
    return "#" + [0, 1, 2].map((i) => v(i).toString(16).padStart(2, "0")).join("");
}
function motifGrid(step, draw) {
    let row = 0;
    for (let y = step * 0.55; y < 400; y += step) {
        const shift = (row % 2) * step * 0.5;
        let col = 0;
        for (let x = step * 0.35 + shift; x < 400; x += step) {
            draw(x, y, row, col);
            col++;
        }
        row++;
    }
}
function sparkleAt(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y - s);
    ctx.quadraticCurveTo(x, y, x + s, y);
    ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y);
    ctx.quadraticCurveTo(x, y, x, y - s);
    ctx.fill();
}
function heartAt(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.32);
    ctx.bezierCurveTo(x - s, y - s * 0.35, x - s * 0.15, y - s, x, y - s * 0.28);
    ctx.bezierCurveTo(x + s * 0.15, y - s, x + s, y - s * 0.35, x, y + s * 0.32);
    ctx.fill();
}
function starAt(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r : r * 0.42;
        const px = x + Math.cos(a) * rad;
        const py = y + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
}
function flakeMark(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 6;
        const rad = i % 2 === 0 ? r : r * 0.34;
        const px = x + Math.cos(a) * rad;
        const py = y + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
}
function paintPattern(ctx, path, spec) {
    const parts = spec.split(":");
    const kind = parts[1];
    const ink = parts[2] || "#e07aa8";
    const paper = parts[3] || "#fffaf6";
    ctx.save();
    ctx.clip(path);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = ink;
    if (kind === "stripe") {
        ctx.save();
        ctx.translate(200, 200);
        ctx.rotate(-0.32);
        ctx.translate(-200, -200);
        for (let x = -140; x < 540; x += 28)
            ctx.fillRect(x, -140, 8, 680);
        ctx.restore();
    }
    else if (kind === "wash") {
        const g = ctx.createLinearGradient(0, 40, 0, 360);
        g.addColorStop(0, ink);
        g.addColorStop(1, paper);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 400, 400);
    }
    else if (kind === "hearts") {
        motifGrid(32, (x, y) => heartAt(ctx, x, y + 2, 9));
    }
    else if (kind === "stars") {
        motifGrid(32, (x, y) => starAt(ctx, x, y, 8));
    }
    else if (kind === "holly") {
        const leaf = mixHex(ink, "#2f7a45", 0.22);
        const berry = mixHex(ink, "#d6455d", 0.18);
        motifGrid(42, (x, y) => {
            ctx.fillStyle = leaf;
            ctx.beginPath();
            ctx.moveTo(x, y + 3);
            ctx.lineTo(x - 7, y - 1);
            ctx.lineTo(x - 12, y - 8);
            ctx.lineTo(x - 6, y - 6);
            ctx.lineTo(x - 8, y - 13);
            ctx.lineTo(x - 2, y - 8);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(x, y + 3);
            ctx.lineTo(x + 7, y - 1);
            ctx.lineTo(x + 12, y - 8);
            ctx.lineTo(x + 6, y - 6);
            ctx.lineTo(x + 8, y - 13);
            ctx.lineTo(x + 2, y - 8);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = berry;
            ctx.beginPath();
            ctx.arc(x - 3.4, y + 6, 3.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 3.4, y + 6, 3.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x, y + 10.2, 3.4, 0, Math.PI * 2);
            ctx.fill();
        });
    }
    else if (kind === "rainbow") {
        const hsl = hexToHsl(ink);
        const lift = Math.max(74, Math.min(88, 62 + hsl[2] * 0.28));
        const hues = [0, 26, 50, 88, 150, 198, 262, 318];
        ctx.save();
        ctx.translate(200, 200);
        ctx.rotate(-0.28);
        ctx.translate(-200, -200);
        for (let i = -6; i < 22; i++) {
            const h = (hsl[0] * 0.2 + hues[(i + 12) % hues.length]) % 360;
            ctx.fillStyle = hslToHex(h, 46, lift);
            ctx.fillRect(-180 + i * 26, -180, 27, 760);
        }
        ctx.restore();
    }
    else if (kind === "snowflake") {
        const light = mixHex(ink, "#ffffff", 0.35);
        motifGrid(36, (x, y, row, col) => {
            ctx.fillStyle = (row + col) % 2 === 0 ? ink : light;
            flakeMark(ctx, x, y, (row + col) % 2 === 0 ? 10 : 7);
        });
    }
    else if (kind === "candy") {
        ctx.fillStyle = "#fffaf8";
        ctx.fillRect(0, 0, 400, 400);
        const blush = mixHex(ink, "#ffffff", 0.42);
        ctx.save();
        ctx.translate(200, 200);
        ctx.rotate(-0.62);
        ctx.translate(-200, -200);
        for (let x = -200; x < 640; x += 40) {
            ctx.fillStyle = ink;
            ctx.beginPath();
            ctx.roundRect(x, -180, 18, 780, 12);
            ctx.fill();
            ctx.fillStyle = blush;
            ctx.beginPath();
            ctx.roundRect(x + 4, -180, 6, 780, 6);
            ctx.fill();
        }
        ctx.restore();
    }
    else if (kind === "giftwrap") {
        const light = mixHex(ink, "#ffffff", 0.52);
        const paper = mixHex(ink, "#fffaf6", 0.82);
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, 400, 400);
        ctx.save();
        ctx.translate(200, 200);
        ctx.rotate(-0.48);
        ctx.translate(-200, -200);
        for (let x = -220; x < 660; x += 34) {
            ctx.fillStyle = ink;
            ctx.fillRect(x, -200, 9, 820);
            ctx.fillStyle = light;
            ctx.fillRect(x + 16, -200, 5, 820);
        }
        ctx.restore();
        motifGrid(44, (x, y, row, col) => {
            if ((row + col) % 2 === 0) {
                ctx.fillStyle = ink;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.bezierCurveTo(x - 11, y - 9, x - 13, y + 2, x, y);
                ctx.bezierCurveTo(x + 13, y + 2, x + 11, y - 9, x, y);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x - 3.2, y + 8);
                ctx.lineTo(x + 3.2, y + 8);
                ctx.closePath();
                ctx.fill();
                ctx.beginPath();
                ctx.arc(x, y, 2.4, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = light;
                ctx.beginPath();
                ctx.arc(x, y, 4.2, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = ink;
                ctx.beginPath();
                ctx.arc(x, y, 2.1, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    }
    else if (kind === "twinkle") {
        const bulb = ink;
        const glow = mixHex(ink, "#ffffff", 0.58);
        const wire = mixHex(ink, "#241c28", 0.7);
        const rowH = 46;
        for (let row = -1; row < 12; row++) {
            const y0 = 16 + row * rowH;
            const phase = row * 0.7;
            ctx.beginPath();
            ctx.moveTo(-16, y0);
            for (let x = -16; x <= 420; x += 6) {
                ctx.lineTo(x, y0 + Math.sin(x / 34 + phase) * 6);
            }
            ctx.strokeStyle = wire;
            ctx.lineWidth = 2.4;
            ctx.lineCap = "round";
            ctx.stroke();
            for (let col = 0; col < 11; col++) {
                const x = 22 + col * 38 + (row % 2) * 16;
                const y = y0 + Math.sin(x / 34 + phase) * 6;
                ctx.fillStyle = wire;
                ctx.fillRect(x - 2.4, y - 1, 4.8, 4);
                ctx.fillStyle = bulb;
                ctx.beginPath();
                ctx.ellipse(x, y + 8, 5.4, 6.6, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.ellipse(x - 1.6, y + 5.6, 2.1, 2.5, -0.4, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    else if (kind === "shimmer") {
        ctx.fillStyle = mixHex(ink, "#ffffff", 0.22);
        ctx.fillRect(0, 0, 400, 400);
        const spark = mixHex(ink, "#ffffff", 0.78);
        motifGrid(20, (x, y, row, col) => {
            const n = (row * 3 + col) % 4;
            ctx.fillStyle = n % 2 === 0 ? "#fffaf8" : spark;
            if (n === 0) sparkleAt(ctx, x, y, 4.6);
            else if (n === 1) {
                ctx.beginPath();
                ctx.arc(x, y, 1.5, 0, Math.PI * 2);
                ctx.fill();
            }
            else if (n === 2) sparkleAt(ctx, x, y, 3);
        });
    }
    else if (kind === "glitter") {
        const light = mixHex(ink, "#ffffff", 0.42);
        motifGrid(24, (x, y, row, col) => {
            const n = (row * 3 + col) % 5;
            if (n === 0) { ctx.fillStyle = ink; sparkleAt(ctx, x, y, 6.5); }
            else if (n === 1) { ctx.fillStyle = light; sparkleAt(ctx, x, y, 4); }
            else if (n === 2) {
                ctx.fillStyle = ink;
                ctx.beginPath();
                ctx.arc(x, y, 2.1, 0, Math.PI * 2);
                ctx.fill();
            }
            else if (n === 3) {
                ctx.fillStyle = light;
                ctx.beginPath();
                ctx.arc(x, y, 1.3, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    }
    else {
        for (let y = 14; y < 400; y += 24) {
            const shift = (Math.floor(y / 24) % 2) * 12;
            for (let x = 8 + shift; x < 400; x += 24) {
                ctx.beginPath();
                ctx.arc(x, y, 5.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    ctx.restore();
}
let hitCtx = null;
function hitTest(page, x, y) {
    if (!hitCtx)
        hitCtx = document.createElement("canvas").getContext("2d");
    const c = hitCtx;
    if (!c)
        return -1;
    for (let i = page.regions.length - 1; i >= 0; i--) {
        const r = page.regions[i];
        if (r.line)
            continue;
        if (!c.isPointInPath(getPath(r.d, !!r.m), x, y))
            continue;
        if (r.clip && !c.isPointInPath(getPath(r.clip, !!r.m), x, y))
            continue;
        return i;
    }
    return -1;
}
function onCurve(d) {
    const toks = d.match(/[MmLlHhVvCcQqAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
    const pts = [];
    let i = 0, x = 0, y = 0, sx = 0, sy = 0;
    const n = () => parseFloat(toks[i++]);
    while (i < toks.length) {
        const t = toks[i++];
        if (t === "M" || t === "L") { x = n(); y = n(); pts.push([x, y]); if (t === "M") { sx = x; sy = y; } }
        else if (t === "m" || t === "l") { x += n(); y += n(); pts.push([x, y]); if (t === "m") { sx = x; sy = y; } }
        else if (t === "H") { x = n(); pts.push([x, y]); }
        else if (t === "h") { x += n(); pts.push([x, y]); }
        else if (t === "V") { y = n(); pts.push([x, y]); }
        else if (t === "v") { y += n(); pts.push([x, y]); }
        else if (t === "Q") { n(); n(); x = n(); y = n(); pts.push([x, y]); }
        else if (t === "q") { n(); n(); x += n(); y += n(); pts.push([x, y]); }
        else if (t === "C") { n(); n(); n(); n(); x = n(); y = n(); pts.push([x, y]); }
        else if (t === "c") { n(); n(); n(); n(); x += n(); y += n(); pts.push([x, y]); }
        else if (t === "A" || t === "a") {
            n(); n(); n(); n(); n();
            const ax = n(), ay = n();
            if (t === "a") { x += ax; y += ay; } else { x = ax; y = ay; }
            pts.push([x, y]);
        }
        else if (t === "Z" || t === "z") { x = sx; y = sy; }
    }
    return pts;
}
function pointInRegion(c, r, x, y) {
    if (x < 0 || y < 0 || x > 400 || y > 400) return false;
    if (!c.isPointInPath(getPath(r.d, !!r.m), x, y)) return false;
    if (r.clip && !c.isPointInPath(getPath(r.clip, !!r.m), x, y)) return false;
    return true;
}
/* A region is fillable when some point of its closed shape is the one a tap would color. */
function auditFillable() {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 400;
    const probe = canvas.getContext("2d");
    if (!probe) return ["no-canvas"];
    const misses = [];
    const offsets = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [7, 5], [-7, 5], [5, -7], [-6, -6], [10, 0], [0, 10], [-10, 0], [0, -10]];
    for (const page of PAGES) {
        page.regions.forEach((r, i) => {
            if (r.line) return;
            const pts = onCurve(r.d).map((p) => (r.m ? [400 - p[0], p[1]] : p));
            const cands = pts.slice();
            for (let k = 0; k + 1 < pts.length; k++)
                cands.push([(pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2]);
            if (pts.length) {
                let sx = 0, sy = 0;
                pts.forEach((p) => { sx += p[0]; sy += p[1]; });
                cands.push([sx / pts.length, sy / pts.length]);
            }
            let found = false;
            for (let k = 0; k < cands.length && !found; k++) {
                for (let o = 0; o < offsets.length; o++) {
                    const x = cands[k][0] + offsets[o][0];
                    const y = cands[k][1] + offsets[o][1];
                    if (!pointInRegion(probe, r, x, y)) continue;
                    if (hitTest(page, x, y) === i) { found = true; break; }
                }
            }
            if (!found) {
                probe.setTransform(1, 0, 0, 1, 0, 0);
                probe.clearRect(0, 0, 400, 400);
                probe.save();
                if (r.clip) probe.clip(getPath(r.clip, !!r.m));
                probe.fillStyle = "#000";
                probe.fill(getPath(r.d, !!r.m));
                probe.restore();
                const data = probe.getImageData(0, 0, 400, 400).data;
                for (let y = 0; y < 400 && !found; y += 2) {
                    for (let x = 0; x < 400; x += 2) {
                        if (data[(y * 400 + x) * 4 + 3] < 40) continue;
                        if (hitTest(page, x + 0.5, y + 0.5) === i) { found = true; break; }
                    }
                }
            }
            if (!found) misses.push(page.id + "#" + i + (r.g ? ":" + r.g : ""));
        });
    }
    return misses;
}

const SKINS = [
    { id: "pastel", label: "Calm Pastel", bg: [275, 60, 95], panel: [200, 70, 92], accent: [330, 65, 68] },
    { id: "forest", label: "Forest", bg: [135, 28, 86], panel: [120, 24, 78], accent: [145, 45, 32] },
    { id: "ocean", label: "Ocean", bg: [200, 65, 88], panel: [195, 55, 80], accent: [208, 75, 40] },
    { id: "night", label: "Night", bg: [235, 35, 14], panel: [235, 30, 22], accent: [265, 70, 72] },
    { id: "sunset", label: "Sunset", bg: [28, 90, 88], panel: [12, 80, 83], accent: [345, 70, 50] },
];
const BG_PRESETS = [[45, 70, 94], [200, 70, 93], [140, 40, 90], [330, 70, 94], [260, 50, 92], [0, 0, 96], [220, 30, 20], [0, 0, 10]];
function lookFromHsl(bg, panel, accent) {
    const dark = bg[2] < 50;
    const ink = dark ? [0, 0, 96] : [230, 20, 16];
    return {
        bg: hs(bg), panel: hs(panel), accent: hs(accent),
        onAccent: accent[2] < 62 ? hs([0, 0, 100]) : hs([230, 25, 14]),
        text: hs(ink), sub: hs(ink, 0.68), border: hs(ink, 0.18), chip: hs(ink, 0.07),
    };
}

window.CB_PAGES = PAGES;
window.CB_SWATCHES = SWATCHES;
window.CB_PAPER = PAPER;
window.CB_INK = INK;
window.CB_WHITE = WHITE;
window.CB_SKINS = SKINS;
window.CB_BG_PRESETS = BG_PRESETS.map(function (c) { return hx(c); });
window.CB_COLOR = { hslToHex: hslToHex, hexToHsl: hexToHsl, hx: hx, hs: hs, lookFromHsl: lookFromHsl, nameColor: nameColor };
window.CB_SWATCH_NAMES = SWATCH_NAMES;
window.CB_DRAW = { drawPage: drawPage, hitTest: hitTest, regionColor: regionColor, auditFillable: auditFillable, paintPattern: paintPattern };
})();
