// The six words all begin with C, so each opens with the brushed ring of Mallika's logo, left open to make the letter.
// The brush lands at the top right, goes round, and lifts off at the lower right as it runs dry.
const arc = (r: number, from: number, to: number, half: (t: number) => number) => {
  const side = (sign: number) => Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const a = (-(from + (to - from) * t) * Math.PI) / 180;
    const d = r - 3 * t + sign * half(t);
    return `${(50 + d * Math.cos(a)).toFixed(1)} ${(50 + d * Math.sin(a) * 1.04).toFixed(1)}`;
  });
  return `M${[...side(1), ...side(-1).reverse()].join("L")}Z`;
};
export const letterC = [
  arc(38, 46, 296, (t) => Math.min(1, t * 9 + 0.45) * (4.9 + 1.5 * Math.sin(t * 5)) * (1 - t ** 5 * 0.85)),
  arc(47.5, 62, 318, (t) => 1.2 * (1 - t ** 3)),
  arc(29, 80, 312, (t) => 0.9 * (1 - t ** 3)),
  arc(38.5, 285, 322, (t) => 1.7 * (1 - t)),
  arc(42, 280, 310, (t) => 1.1 * (1 - t)),
].join("");
