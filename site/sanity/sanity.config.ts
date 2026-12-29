import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { FormAnswers } from "./FormAnswers";
import { schemaTypes } from "./schemas";
import { announcementPages } from "./schemas/announcement";
import { pages } from "./schemas/parts";

// Everything except articles exists once per page (or once in all): it can be edited and published, but not deleted or copied.
const fixed = ["announcement", "quotes", "faqs", "prices"];

// The admin screen. Set SANITY_STUDIO_PROJECT_ID in sanity/.env once the Sanity project exists.
export default defineConfig({
  name: "mallikarao", title: "Mallika Rao website",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID!,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [structureTool({
    // Only what the website reads is listed.
    structure: (S) => {
      const one = (type: string, id: string, title: string) => S.listItem().id(id).title(title).child(S.document().schemaType(type).documentId(id).title(title));
      const perPage = (type: string, title: string) => S.listItem().id(type).title(title).child(S.list().title(title).items(pages.map((p) => one(type, `${type}-${p.id}`, p.title))));
      return S.list().title("Website").items([
        S.documentTypeListItem("article").title("Articles").child(S.documentTypeList("article").title("Articles").defaultOrdering([{ field: "publishedAt", direction: "desc" }])),
        perPage("quotes", "Testimonials"),
        perPage("faqs", "FAQs"),
        one("prices", "prices", "Prices"),
        S.listItem().id("announcements").title("Scrolling messages").child(S.list().title("Scrolling messages").items(announcementPages.map(({ id, title }) => one("announcement", id, title)))),
        S.divider(),
        S.listItem().id("answers").title("Form answers").child(S.component(FormAnswers).id("answers").title("Form answers")),
      ]);
    },
  })],
  schema: { types: schemaTypes, templates: (all) => all.filter((t) => !fixed.includes(t.schemaType)) },
  document: { actions: (all, { schemaType }) => fixed.includes(schemaType) ? all.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action)) : all },
});
