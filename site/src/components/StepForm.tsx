import FormProgress from "@/components/FormProgress";
import Trap from "@/components/Trap";
import { useReady } from "@/components/useReady";
import { base } from "@/data/base";
import { clearBlank } from "@/data/submit";
import { useRef, useState } from "react";

export type Step = { title: string; intro?: string; content: React.ReactNode };

// One question group at a time. Every step stays in the DOM (hidden), so the answers submit together.
export default function StepForm({ picture, steps, submitLabel, privacyNote, save, done }: { picture: "thread" | "wave"; steps: Step[]; submitLabel: string; privacyNote: string; save: (data: FormData) => Promise<boolean>; done: (data: FormData) => React.ReactNode }) {
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState<FormData | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const ready = useReady();
  const top = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const last = steps.length - 1;

  const reveal = (focus?: () => void) =>
    requestAnimationFrame(() => {
      focus?.();
      top.current?.scrollIntoView({ block: "start" });
    });
  const go = (to: number) => {
    setCurrent(to);
    reveal(() => panels.current[to]?.querySelector("h2")?.focus({ preventScroll: true }));
  };
  const firstInvalid = () =>
    [...(panels.current[current]?.querySelectorAll<HTMLInputElement>("input, textarea") ?? [])].find((el) => !el.checkValidity());

  if (result) {
    return (
      <div ref={top} role="status" className="rise-in mx-auto max-w-[44rem] scroll-mt-28 rounded-lg bg-white px-5 py-9 text-center shadow-soft md:p-12">
        <span aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-full bg-[#a9470b] text-2xl text-white">✓</span>
        <div className="mt-5 space-y-3.5 leading-relaxed">{done(result)}</div>
      </div>
    );
  }

  return (
    <div ref={top} className="mx-auto grid max-w-[69.5rem] scroll-mt-24 items-start gap-6 lg:grid-cols-[15rem_1fr] lg:gap-12">
      <ol aria-label="Application steps" className="sticky top-28 hidden lg:block">
        {steps.map((s, i) => (
          <li key={s.title} className="first:*:border-t-0">
            <button type="button" disabled={i > current} aria-current={i === current ? "step" : undefined} onClick={() => go(i)} className="flex w-full cursor-pointer items-baseline gap-3 border-t border-deep/15 py-2.5 text-left text-base leading-snug text-heading transition hover:text-ember-dark disabled:cursor-default disabled:text-[#5c6a6a] aria-[current=step]:font-semibold aria-[current=step]:text-heading">
              <span aria-hidden="true" className={`w-6 shrink-0 text-xl font-light ${i > current ? "text-[#5c6a6a]" : "text-[#a9470b]"}`}>{i < current ? "✓" : i + 1}</span>
              {s.title}
            </button>
          </li>
        ))}
      </ol>

      <form
        onBlur={clearBlank}
        onSubmit={async (e) => {
          e.preventDefault();
          const invalid = firstInvalid();
          if (invalid) invalid.reportValidity();
          else if (current < last) go(current + 1);
          else {
            const data = new FormData(e.currentTarget);
            setStatus("sending");
            const saved = await save(data);
            setStatus(saved ? "idle" : "failed");
            if (!saved) return;
            setResult(data);
            reveal();
          }
        }}
        noValidate
        className="min-w-0 rounded-lg bg-white px-5 py-6 shadow-soft md:px-10 md:py-8"
      >
        <FormProgress kind={picture} step={current + 1} steps={steps.length} />
        <div className="mt-5">
          {steps.map((s, i) => (
            <div key={s.title} ref={(el) => { panels.current[i] = el; }} hidden={i !== current} className="rise-in">
              <p className="stage">Step {i + 1} of {steps.length}</p>
              <h2 tabIndex={-1} className="mt-1 text-[length:var(--t-30)] leading-[1.3] text-heading outline-none">{s.title}</h2>
              {s.intro && <p className="mt-1.5 max-w-[44rem] leading-relaxed">{s.intro}</p>}
              <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">{s.content}</div>
            </div>
          ))}

          <div className="mt-8 flex items-center justify-between gap-3">
            {current > 0 ? (
              <button type="button" onClick={() => go(current - 1)} className="cursor-pointer py-2 font-semibold text-deep underline-offset-4 hover:underline">← Back</button>
            ) : <span />}
            <button disabled={!ready || status === "sending"} className="btn !rounded-md !px-6 !text-base disabled:opacity-60">{status === "sending" ? "Sending…" : current < last ? <>Continue <svg className="flex-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg></> : submitLabel}</button>
          </div>
          <Trap />
          {status === "failed" && <p role="alert" className="mt-3 text-right text-sm text-red-700">Your answers could not be sent. Nothing you typed is lost, so please try again.</p>}
          {current === last && <p className="mt-4 text-right text-sm">{privacyNote} <a href={`${base}/privacy-policy/`} className="underline underline-offset-2">Privacy Policy</a>.</p>}
        </div>
      </form>
    </div>
  );
}
