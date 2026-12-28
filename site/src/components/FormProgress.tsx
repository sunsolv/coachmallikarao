// How far the visitor is through a form, drawn in the picture of its page: a tangled thread that runs out straight
// (InnerEdge) or a shaky voice that grows steady and strong (Speak with Impact). The part already done is brown.
const random = (n: number) => { const x = Math.sin(n * 91.7) * 4373.13; return x - Math.floor(x); }; // the same on server and browser

const thread = Array.from({ length: 401 }, (_, i) => {
  const t = i / 400, loose = Math.max(0, 1 - t * 1.25) ** 1.4;
  const x = 14 + 772 * t + loose * 16 * Math.cos(t * 190), y = 24 + loose * 19 * Math.sin(t * 227 + 1);
  return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join("");

const bars = Array.from({ length: 80 }, (_, i) => {
  const t = i / 79;
  return 0.08 + (0.75 * random(i + 3)) * Math.max(0, 1 - t * 2) + (0.15 + 0.75 * t) * Math.min(1, t * 2) * Math.abs(Math.sin((i * Math.PI) / 8));
});

const Drawing = ({ kind }: { kind: "thread" | "wave" }) => (
  <svg viewBox="0 0 800 48" preserveAspectRatio="none" className="block h-9 w-full md:h-12">
    {kind === "thread"
      ? <path d={thread} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      : bars.map((h, i) => <rect key={i} x={i * 10 + 2.5} y={(24 - h * 23).toFixed(1)} width="5" height={(h * 46).toFixed(1)} rx="2.5" fill="currentColor" />)}
  </svg>
);

export default function FormProgress({ kind, step, steps }: { kind: "thread" | "wave"; step: number; steps: number }) {
  return (
    <div role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={steps} aria-valuenow={step} className="relative">
      <div className="text-[#cfe0d9]"><Drawing kind={kind} /></div>
      <div className="absolute inset-0 text-[#a9470b] transition-[clip-path] duration-700 motion-reduce:transition-none" style={{ clipPath: `inset(0 ${(100 - (step / steps) * 100).toFixed(1)}% 0 0)` }}><Drawing kind={kind} /></div>
    </div>
  );
}
