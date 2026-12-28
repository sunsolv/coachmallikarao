import { defineField, defineType } from "sanity";

const price = (name: string, title: string) => defineField({ name, title, type: "string", description: "Written as it should appear, for example ₹80,000/-", validation: (r) => r.required().max(40) });

export const prices = defineType({
  name: "prices", title: "Prices", type: "document",
  fields: [price("speak", "Speak with Impact™"), price("calm", "Calm in Chaos™ 1:1 program")],
  preview: { prepare: () => ({ title: "Prices" }) },
});
