// Brikkerne i det fysiske brøkcirkel-sæt – farverne matcher sættet
export const UNITS = 120; // mindste fælles multiplum af 1,2,3,4,5,6,8,10,12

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

export const PIECE = Object.fromEntries(PIECES.map((p) => [p.den, p]));

const mod = (x) => ((x % UNITS) + UNITS) % UNITS;
const circDist = (a, b) => {
  const d = Math.abs(mod(a) - mod(b));
  return Math.min(d, UNITS - d);
};

/**
 * Finder hvor en brik skal "snappe" hen.
 * pieces: [{den, start, layer:'base'|'minus'|'top'}], u: pointerens vinkel i enheder (0..120, 0 = kl. 12)
 * mode:
 *  'base'  – lægges i bundlaget, op ad de andre brikker (aldrig ovenpå)
 *  'minus' – lægges ovenpå bundlaget, men kun inden for det, der er lagt (trækkes fra)
 *  'top'   – lægges halvtransparent ovenpå det, der er tilbage (ikke på minusdelen, ikke udenfor)
 *  'auto'  – frit værksted: tom plads -> bund, over brikker -> ovenpå
 */
export function computePlacement(pieces, den, u, mode = "auto", opts = {}) {
  const size = UNITS / den;
  const occ = {
    base: new Array(UNITS).fill(false),
    minus: new Array(UNITS).fill(false),
    top: new Array(UNITS).fill(false),
  };
  pieces.forEach((p) => {
    const s = UNITS / p.den;
    for (let i = 0; i < s; i++) occ[p.layer][mod(p.start + i)] = true;
  });
  const fitsWith = (start, ok) => {
    for (let i = 0; i < size; i++) if (!ok(mod(start + i))) return false;
    return true;
  };
  const best = (layer, cands, ok, maxD = Infinity) => {
    let b = null;
    const seen = new Set();
    for (const c0 of cands) {
      const c = mod(c0);
      if (seen.has(c)) continue;
      seen.add(c);
      if (!fitsWith(c, ok)) continue;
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

  const freeBase = (x) => !occ.base[x];
  const inMinus = (x) => occ.base[x] && !occ.minus[x];
  const inTop = (x) => occ.base[x] && !occ.minus[x] && !occ.top[x];

  if (mode === "base") return best("base", baseCands, freeBase);
  if (mode === "minus") return best("minus", allCands, inMinus);
  if (mode === "top") return best("top", allCands, inTop);

  // auto (fri lægning): tom plads -> bund, over brikker -> ovenpå.
  // I minusstykker bliver brikker ovenpå til "minus", indtil minusbrøken er lagt (opts.minusOpen).
  if (!occ.base[Math.floor(mod(u))]) {
    const r = best("base", baseCands, freeBase, size / 2 + 15);
    if (r) return r;
  }
  if (base.length === 0) return null;
  if (opts.minusOpen) {
    const r = best("minus", allCands, (x) => !occ.minus[x] && !occ.top[x], size / 2 + 20);
    if (r) return r;
  }
  return best("top", allCands, (x) => !occ.top[x], size / 2 + 20);
}

// Gør en hex-farve lysere (amt > 0) eller mørkere (amt < 0)
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  r = f(r); g = f(g); b = f(b);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
