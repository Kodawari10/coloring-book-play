/* Coloring Book drawings: mandalas and kawaii animals.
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
    return `M${P(r0, a)}C${P(r0 + d * 0.3, a - w)} ${P(r1 - d * 0.25, a - w * 0.7)} ${P(r1, a)}C${P(r1 - d * 0.25, a + w * 0.7)} ${P(r0 + d * 0.3, a + w)} ${P(r0, a)}Z`;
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
        o.push({ d: Cc(CX + rad * Math.cos(a), CX + rad * Math.sin(a), size), g });
    }
}
function cuteFace() {
    return [
        { d: E(178, 196, 18, 20), base: "ink", g: "faceEye" },
        { d: E(222, 196, 18, 20), base: "ink", g: "faceEye" },
        { d: Cc(184, 188, 7), base: "white", g: "faceHl" },
        { d: Cc(228, 188, 7), base: "white", g: "faceHl" },
        { d: smileMouth(200, 216, 14), g: "faceMouth" },
    ];
}
/* Layered, even, and radial. Outer pieces are drawn last so each one stays tappable. */
function lotus() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 88, 172, 0.34, 0, "outer");
    petals(o, 8, 42, 104, 0.3, TAU / 16, "inner");
    o.push(ring(40, "core"));
    o.push(...cuteFace());
    scallops(o, 8, 178, 18, TAU / 16, "bead");
    return o;
}
function compass() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 70, 176, 0.16, 0, "ray");
    petals(o, 8, 70, 150, 0.16, TAU / 16, "rayB");
    scallops(o, 8, 132, 16, 0, "bead");
    o.push(ring(78, "disk"));
    o.push({ d: softStar(CX, CX, 62), g: "star" });
    o.push(ring(22, "core"));
    return o;
}
function sunWheel() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 12, 86, 184, 0.2, 0, "ray");
    petals(o, 12, 54, 120, 0.18, TAU / 24, "rayB");
    o.push(ring(58, "disk"));
    o.push(ring(24, "core"));
    scallops(o, 12, 168, 14, TAU / 24, "bead");
    return o;
}
function garden() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 64, 160, 0.32, 0, "petal");
    scallops(o, 8, 176, 20, TAU / 16, "bub");
    petals(o, 8, 36, 100, 0.3, TAU / 16, "petalB");
    o.push(ring(42, "core"));
    o.push(...cuteFace());
    return o;
}
function snowflake() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 6, 84, 184, 0.3, 0, "arm");
    petals(o, 6, 40, 112, 0.24, TAU / 12, "armB");
    scallops(o, 6, 170, 18, 0, "drop");
    o.push(ring(36, "disk"));
    o.push(ring(16, "core"));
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
    const m = r0 + d * 0.55;
    return `M${P(r0, a)}C${P(m, a - w * 1.5)} ${P(r1 + d * 0.15, a - w * 1.25)} ${P(r1 - d * 0.12, a)}C${P(r1 + d * 0.15, a + w * 1.25)} ${P(m, a + w * 1.5)} ${P(r0, a)}Z`;
}
function diamond(a, r0, r1, w) {
    const m = (r0 + r1) / 2;
    return `M${P(r0, a)}L${P(m, a - w)}L${P(r1, a)}L${P(m, a + w)}Z`;
}
function swirl(a, r0, r1, w, t) {
    const d = r1 - r0;
    return `M${P(r0, a)}C${P(r0 + d * 0.4, a - w)} ${P(r1 - d * 0.2, a + t - w * 0.5)} ${P(r1, a + t)}C${P(r1 - d * 0.35, a + t + w * 0.2)} ${P(r0 + d * 0.4, a + w * 0.6)} ${P(r0, a)}Z`;
}
function heartBloom() {
    const o = [{ d: BG, g: "bg" }];
    around(o, 8, 0, "heart", (a) => heartP(a, 88, 172, 0.28));
    around(o, 8, TAU / 16, "heartB", (a) => heartP(a, 46, 112, 0.26));
    o.push(ring(48, "disk"));
    o.push({ d: heart(CX, CX + 4, 28), g: "coreHeart" });
    scallops(o, 8, 180, 16, TAU / 16, "bead");
    return o;
}
function kaleido() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 70, 176, 0.3, 0, "a");
    petals(o, 8, 46, 120, 0.28, TAU / 16, "b");
    scallops(o, 8, 150, 18, 0, "bead");
    o.push(ring(48, "disk"));
    o.push({ d: softStar(CX, CX, 34), g: "star" });
    o.push(ring(16, "core"));
    return o;
}
function spiral() {
    const o = [{ d: BG, g: "bg" }];
    around(o, 8, 0, "swirl", (a) => swirl(a, 86, 180, 0.3, 0.42));
    around(o, 8, TAU / 16, "swirlB", (a) => swirl(a, 40, 108, 0.32, 0.38));
    o.push(ring(36, "disk"));
    o.push(ring(16, "core"));
    return o;
}
function gearRose() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 12, 84, 172, 0.22, 0, "petal");
    petals(o, 8, 40, 96, 0.28, TAU / 16, "petalB");
    scallops(o, 12, 180, 15, TAU / 24, "bead");
    o.push(ring(36, "disk"));
    o.push(ring(16, "core"));
    return o;
}
function lattice() {
    const o = [{ d: BG, g: "bg" }];
    around(o, 8, 0, "gem", (a) => `M${P(150, a)}Q${P(168, a - 0.16)} ${P(186, a)}Q${P(168, a + 0.16)} ${P(150, a)}Z`);
    around(o, 8, TAU / 16, "gemB", (a) => `M${P(96, a)}Q${P(118, a - 0.2)} ${P(142, a)}Q${P(118, a + 0.2)} ${P(96, a)}Z`);
    petals(o, 8, 40, 100, 0.26, 0, "petal");
    o.push(ring(42, "disk"));
    o.push({ d: heart(CX, CX + 2, 22), g: "coreHeart" });
    return o;
}

/* Storybook animals. Each friend has the ears, snout, paws, tail,
   wings, or feathers of its species, with a few colorable details.
   Scenes stay simple: clouds, grass or reeds, flowers, and leaves. */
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
    petals(o, 8, 90, 176, 0.22, TAU / 16, "petal");
    for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 6;
        o.push(...pawBits(CX + 108 * Math.cos(a), CX + 108 * Math.sin(a), 40, a));
    }
    o.push(R(heart(CX, CX + 6, 30), { g: "heart" }));
    return o;
}
function starHearts() {
    const o = [{ d: BG, g: "bg" }];
    around(o, 8, 0, "heart", (a) => heartP(a, 96, 174, 0.26));
    for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + TAU / 16 + (i * TAU) / 8;
        o.push({ d: softStar(CX + 128 * Math.cos(a), CX + 128 * Math.sin(a), 22), g: "star" });
    }
    around(o, 8, TAU / 16, "heartB", (a) => heart(CX + 72 * Math.cos(a), CX + 72 * Math.sin(a), 18));
    o.push({ d: softStar(CX, CX, 40), g: "core" });
    o.push(ring(16, "dot"));
    return o;
}
function sweetBloom() {
    const o = [{ d: BG, g: "bg" }];
    petals(o, 8, 72, 176, 0.34, 0, "petal");
    petals(o, 8, 36, 110, 0.3, TAU / 16, "petalB");
    scallops(o, 8, 168, 16, TAU / 16, "bead");
    o.push(ring(46, "disk"));
    o.push(...cuteFace());
    around(o, 6, 0, "heart", (a) => heart(CX + 92 * Math.cos(a), CX + 92 * Math.sin(a), 14));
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
/* One flowing chibi: big head, softer tummy, ear bumps and stubby paws in the same outline. */
function uprightPath(opt) {
    const cx = opt.cx ?? 200;
    const cy = opt.cy ?? 176;
    const side = opt.side ?? 86;
    const top = opt.top ?? 70;
    const bot = opt.bot ?? 118;
    const spread = opt.spread ?? 0.4;
    const earH = opt.earH ?? 0;
    const earW = opt.earW ?? 0.2;
    const power = opt.earPower ?? 0.45;
    const paw = opt.paw ?? 10;
    const cheek = opt.cheek ?? 12;
    const tilt = opt.tilt || 0;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const pts = [];
    const n = 80;
    for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + (i * TAU) / n;
        let r = ellipseR(ang, side, top, bot);
        if (earH) {
            r += lobe(ang, -Math.PI / 2 - spread, earW, earH, power);
            r += lobe(ang, -Math.PI / 2 + spread, earW, earH, power);
        }
        if (paw) {
            r += lobe(ang, Math.PI / 2 - 0.5, 0.28, paw, 0.75);
            r += lobe(ang, Math.PI / 2 + 0.5, 0.28, paw, 0.75);
        }
        r += lobe(ang, 0.35, 0.42, cheek, 1);
        r += lobe(ang, Math.PI - 0.35, 0.42, cheek, 1);
        (opt.lobes || []).forEach((L) => {
            r += lobe(ang, L.ang, L.w, L.amp, L.power ?? 0.6);
        });
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        pts.push([cx + x * ct - y * st, cy + x * st + y * ct]);
    }
    return smooth(pts, 0.1);
}
function innerEarAt(opt, side) {
    const cx = opt.cx ?? 200;
    const cy = opt.cy ?? 176;
    const ang = -Math.PI / 2 + side * (opt.spread ?? 0.4);
    const base = ellipseR(ang, opt.side ?? 86, opt.top ?? 70, opt.bot ?? 118);
    const r = base + (opt.earH ?? 30) * 0.28;
    const ex = cx + Math.cos(ang) * r;
    const ey = cy + Math.sin(ang) * r;
    const len = Math.max(14, Math.min(26, (opt.earH ?? 30) * 0.42));
    const wid = Math.max(7, len * 0.34);
    return feather(ex, ey, len, wid, ang);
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
    return `M${fx(cx - w)} ${fx(cy + s * 0.08)}C${fx(cx - w * 1.05)} ${fx(cy - s * 0.45)} ${fx(cx - w * 0.62)} ${fx(cy - s * 0.92)} ${fx(cx - w * 0.28)} ${fx(cy - s * 0.42)}C${fx(cx - w * 0.22)} ${fx(cy - s * 1.18)} ${fx(cx + w * 0.28)} ${fx(cy - s * 1.16)} ${fx(cx + w * 0.32)} ${fx(cy - s * 0.4)}C${fx(cx + w * 0.52)} ${fx(cy - s * 0.98)} ${fx(cx + w * 1.08)} ${fx(cy - s * 0.48)} ${fx(cx + w)} ${fx(cy + s * 0.1)}C${fx(cx + w * 0.55)} ${fx(cy + s * 0.46)} ${fx(cx - w * 0.5)} ${fx(cy + s * 0.46)} ${fx(cx - w)} ${fx(cy + s * 0.08)}Z`;
}
function rayDrop(cx, cy, ang) {
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const px = -uy;
    const py = ux;
    const r0 = 23;
    const r1 = 46;
    const w = 6.5;
    const a = [cx + ux * r0 + px * w, cy + uy * r0 + py * w];
    const b = [cx + ux * r0 - px * w, cy + uy * r0 - py * w];
    const tip = [cx + ux * r1, cy + uy * r1, 1];
    const m = (r0 + r1) * 0.5;
    return smooth([a, [cx + ux * m + px * w * 0.85, cy + uy * m + py * w * 0.85], tip, [cx + ux * m - px * w * 0.85, cy + uy * m - py * w * 0.85], b], 0.14);
}
function sunPretty(cx, cy) {
    const o = [R(Cc(cx, cy, 16), { g: "sun" })];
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
    return feather(cx, cy, s, s * 0.42, rot);
}
function bladePretty(x, y, h, lean) {
    return smooth([
        [x - 8, y],
        [x + lean * 0.3 - 5, y - h * 0.5],
        [x + lean, y - h, 1],
        [x + lean * 0.35 + 6, y - h * 0.48],
        [x + 8, y],
    ], 0.14);
}
function petalBlob(cx, cy, ang, len, wid) {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const p = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
    return smooth([
        p(len * 0.2, 0),
        p(len * 0.62, wid),
        p(len, wid * 0.2),
        p(len * 0.62, -wid),
    ], 0.2);
}
function flowerAt(cx, cy, len) {
    const o = [];
    for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 5;
        o.push(R(petalBlob(cx, cy, a, len, len * 0.46), { g: "petal" }));
    }
    o.push(R(Cc(cx, cy, Math.max(11, len * 0.34)), { g: "core" }));
    return o;
}
function hollyAt(cx, cy) {
    return [
        R(leafPretty(cx - 12, cy, 20, -0.9), { g: "leaf" }),
        R(leafPretty(cx + 14, cy - 2, 20, 0.8), { g: "leaf" }),
        R(Cc(cx, cy + 12, 12), { g: "berry" }),
        R(Cc(cx + 16, cy + 18, 12), { g: "berry" }),
        R(Cc(cx + 2, cy + 26, 12), { g: "berry" }),
    ];
}
function perch(y) {
    return smooth([
        [-4, y], [70, y - 12], [150, y + 2], [230, y - 10], [310, y + 2], [404, y - 6],
        [404, y + 16], [300, y + 14], [210, y + 22], [120, y + 12], [20, y + 18], [-4, y + 14],
    ], 0.12);
}
function prettyScene(kind, opt) {
    opt = opt || {};
    const o = [R(BG, { g: "bg" })];
    const flip = !!opt.flip;
    if (kind === "night") {
        const mx = flip ? 328 : 62;
        o.push(R(Cc(mx, 54, 26), { g: "moon" }));
        o.push(R(Cc(mx - 8, 48, 11), { g: "crater" }));
        o.push(R(fluffyCloud(flip ? 180 : 168, 46, 32), { g: "cloud" }));
        o.push(R(softStar(flip ? 64 : 332, 40, 15), { g: "star" }));
        o.push(R(softStar(flip ? 40 : 294, 86, 12), { g: "star" }));
    } else {
        o.push(...sunPretty(flip ? 64 : 338, 50));
        o.push(R(fluffyCloud(flip ? 292 : 74, 48, 36), { g: "cloud" }));
    }
    if (kind === "sea" || kind === "swim") {
        o.push(R(waterPath(148), { g: "water" }));
        o.push(R(grassyHill(318), { g: "sand" }));
        o.push(R(leafPretty(36, 286, 24, -0.5), { g: "weed" }));
        o.push(R(leafPretty(362, 292, 22, 0.7), { g: "weed" }));
        o.push(R(Cc(44, 112, 12), { g: "bub" }));
        o.push(R(Cc(352, 118, 13), { g: "bub" }));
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
        o.push(R(Cc(flip ? 210 : 150, 40, 11), { g: "flake" }));
        o.push(R(Cc(flip ? 260 : 100, 96, 12), { g: "flake" }));
    } else if (kind === "night") {
        o.push(R(grassyHill(308), { g: "ground" }));
        o.push(R(leafPretty(36, 286, 18, -0.5), { g: "leaf" }));
        o.push(...flowerAt(40, 332, 14));
    } else if (kind === "beach") {
        o.push(R(grassyHill(304), { g: "sand" }));
        o.push(R(softStar(46, 332, 14), { g: "star" }));
        o.push(R(leafPretty(358, 278, 18, 0.5), { g: "leaf" }));
        o.push(R(bladePretty(34, 312, 30, -6), { g: "grass" }));
    } else {
        o.push(R(grassyHill(318), { g: "ground" }));
        o.push(R(bladePretty(30, 332, 42, -8), { g: "grass" }));
        o.push(R(bladePretty(56, 340, 32, 6), { g: "grass" }));
        o.push(R(bladePretty(342, 334, 38, 7), { g: "grass" }));
        o.push(R(bladePretty(370, 342, 30, -5), { g: "grass" }));
        o.push(...flowerAt(46, 308, 18));
        o.push(...flowerAt(356, 316, 17));
        o.push(R(leafPretty(26, 262, 16, -0.7), { g: "leaf" }));
        o.push(R(leafPretty(376, 258, 16, 0.8), { g: "leaf" }));
    }
    return o;
}
function lashLine(cx, y, dx, er, sleepy, sides) {
    let d = "";
    for (const s of sides) {
        const ex = cx + s * dx;
        d += `M${fx(ex - er * 0.45)} ${fx(y - er * 0.9)}Q${fx(ex)} ${fx(y - er * 1.18)} ${fx(ex + er * 0.5)} ${fx(y - er * 0.86)}`;
        if (sleepy)
            d += `M${fx(ex - er * 0.6)} ${fx(y + er * 0.08)}Q${fx(ex)} ${fx(y + er * 0.42)} ${fx(ex + er * 0.6)} ${fx(y + er * 0.08)}`;
    }
    return d;
}
function whiskers(cx, cy, len, side) {
    let d = "";
    const list = side ? [side] : [-1, 1];
    for (const s of list) {
        d += `M${fx(cx + s * 22)} ${fx(cy - 6)}Q${fx(cx + s * len * 0.55)} ${fx(cy - 16)} ${fx(cx + s * len)} ${fx(cy - 8)}`;
        d += `M${fx(cx + s * 22)} ${fx(cy + 1)}Q${fx(cx + s * len * 0.6)} ${fx(cy)} ${fx(cx + s * len)} ${fx(cy + 6)}`;
        d += `M${fx(cx + s * 20)} ${fx(cy + 7)}Q${fx(cx + s * len * 0.5)} ${fx(cy + 10)} ${fx(cx + s * len * 0.78)} ${fx(cy + 12)}`;
    }
    return d;
}
function kawaiiFace(opt) {
    const y = opt.ey ?? 184;
    const dx = opt.dx ?? 34;
    const er = opt.er ?? 28;
    const cx = opt.cx ?? 200;
    const mouth = opt.mouth ?? "w";
    const sides = opt.eyes === 1 ? [opt.side || 1] : [-1, 1];
    const hr = Math.min(14, Math.max(11, er * 0.34));
    const hr2 = Math.max(9, Math.min(11, er * 0.28));
    const o = [];
    for (const s of sides) {
        const ex = cx + s * dx;
        o.push(R(E(ex + s * er * 1.05, y + er * 0.95, Math.max(18, er * 0.52), Math.max(13, er * 0.34)), { g: "blush" }));
        o.push(R(E(ex, y, er * 0.92, er), { base: "ink", g: "eye" }));
        if (opt.sleepy)
            o.push(R(E(ex, y - er * 0.08, er * 0.98, er * 0.42), { g: "lid" }));
        const hy = opt.sleepy ? y + er * 0.22 : y - er * 0.22;
        o.push(R(Cc(ex + er * 0.16, hy, hr), { base: "white", g: "hl" }));
        if (!opt.sleepy)
            o.push(R(Cc(ex - er * 0.3, y + er * 0.3, hr2), { base: "white", g: "hl2" }));
    }
    o.push(L(lashLine(cx, y, dx, er, !!opt.sleepy, sides)));
    if (opt.nose) {
        const nx = cx + (opt.noseX || 0);
        const ny = opt.noseY != null ? opt.noseY : y + er * 0.95;
        const s = opt.nose;
        const d = opt.noseShape === "tri"
            ? smooth([[nx, ny + s * 0.7, 1], [nx - s, ny - s * 0.2], [nx + s, ny - s * 0.2]], 0.12)
            : E(nx, ny, s, s * (opt.noseShape === "wide" ? 0.62 : 0.75));
        o.push(R(d, { g: "nose" }));
    }
    if (mouth !== "none") {
        const mx = cx + (opt.mouthX || 0);
        const my = opt.my != null ? opt.my : y + er * 1.28;
        const w = opt.mw || 13;
        const d = mouth === "u" ? uMouth(mx, my, w) : mouth === "w" ? omegaMouth(mx, my, w) : smileMouth(mx, my, w);
        o.push(R(d, { g: "mouth" }));
        if (opt.tongue)
            o.push(R(E(mx, my + w * 0.85, Math.max(13, w * 0.65), Math.max(11, w * 0.5)), { g: "tongue" }));
    }
    if (opt.whisker)
        o.push(L(whiskers(cx + (opt.whiskerX || 0), opt.wy != null ? opt.wy : y + er * 0.82, opt.whisker, opt.eyes === 1 ? (opt.side || 1) : 0)));
    return o;
}
function faceOn(o, opt) {
    const face = opt.face || {};
    const cy = opt.cy ?? 176;
    const er = face.er || 32;
    const ey = face.ey != null ? face.ey : cy + 20;
    o.push(...kawaiiFace(Object.assign({
        cx: opt.cx ?? 200,
        ey: ey,
        dx: 36,
        er: 32,
        mouth: "w",
        mw: 11,
        nose: 8,
        noseShape: "tri",
        noseY: ey + Math.round(er * 0.92),
        my: ey + Math.round(er * 1.18),
    }, face)));
}
function bellyAt(opt) {
    const cx = opt.cx ?? 200;
    const cy = (opt.cy ?? 176) + 34;
    return smooth([
        [cx, cy - 14],
        [cx + 24, cy],
        [cx + 18, cy + 16],
        [cx, cy + 22],
        [cx - 18, cy + 16],
        [cx - 24, cy],
    ], 0.18);
}
function curlTail(cx, cy, side) {
    const s = side || 1;
    return ribbon([
        [cx + s * 28, cy + 36],
        [cx + s * 62, cy + 70],
        [cx + s * 98, cy + 46],
        [cx + s * 92, cy + 12],
        [cx + s * 66, cy + 4],
    ], 14, 10);
}
function bowAt(x, y) {
    return [
        R(`M${x} ${y}C${x - 14} ${y - 20} ${x - 32} ${y - 10} ${x - 26} ${y + 2}C${x - 32} ${y + 14} ${x - 12} ${y + 22} ${x} ${y}Z`, { g: "bow" }),
        R(`M${x} ${y}C${x + 14} ${y - 20} ${x + 32} ${y - 10} ${x + 26} ${y + 2}C${x + 32} ${y + 14} ${x + 12} ${y + 22} ${x} ${y}Z`, { g: "bow" }),
        R(Cc(x, y, 9), { g: "knot" }),
    ];
}
function scarfOn(y) {
    return [
        R(smooth([
            [124, y], [200, y - 16], [276, y], [268, y + 22], [200, y + 12], [132, y + 22],
        ], 0.16), { g: "scarf" }),
        R(ribbon([[248, y + 14], [276, y + 58], [258, y + 84]], 12, 10), { g: "scarf" }),
    ];
}
function mitten(cx, cy, side) {
    const s = side || -1;
    return smooth([
        [cx, cy + 8],
        [cx + s * 8, cy - 22],
        [cx + s * 26, cy - 34],
        [cx + s * 36, cy - 14],
        [cx + s * 24, cy + 10],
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
const CAT = { earH: 24, earW: 0.2, spread: 0.4, earPower: 0.5, side: 86, top: 98, bot: 96, paw: 9, cheek: 14 };
const BUN = { earH: 88, earW: 0.15, spread: 0.2, earPower: 0.85, side: 80, top: 92, bot: 108, paw: 8, cheek: 14 };
const BEAR = { earH: 22, earW: 0.52, spread: 0.68, earPower: 2.6, side: 90, top: 96, bot: 96, paw: 11, cheek: 12 };
const FOX = { earH: 36, earW: 0.15, spread: 0.32, earPower: 0.45, side: 78, top: 92, bot: 90, paw: 8, cheek: 12 };
function cat() {
    const o = prettyScene("meadow");
    const opt = Object.assign({ cy: 176 }, CAT);
    o.push(R(curlTail(200, 176, 1), { g: "tail" }));
    putBody(o, opt);
    o.push(R(mitten(108, 196, -1), { g: "paw" }));
    o.push(R(ribbon([[164, 248], [152, 278]], 8, 7), { g: "stripe" }));
    o.push(R(ribbon([[236, 252], [248, 282]], 8, 7), { g: "stripe" }));
    faceOn(o, { face: { whisker: 40, nose: 8, noseShape: "tri" } });
    o.push(...bowAt(268, 108));
    return o;
}
function bunny() {
    const o = prettyScene("meadow", { flip: true });
    const opt = Object.assign({ cy: 186 }, BUN);
    o.push(R(smooth([
        [262, 230], [292, 214], [312, 236], [286, 258], [258, 246],
    ], 0.16), { g: "tail" }));
    putBody(o, opt);
    o.push(...flowerAt(92, 248, 16));
    faceOn(o, { cy: 186, face: { whisker: 36, nose: 8, noseShape: "tri" } });
    o.push(...bowAt(248, 86));
    return o;
}
function bear() {
    const o = prettyScene("meadow");
    const opt = Object.assign({ cy: 178, belly: false, earH: 0 }, BEAR);
    o.push(R(roundEar(148, 76, 24), { g: "ear" }));
    o.push(R(roundEar(252, 76, 24), { g: "ear" }));
    putBody(o, opt);
    o.push(R(smooth([
        [200, 214], [232, 222], [236, 252], [200, 262], [164, 252], [168, 222],
    ], 0.16), { g: "muzzle" }));
    o.push(R(smooth([
        [300, 286, 1], [318, 304], [312, 328], [300, 336], [288, 328], [282, 304],
    ], 0.16), { g: "berry" }));
    o.push(R(leafPretty(290, 286, 12, -0.7), { g: "calyx" }));
    o.push(R(leafPretty(310, 284, 12, 0.6), { g: "calyx" }));
    faceOn(o, { cy: 178, face: { nose: 9, noseShape: "wide", mouth: "smile", mw: 12, whisker: 0 } });
    return o;
}
function fox() {
    const o = prettyScene("meadow", { flip: true });
    const opt = Object.assign({ cy: 180 }, FOX);
    o.push(R(ribbon([
        [220, 262], [275, 292], [328, 276], [348, 246],
    ], 24, 18), { g: "tail" }));
    o.push(R(smooth([
        [338, 238], [362, 234], [364, 258], [336, 262],
    ], 0.16), { g: "tip" }));
    putBody(o, opt);
    o.push(R(smooth([
        [200, 210], [236, 224], [228, 262], [176, 250], [178, 222],
    ], 0.16), { g: "belly" }));
    faceOn(o, { cy: 180, face: { whisker: 36, nose: 8, noseShape: "tri" } });
    return o;
}
function puppy() {
    const o = prettyScene("meadow");
    const opt = { cy: 180, side: 82, top: 94, bot: 96, earH: 0, paw: 9, cheek: 14 };
    o.push(R(smooth([
        [132, 150], [96, 156], [78, 200], [96, 248], [132, 220], [146, 176],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [268, 150], [304, 156], [322, 200], [304, 248], [268, 220], [254, 176],
    ], 0.16), { g: "ear" }));
    putBody(o, opt);
    o.push(R(ribbon([[248, 250], [300, 270], [328, 230], [310, 200]], 12, 10), { g: "tail" }));
    o.push(R(smooth([
        [156, 236], [200, 224], [244, 236], [236, 252], [164, 252],
    ], 0.14), { g: "collar" }));
    o.push(R(Cc(200, 258, 11), { g: "tag" }));
    faceOn(o, { cy: 180, face: { mouth: "smile", tongue: true, mw: 12, whisker: 32, nose: 8, noseShape: "wide" } });
    return o;
}
function panda() {
    const o = prettyScene("forest");
    const opt = { cy: 184, side: 78, top: 90, bot: 96, earH: 0, paw: 10, cheek: 8 };
    o.push(R(roundEar(112, 96, 28), { g: "ear" }));
    o.push(R(roundEar(288, 96, 28), { g: "ear" }));
    putBody(o, opt);
    o.push(R(smooth([
        [126, 236], [104, 250], [108, 304], [140, 312], [152, 270], [150, 240],
    ], 0.16), { g: "limb" }));
    o.push(R(smooth([
        [274, 236], [296, 250], [292, 304], [260, 312], [248, 270], [250, 240],
    ], 0.16), { g: "limb" }));
    o.push(R(smooth([
        [150, 164], [186, 150], [198, 198], [164, 214], [132, 190],
    ], 0.16), { g: "patch" }));
    o.push(R(smooth([
        [250, 164], [214, 150], [202, 198], [236, 214], [268, 190],
    ], 0.16), { g: "patch" }));
    o.push(R(limbBamboo(336, 150, 250), { g: "bamboo" }));
    o.push(R(leafPretty(352, 168, 18, 0.9), { g: "leaf" }));
    o.push(R(leafPretty(318, 196, 16, 2.4), { g: "leaf" }));
    faceOn(o, { cy: 184, face: { ey: 186, er: 18, dx: 32, nose: 11, noseShape: "wide", mouth: "smile", my: 230, noseY: 208 } });
    return o;
}
function roundEar(cx, cy, s) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 8;
        pts.push([cx + Math.cos(a) * s, cy + Math.sin(a) * s * 0.92]);
    }
    return smooth(pts, 0.12);
}
function limbBamboo(x, y, h) {
    return smooth([
        [x - 9, y], [x + 9, y], [x + 10, y + h], [x - 10, y + h],
    ], 0.08);
}
function hamster() {
    const o = prettyScene("meadow");
    const opt = { cy: 190, side: 86, top: 90, bot: 86, earH: 12, earW: 0.3, spread: 0.52, earPower: 1.8, paw: 8, cheek: 16 };
    putBody(o, opt);
    o.push(R(smooth([[158, 200], [132, 196], [128, 220], [156, 228], [170, 214]], 0.16), { g: "pouch" }));
    o.push(R(smooth([[242, 200], [268, 196], [272, 220], [244, 228], [230, 214]], 0.16), { g: "pouch" }));
    o.push(R(feather(318, 292, 18, 10, 0.3), { g: "seed" }));
    o.push(...zee(40, 130, 32));
    faceOn(o, { cy: 190, face: { sleepy: true, mouth: "w", mw: 11, nose: 8, whisker: 28, er: 26 } });
    return o;
}
function redpanda() {
    const o = prettyScene("meadow", { flip: true });
    const opt = Object.assign({ cy: 180 }, FOX, { earH: 40, spread: 0.38 });
    o.push(R(ribbon([[230, 230], [290, 260], [336, 220], [324, 176]], 16, 13), { g: "tail" }));
    o.push(R(ribbon([[268, 246], [300, 236]], 10, 9), { g: "stripe" }));
    o.push(R(ribbon([[300, 214], [326, 198]], 10, 9), { g: "stripe" }));
    putBody(o, opt);
    o.push(R(smooth([[158, 176], [188, 166], [194, 198], [160, 206], [144, 188]], 0.16), { g: "mask" }));
    o.push(R(smooth([[242, 176], [212, 166], [206, 198], [240, 206], [256, 188]], 0.16), { g: "mask" }));
    faceOn(o, { cy: 180, face: { whisker: 34, nose: 8 } });
    return o;
}
function koala() {
    const o = prettyScene("meadow");
    const opt = { cy: 184, side: 76, top: 90, bot: 88, earH: 0, paw: 9, cheek: 12 };
    o.push(R(roundEar(108, 140, 40), { g: "ear" }));
    o.push(R(roundEar(292, 140, 40), { g: "ear" }));
    o.push(R(smooth([[360, 150], [382, 144], [390, 230], [366, 240], [348, 214], [346, 162]], 0.16), { g: "trunk" }));
    o.push(R(leafPretty(340, 168, 18, -1.2), { g: "leaf" }));
    o.push(R(leafPretty(394, 176, 16, 0.9), { g: "leaf" }));
    o.push(R(leafPretty(378, 142, 14, -0.25), { g: "leaf" }));
    putBody(o, opt);
    o.push(R(roundEar(106, 142, 20), { g: "inner" }));
    o.push(R(roundEar(294, 142, 20), { g: "inner" }));
    o.push(R(smooth([
        [200, 206], [230, 214], [228, 246], [200, 254], [172, 246], [170, 214],
    ], 0.16), { g: "nose" }));
    faceOn(o, { face: { nose: 0, mouth: "smile", my: 248, mw: 12, ey: 186, er: 24 } });
    return o;
}
function mouse() {
    const o = prettyScene("meadow");
    const opt = { cy: 192, side: 64, top: 72, bot: 74, earH: 0, paw: 8, cheek: 12 };
    o.push(R(roundEar(128, 158, 42), { g: "ear" }));
    o.push(R(roundEar(272, 158, 42), { g: "ear" }));
    o.push(R(ribbon([[236, 260], [300, 278], [346, 240], [332, 200]], 8, 6), { g: "tail" }));
    putBody(o, opt);
    o.push(R(roundEar(118, 158, 22), { g: "inner" }));
    o.push(R(roundEar(282, 158, 22), { g: "inner" }));
    o.push(R(smooth([[330, 300], [312, 282], [324, 256], [356, 262], [362, 294], [344, 314]], 0.16), { g: "cheese" }));
    o.push(R(Cc(332, 278, 11), { g: "hole" }));
    o.push(R(Cc(348, 296, 11), { g: "hole" }));
    faceOn(o, { cy: 192, face: { er: 26, dx: 24, whisker: 38, nose: 7, noseShape: "tri", mw: 10 } });
    return o;
}
function piglet() {
    const o = prettyScene("meadow");
    const opt = { cy: 180, side: 84, top: 92, bot: 90, earH: 24, earW: 0.16, spread: 0.44, earPower: 0.4, paw: 8, cheek: 12 };
    o.push(R(ribbon([[248, 230], [300, 214], [318, 242], [292, 258], [270, 240]], 9, 8), { g: "tail" }));
    putBody(o, opt);
    o.push(R(smooth([
        [200, 214], [234, 222], [236, 252], [200, 260], [164, 252], [166, 222],
    ], 0.14), { g: "snout" }));
    o.push(R(E(186, 238, 9, 12), { g: "nostril" }));
    o.push(R(E(214, 238, 9, 12), { g: "nostril" }));
    faceOn(o, { face: { nose: 0, mouth: "none", ey: 186, er: 26 } });
    return o;
}
function deer() {
    const o = prettyScene("meadow");
    const opt = { cy: 186, side: 70, top: 80, bot: 82, earH: 28, earW: 0.16, spread: 0.4, earPower: 0.65, paw: 7, cheek: 8 };
    o.push(R(ribbon([[176, 128], [164, 96], [180, 74]], 9, 7), { g: "antler" }));
    o.push(R(ribbon([[170, 104], [146, 96]], 8, 7), { g: "tine" }));
    o.push(R(ribbon([[224, 128], [236, 96], [220, 74]], 9, 7), { g: "antler" }));
    o.push(R(ribbon([[230, 104], [254, 96]], 8, 7), { g: "tine" }));
    putBody(o, opt);
    o.push(R(Cc(148, 258, 13), { g: "spot" }));
    o.push(R(Cc(252, 258, 13), { g: "spot" }));
    faceOn(o, { cy: 186, face: { er: 24, dx: 26, nose: 9, noseShape: "wide", mouth: "u", mw: 10 } });
    return o;
}
function unicorn() {
    const o = prettyScene("garden");
    const opt = { cy: 186, side: 76, top: 88, bot: 86, earH: 26, earW: 0.12, spread: 0.28, earPower: 0.35, paw: 8, cheek: 10 };
    o.push(R(curlTail(200, 186, -1), { g: "tail" }));
    putBody(o, opt);
    o.push(R(feather(118, 210, 24, 12, -2.6), { g: "mane" }));
    o.push(R(feather(132, 168, 22, 11, -2.1), { g: "mane" }));
    o.push(R(feather(150, 132, 20, 10, -1.7), { g: "mane" }));
    o.push(R(ribbon([[200, 108], [196, 70], [206, 36]], 9, 6), { g: "horn" }));
    o.push(R(ribbon([[192, 86], [208, 80]], 5, 5), { g: "band" }));
    o.push(R(ribbon([[194, 64], [208, 58]], 5, 5), { g: "band" }));
    faceOn(o, { cy: 186, face: { nose: 9, mouth: "smile", mw: 12 } });
    o.push(...bowAt(236, 150));
    return o;
}
function snowpuff() {
    const o = prettyScene("snow");
    const opt = { cy: 190, side: 84, top: 88, bot: 90, earH: 0, paw: 8, cheek: 14 };
    o.push(R(ribbon([[248, 268], [310, 286], [348, 250], [332, 220]], 18, 14), { g: "tail" }));
    o.push(R(smooth([[334, 210], [356, 206], [358, 230], [332, 234]], 0.16), { g: "tip" }));
    putBody(o, opt);
    o.push(R(smooth([
        [132, 118], [200, 104], [268, 118], [260, 136], [200, 128], [140, 136],
    ], 0.14), { g: "brim" }));
    o.push(R(smooth([
        [168, 112], [176, 70], [200, 52], [224, 70], [232, 112], [200, 100],
    ], 0.16), { g: "hat" }));
    o.push(R(Cc(200, 48, 13), { g: "pom" }));
    o.push(R(roundEar(136, 156, 16), { g: "ear" }));
    o.push(R(roundEar(264, 156, 16), { g: "ear" }));
    o.push(...scarfOn(236));
    o.push(R(mitten(108, 200, -1), { g: "paw" }));
    faceOn(o, { face: { whisker: 32, nose: 8, er: 28, ey: 204 } });
    return o;
}
function penguin() {
    const o = prettyScene("ice", { flip: true });
    const opt = { cy: 186, side: 72, top: 90, bot: 104, earH: 0, paw: 8, cheek: 8 };
    o.push(R(feather(112, 230, 32, 16, -2.6), { g: "wing" }));
    o.push(R(feather(288, 230, 32, 16, -0.5), { g: "wing" }));
    putBody(o, opt);
    o.push(R(smooth([[200, 214, 1], [176, 228], [224, 228]], 0.12), { g: "beak" }));
    o.push(...scarfOn(248));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 26, ey: 178 } });
    return o;
}
function owl() {
    const o = prettyScene("night");
    o.push(R(perch(300), { g: "branch" }));
    const opt = { cy: 176, side: 82, top: 86, bot: 88, earH: 16, earW: 0.16, spread: 0.28, earPower: 0.55, paw: 6, cheek: 6 };
    o.push(R(feather(108, 230, 40, 18, -2.5), { g: "wing" }));
    o.push(R(feather(292, 230, 40, 18, -0.65), { g: "wing" }));
    putBody(o, opt);
    o.push(R(smooth([
        [200, 150], [246, 164], [236, 214], [200, 206], [164, 214], [154, 164],
    ], 0.16), { g: "disc" }));
    o.push(R(feather(168, 230, 22, 9, 1.3), { g: "feather" }));
    o.push(R(feather(232, 230, 22, 9, 1.85), { g: "feather" }));
    o.push(R(smooth([[200, 196, 1], [186, 214], [214, 214]], 0.1), { g: "beak" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 26, dx: 30, ey: 178 } });
    return o;
}
function robin() {
    const o = prettyScene("snow", { flip: true });
    o.push(R(perch(292), { g: "branch" }));
    const opt = { cy: 176, side: 84, top: 98, bot: 88, earH: 0, paw: 0, cheek: 14, belly: false, cx: 188 };
    o.push(R(feather(132, 210, 30, 12, 2.6), { g: "tail" }));
    o.push(R(feather(138, 228, 26, 10, 2.2), { g: "tail" }));
    putBody(o, Object.assign({}, opt, { tilt: 0 }));
    o.push(R(feather(118, 214, 32, 14, -0.75), { g: "wing" }));
    o.push(R(feather(126, 234, 24, 10, -0.2), { g: "feather" }));
    o.push(R(smooth([
        [200, 196], [230, 188], [236, 230], [200, 246], [164, 230], [170, 188],
    ], 0.16), { g: "breast" }));
    o.push(R(smooth([[252, 164, 1], [332, 188], [250, 214]], 0.06), { g: "beak" }));
    o.push(R(smooth([[176, 268], [168, 300], [196, 296], [188, 266]], 0.14), { g: "leg" }));
    o.push(R(smooth([[214, 270], [222, 302], [246, 296], [230, 268]], 0.14), { g: "leg" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 34, dx: 30, ey: 168, cx: 188 } });
    return o;
}
function duck() {
    const o = prettyScene("pond");
    const opt = { cy: 176, side: 80, top: 82, bot: 84, earH: 0, paw: 7, cheek: 10 };
    o.push(R(feather(130, 210, 26, 12, 2.5), { g: "tail" }));
    putBody(o, opt);
    o.push(R(feather(118, 214, 30, 14, -0.7), { g: "wing" }));
    o.push(R(feather(124, 234, 22, 10, -0.2), { g: "feather" }));
    o.push(R(smooth([
        [214, 196], [268, 188], [276, 208], [214, 214],
    ], 0.12), { g: "bill" }));
    o.push(R(smooth([
        [214, 210], [258, 214], [250, 230], [212, 224],
    ], 0.12), { g: "bill" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 24, ey: 168, dx: 24 } });
    o.push(...bowAt(168, 130));
    return o;
}
function chick() {
    const o = prettyScene("meadow");
    const opt = { cy: 176, side: 76, top: 84, bot: 80, earH: 0, paw: 6, cheek: 10, lobes: [{ ang: -Math.PI / 2, w: 0.14, amp: 18, power: 0.5 }] };
    o.push(R(smooth([
        [124, 250], [150, 236], [200, 244], [250, 236], [276, 254], [260, 310], [140, 310],
    ], 0.14), { g: "shell" }));
    putBody(o, opt);
    o.push(R(feather(112, 210, 26, 13, -0.55), { g: "wing" }));
    o.push(R(smooth([[200, 196, 1], [184, 214], [216, 214]], 0.1), { g: "beak" }));
    o.push(R(smooth([[170, 248], [162, 286], [188, 282], [184, 246]], 0.14), { g: "leg" }));
    o.push(R(smooth([[214, 248], [222, 286], [246, 280], [228, 246]], 0.14), { g: "leg" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 26, ey: 176 } });
    return o;
}
function frog() {
    const o = prettyScene("pond");
    o.push(R(smooth([
        [150, 200], [70, 176], [46, 220], [86, 270], [150, 246], [160, 214],
    ], 0.16), { g: "leg" }));
    o.push(R(smooth([
        [250, 200], [330, 176], [354, 220], [314, 270], [250, 246], [240, 214],
    ], 0.16), { g: "leg" }));
    const opt = { cy: 220, side: 112, top: 52, bot: 58, earH: 0, paw: 6, cheek: 2 };
    putBody(o, opt);
    o.push(R(Cc(168, 230, 14), { g: "spot" }));
    o.push(R(Cc(230, 246, 13), { g: "spot" }));
    faceOn(o, { cy: 214, face: { ey: 188, dx: 52, er: 18, mouth: "smile", mw: 22, my: 232, tongue: true, nose: 0 } });
    return o;
}
function fish() {
    const o = prettyScene("sea");
    o.push(R(smooth([
        [118, 168], [70, 132, 1], [108, 188], [70, 236, 1], [122, 206],
    ], 0.14), { g: "tail" }));
    o.push(R(smooth([
        [300, 188], [274, 146], [190, 136], [124, 162], [112, 198], [128, 232], [196, 248], [274, 232],
    ], 0.16), { g: "body" }));
    o.push(R(smooth([[186, 142], [214, 86, 1], [250, 140], [214, 150]], 0.14), { g: "fin" }));
    o.push(R(feather(230, 200, 26, 12, 1.1), { g: "fin" }));
    o.push(R(smooth([[268, 156], [252, 188], [266, 218], [280, 188]], 0.14), { g: "gill" }));
    o.push(R(Cc(176, 190, 13), { g: "scale" }));
    o.push(R(Cc(210, 176, 13), { g: "scale" }));
    o.push(R(Cc(206, 214, 13), { g: "scale" }));
    faceOn(o, { face: { eyes: 1, side: 1, cx: 268, ey: 180, dx: 8, er: 20, mouth: "smile", my: 200, mw: 12, nose: 0 } });
    return o;
}
function butterfly() {
    const o = prettyScene("meadow");
    const upper = smooth([
        [192, 162], [156, 96], [96, 64], [48, 108], [52, 162], [100, 184], [156, 178], [190, 168],
    ], 0.16);
    const lower = smooth([
        [188, 176], [140, 188], [86, 230], [78, 292], [130, 300], [176, 250], [192, 196],
    ], 0.16);
    o.push(R(upper, { g: "wing" }), R(upper, { g: "wing", m: true }));
    o.push(R(lower, { g: "wing" }), R(lower, { g: "wing", m: true }));
    o.push(R(Cc(108, 124, 15), { g: "spot" }), R(Cc(108, 124, 15), { g: "spot", m: true }));
    o.push(R(Cc(124, 262, 14), { g: "spot" }), R(Cc(124, 262, 14), { g: "spot", m: true }));
    o.push(R(smooth([
        [200, 132], [214, 148], [212, 196], [208, 248], [200, 272], [192, 248], [188, 196], [186, 148],
    ], 0.16), { g: "body" }));
    o.push(R(ribbon([[190, 138], [172, 78]], 6, 5), { g: "antenna" }));
    o.push(R(ribbon([[210, 138], [228, 78]], 6, 5), { g: "antenna" }));
    o.push(R(Cc(168, 70, 11), { g: "antenna" }));
    o.push(R(Cc(232, 70, 11), { g: "antenna" }));
    faceOn(o, { face: { cx: 200, ey: 150, dx: 10, er: 12, mouth: "smile", my: 164, mw: 8, nose: 0, er: 14 } });
    o.push(...bowAt(200, 124));
    return o;
}
function turtle() {
    const o = prettyScene("beach");
    o.push(R(smooth([[118, 250], [86, 236], [78, 268], [112, 278], [136, 262]], 0.16), { g: "leg" }));
    o.push(R(smooth([[282, 250], [314, 236], [322, 268], [288, 278], [264, 262]], 0.16), { g: "leg" }));
    o.push(R(smooth([[150, 286], [132, 300], [156, 318], [180, 300]], 0.14), { g: "leg" }));
    o.push(R(smooth([[250, 286], [268, 300], [244, 318], [220, 300]], 0.14), { g: "leg" }));
    o.push(R(ribbon([[124, 268], [86, 286]], 8, 7), { g: "tail" }));
    o.push(R(smooth([
        [200, 132], [286, 168], [292, 230], [250, 286], [150, 286], [108, 230], [114, 168],
    ], 0.16), { g: "shell" }));
    o.push(R(smooth([[200, 188], [226, 204], [214, 232], [186, 232], [174, 204]], 0.16), { g: "scute" }));
    o.push(R(smooth([[200, 150], [224, 158], [220, 182], [180, 182], [176, 158]], 0.14), { g: "scute" }));
    o.push(R(smooth([[152, 176], [174, 168], [182, 192], [158, 204], [140, 188]], 0.14), { g: "scute" }));
    o.push(R(smooth([[248, 176], [226, 168], [218, 192], [242, 204], [260, 188]], 0.14), { g: "scute" }));
    o.push(R(smooth([[160, 230], [184, 220], [190, 244], [164, 252], [148, 236]], 0.14), { g: "scute" }));
    o.push(R(smooth([[240, 230], [216, 220], [210, 244], [236, 252], [252, 236]], 0.14), { g: "scute" }));
    o.push(R(smooth([[292, 196], [324, 188], [334, 220], [304, 232], [284, 214]], 0.16), { g: "head" }));
    faceOn(o, { face: { eyes: 1, side: 1, cx: 310, ey: 206, dx: 6, er: 16, mouth: "smile", my: 222, mw: 10, nose: 0 } });
    return o;
}
function elephant() {
    const o = prettyScene("meadow", { flip: true });
    o.push(R(smooth([
        [118, 150], [78, 120], [46, 160], [58, 230], [108, 236], [136, 190],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [282, 150], [322, 120], [354, 160], [342, 230], [292, 236], [264, 190],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([[96, 168], [78, 150], [92, 196], [114, 188]], 0.14), { g: "inner" }));
    o.push(R(smooth([[304, 168], [322, 150], [308, 196], [286, 188]], 0.14), { g: "inner" }));
    const opt = { cy: 186, side: 70, top: 82, bot: 88, earH: 0, paw: 10, cheek: 8 };
    o.push(R(ribbon([[248, 250], [300, 280], [286, 236]], 10, 8), { g: "tail" }));
    putBody(o, opt);
    o.push(R(ribbon([[200, 210], [188, 262], [210, 310], [186, 334]], 13, 10), { g: "trunk" }));
    o.push(R(ribbon([[168, 220], [150, 252]], 7, 6), { g: "tusk" }));
    o.push(R(ribbon([[220, 220], [240, 250]], 7, 6), { g: "tusk" }));
    faceOn(o, { face: { mouth: "none", nose: 0, er: 22, ey: 176, dx: 26 } });
    return o;
}
function axolotl() {
    const o = prettyScene("swim");
    o.push(R(smooth([[150, 176], [70, 150], [40, 196], [78, 240], [150, 220]], 0.16), { g: "fin" }));
    o.push(R(smooth([
        [300, 168], [340, 188], [324, 220], [250, 236], [170, 228], [156, 196], [190, 166], [250, 160],
    ], 0.16), { g: "body" }));
    o.push(R(feather(318, 156, 26, 10, -0.9), { g: "gill" }));
    o.push(R(feather(340, 184, 28, 10, -0.15), { g: "gill" }));
    o.push(R(feather(330, 214, 24, 10, 0.55), { g: "gill" }));
    o.push(R(smooth([[176, 236], [160, 268], [184, 276], [196, 246]], 0.14), { g: "leg" }));
    o.push(R(smooth([[230, 238], [236, 270], [258, 274], [250, 244]], 0.14), { g: "leg" }));
    faceOn(o, { face: { cx: 286, ey: 190, dx: 18, er: 16, mouth: "smile", my: 214, mw: 16, tongue: true, nose: 0 } });
    return o;
}
function otter() {
    const o = prettyScene("swim", { flip: true });
    const opt = { cy: 186, side: 78, top: 84, bot: 86, earH: 12, earW: 0.24, spread: 0.48, earPower: 1.2, paw: 8, cheek: 12 };
    o.push(R(ribbon([[160, 230], [100, 250], [72, 210], [104, 186]], 14, 11), { g: "tail" }));
    putBody(o, opt);
    o.push(R(smooth([[286, 250], [258, 280], [300, 300], [324, 268], [310, 246]], 0.16), { g: "shell" }));
    faceOn(o, { cy: 186, face: { whisker: 34, nose: 8 } });
    return o;
}
function sloth() {
    const o = prettyScene("meadow");
    o.push(R(perch(78), { g: "branch" }));
    o.push(R(leafPretty(64, 64, 18, -0.4), { g: "leaf" }));
    o.push(R(leafPretty(320, 58, 20, 0.5), { g: "leaf" }));
    o.push(R(ribbon([[156, 86], [148, 150]], 12, 13), { g: "arm" }));
    o.push(R(ribbon([[244, 86], [252, 150]], 12, 13), { g: "arm" }));
    o.push(R(feather(136, 74, 16, 7, -2.4), { g: "claw" }));
    o.push(R(feather(150, 66, 16, 7, -1.7), { g: "claw" }));
    o.push(R(feather(164, 72, 16, 7, -1.0), { g: "claw" }));
    o.push(R(feather(236, 72, 16, 7, -2.1), { g: "claw" }));
    o.push(R(feather(250, 64, 16, 7, -1.5), { g: "claw" }));
    o.push(R(feather(264, 72, 16, 7, -0.9), { g: "claw" }));
    const opt = { cy: 210, side: 70, top: 78, bot: 80, earH: 0, paw: 7, cheek: 8 };
    putBody(o, opt);
    o.push(R(smooth([[164, 196], [236, 196], [228, 220], [172, 220]], 0.14), { g: "mask" }));
    o.push(...zee(46, 140, 30));
    faceOn(o, { face: { cy: 210, ey: 208, sleepy: true, mouth: "u", mw: 11, nose: 0, er: 20, dx: 22 } });
    return o;
}
function hedgehog() {
    const o = prettyScene("meadow");
    for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.95 + i * 0.28;
        o.push(R(feather(200 + Math.cos(a) * 70, 168 + Math.sin(a) * 46, 30, 11, a), { g: "quill" }));
    }
    const opt = { cy: 196, side: 76, top: 80, bot: 82, earH: 10, earW: 0.2, spread: 0.48, earPower: 1.1, paw: 8, cheek: 10 };
    putBody(o, opt);
    o.push(R(smooth([[168, 214], [146, 206], [140, 226], [166, 232], [180, 220]], 0.14), { g: "muzzle" }));
    faceOn(o, { face: { ey: 200, er: 22, dx: 24, nose: 9, noseShape: "tri", noseX: -18, noseY: 214, whisker: 26, whiskerX: -8, wy: 220, my: 226, mw: 10 } });
    return o;
}
function seal() {
    const o = prettyScene("beach");
    o.push(R(Cc(78, 150, 24), { g: "ball" }));
    o.push(R(softStar(78, 150, 13), { g: "star" }));
    o.push(R(feather(150, 248, 30, 14, 2.4), { g: "flipper" }));
    o.push(R(feather(300, 236, 28, 13, -0.4), { g: "flipper" }));
    o.push(R(smooth([
        [150, 168], [230, 150], [310, 176], [324, 220], [280, 258], [190, 266], [132, 230], [128, 196],
    ], 0.16), { g: "body" }));
    o.push(R(smooth([[210, 196], [260, 188], [268, 230], [210, 244], [168, 224], [174, 198]], 0.16), { g: "belly" }));
    o.push(R(Cc(268, 176, 13), { g: "spot" }));
    o.push(R(Cc(300, 204, 12), { g: "spot" }));
    faceOn(o, { face: { eyes: 1, side: -1, cx: 156, ey: 196, dx: 8, er: 20, mouth: "smile", my: 216, mw: 12, nose: 9, noseX: -22, noseY: 206, whisker: 30, whiskerX: -12, wy: 210 } });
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
/* A new friend at the end of the book. The earlier animals stay as they are. */
function gingerbread() {
    const o = prettyScene("snow");
    o.push(R(ribbon([[132, 214], [88, 176], [68, 198]], 18, 15), { g: "arm" }));
    o.push(R(ribbon([[268, 214], [312, 176], [332, 198]], 18, 15), { g: "arm" }));
    o.push(R(smooth([[168, 272], [154, 330], [190, 334], [202, 276]], 0.16), { g: "leg" }));
    o.push(R(smooth([[198, 276], [210, 334], [246, 330], [232, 272]], 0.16), { g: "leg" }));
    const opt = { cy: 198, side: 82, top: 94, bot: 92, earH: 0, paw: 0, cheek: 12, belly: false };
    putBody(o, opt);
    o.push(R(smooth([
        [146, 158], [166, 126], [200, 112], [234, 126], [254, 158], [230, 148], [200, 134], [170, 148],
    ], 0.18), { g: "icing" }));
    o.push(R(Cc(74, 192, 14), { g: "icing" }));
    o.push(R(Cc(326, 192, 14), { g: "icing" }));
    o.push(R(Cc(200, 258, 11), { g: "button" }));
    o.push(R(Cc(200, 284, 11), { g: "button" }));
    o.push(R(heart(336, 318, 14), { g: "candy" }));
    o.push(R(Cc(64, 324, 15), { g: "gumdrop" }));
    o.push(...bowAt(270, 128));
    faceOn(o, { cy: 198, face: { nose: 0, mouth: "smile", mw: 12, er: 26, ey: 206, dx: 30, my: 238, whisker: 0 } });
    return o;
}
/* A baby penguin at the end of the book. Earlier pages stay as they are. */
function pebble() {
    const o = prettyScene("snow");
    o.push(R(softStar(156, 34, 13), { g: "flake" }));
    o.push(R(softStar(40, 124, 11), { g: "flake" }));
    o.push(R(softStar(364, 112, 12), { g: "flake" }));
    o.push(R(smooth([
        [64, 328], [130, 300], [200, 292], [280, 304], [348, 332], [300, 358], [100, 356],
    ], 0.16), { g: "drift" }));
    o.push(R(feather(112, 236, 36, 16, -2.5), { g: "flipper" }));
    o.push(R(feather(288, 236, 36, 16, -0.65), { g: "flipper" }));
    const opt = { cy: 198, side: 88, top: 102, bot: 92, earH: 0, paw: 0, cheek: 14 };
    putBody(o, opt);
    o.push(R(smooth([[154, 292], [142, 328], [186, 332], [196, 294]], 0.16), { g: "leg" }));
    o.push(R(smooth([[204, 294], [214, 332], [258, 328], [246, 292]], 0.16), { g: "leg" }));
    o.push(R(smooth([
        [146, 132], [170, 112], [200, 104], [230, 112], [254, 132], [236, 124], [200, 116], [164, 124],
    ], 0.16), { g: "muff" }));
    o.push(R(Cc(128, 156, 24), { g: "muff" }));
    o.push(R(Cc(272, 156, 24), { g: "muff" }));
    o.push(R(Cc(128, 156, 11), { g: "pom" }));
    o.push(R(Cc(272, 156, 11), { g: "pom" }));
    o.push(...scarfOn(252));
    o.push(R(smooth([[200, 236, 1], [176, 254], [224, 254]], 0.1), { g: "beak" }));
    faceOn(o, { cy: 198, face: { mouth: "none", nose: 0, er: 34, ey: 186, dx: 36 } });
    return o;
}
/* A baby reindeer at the end of the book. Earlier pages stay as they are. */
function fawn() {
    const o = prettyScene("snow");
    o.push(R(softStar(48, 108, 12), { g: "star" }));
    o.push(R(softStar(168, 36, 11), { g: "star" }));
    o.push(R(smooth([[118, 170, 1], [88, 246], [150, 246]], 0.08), { g: "pine" }));
    o.push(R(smooth([[118, 206, 1], [96, 262], [142, 262]], 0.08), { g: "pine" }));
    o.push(R(ribbon([[118, 256], [118, 286]], 6, 6), { g: "trunk" }));
    o.push(R(smooth([[338, 232, 1], [304, 312], [372, 312]], 0.08), { g: "pine" }));
    o.push(R(ribbon([[338, 304], [338, 332]], 6, 6), { g: "trunk" }));
    o.push(R(smooth([
        [78, 330], [140, 308], [200, 300], [270, 310], [332, 334], [286, 356], [120, 354],
    ], 0.16), { g: "drift" }));
    o.push(R(ribbon([[168, 128], [150, 92], [172, 64]], 8, 6), { g: "antler" }));
    o.push(R(ribbon([[156, 100], [132, 90]], 7, 5), { g: "tine" }));
    o.push(R(ribbon([[232, 128], [250, 92], [228, 64]], 8, 6), { g: "antler" }));
    o.push(R(ribbon([[244, 100], [268, 90]], 7, 5), { g: "tine" }));
    const opt = { cy: 208, side: 84, top: 100, bot: 78, earH: 26, earW: 0.22, spread: 0.55, earPower: 0.7, paw: 0, cheek: 14 };
    putBody(o, opt);
    o.push(R(Cc(162, 248, 9), { g: "spot" }));
    o.push(R(Cc(238, 244, 8), { g: "spot" }));
    o.push(R(Cc(200, 268, 8), { g: "spot" }));
    o.push(R(smooth([[158, 286], [146, 322], [184, 324], [192, 288]], 0.16), { g: "leg" }));
    o.push(R(smooth([[208, 288], [216, 324], [254, 322], [242, 286]], 0.16), { g: "leg" }));
    o.push(R(smooth([
        [146, 228], [200, 214], [254, 228], [246, 246], [200, 236], [154, 246],
    ], 0.16), { g: "collar" }));
    o.push(R(Cc(200, 250, 11), { g: "bell" }));
    faceOn(o, { cy: 208, face: { mouth: "u", mw: 10, nose: 0, er: 32, ey: 196, dx: 34 } });
    o.push(R(Cc(200, 242, 12), { g: "nose" }));
    return o;
}
/* A baby fox at the end of the book. Earlier pages stay as they are. */
function kit() {
    const o = prettyScene("snow");
    o.push(R(smooth([
        [88, 352], [160, 322], [250, 314], [340, 344], [290, 368], [120, 366],
    ], 0.16), { g: "drift" }));
    o.push(R(smooth([
        [236, 286], [292, 258], [356, 272], [372, 308], [334, 338], [268, 324], [228, 300],
    ], 0.2), { g: "tail" }));
    o.push(R(smooth([
        [348, 286], [368, 278], [376, 300], [354, 310],
    ], 0.16), { g: "tip" }));
    const opt = { cy: 190, side: 78, top: 104, bot: 96, earH: 40, earW: 0.13, spread: 0.36, earPower: 0.38, paw: 0, cheek: 12, belly: false };
    putBody(o, opt);
    o.push(R(smooth([
        [164, 196], [200, 184], [236, 196], [228, 232], [200, 244], [172, 232],
    ], 0.16), { g: "muzzle" }));
    o.push(R(smooth([[158, 292], [148, 330], [184, 332], [192, 294]], 0.14), { g: "leg" }));
    o.push(R(smooth([[208, 294], [216, 332], [252, 330], [242, 292]], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [122, 228], [114, 208], [92, 200], [78, 216], [94, 234], [116, 238],
    ], 0.18), { g: "paw" }));
    o.push(R(smooth([
        [278, 228], [286, 208], [308, 200], [322, 216], [306, 234], [284, 238],
    ], 0.18), { g: "paw" }));
    o.push(...scarfOn(258));
    faceOn(o, { cy: 190, face: { whisker: 24, nose: 8, noseShape: "tri", er: 28, ey: 168, dx: 30, mouth: "w", mw: 10, my: 214 } });
    return o;
}
/* A baby polar bear at the end of the book. Earlier pages stay as they are. */
function cub() {
    const o = prettyScene("snow");
    o.push(R(softStar(168, 34, 11), { g: "star" }));
    o.push(R(softStar(246, 68, 10), { g: "star" }));
    o.push(R(smooth([
        [72, 350], [150, 322], [248, 312], [340, 342], [292, 368], [112, 366],
    ], 0.16), { g: "drift" }));
    const opt = { cy: 200, side: 88, top: 102, bot: 90, earH: 0, paw: 0, cheek: 16, belly: false };
    putBody(o, opt);
    o.push(R(smooth([
        [152, 118], [174, 78], [200, 66], [226, 78], [248, 118], [226, 106], [200, 92], [174, 106],
    ], 0.16), { g: "hat" }));
    o.push(R(smooth([
        [150, 112], [200, 100], [250, 112], [244, 132], [200, 122], [156, 132],
    ], 0.16), { g: "brim" }));
    o.push(R(Cc(200, 58, 14), { g: "pom" }));
    o.push(R(roundEar(124, 112, 22), { g: "ear" }));
    o.push(R(roundEar(276, 112, 22), { g: "ear" }));
    o.push(R(Cc(124, 114, 10), { g: "ear" }));
    o.push(R(Cc(276, 114, 10), { g: "ear" }));
    o.push(R(smooth([
        [158, 196], [200, 182], [242, 196], [236, 238], [200, 250], [164, 238],
    ], 0.16), { g: "muzzle" }));
    o.push(R(smooth([
        [118, 232], [100, 248], [108, 292], [148, 300], [168, 268], [152, 236],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [282, 232], [300, 248], [292, 292], [252, 300], [232, 268], [248, 236],
    ], 0.16), { g: "paw" }));
    o.push(R(E(118, 262, 7, 8), { g: "pad" }));
    o.push(R(E(132, 276, 7, 8), { g: "pad" }));
    o.push(R(E(116, 278, 8, 6), { g: "pad" }));
    o.push(R(E(282, 262, 7, 8), { g: "pad" }));
    o.push(R(E(268, 276, 7, 8), { g: "pad" }));
    o.push(R(E(284, 278, 8, 6), { g: "pad" }));
    o.push(R(smooth([[154, 292], [142, 332], [182, 336], [192, 294]], 0.14), { g: "leg" }));
    o.push(R(smooth([[208, 294], [218, 336], [258, 332], [248, 292]], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [166, 236, 1], [234, 236, 1], [234, 292, 1], [166, 292, 1],
    ], 0.06), { g: "gift" }));
    o.push(R(smooth([
        [194, 236], [206, 236], [206, 292], [194, 292],
    ], 0.04), { g: "ribbon" }));
    o.push(R(smooth([
        [166, 258], [234, 258], [234, 272], [166, 272],
    ], 0.04), { g: "ribbon" }));
    o.push(...bowAt(200, 230));
    faceOn(o, { cy: 200, face: { whisker: 0, nose: 9, noseShape: "wide", er: 26, ey: 170, dx: 32, mouth: "w", mw: 10, my: 214 } });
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
/* A baby owl at the end of the book. Earlier pages stay as they are. */
function owlet() {
    const o = [R(BG, { g: "bg" })];
    o.push(R(crescentMoon(72, 64, 34), { g: "moon" }));
    o.push(R(softStar(156, 40, 12), { g: "star" }));
    o.push(R(softStar(300, 58, 11), { g: "star" }));
    o.push(R(softStar(236, 28, 9), { g: "star" }));
    o.push(R(grassyHill(328), { g: "snow" }));
    o.push(R(perch(300), { g: "branch" }));
    const opt = { cy: 186, side: 84, top: 92, bot: 72, earH: 0, paw: 0, cheek: 8, belly: false };
    putBody(o, opt);
    o.push(R(smooth([
        [124, 186], [72, 168], [54, 206], [90, 246], [150, 230], [162, 200],
    ], 0.18), { g: "wing" }));
    o.push(R(smooth([
        [276, 186], [328, 168], [346, 206], [310, 246], [250, 230], [238, 200],
    ], 0.18), { g: "wing" }));
    o.push(R(smooth([
        [158, 108], [152, 84], [170, 70], [186, 92], [178, 114],
    ], 0.2), { g: "ear" }));
    o.push(R(smooth([
        [242, 108], [248, 84], [230, 70], [214, 92], [222, 114],
    ], 0.2), { g: "ear" }));
    o.push(R(E(200, 176, 54, 48), { g: "disc" }));
    o.push(R(feather(168, 236, 20, 9, 1.15), { g: "feather" }));
    o.push(R(feather(200, 248, 18, 8, 1.55), { g: "feather" }));
    o.push(R(feather(232, 236, 20, 9, 1.95), { g: "feather" }));
    o.push(...scarfOn(246));
    o.push(R(smooth([[166, 262], [156, 292], [184, 296], [190, 264]], 0.14), { g: "leg" }));
    o.push(R(smooth([[210, 264], [216, 296], [244, 292], [234, 262]], 0.14), { g: "leg" }));
    o.push(R(smooth([[150, 288], [138, 300], [160, 304], [168, 292]], 0.12), { g: "claw" }));
    o.push(R(smooth([[232, 292], [240, 304], [262, 300], [250, 288]], 0.12), { g: "claw" }));
    o.push(R(smooth([[200, 198, 1], [184, 218], [216, 218]], 0.1), { g: "beak" }));
    faceOn(o, { cy: 186, face: { mouth: "none", nose: 0, er: 30, ey: 164, dx: 28 } });
    return o;
}
function flakeBlob(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 12; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 6;
        const rad = i % 2 === 0 ? r : r * 0.38;
        pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    return smooth(pts, 0.16);
}
/* A baby seal at the end of the book. Earlier pages stay as they are. */
function pup() {
    const o = prettyScene("snow");
    o.push(R(flakeBlob(150, 52, 14), { g: "flake" }));
    o.push(R(flakeBlob(292, 86, 12), { g: "flake" }));
    o.push(R(Cc(336, 148, 12), { g: "bub" }));
    o.push(R(Cc(108, 132, 9), { g: "bub" }));
    o.push(R(smooth([
        [70, 286], [140, 258], [230, 250], [320, 262], [372, 292], [330, 328], [180, 340], [86, 318],
    ], 0.16), { g: "ice" }));
    o.push(R(smooth([
        [300, 214], [348, 186], [372, 206], [346, 228], [312, 222],
    ], 0.16), { g: "flipper" }));
    o.push(R(smooth([
        [292, 228], [338, 236], [356, 262], [318, 268], [286, 248],
    ], 0.16), { g: "flipper" }));
    const opt = { cy: 196, side: 102, top: 82, bot: 64, earH: 0, paw: 0, cheek: 8, belly: false };
    putBody(o, opt);
    o.push(R(smooth([
        [118, 214], [96, 236], [108, 268], [146, 258], [148, 228],
    ], 0.16), { g: "flipper" }));
    o.push(R(smooth([
        [168, 228], [156, 258], [178, 278], [206, 262], [198, 234],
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
    faceOn(o, { cy: 196, face: { whisker: 28, nose: 8, noseShape: "wide", er: 26, ey: 168, dx: 30, mouth: "w", mw: 9, my: 196 } });
    return o;
}
/* A baby bunny at the end of the book. Earlier pages stay as they are. */
function snowbun() {
    const o = prettyScene("snow");
    o.push(R(flakeBlob(158, 46, 13), { g: "flake" }));
    o.push(R(flakeBlob(304, 78, 11), { g: "flake" }));
    o.push(R(softStar(228, 32, 10), { g: "star" }));
    o.push(R(softStar(118, 88, 9), { g: "star" }));
    o.push(R(smooth([[328, 188, 1], [298, 258], [358, 258]], 0.08), { g: "pine" }));
    o.push(R(ribbon([[328, 250], [328, 286]], 6, 6), { g: "trunk" }));
    o.push(R(smooth([
        [70, 320], [140, 286], [240, 278], [340, 298], [300, 348], [110, 350],
    ], 0.16), { g: "drift" }));
    o.push(R(Cc(318, 236, 24), { g: "tail" }));
    const opt = { cy: 198, side: 84, top: 86, bot: 80, earH: 0, paw: 0, cheek: 14, belly: false };
    putBody(o, opt);
    o.push(R(smooth([
        [156, 128], [174, 90], [200, 76], [226, 90], [244, 128], [226, 116], [200, 102], [174, 116],
    ], 0.16), { g: "hat" }));
    o.push(R(smooth([
        [154, 116], [200, 104], [246, 116], [240, 136], [200, 126], [160, 136],
    ], 0.16), { g: "brim" }));
    o.push(R(Cc(200, 68, 14), { g: "pom" }));
    o.push(R(smooth([
        [132, 148], [98, 156], [74, 210], [86, 268], [120, 262], [136, 200], [146, 162],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [112, 176], [96, 214], [104, 248], [124, 242], [128, 198],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [268, 148], [302, 156], [326, 210], [314, 268], [280, 262], [264, 200], [254, 162],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [288, 176], [304, 214], [296, 248], [276, 242], [272, 198],
    ], 0.16), { g: "ear" }));
    o.push(R(smooth([
        [148, 236], [200, 222], [252, 236], [244, 258], [200, 250], [156, 258],
    ], 0.16), { g: "scarf" }));
    o.push(R(smooth([[174, 228], [190, 228], [192, 256], [176, 256]], 0.08), { g: "stripe" }));
    o.push(R(smooth([[212, 228], [228, 228], [224, 256], [208, 256]], 0.08), { g: "stripe" }));
    o.push(R(ribbon([[246, 248], [278, 274], [268, 304]], 11, 9), { g: "scarf" }));
    o.push(R(smooth([
        [166, 258], [154, 278], [170, 296], [196, 288], [190, 260],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [210, 260], [204, 288], [230, 296], [246, 278], [234, 258],
    ], 0.16), { g: "paw" }));
    faceOn(o, { cy: 198, face: { whisker: 0, nose: 7, noseShape: "wide", er: 28, ey: 168, dx: 30, mouth: "smile", mw: 10, my: 204 } });
    return o;
}
/* A baby kitten at the end of the book. Earlier pages stay as they are. */
function kitten() {
    const o = prettyScene("snow");
    o.push(R(softStar(148, 46, 11), { g: "star" }));
    o.push(R(softStar(304, 68, 10), { g: "star" }));
    o.push(R(flakeBlob(236, 40, 12), { g: "flake" }));
    o.push(...hollyAt(64, 292));
    o.push(R(Cc(78, 188, 16), { g: "bell" }));
    o.push(R(smooth([
        [138, 214], [248, 210], [262, 248], [258, 292],
        [286, 318], [332, 328], [348, 352], [318, 372],
        [268, 364], [220, 348], [168, 352], [132, 328],
        [124, 278], [128, 236],
    ], 0.16), { g: "stocking" }));
    o.push(R(smooth([
        [292, 322], [340, 318], [362, 344], [344, 368], [300, 362], [286, 340],
    ], 0.16), { g: "toe" }));
    o.push(R(smooth([
        [146, 156], [164, 124], [200, 112], [236, 124], [254, 156], [246, 196], [200, 208], [154, 196],
    ], 0.16), { g: "head" }));
    o.push(R(smooth([
        [158, 132], [148, 100], [166, 84], [186, 104], [178, 128],
    ], 0.18), { g: "ear" }));
    o.push(R(smooth([
        [242, 132], [252, 100], [234, 84], [214, 104], [222, 128],
    ], 0.18), { g: "ear" }));
    o.push(R(smooth([
        [162, 124], [156, 104], [168, 94], [178, 110], [172, 124],
    ], 0.18), { g: "ear" }));
    o.push(R(smooth([
        [238, 124], [244, 104], [232, 94], [222, 110], [228, 124],
    ], 0.18), { g: "ear" }));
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
    faceOn(o, { face: { whisker: 26, nose: 7, noseShape: "wide", er: 26, ey: 146, dx: 28, mouth: "smile", mw: 9, my: 178, wy: 160 } });
    return o;
}
/* A baby panda at the end of the book. Earlier pages stay as they are. */
function bao() {
    const o = prettyScene("snow");
    o.push(R(flakeBlob(150, 48, 13), { g: "flake" }));
    o.push(R(softStar(304, 62, 11), { g: "star" }));
    o.push(R(softStar(236, 34, 9), { g: "star" }));
    o.push(R(roundEar(122, 112, 26), { g: "ear" }));
    o.push(R(roundEar(278, 112, 26), { g: "ear" }));
    const opt = { cy: 196, side: 86, top: 92, bot: 78, earH: 0, paw: 0, cheek: 12, belly: false };
    putBody(o, opt);
    o.push(R(smooth([
        [132, 168], [176, 152], [190, 198], [158, 216], [124, 192],
    ], 0.16), { g: "patch" }));
    o.push(R(smooth([
        [268, 168], [224, 152], [210, 198], [242, 216], [276, 192],
    ], 0.16), { g: "patch" }));
    o.push(R(smooth([
        [118, 214], [96, 236], [108, 272], [146, 264], [150, 228],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [282, 214], [304, 236], [292, 272], [254, 264], [250, 228],
    ], 0.16), { g: "paw" }));
    o.push(R(smooth([
        [158, 292], [146, 328], [184, 332], [194, 294],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [206, 294], [216, 332], [254, 328], [242, 292],
    ], 0.14), { g: "leg" }));
    o.push(R(smooth([
        [164, 232, 1], [236, 232, 1], [236, 292, 1], [164, 292, 1],
    ], 0.06), { g: "gift" }));
    o.push(R(smooth([
        [194, 232], [206, 232], [206, 292], [194, 292],
    ], 0.04), { g: "ribbon" }));
    o.push(R(smooth([
        [164, 254], [236, 254], [236, 268], [164, 268],
    ], 0.04), { g: "ribbon" }));
    o.push(...bowAt(200, 226));
    faceOn(o, { cy: 196, face: { whisker: 0, nose: 8, noseShape: "wide", er: 22, ey: 176, dx: 32, mouth: "smile", mw: 10, my: 214 } });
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
