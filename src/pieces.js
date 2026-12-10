// Brikkerne i det fysiske brøkcirkel-sæt – farverne matcher sættet
export const UNITS = 120; // mindste fælles multiplum af 1,2,3,4,5,6,8,10,12

export const PIECES = [
  { den: 1, color: "#1f5fd6", text: "#ffffff" },
  { den: 2, color: "#7a5b47", text: "#ffffff" },
  { den: 3, color: "#3b3c44", text: "#ffffff" },
  { den: 4, color: "#f6c417", text: "#3a2c00" },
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
 * pieces: [{den, start, layer:'base'|'top'}], u: pointerens vinkel i enheder (0..120, 0 = kl. 12)
 * Ligger pointeren over en tom del af cirklen, lægges brikken i bundlaget (tæt op ad de andre).
 * Ligger pointeren over brikker, lægges den ovenpå i det halvtransparente lag.
 */
export function computePlacement(pieces, den, u) {
  const size = UNITS / den;
  const occ = { base: new Array(UNITS).fill(false), top: new Array(UNITS).fill(false) };
  pieces.forEach((p) => {
    const s = UNITS / p.den;
    for (let i = 0; i < s; i++) occ[p.layer][mod(p.start + i)] = true;
  });
  const fits = (layer, start) => {
    for (let i = 0; i < size; i++) if (occ[layer][mod(start + i)]) return false;
    return true;
  };
  const best = (layer, cands, maxD) => {
    let b = null;
    const seen = new Set();
    for (const c0 of cands) {
      const c = mod(c0);
      if (seen.has(c)) continue;
      seen.add(c);
      if (!fits(layer, c)) continue;
      const d = circDist(c + size / 2, u);
      if (d <= maxD && (!b || d < b.d)) b = { start: c, layer, d };
    }
    return b;
  };

  const base = pieces.filter((p) => p.layer === "base");
  const multiples = Array.from({ length: den }, (_, k) => k * size);
  const overBase = occ.base[Math.floor(mod(u))];

  if (!overBase) {
    const cands = base.length
      ? base.flatMap((p) => [p.start + UNITS / p.den, p.start - size])
      : multiples;
    const r = best("base", cands, size / 2 + 15);
    if (r) return r;
  }
  if (base.length === 0) return null;

  const bounds = pieces.flatMap((p) => [p.start, p.start + UNITS / p.den]);
  const cands = [...bounds, ...bounds.map((b) => b - size), ...multiples];
  return best("top", cands, size / 2 + 20);
}
