// The threads inside the brush circle: tangled at 1, calm rings at 0. Radius when calm, then how each one tangles.
const threads = [
  [124, 3, 0.4, -2, 1.1], [95, -4, 2.1, 3, 0.2], [66, 5, 1.3, -3, 2.6], [37, -3, 0.2, 4, 1.7],
];
export const thread = (i: number, tangle: number) => {
  const [r, a, p, b, q] = threads[i];
  let d = "";
  for (let k = 0; k < 180; k++) {
    const t = (k / 180) * Math.PI * 2;
    const x = 66 * Math.cos(t) + 52 * Math.cos(a * t + p) + 24 * Math.cos(b * 2 * t + q);
    const y = 60 * Math.sin(t) + 52 * Math.sin(b * t + q) + 24 * Math.sin(a * 2 * t + p);
    const at = (messy: number, calm: number) => (200 + messy * tangle + calm * (1 - tangle)).toFixed(1);
    d += `${k ? "L" : "M"}${at(x, r * Math.cos(t))} ${at(y, r * Math.sin(t))}`;
  }
  return d + "Z";
};
export const count = threads.length;
