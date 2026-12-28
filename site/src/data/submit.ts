// Saves form answers to the database. Tables and access rules are in migrations/.
const url = import.meta.env.AMPLIFY_BACKEND_URL;
const key = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

// False on the GitHub Pages preview, which has no database: the forms then say nothing was sent.
export const connected = Boolean(url && key);

type Table = "contact_messages" | "inneredge_applications" | "speak_registrations";

const snake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

// Field names become column names (fullName → full_name); the 30 scores q1…q30 become one list.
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

/** Resolves to true once the answers are saved. */
export async function save(table: Table, data: FormData): Promise<boolean> {
  if (!connected || data.get(trap)) return true;
  try {
    const { createClient } = await import("@aws-amplifygen3/backend-client-js");
    const { error } = await createClient(url, key).from(table).insert(toRow(data));
    return !error;
  } catch {
    return false;
  }
}
