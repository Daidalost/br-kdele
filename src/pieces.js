// Brikkerne i det fysiske brøkcirkel-sæt – farverne matcher sættet
// Vinkler regnes i heltal: UNITS = mindste fælles multiplum af 1..20, så alle brikker får en eksakt størrelse.
export const UNITS = 232792560;
const S = UNITS / 120; // skala fra den gamle inddeling (120 enheder) – bruges til snap-afstande

export const PIECES = [
  { den: 1, color: "#1f5fd6", text: "#ffffff" },
  { den: 2, color: "#7a5b47", text: "#ffffff" },
  { den: 3, color: "#3b3c44", text: "#ffffff" },
  { den: 4, color: "#f2c118", text: "#ffffff" },
  { den: 5, color: "#1fa84a", text: "#ffffff" },
  { den: 6, color: "#f37a1f", text: "#ffffff" },
  { den: 8, color: "#e3262e", text: "#ffffff" },
  { den: 10, color: "#6c2fae", text: "#ffffff" },
  { den: 12, color: "#ec3d8f", text: "#ffffff" },
];

// Ekstra brikker, der kun findes i frit værksted (findes ikke i det fysiske sæt)
export const EXTRA_PIECES = [
  { den: 7, color: "#138a8a", text: "#ffffff" },
  { den: 9, color: "#2c4f94", text: "#ffffff" },
  { den: 11, color: "#7d9a1f", text: "#ffffff" },
  { den: 13, color: "#5b6b7a", text: "#ffffff" },
  { den: 14, color: "#2aa6c9", text: "#ffffff" },
  { den: 15, color: "#b8860b", text: "#ffffff" },
  { den: 16, color: "#a0446f", text: "#ffffff" },
  { den: 17, color: "#2f6b3a", text: "#ffffff" },
  { den: 18, color: "#6b7fd6", text: "#ffffff" },
  { den: 19, color: "#b08d57", text: "#ffffff" },
  { den: 20, color: "#7d2531", text: "#ffffff" },
];

export const PIECE = Object.fromEntries([...PIECES, ...EXTRA_PIECES].map((p) => [p.den, p]));

const mod = (x) => ((x % UNITS) + UNITS) % UNITS;
const circDist = (a, b) => {
  const d = Math.abs(mod(a) - mod(b));
  return Math.min(d, UNITS - d);
};

/* ---------- intervaller på cirklen ---------- */
// En brik som lineære stykker [a, b) inden for 0..UNITS
export function segs(start, size) {
  const s = mod(start);
  return s + size <= UNITS ? [[s, s + size]] : [[s, UNITS], [0, s + size - UNITS]];
}
const pieceSegs = (p) => segs(p.start, UNITS / p.den);
const overlapsAny = (sg, list) => sg.some(([a, b]) => list.some(([c, d]) => a < d && c < b));
function merged(list) {
  const out = [];
  [...list].sort((x, y) => x[0] - y[0]).forEach(([a, b]) => {
    if (out.length && a <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], b);
    else out.push([a, b]);
  });
  return out;
}
const coveredBy = (sg, mergedList) => sg.every(([a, b]) => mergedList.some(([c, d]) => c <= a && b <= d));
const containsPoint = (list, u) => list.some(([a, b]) => a <= u && u < b);

// Hjælpere til beskeder: ligger brikken helt inden for / overlapper den disse brikker?
export const insideOf = (p, list) => coveredBy(pieceSegs(p), merged(list.flatMap(pieceSegs)));
export const overlapsWith = (p, list) => overlapsAny(pieceSegs(p), list.flatMap(pieceSegs));

/**
 * Finder hvor en brik skal "snappe" hen.
 * pieces: [{den, start, layer:'base'|'minus'|'top'}], u: pointerens vinkel i enheder (0..UNITS, 0 = kl. 12)
 * mode:
 *  'base'  – lægges i bundlaget, op ad de andre brikker (aldrig ovenpå)
 *  'minus' – lægges ovenpå bundlaget, men kun inden for det, der er lagt (trækkes fra)
 *  'top'   – lægges halvtransparent ovenpå det, der er tilbage (ikke på minusdelen, ikke udenfor)
 *  'auto'  – fri lægning: tom plads -> bund, over brikker -> ovenpå
 */
export function computePlacement(pieces, den, u, mode = "auto", opts = {}) {
  const size = UNITS / den;
  const L = { base: [], minus: [], top: [] };
  pieces.forEach((p) => L[p.layer].push(...pieceSegs(p)));
  const baseM = merged(L.base);

  const best = (layer, cands, ok, maxD = Infinity) => {
    let b = null;
    const seen = new Set();
    for (const c0 of cands) {
      const c = mod(c0);
      if (seen.has(c)) continue;
      seen.add(c);
      if (!ok(segs(c, size))) continue;
      const d = circDist(c + size / 2, u);
      if (d <= maxD && (!b || d < b.d)) b = { start: c, layer, d };
    }
    return b;
  };

  const base = pieces.filter((p) => p.layer === "base");
  const multiples = Array.from({ length: den }, (_, k) => k * size);
  const bounds = pieces.flatMap((p) => [p.start, p.start + UNITS / p.den]);
  const allCands = [...bounds, ...bounds.map((b) => b - size), ...multiples];
  const baseCands = base.length ? base.flatMap((p) => [p.start + UNITS / p.den, p.start - size]) : multiples;

  const freeBase = (sg) => !overlapsAny(sg, L.base);
  const inMinus = (sg) => coveredBy(sg, baseM) && !overlapsAny(sg, L.minus);
  const inTop = (sg) => coveredBy(sg, baseM) && !overlapsAny(sg, L.minus) && !overlapsAny(sg, L.top);

  if (mode === "base") return best("base", baseCands, freeBase);
  if (mode === "minus") return best("minus", allCands, inMinus);
  if (mode === "top") return best("top", allCands, inTop);

  // auto (fri lægning): tom plads -> bund, over brikker -> ovenpå.
  // I minusstykker bliver brikker ovenpå til "minus", indtil minusbrøken er lagt (opts.minusOpen).
  if (!containsPoint(L.base, mod(u))) {
    const r = best("base", baseCands, freeBase, size / 2 + 15 * S);
    if (r) return r;
  }
  if (base.length === 0) return null;
  if (opts.minusOpen) {
    const r = best("minus", allCands, (sg) => !overlapsAny(sg, L.minus) && !overlapsAny(sg, L.top), size / 2 + 20 * S);
    if (r) return r;
  }
  return best("top", allCands, (sg) => !overlapsAny(sg, L.top), size / 2 + 20 * S);
}

// Gør en hex-farve lysere (amt > 0) eller mørkere (amt < 0)
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  r = f(r); g = f(g); b = f(b);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
