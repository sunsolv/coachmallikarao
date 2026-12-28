import { defineArrayMember, defineField, defineType } from "sanity";
import { pageOf } from "./parts";

export const faqs = defineType({
  name: "faqs", title: "FAQs", type: "document",
  fields: [
    defineField({
      name: "items", title: "Questions, in the order they appear on the page", type: "array", validation: (r) => r.required().min(1).max(20),
      of: [defineArrayMember({
        name: "faq", title: "Question", type: "object",
        fields: [
          defineField({ name: "question", title: "Question", type: "string", validation: (r) => r.required().max(200) }),
          defineField({ name: "answer", title: "Answer", type: "text", rows: 5, validation: (r) => r.required().max(1200) }),
          defineField({ name: "points", title: "Points below the answer", type: "array", of: [defineArrayMember({ type: "string" })], description: "Optional." }),
        ],
        preview: { select: { title: "question", subtitle: "answer" } },
      })],
    }),
  ],
  preview: { select: { id: "_id" }, prepare: ({ id }) => ({ title: `FAQs: ${pageOf(id)?.title ?? ""}` }) },
});
