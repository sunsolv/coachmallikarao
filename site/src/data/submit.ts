// Sends form answers to Mallika's private Google Sheet, which also emails them. The receiving script and its set-up steps are in google/.
const url = import.meta.env.PUBLIC_FORMS_URL;

// False where the address is not set, such as the GitHub Pages demo: the forms then say nothing was sent.
export const connected = Boolean(url);

type Form = "contact_messages" | "inneredge_applications" | "speak_registrations" | "newsletter_signups";

const snake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

// Field names are written as the script expects them (fullName → full_name); the 30 scores q1…q30 become one list.
function toRow(data: FormData) {
  const row: Record<string, string | number[]> = {};
  const ratings: number[] = [];
  for (const [name, value] of data) {
    const text = String(value).trim();
    const score = name.match(/^q(\d+)$/);
    if (score) ratings[Number(score[1]) - 1] = Number(text);
    else if (text && name !== trap) row[snake(name)] = text;
  }
  if (ratings.length) row.ratings = ratings;
  return row;
}

// A hidden field that people never see. Simple bots fill it in, and their entries are dropped.
export const trap = "website";

// Spaces alone don't count as an answer, so the field's own "required" message shows.
export function clearBlank({ target }: { target: EventTarget }) {
  if ((target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) && !target.value.trim()) target.value = "";
}

// The same answers sent again after a lost connection keep their number, so the sheet gets them once.
let last = { answers: "", id: "" };

/** False when the answers were saved but the visitor's own email, with the assessment scores, could not be sent. */
export let emailed = true;

/** Resolves to true once the answers are saved. */
export async function save(form: Form, data: FormData): Promise<boolean> {
  if (!connected || data.get(trap)) return true;
  try {
    const answers = toRow(data);
    const text = JSON.stringify([form, answers]);
    if (last.answers !== text) last = { answers: text, id: crypto.randomUUID() };
    // Sent as plain text: Google's scripts do not answer the extra question browsers ask before sending JSON.
    const reply = await fetch(url, { method: "POST", body: JSON.stringify({ form, id: last.id, answers }), headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: AbortSignal.timeout(45000) });
    const result = await reply.json();
    const saved = result.ok === true;
    emailed = result.emailed !== false;
    if (saved) last = { answers: "", id: "" };
    return saved;
  } catch {
    return false;
  }
}
