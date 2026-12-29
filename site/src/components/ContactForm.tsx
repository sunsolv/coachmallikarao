import { emailPattern } from "@/components/FormFields";
import Trap from "@/components/Trap";
import { useReady } from "@/components/useReady";
import { base } from "@/data/base";
import { clearBlank, connected, save } from "@/data/submit";
import { useState } from "react";

// user-invalid marks a field only after the visitor has interacted with it.
const field = "peer mt-1 w-full rounded-lg border border-deep/25 bg-white px-3.5 py-2 text-[1rem] text-heading transition placeholder:text-body/55 hover:border-deep/50 focus:border-deep focus:outline-none focus:ring-4 focus:ring-deep/15 user-invalid:border-red-700 user-invalid:ring-red-700/10 md:text-base";
const label = "block text-sm font-semibold text-heading";
const error = "mt-1.5 hidden text-xs text-red-700 peer-user-invalid:block";

// Same fields as the current site.
const topics = ["Coaching", "Keynotes", "Workshops", "Others"];

const orgTopics = ["Keynote", "Workshop", "Leadership coaching", "Other"];
const teamSizes = ["1–25", "26–100", "101–500", "More than 500"];

// corporate adds the organisation questions; id keeps field ids unique beside the footer form.
export default function ContactForm({ corporate, id = "c" }: { corporate?: boolean; id?: string }) {
  const [name, setName] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const ready = useReady();

  if (name !== null) {
    return (
      <div role="status" className="grid place-content-center justify-items-center gap-4 p-8 text-center md:p-12">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-mint text-3xl text-deep">✓</span>
        <p className="text-xl font-medium text-heading">Thank you, {name}.</p>
        <p className="max-w-sm">{connected ? "Your message has been sent. I’ll get back to you personally." : "This is a prototype, so your message was not sent."}</p>
        <button type="button" onClick={() => setName(null)} className="cursor-pointer font-semibold text-deep underline underline-offset-4">Write another message</button>
      </div>
    );
  }

  return (
    <form
      onBlur={clearBlank}
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setStatus("sending");
        const saved = await save("contact_messages", data);
        setStatus(saved ? "idle" : "failed");
        if (saved) setName(String(data.get("name")).trim().split(" ")[0]);
      }}
      className="grid content-center gap-3 p-6 sm:grid-cols-2 md:px-9 md:py-7"
    >
      <fieldset className="sm:col-span-2">
        <legend className={label}>Why are you reaching out?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {(corporate ? orgTopics : topics).map((t, i) => (
            <label key={t} className="flex min-h-9 cursor-pointer items-center rounded-full border border-deep/25 px-4 text-sm font-semibold text-heading transition hover:border-deep has-[:checked]:border-deep has-[:checked]:bg-deep has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember">
              <input type="radio" name="topic" value={t} defaultChecked={i === 0} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={`${id}-name`} className={label}>Name</label>
        <input id={`${id}-name`} name="name" required maxLength={200} autoComplete="name" className={field} />
        <p className={error}>Please enter your name.</p>
      </div>
      <div>
        <label htmlFor={`${id}-phone`} className={label}>Phone</label>
        <input id={`${id}-phone`} name="phone" required type="tel" autoComplete="tel" placeholder="With country code" pattern="[0-9+\(\)\-\s]{7,20}" className={field} />
        <p className={error}>Please enter a valid phone number.</p>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-email`} className={label}>{corporate ? "Work email" : "Email"}</label>
        <input id={`${id}-email`} name="email" required maxLength={254} type="email" pattern={emailPattern} autoComplete="email" placeholder="you@example.com" className={field} />
        <p className={error}>Please enter a valid email address.</p>
      </div>
      {corporate && (
        <>
          <div>
            <label htmlFor={`${id}-company`} className={label}>Company</label>
            <input id={`${id}-company`} name="company" required maxLength={200} autoComplete="organization" className={field} />
            <p className={error}>Please enter your company.</p>
          </div>
          <div>
            <label htmlFor={`${id}-role`} className={label}>Your role</label>
            <input id={`${id}-role`} name="role" required maxLength={200} autoComplete="organization-title" className={field} />
            <p className={error}>Please enter your role.</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-size`} className={label}>How many people is this for?</label>
            <select id={`${id}-size`} name="size" required defaultValue="" className={field}>
              <option value="" disabled>Select a team size</option>
              {teamSizes.map((s) => <option key={s}>{s}</option>)}
            </select>
            <p className={error}>Please select a team size.</p>
          </div>
        </>
      )}
      <div className="sm:col-span-2">
        <label htmlFor={`${id}-message`} className={label}>Type your message here...</label>
        <textarea id={`${id}-message`} name="message" required maxLength={5000} rows={3} className={field} />
        <p className={error}>Please write a few words about what you need.</p>
      </div>
      <div className="sm:col-span-2">
        <Trap />
        <button disabled={!ready || status === "sending"} className="btn btn-green w-full !min-h-10 !py-2">{status === "sending" ? "Sending…" : "Get in touch"}</button>
        {status === "failed" && <p role="alert" className="mt-2 text-center text-sm text-red-700">Your message could not be sent. Nothing you typed is lost, so please try again.</p>}
        <p className="mt-2 text-center text-xs">I’ll only use your details to respond to your enquiry. <a href={`${base}/privacy-policy/`} className="underline underline-offset-2">Privacy Policy</a>.</p>
      </div>
    </form>
  );
}
