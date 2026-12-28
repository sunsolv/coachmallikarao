import { useEffect, useRef, useState } from "react";
import { testimonials } from "@/data/site";

const arrow = "grid size-10 cursor-pointer place-items-center rounded-full border border-deep/40 text-lg text-deep transition-colors hover:bg-deep hover:text-white disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-deep";

export default function Testimonials() {
  const track = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [view, setView] = useState({ first: 1, last: 1 });
  const total = testimonials.length;

  const measure = () => {
    const el = track.current;
    if (!el) return;
    const step = (el.firstElementChild as HTMLElement).offsetWidth + 20;
    const per = Math.max(1, Math.round((el.clientWidth + 20) / step));
    const first = Math.min(total, Math.round(el.scrollLeft / step) + 1);
    setView({ first, last: Math.min(total, first + per - 1) });
  };

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const move = (dir: number) => track.current?.scrollBy({ left: dir * (track.current.clientWidth + 20), behavior: "smooth" });

  return (
    <>
      <ul ref={track} onScroll={measure} tabIndex={0} aria-label="Testimonials" className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-5 pt-1 [scrollbar-width:none]">
        {testimonials.map((t, i) => {
          const long = t.quote.length > 220;
          const expanded = open === t.name;
          return (
            <li key={t.name} className={`flex w-full shrink-0 snap-start flex-col rounded-2xl p-5 shadow-soft md:w-[calc(50%-0.625rem)] ${i % 2 ? "bg-peach" : "bg-white"}`}>
              <span aria-hidden="true" className="font-serif text-4xl leading-[0.6] text-ember">“</span>
              <blockquote className={`mt-1 whitespace-pre-line text-sm leading-relaxed ${long && !expanded ? "line-clamp-4" : ""}`}>{t.quote}</blockquote>
              {long && (
                <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : t.name)} className="mt-2 cursor-pointer self-start text-sm font-semibold text-deep underline underline-offset-4">
                  {expanded ? "Show less" : "Read more"}
                </button>
              )}
              <div className="mt-auto pt-3">
                <div className="flex items-center gap-3 border-t border-heading/10 pt-3">
                  <img src={t.portrait} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0 rounded-full object-cover ring-2 ring-white" />
                  <p className="leading-snug"><span className="block text-sm font-semibold text-heading">{t.name}</span><span className="text-xs">{t.role}</span></p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-center gap-6">
        <button type="button" aria-label="Previous testimonials" disabled={view.first === 1} onClick={() => move(-1)} className={arrow}>←</button>
        <span className="min-w-20 text-center text-sm tabular-nums">{view.first === view.last ? view.first : `${view.first}–${view.last}`} / {total}</span>
        <button type="button" aria-label="Next testimonials" disabled={view.last === total} onClick={() => move(1)} className={arrow}>→</button>
      </div>
    </>
  );
}
