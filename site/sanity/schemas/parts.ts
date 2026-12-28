/** The pages whose testimonials and FAQs can be edited. Each page has one document of each kind, with a fixed id the website asks for (src/data/content.ts). */
export const pages = [
  // "places": how many testimonials the page has room for, in the order they appear.
  { id: "home", title: "Home page", places: 8 },
  { id: "inneredge", title: "InnerEdge™ Coaching", places: 5 },
  { id: "speak", title: "Speak with Impact™", places: 9 },
  { id: "calm", title: "Calm in Chaos™", places: 9 },
];
export const pageOf = (id: unknown) => pages.find((p) => String(id).endsWith(`-${p.id}`));
