import { defineArrayMember, defineField, defineType } from "sanity";

/** The pages that have a scrolling message. Each has exactly one, with a fixed id the website asks for (src/data/announcements.ts). */
export const announcementPages = [
  { id: "announcement-inneredge", title: "InnerEdge™ Coaching" },
  { id: "announcement-speak", title: "Speak with Impact™" },
  { id: "announcement-calm", title: "Calm in Chaos™" },
];

export const announcement = defineType({
  name: "announcement", title: "Scrolling message", type: "document",
  fields: [
    defineField({ name: "show", title: "Show the scrolling message", type: "boolean", initialValue: true }),
    defineField({
      name: "lines", title: "Message", type: "array", of: [defineArrayMember({ type: "string", validation: (r) => r.required().max(110) })],
      description: "One or more short lines. They run one after the other, with a dot between them.",
      validation: (r) => r.required().min(1).max(4),
    }),
  ],
  preview: {
    select: { id: "_id", lines: "lines" },
    prepare: ({ id, lines }) => ({ title: announcementPages.find((p) => String(id).endsWith(p.id))?.title ?? "Scrolling message", subtitle: lines?.join(" • ") }),
  },
});
