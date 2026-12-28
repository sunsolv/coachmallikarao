// The message that runs across the top of each service page. An admin changes it in Sanity (sanity/schemas/announcement.ts);
// the words here show until Sanity is connected, and whenever it cannot be reached.
export type Announcement = { show: boolean; lines: string[] };

export const defaults = {
  inneredge: { show: true, lines: ["Now accepting private 1:1 applications for Q1 2027", "Only 4 InnerEdge™ mentorship spots open this quarter"] },
  speak: { show: true, lines: ["Now enrolling private 1:1 clients for Q1 2027", "Only 5 Speak with Impact™ spots open per month"] },
  calm: { show: true, lines: ["Now booking Q1 2027", "Private 8-week Calm in Chaos™ 1:1 slots & Corporate Keynotes / Workshops open"] },
} satisfies Record<string, Announcement>;
export type Page = keyof typeof defaults;

// Both are public: they only allow reading what has been published. The site's addresses must be listed under CORS origins in Sanity.
const project = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || "production";

/** The published message, or null when there is none to use: not connected, not reachable, or not filled in. */
export async function published(page: Page): Promise<Announcement | null> {
  if (!project) return null;
  try {
    const query = new URLSearchParams({ query: "*[_id == $id][0]{show, lines}", $id: JSON.stringify(`announcement-${page}`) });
    const res = await fetch(`https://${project}.apicdn.sanity.io/v2025-02-19/data/query/${dataset}?${query}`, { signal: AbortSignal.timeout(4000) });
    const found = res.ok && (await res.json()).result;
    const lines = Array.isArray(found?.lines) ? found.lines.filter((l: unknown) => typeof l === "string" && l.trim()) : [];
    return lines.length ? { show: found.show !== false, lines } : null;
  } catch {
    return null;
  }
}
