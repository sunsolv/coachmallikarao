import { Long, Text } from "@/components/FormFields";
import StepForm, { type Step } from "@/components/StepForm";
import { connected, emailed, save } from "@/data/submit";

// Questions come from the Speak with Impact Google Form, statements numbered in this order.
const sections: [string, string, string[]][] = [
  ["Calm", "Emotional Regulation & Inner State", [
    "I remain calm and composed even during difficult or high-stakes conversations.",
    "My body feels relaxed and grounded when I speak in meetings or groups.",
    "I can notice nervousness or anxiety without letting it control my voice or behavior.",
    "I don’t rush my words when I feel pressure or urgency.",
    "I recover quickly if a conversation becomes tense or emotionally charged.",
  ]],
  ["Clarity", "Thought Organization & Message Structure", [
    "I usually know my main point clearly before I start speaking.",
    "People easily understand what I’m trying to say without asking for clarification.",
    "I express ideas concisely without over-explaining or rambling.",
    "I can structure my thoughts logically during spontaneous conversations.",
    "My messages feel focused rather than scattered.",
  ]],
  ["Confidence", "Ownership & Self-Trust", [
    "I speak with conviction without softening or apologizing unnecessarily.",
    "I am comfortable expressing my opinion even when others disagree.",
    "My voice sounds steady and assured when I speak.",
    "I don’t rely on external validation to feel confident about what I’m saying.",
    "I trust my perspective and express it clearly.",
  ]],
  ["Presence", "Body Language, Tone & Energy", [
    "My posture and body language reflect confidence and openness.",
    "I am aware of my tone and pace while speaking.",
    "People tend to pay attention when I speak.",
    "I feel present and connected rather than distracted or self-conscious.",
    "I can hold silence comfortably without feeling awkward.",
  ]],
  ["Emotional Intelligence", "Awareness & Sensitivity", [
    "I can sense how my words are landing in the moment.",
    "I adapt my communication style based on the person or situation.",
    "I manage emotional reactions without becoming defensive or withdrawn.",
    "I listen fully instead of planning my response while others speak.",
    "I communicate difficult messages with empathy and clarity.",
  ]],
  ["Impact & Influence", "Leadership Impact", [
    "My communication influences decisions or direction.",
    "People often act on what I say.",
    "I feel respected when I speak in professional settings.",
    "I can express boundaries calmly and firmly.",
    "My communication aligns with how I want to be perceived as a leader.",
  ]],
];

function Rating({ n, statement }: { n: number; statement: string }) {
  return (
    <fieldset className="border-t border-deep/15 pt-4 first:border-t-0 first:pt-0 sm:col-span-2">
      <legend className="float-left w-full text-base leading-snug text-heading text-pretty md:w-[calc(100%-17rem)] md:pt-2">{n}. {statement}</legend>
      <div className="clear-left flex gap-2 pt-3 md:clear-none md:justify-end md:pt-0">
        {[1, 2, 3, 4, 5].map((v) => (
          <label key={v} className="relative grid size-11 cursor-pointer place-items-center rounded-full border border-deep/30 bg-white text-base text-heading transition hover:border-deep has-[~label>input:checked]:border-transparent has-[~label>input:checked]:bg-[#f4dccd] has-[:checked]:border-[#a9470b] has-[:checked]:bg-[#a9470b] has-[:checked]:font-semibold has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember">
            <input type="radio" name={`q${n}`} value={v} required className="sr-only" />
            {v}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const steps: Step[] = [
  { title: "About you", content: <>
      <Text name="fullName" title="Name" autoComplete="name" hint="Please enter your name." />
      <Text name="email" title="Email address" type="email" autoComplete="email" hint="Please enter a valid email address." />
      <Long name="purpose" title="What is your purpose of enrolling into this program?" />
  </> },
  ...sections.map(([name, about, statements], s) => ({
    title: name,
    intro: `${about}. Rate each statement from 1 (Rarely True) to 5 (Consistently True).`,
    content: statements.map((statement, i) => <Rating key={statement} n={s * 5 + i + 1} statement={statement} />),
  })),
];

export default function SpeakForm() {
  return (
    <StepForm
      picture="wave"
      steps={steps}
      submitLabel="Submit assessment"
      privacyNote="I’ll only use your details to send your scores and respond to your registration."
      save={(data) => save("speak_registrations", data)}
      done={() => (
        <>
          {!connected && <p className="rounded-md bg-[#f9ebe2] px-4 py-3 font-semibold text-heading">This is a prototype, so nothing was saved and no email was sent.</p>}
          <h2 className="text-[length:var(--t-30)] font-normal leading-[1.3] text-heading text-balance">Congratulations for completing the assessment!</h2>
          <p className="text-[length:var(--t-30)] font-normal leading-[1.3] text-heading text-balance">{emailed ? "Your scores have been sent to your email ID." : "Your answers are saved, but the email with your scores could not be sent. I’ll send them to you personally."}</p>
        </>
      )}
    />
  );
}
