// Små hjælpefunktioner til brøkregning (eksakt, med heltal)

export const gcd = (a, b) => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const lcmAll = (arr) => arr.reduce((acc, x) => lcm(acc, x), 1);

export const reduce = ({ n, d }) => {
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
};

export const add = (x, y) => reduce({ n: x.n * y.d + y.n * x.d, d: x.d * y.d });
export const sub = (x, y) => reduce({ n: x.n * y.d - y.n * x.d, d: x.d * y.d });
export const equal = (x, y) => x.n * y.d === y.n * x.d;
export const isReduced = ({ n, d }) => gcd(n, d) === 1;
export const compare = (x, y) => x.n * y.d - y.n * x.d;

// Navn på en brøkdel: 12 -> "12-dele", 2 -> "halve"
export const delNavn = (d) => (d === 2 ? "halve" : d === 1 ? "hele" : `${d}-dele`);
