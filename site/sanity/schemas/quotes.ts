import { defineArrayMember, defineField, defineType } from "sanity";
import { pageOf } from "./parts";

export const quotes = defineType({
  name: "quotes", title: "Testimonials", type: "document",
  fields: [
    defineField({
      name: "items", title: "Testimonials, in the order they appear on the page", type: "array",
      description: "Drag to change the order. A page has a fixed number of places; when there are fewer testimonials, the last places stay empty.",
      validation: (r) => r.required().min(1).custom((items, { document }) => {
        const page = pageOf(document?._id);
        return !page || !Array.isArray(items) || items.length <= page.places || `This page has room for ${page.places} testimonials.`;
      }),
      of: [defineArrayMember({
        name: "quote", title: "Testimonial", type: "object",
        fields: [
          defineField({ name: "name", title: "Client's name", type: "string", validation: (r) => r.required().max(80) }),
          defineField({ name: "role", title: "Job title, company and place", type: "string", validation: (r) => r.max(120) }),
          defineField({ name: "words", title: "What the client said", type: "text", rows: 6, description: "Without quotation marks; the website adds them.", validation: (r) => r.required().max(900) }),
          defineField({
            name: "mark", title: "Words to highlight", type: "string", description: "Copy them exactly from the text above.",
            validation: (r) => r.custom((mark, { parent }) => !mark || String((parent as { words?: string })?.words ?? "").includes(mark) || "These words are not in the testimonial. Copy them exactly."),
          }),
          defineField({ name: "photo", title: "Photo", type: "image", options: { hotspot: true }, description: "Optional. Use a photo only with the client's permission." }),
        ],
        preview: { select: { title: "name", subtitle: "words", media: "photo" } },
      })],
    }),
  ],
  preview: { select: { id: "_id" }, prepare: ({ id }) => ({ title: `Testimonials: ${pageOf(id)?.title ?? ""}` }) },
});
