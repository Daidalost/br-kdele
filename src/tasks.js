// Opgavegenerator: 4 kategorier × 20 opgaver
// Del 1 (opg. 1-5): nævner/fællesnævner er givet
// Del 2 (opg. 6-10): find selv nævneren
// Del 3 (opg. 11-15): stigende sværhedsgrad
// Del 4 (opg. 16-20): papirmode – cirklen kan ikke bruges
import { gcd, lcmAll, reduce, add, sub, equal, isReduced, delNavn } from "./fractions.js";

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const CIRCLE_DENS = [2, 3, 4, 5, 6, 8, 10, 12];
const inCircle = (d) => CIRCLE_DENS.includes(d);

// Ægte, uforkortelig brøk med nævner d
function properReduced(d, minN = 1) {
  const opts = [];
  for (let n = minN; n < d; n++) if (gcd(n, d) === 1) opts.push(n);
  if (!opts.length) for (let n = 1; n < d; n++) if (gcd(n, d) === 1) opts.push(n);
  return { n: pick(opts), d };
}

// Par af nævnere der kan vises i cirklen (fællesnævneren findes i sættet)
const CIRCLE_PAIRS = [];
CIRCLE_DENS.forEach((a) =>
  CIRCLE_DENS.forEach((b) => {
    if (a !== b && inCircle(lcmAll([a, b]))) CIRCLE_PAIRS.push([a, b]);
  })
);
const DIV_PAIRS = CIRCLE_PAIRS.filter(([a, b]) => a % b === 0 || b % a === 0);
const NONDIV_PAIRS = CIRCLE_PAIRS.filter(([a, b]) => a % b !== 0 && b % a !== 0);
const CIRCLE_TRIPLES = [];
for (let i = 0; i < CIRCLE_DENS.length; i++)
  for (let j = i + 1; j < CIRCLE_DENS.length; j++)
    for (let k = j + 1; k < CIRCLE_DENS.length; k++) {
      const t = [CIRCLE_DENS[i], CIRCLE_DENS[j], CIRCLE_DENS[k]];
      if (inCircle(lcmAll(t))) CIRCLE_TRIPLES.push(t);
    }

const PAPER_PAIRS = [
  [3, 5], [4, 5], [2, 7], [3, 7], [6, 9], [8, 12], [4, 10], [5, 6],
  [6, 8], [9, 12], [10, 15], [4, 9], [3, 8], [6, 10], [2, 9], [5, 8],
];
const PAPER_TRIPLES = [[2, 3, 5], [4, 5, 10], [3, 5, 6], [2, 3, 9], [3, 4, 8], [2, 5, 6]];

// ---------- byggeklodser til visning ----------
const F = (f) => ({ t: "frac", n: f.n, d: f.d });
const OP = (v) => ({ t: "op", v });
const EQ = { t: "op", v: "=" };
const TXT = (v) => ({ t: "text", v });
const IN = (key, fixed = {}) => ({ t: "in", key, ...fixed });

// Læs en elevs indtastning (faste tal på opgaven bruges direkte)
export function readInput(token, vals) {
  const v = vals[token.key] || {};
  const n = token.n ?? parseInt(v.n, 10);
  const d = token.d ?? parseInt(v.d, 10);
  if (!Number.isFinite(n) || !Number.isFinite(d)) return null;
  return { n, d };
}
const inputsOf = (tokens) => tokens.filter((t) => t.t === "in");

// ---------- plus og minus ----------
function genCombo(densList, ops, extra = () => true, minN = 1) {
  for (let tries = 0; tries < 800; tries++) {
    const fr = densList.map((d) => properReduced(d, d > 2 ? minN : 1));
    let res = fr[0];
    let ok = true;
    for (let i = 1; i < fr.length; i++) {
      res = ops[i - 1] === "+" ? add(res, fr[i]) : sub(res, fr[i]);
      if (res.n < 0 || res.n > res.d) ok = false; // mellemresultater skal kunne ligge i én cirkel
    }
    if (ok && res.n > 0 && res.n <= res.d && extra(fr, res)) return { fr, res };
  }
  return null;
}

function arithTask(cat, phase, i) {
  const op = cat === "plus" ? "+" : "−";
  const o = cat === "plus" ? "+" : "-";
  let dens, ops, fixedDen = null, minN = 1, extra = () => true;
  const orient = (p) => shuffle(p);

  if (phase === 1) {
    dens = orient(pick(i < 3 ? DIV_PAIRS : CIRCLE_PAIRS));
    ops = [o];
    fixedDen = lcmAll(dens);
  } else if (phase === 2) {
    dens = orient(pick(i < 2 ? DIV_PAIRS : CIRCLE_PAIRS));
    ops = [o];
  } else if (phase === 3) {
    if (i === 0) { dens = orient(pick(NONDIV_PAIRS)); ops = [o]; }
    else if (i === 1) { dens = orient(pick(NONDIV_PAIRS)); ops = [o]; extra = (fr) => fr.some((f) => f.n > 1); }
    else if (i === 2) {
      dens = orient(pick([[4, 6], [6, 8], [3, 4], [4, 10], [6, 10]].filter((p) => inCircle(lcmAll(p))) ));
      ops = [o]; extra = (fr) => fr.some((f) => f.n > 1);
    }
    else if (i === 3) {
      dens = shuffle(pick(CIRCLE_TRIPLES));
      ops = cat === "plus" ? ["+", "+"] : ["-", "-"];
      extra = (fr, res) => res.n < res.d;
    }
    else {
      dens = shuffle(pick(CIRCLE_TRIPLES));
      ops = cat === "plus" ? ["+", "+"] : ["-", "+"];
      extra = (fr) => fr.filter((f) => f.n > 1).length >= 1;
    }
  } else {
    if (i < 4) { dens = orient(pick(PAPER_PAIRS)); ops = [o]; if (i >= 2) extra = (fr) => fr.some((f) => f.n > 1); }
    else { dens = shuffle(pick(PAPER_TRIPLES)); ops = cat === "plus" ? ["+", "+"] : ["-", "+"]; }
  }

  const g = genCombo(dens, ops, extra, minN);
  if (!g) return null;
  const { fr, res } = g;
  const L = lcmAll(fr.map((f) => f.d));

  const tokens = [F(fr[0])];
  for (let k = 1; k < fr.length; k++) tokens.push(OP(ops[k - 1] === "+" ? "+" : "−"), F(fr[k]));
  tokens.push(EQ, IN("a", fixedDen ? { d: fixedDen } : {}));

  let prompt;
  if (phase === 1)
    prompt = `Brug ${delNavn(fixedDen)}. Læg brøkerne i cirklen og læg ${delNavn(fixedDen)} ovenpå.`;
  else if (phase === 2) prompt = cat === "plus" ? "Læg sammen. Find selv en fællesnævner." : "Træk fra. Find selv en fællesnævner.";
  else if (phase === 3) prompt = fr.length > 2 ? "Regn stykket ud. Der er tre brøker!" : "Regn stykket ud. Find selv fællesnævneren.";
  else prompt = "Papir: Regn med blyant og papir og skriv dit svar.";

  const naiveN = cat === "plus" ? fr.reduce((s, f) => s + f.n, 0) : fr[0].n - fr[1].n;
  const naiveD = fr.reduce((s, f) => s + f.d, 0);

  const check = (vals) => {
    const a = readInput(tokens[tokens.length - 1], vals);
    if (!a) return { ok: false, msg: "Udfyld både tæller og nævner." };
    if (a.d === 0) return { ok: false, msg: "Nævneren kan ikke være 0." };
    if (equal(a, res)) {
      const r = reduce(a);
      if (!isReduced(a))
        return { ok: true, msg: `Rigtigt! Forkortet mest muligt bliver det ${r.n === r.d ? "1 hel" : `${r.n}/${r.d}`}.` };
      return { ok: true, msg: res.n === res.d ? "Rigtigt! Det giver præcis 1 hel." : "Rigtigt!" };
    }
    if (!fixedDen && fr.length === 2 && a.d === naiveD && cat === "plus")
      return { ok: false, msg: "Pas på: Man lægger ikke nævnerne sammen. Gør nævnerne ens først." };
    if (fixedDen && a.n === naiveN)
      return { ok: false, msg: `Husk at lave begge brøker om til ${delNavn(fixedDen)} først.` };
    return { ok: false, msg: "Ikke helt. Prøv igen." };
  };

  const sol = fixedDen ? { n: (res.n * fixedDen) / res.d, d: fixedDen } : res.n === res.d ? { n: L, d: L } : res;
  return { prompt, tokens, check, solution: { a: sol } };
}

// ---------- forlæng ----------
const EXTEND_TARGETS = { 2: [4, 6, 8, 10, 12], 3: [6, 12], 4: [8, 12], 5: [10], 6: [12] };

function extendSingle(f, L, missing = "n") {
  const k = L / f.d;
  const tokens = missing === "n" ? [F(f), EQ, IN("a", { d: L })] : [F(f), EQ, IN("a", { n: f.n * k })];
  const prompt =
    missing === "n"
      ? `Forlæng brøken, så nævneren bliver ${L}.`
      : `Forlæng brøken, så tælleren bliver ${f.n * k}. Hvad bliver nævneren?`;
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    if (!a) return { ok: false, msg: "Skriv et tal i den tomme boks." };
    if (a.d === 0) return { ok: false, msg: "Nævneren kan ikke være 0." };
    if (equal(a, f)) return { ok: true, msg: `Rigtigt! Der er forlænget med ${k}.` };
    if (missing === "n" && a.n === f.n) return { ok: false, msg: "Husk at gange tælleren med det samme tal som nævneren." };
    if (missing === "d" && a.d === f.d) return { ok: false, msg: "Husk at gange nævneren med det samme tal som tælleren." };
    return { ok: false, msg: "Ikke helt. Prøv igen." };
  };
  return { prompt, tokens, check, solution: { a: { n: f.n * k, d: L } } };
}

function extendCommon(fr, promptText) {
  const keys = ["a", "b", "c"];
  const tokens = [];
  fr.forEach((f, i) => {
    if (i > 0) tokens.push(TXT(i === fr.length - 1 ? "og" : ","));
    tokens.push(F(f), EQ, IN(keys[i]));
  });
  const L = lcmAll(fr.map((f) => f.d));
  const check = (vals) => {
    const ins = inputsOf(tokens).map((t) => readInput(t, vals));
    if (ins.some((x) => !x)) return { ok: false, msg: "Udfyld alle felterne." };
    if (ins.some((x) => x.d === 0)) return { ok: false, msg: "En nævner kan ikke være 0." };
    const wrong = ins.findIndex((x, i) => !equal(x, fr[i]));
    if (wrong >= 0) return { ok: false, msg: `Brøk nr. ${wrong + 1} er ikke lige så stor som før. Prøv igen.` };
    if (!ins.every((x) => x.d === ins[0].d)) return { ok: false, msg: "Brøkerne er rigtige, men de skal have samme nævner." };
    if (ins[0].d === L) return { ok: true, msg: `Rigtigt! ${L} er den mindste fællesnævner.` };
    return { ok: true, msg: `Rigtigt! Du kunne også have brugt ${L} som fællesnævner.` };
  };
  const solution = {};
  fr.forEach((f, i) => (solution[keys[i]] = { n: (f.n * L) / f.d, d: L }));
  return { prompt: promptText, tokens, check, solution };
}

function extendTask(phase, i) {
  if (phase === 1) {
    const d = pick([2, 3, 4, 5, 6]);
    return extendSingle(properReduced(d), pick(EXTEND_TARGETS[d]));
  }
  if (phase === 2) {
    const p = shuffle(pick(i < 2 ? DIV_PAIRS : CIRCLE_PAIRS));
    return extendCommon(p.map((d) => properReduced(d)), "Forlæng brøkerne, så de får samme nævner.");
  }
  if (phase === 3) {
    if (i === 0) {
      const d = pick([3, 4]);
      return extendSingle(properReduced(d, 2), 12);
    }
    if (i === 1) {
      const d = pick([2, 3, 4, 5, 6]);
      return extendSingle(properReduced(d, 2), pick(EXTEND_TARGETS[d]), "d");
    }
    if (i === 2) {
      const p = shuffle(pick([[4, 6], [3, 4], [6, 8], [2, 3], [4, 10]].filter((q) => inCircle(lcmAll(q)))));
      return extendCommon(p.map((d) => properReduced(d, 2)), "Forlæng brøkerne, så de får samme nævner.");
    }
    const t = shuffle(pick(CIRCLE_TRIPLES));
    return extendCommon(
      t.map((d) => properReduced(d, i === 4 ? 2 : 1)),
      "Forlæng alle tre brøker, så de får samme nævner."
    );
  }
  // papir
  if (i < 2) {
    const d = pick([3, 4, 5, 6, 7, 8, 9]);
    return extendSingle(properReduced(d, 2), d * rnd(3, 9));
  }
  if (i === 2) {
    const d = pick([3, 4, 5, 6, 7, 8, 9]);
    return extendSingle(properReduced(d, 2), d * rnd(3, 9), "d");
  }
  if (i === 3) {
    const p = shuffle(pick(PAPER_PAIRS));
    return extendCommon(p.map((d) => properReduced(d, 2)), "Forlæng brøkerne, så de får samme nævner.");
  }
  const t = shuffle(pick(PAPER_TRIPLES));
  return extendCommon(t.map((d) => properReduced(d, 2)), "Forlæng alle tre brøker, så de får samme nævner.");
}

// ---------- forkort ----------
const SHRINK = { 2: [2, 3, 4, 5, 6], 3: [2, 4], 4: [2, 3], 5: [2], 6: [2] }; // nævner -> faktorer så d*k er i cirklen

function shrinkGiven(base, k) {
  const big = { n: base.n * k, d: base.d * k };
  const tokens = [F(big), EQ, IN("a", { d: base.d })];
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    if (!a) return { ok: false, msg: "Skriv et tal i den tomme boks." };
    if (a.n === base.n) return { ok: true, msg: `Rigtigt! Der er forkortet med ${k}.` };
    return { ok: false, msg: "Ikke helt. Hvad har nævneren været divideret med? Gør det samme ved tælleren." };
  };
  return { prompt: `Forkort brøken, så nævneren bliver ${base.d}.`, tokens, check, solution: { a: base } };
}

function shrinkMissingDen(base, k) {
  const big = { n: base.n * k, d: base.d * k };
  const tokens = [F(big), EQ, IN("a", { n: base.n })];
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    if (!a) return { ok: false, msg: "Skriv et tal i den tomme boks." };
    if (a.d === base.d) return { ok: true, msg: `Rigtigt! Der er forkortet med ${k}.` };
    return { ok: false, msg: "Ikke helt. Hvad er tælleren divideret med? Gør det samme ved nævneren." };
  };
  return { prompt: `Forkort brøken, så tælleren bliver ${base.n}. Hvad bliver nævneren?`, tokens, check, solution: { a: base } };
}

function shrinkMost(base, k) {
  const big = { n: base.n * k, d: base.d * k };
  const tokens = [F(big), EQ, IN("a")];
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    if (!a) return { ok: false, msg: "Udfyld både tæller og nævner." };
    if (a.d === 0) return { ok: false, msg: "Nævneren kan ikke være 0." };
    if (!equal(a, big)) return { ok: false, msg: "Brøken er ikke lige så stor som før. Prøv igen." };
    if (a.n === big.n && a.d === big.d) return { ok: false, msg: "Det er den samme brøk. Prøv at dividere tæller og nævner med det samme tal." };
    if (!isReduced(a)) return { ok: false, msg: "Godt på vej! Den er lige stor, men den kan forkortes endnu mere." };
    return { ok: true, msg: `Rigtigt! Der er forkortet med ${k} i alt.` };
  };
  return { prompt: "Forkort brøken mest muligt.", tokens, check, solution: { a: base } };
}

function shrinkChain() {
  const [L, d1, d2] = pick([[12, 6, 3], [12, 6, 2], [12, 4, 2], [8, 4, 2], [12, 6, 3]]);
  const base = properReduced(d2);
  const big = { n: (base.n * L) / d2, d: L };
  const tokens = [F(big), EQ, IN("a", { d: d1 }), EQ, IN("b", { d: d2 })];
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    const b = readInput(tokens[4], vals);
    if (!a || !b) return { ok: false, msg: "Udfyld begge tomme bokse." };
    if (!equal(a, big)) return { ok: false, msg: "Den første brøk er ikke rigtig endnu." };
    if (!equal(b, big)) return { ok: false, msg: "Den første er rigtig! Den anden er ikke helt rigtig endnu." };
    return { ok: true, msg: "Rigtigt! Du har forkortet i to trin." };
  };
  return {
    prompt: "Forkort i to trin.",
    tokens,
    check,
    solution: { a: { n: (base.n * d1) / d2, d: d1 }, b: base },
  };
}

function shrinkTask(phase, i) {
  const circleBase = (kFilter = () => true, minN = 1) => {
    for (let t = 0; t < 200; t++) {
      const d = pick([2, 3, 4, 5, 6]);
      const ks = SHRINK[d].filter(kFilter);
      if (!ks.length) continue;
      return { base: properReduced(d, minN), k: pick(ks) };
    }
    return { base: { n: 1, d: 2 }, k: 2 };
  };
  if (phase === 1) {
    const { base, k } = circleBase();
    return shrinkGiven(base, k);
  }
  if (phase === 2) {
    const { base, k } = circleBase();
    return shrinkMost(base, k);
  }
  if (phase === 3) {
    if (i === 0) { const { base, k } = circleBase((k) => k === 2, 2); return shrinkMost(base, k); }
    if (i === 1) { const { base, k } = circleBase((k) => k === 3); return shrinkMost(base, k); }
    if (i === 2) { const { base, k } = circleBase((k) => k >= 3); return shrinkMissingDen(base, k); }
    if (i === 3) { const { base, k } = circleBase((k) => k === 4); return shrinkMost(base, k); }
    return shrinkChain();
  }
  // papir
  const d = pick([3, 4, 5, 6, 7, 8, 9]);
  const base = properReduced(d, 2);
  if (i === 3) return shrinkGiven(base, rnd(3, 8));
  return shrinkMost(base, i === 4 ? rnd(6, 12) : rnd(3, 8));
}

// ---------- samlet ----------
export const CATEGORIES = {
  forlaeng: {
    navn: "Forlæng",
    farve: "#1fa84a",
    eksempel: "1/3 = 4/12",
    faser: ["Nævneren er givet", "Find selv en fælles nævner", "Sværere", "Papir – uden cirkel"],
    gen: extendTask,
  },
  forkort: {
    navn: "Forkort",
    farve: "#6c2fae",
    eksempel: "8/12 = 2/3",
    faser: ["Nævneren er givet", "Forkort mest muligt", "Sværere", "Papir – uden cirkel"],
    gen: shrinkTask,
  },
  plus: {
    navn: "Plus",
    farve: "#f37a1f",
    eksempel: "1/3 + 1/4",
    faser: ["Fællesnævneren er givet", "Find selv fællesnævneren", "Sværere", "Papir – uden cirkel"],
    gen: (phase, i) => arithTask("plus", phase, i),
  },
  minus: {
    navn: "Minus",
    farve: "#e3262e",
    eksempel: "3/4 − 1/3",
    faser: ["Fællesnævneren er givet", "Find selv fællesnævneren", "Sværere", "Papir – uden cirkel"],
    gen: (phase, i) => arithTask("minus", phase, i),
  },
};

export function generateSet(cat) {
  const c = CATEGORIES[cat];
  const out = [];
  const seen = new Set();
  for (let phase = 1; phase <= 4; phase++) {
    for (let i = 0; i < 5; i++) {
      let task = null;
      for (let t = 0; t < 40; t++) {
        const cand = c.gen(phase, i);
        if (!cand) continue;
        const key = JSON.stringify(cand.tokens);
        task = cand;
        if (!seen.has(key)) { seen.add(key); break; }
      }
      out.push({ ...task, phase, paper: phase === 4, nr: out.length + 1 });
    }
  }
  return out;
}
