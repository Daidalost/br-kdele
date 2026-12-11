// Opgavegenerator: 4 kategorier × 20 opgaver
// Del 1 (opg. 1-5): nævner/fællesnævner er givet
// Del 2 (opg. 6-10): find selv nævneren
// Del 3 (opg. 11-15): stigende sværhedsgrad
// Del 4 (opg. 16-20): papirmode – cirklen kan ikke bruges
import { gcd, lcmAll, reduce, add, sub, equal, isReduced, delNavn } from "./fractions.js";
export { delNavn };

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
      ops = cat === "plus" ? ["+", "+"] : ["-", "-"];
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

  const hasMinus = ops.includes("-");
  let prompt;
  if (phase === 4) prompt = "Papir: Regn med blyant og papir, og skriv dit svar.";
  else if (cat === "plus")
    prompt = fixedDen
      ? `Læg brøkdelene. Læg ${delNavn(fixedDen)} ovenpå, og se hvad plusstykket giver.`
      : "Læg brøkdelene. Find selv en slags brikker, der passer ovenpå, og se hvad plusstykket giver.";
  else
    prompt = fixedDen
      ? `Læg den første brøk. Læg minusbrøken ovenpå, så den bliver trukket fra. Læg ${delNavn(fixedDen)} på resten, og se hvad minusstykket giver.`
      : "Læg den første brøk. Læg minusbrøken ovenpå, så den bliver trukket fra. Find selv en slags brikker, der passer på resten, og se hvad minusstykket giver.";

  // Hvad der skal ligge i cirklen (bruges til beskeder ved mærkelig lægning)
  let baseSum = fr[0];
  let minusSum = null;
  const baseParts = [fr[0]];
  for (let k = 1; k < fr.length; k++) {
    if (ops[k - 1] === "+") { baseSum = add(baseSum, fr[k]); baseParts.push(" + ", fr[k]); }
    else minusSum = minusSum ? add(minusSum, fr[k]) : fr[k];
  }
  const circle = { kind: hasMinus ? "minus" : "plus", base: baseSum, baseParts, minus: minusSum, overDens: fixedDen ? [fixedDen] : null };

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
  return { prompt, tokens, check, solution: { a: sol }, circle };
}

// ---------- forlæng (altid til en kendt nævner) ----------
const EXTEND_TARGETS = { 2: [4, 6, 8, 10, 12], 3: [6, 12], 4: [8, 12], 5: [10], 6: [12] };
const BIG_EXTEND = [[2, 8], [2, 10], [2, 12], [3, 12], [4, 12], [2, 6]];
const CIRCLE_CHAINS_UP = [[2, 4, 8], [2, 4, 12], [2, 6, 12], [3, 6, 12]];

const conv = (f, overDens) => ({ kind: "convert", base: f, baseParts: [f], minus: null, overDens });

function extendSingle(f, L) {
  const k = L / f.d;
  const tokens = [F(f), EQ, IN("a", { d: L })];
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    if (!a) return { ok: false, msg: "Skriv et tal i den tomme boks." };
    if (a.n * f.d === f.n * L) return { ok: true, msg: `Rigtigt! Der er forlænget med ${k}.` };
    if (a.n === f.n) return { ok: false, msg: "Husk at gange tælleren med det samme tal som nævneren." };
    return { ok: false, msg: `Ikke helt. Hvor mange ${delNavn(L)} dækker brøken?` };
  };
  return {
    prompt: `Forlæng brøken til ${delNavn(L)}. Læg brøken, og læg ${delNavn(L)} ovenpå.`,
    paperPrompt: `Papir: Forlæng brøken til ${delNavn(L)}.`,
    tokens,
    check,
    solution: { a: { n: f.n * k, d: L } },
    circle: conv(f, [L]),
  };
}

function extendChain(f, d1, d2) {
  const tokens = [F(f), EQ, IN("a", { d: d1 }), EQ, IN("b", { d: d2 })];
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    const b = readInput(tokens[4], vals);
    if (!a || !b) return { ok: false, msg: "Udfyld begge tomme bokse." };
    const okA = a.n * f.d === f.n * d1;
    const okB = b.n * f.d === f.n * d2;
    if (okA && okB) return { ok: true, msg: "Rigtigt! Du har forlænget i to trin." };
    if (!okA) return { ok: false, msg: "Den første brøk er ikke rigtig endnu." };
    return { ok: false, msg: "Den første er rigtig. Den anden er ikke helt rigtig endnu." };
  };
  return {
    prompt: `Forlæng i to trin. Læg brøken, læg ${delNavn(d1)} ovenpå, tag dem af igen, og læg ${delNavn(d2)} ovenpå.`,
    paperPrompt: `Papir: Forlæng i to trin – først til ${delNavn(d1)}, så til ${delNavn(d2)}.`,
    tokens,
    check,
    solution: { a: { n: (f.n * d1) / f.d, d: d1 }, b: { n: (f.n * d2) / f.d, d: d2 } },
    circle: conv(f, [d1, d2]),
  };
}

function extendTask(phase, i) {
  if (phase === 1) {
    const d = pick([2, 3, 4, 5, 6]);
    return extendSingle({ n: 1, d }, pick(EXTEND_TARGETS[d]));
  }
  if (phase === 2) {
    const d = pick([3, 4, 5, 6]);
    return extendSingle(properReduced(d, 2), pick(EXTEND_TARGETS[d]));
  }
  if (phase === 3) {
    if (i < 2) {
      const [d, L] = pick(BIG_EXTEND);
      return extendSingle(properReduced(d, 2), L);
    }
    const [d, d1, d2] = pick(CIRCLE_CHAINS_UP);
    return extendChain(properReduced(d, i === 4 ? 2 : 1), d1, d2);
  }
  // papir
  const d = pick([3, 4, 5, 6, 7, 8, 9]);
  if (i < 3) return extendSingle(properReduced(d, 2), d * rnd(3, 9));
  const d1 = d * rnd(2, 3);
  return extendChain(properReduced(d, 2), d1, d1 * rnd(2, 4));
}

// ---------- forkort (altid til en kendt nævner) ----------
const SHRINK = { 2: [2, 3, 4, 5, 6], 3: [2, 4], 4: [2, 3], 5: [2], 6: [2] }; // nævner -> faktorer så d*k er i cirklen
const BIG_SHRINK = [[2, 3], [2, 4], [2, 5], [2, 6], [3, 4], [4, 3]];
const CIRCLE_CHAINS_DOWN = [[12, 6, 3], [12, 6, 2], [12, 4, 2], [8, 4, 2]];

function shrinkGiven(base, k) {
  const big = { n: base.n * k, d: base.d * k };
  const tokens = [F(big), EQ, IN("a", { d: base.d })];
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    if (!a) return { ok: false, msg: "Skriv et tal i den tomme boks." };
    if (a.n === base.n) return { ok: true, msg: `Rigtigt! Der er forkortet med ${k}.` };
    if (a.n === big.n) return { ok: false, msg: "Husk at dividere tælleren med det samme tal som nævneren." };
    return { ok: false, msg: `Ikke helt. Hvor mange ${delNavn(base.d)} dækker brøken?` };
  };
  return {
    prompt: `Forkort brøken til ${delNavn(base.d)}. Læg brøken, og læg ${delNavn(base.d)} ovenpå.`,
    paperPrompt: `Papir: Forkort brøken til ${delNavn(base.d)}.`,
    tokens,
    check,
    solution: { a: base },
    circle: conv(big, [base.d]),
  };
}

function shrinkChain(base, d1, L) {
  const d2 = base.d;
  const big = { n: (base.n * L) / d2, d: L };
  const tokens = [F(big), EQ, IN("a", { d: d1 }), EQ, IN("b", { d: d2 })];
  const check = (vals) => {
    const a = readInput(tokens[2], vals);
    const b = readInput(tokens[4], vals);
    if (!a || !b) return { ok: false, msg: "Udfyld begge tomme bokse." };
    const okA = equal(a, big);
    const okB = equal(b, big);
    if (okA && okB) return { ok: true, msg: "Rigtigt! Du har forkortet i to trin." };
    if (!okA) return { ok: false, msg: "Den første brøk er ikke rigtig endnu." };
    return { ok: false, msg: "Den første er rigtig. Den anden er ikke helt rigtig endnu." };
  };
  return {
    prompt: `Forkort i to trin. Læg brøken, læg ${delNavn(d1)} ovenpå, tag dem af igen, og læg ${delNavn(d2)} ovenpå.`,
    paperPrompt: `Papir: Forkort i to trin – først til ${delNavn(d1)}, så til ${delNavn(d2)}.`,
    tokens,
    check,
    solution: { a: { n: (base.n * d1) / d2, d: d1 }, b: base },
    circle: conv(big, [d1, d2]),
  };
}

function shrinkTask(phase, i) {
  if (phase === 1) {
    const d = pick([2, 3, 4, 5, 6]);
    return shrinkGiven({ n: 1, d }, pick(SHRINK[d]));
  }
  if (phase === 2) {
    const d = pick([3, 4, 5, 6]);
    return shrinkGiven(properReduced(d, 2), pick(SHRINK[d]));
  }
  if (phase === 3) {
    if (i < 2) {
      const [d, k] = pick(BIG_SHRINK);
      return shrinkGiven(properReduced(d, 2), k);
    }
    if (i === 4) return shrinkChain(properReduced(3, 2), 6, 12);
    const [L, d1, d2] = pick(CIRCLE_CHAINS_DOWN);
    return shrinkChain(properReduced(d2), d1, L);
  }
  // papir
  const d = pick([3, 4, 5, 6, 7, 8, 9]);
  if (i < 3) return shrinkGiven(properReduced(d, 2), rnd(3, 8));
  const d1 = d * rnd(2, 3);
  return shrinkChain(properReduced(d, 2), d1, d1 * rnd(2, 3));
}

// ---------- samlet ----------
export const CATEGORIES = {
  forlaeng: {
    navn: "Forlæng",
    farve: "#2e7d4f",
    eksempel: "1/3 = 4/12",
    beskrivelser: ["Fx 1/3 til 12-dele", "Fx 5/6 til 12-dele", "Større spring og forlængelse i to trin", "Uden cirkel – nævnere fra brøkcirklen"],
    faser: ["Tæller 1", "Tæller større end 1", "Større spring og to trin", "Papir – forestil dig cirklen"],
    gen: extendTask,
  },
  forkort: {
    navn: "Forkort",
    farve: "#5b3f9c",
    eksempel: "8/12 = 2/3",
    beskrivelser: ["Fx 4/12 til 3-dele", "Fx 8/12 til 3-dele", "Større spring og forkortelse i to trin", "Uden cirkel – nævnere fra brøkcirklen"],
    faser: ["Tæller 1", "Tæller større end 1", "Større spring og to trin", "Papir – forestil dig cirklen"],
    gen: shrinkTask,
  },
  plus: {
    navn: "Plus",
    farve: "#c4621c",
    eksempel: "1/3 + 1/4",
    beskrivelser: ["Fx 1/3 + 1/4 med 12-dele", "Ingen hjælp til nævneren", "Sværere stykker – også med tre brøker", "Uden cirkel – nævnere fra brøkcirklen"],
    faser: ["Fællesnævneren er givet", "Find selv fællesnævneren", "Sværere", "Papir – forestil dig cirklen"],
    gen: (phase, i) => arithTask("plus", phase, i),
  },
  minus: {
    navn: "Minus",
    farve: "#b23a30",
    eksempel: "3/4 − 1/3",
    beskrivelser: ["Fx 3/4 − 1/3 med 12-dele", "Ingen hjælp til nævneren", "Sværere stykker – også med tre brøker", "Uden cirkel – nævnere fra brøkcirklen"],
    faser: ["Fællesnævneren er givet", "Find selv fællesnævneren", "Sværere", "Papir – forestil dig cirklen"],
    gen: (phase, i) => arithTask("minus", phase, i),
  },
};

export const UDFORDRING = 5; // særskilt udfordring: den svære papirmode (nævnere uden for brøkcirklen)
export const faseNavn = (c, phase) => (phase === UDFORDRING ? "Udfordring – svære nævnere" : c.faser[phase - 1]);

// Del 4 (papir, middel): samme slags opgaver som del 2-3, men uden cirkel.
// Udfordringen (fase 5) bruger generatorens svære papiropgaver.
const PAPIR_MIDDEL = "Papir: Forestil dig brøkcirklen, og regn med blyant og papir.";

export function generateSet(cat, phases = [1, 2, 3, 4]) {
  const c = CATEGORIES[cat];
  const raw = (phase, i) => (phase === 4 ? c.gen(i < 2 ? 2 : 3, i) : phase === UDFORDRING ? c.gen(4, i) : c.gen(phase, i));
  const out = [];
  const seen = new Set();
  for (const phase of phases) {
    for (let i = 0; i < 5; i++) {
      let task = null;
      for (let t = 0; t < 40; t++) {
        const cand = raw(phase, i);
        if (!cand) continue;
        const key = JSON.stringify(cand.tokens);
        task = cand;
        if (!seen.has(key)) { seen.add(key); break; }
      }
      const paper = phase >= 4;
      let prompt = task.prompt;
      if (phase === 4) prompt = task.paperPrompt ? task.paperPrompt.replace("Papir: ", "Papir: Forestil dig brøkcirklen. ") : PAPIR_MIDDEL;
      if (phase === UDFORDRING) prompt = task.paperPrompt || task.prompt;
      out.push({ ...task, prompt, phase, paper, nr: out.length + 1 });
    }
  }
  return out;
}
