import { defineArrayMember, defineField, defineType } from "sanity";

const alt = defineField({ name: "alt", title: "What the photo shows", type: "string", description: "One short sentence, for Google and for people who cannot see the photo.", validation: (r) => r.required().max(200) });
const categories = ["Career", "Personal Growth", "Emotional Freedom", "Life", "Happiness", "Breaking Myths", "Spirituality"];

export const article = defineType({
  name: "article", title: "Article", type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required().max(110) }),
    defineField({
      name: "slug", title: "Web address", type: "slug", options: { source: "title", maxLength: 90 },
      description: "Press Generate. After the article is published, leave it as it is: links and Google point to it.",
      validation: (r) => r.required().custom((slug) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug?.current ?? "") || "Use only small letters, numbers and hyphens."),
    }),
    defineField({ name: "publishedAt", title: "Date", type: "date", initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: "category", title: "Subject", type: "string", options: { list: categories } }),
    defineField({ name: "excerpt", title: "Short summary", type: "text", rows: 3, description: "Shown in the list of articles and by Google. One or two sentences.", validation: (r) => [r.required(), r.max(170).warning("Google may cut off a summary longer than 170 letters.")] }),
    defineField({ name: "coverImage", title: "Main photo", type: "image", options: { hotspot: true }, fields: [alt], validation: (r) => r.required().assetRequired() }),
    defineField({
      name: "body", title: "Article", type: "array", validation: (r) => r.required(),
      of: [
        defineArrayMember({
          type: "block",
          // The title is the page's only first-level heading.
          styles: [{ title: "Text", value: "normal" }, { title: "Heading", value: "h2" }, { title: "Small heading", value: "h3" }, { title: "Quote", value: "blockquote" }],
          marks: {
            decorators: [{ title: "Bold", value: "strong" }, { title: "Italic", value: "em" }],
            annotations: [{ name: "link", title: "Link", type: "object", fields: [defineField({ name: "href", title: "Address", type: "url", validation: (r) => r.required().uri({ allowRelative: true, scheme: ["https", "http", "mailto", "tel"] }) })] }],
          },
        }),
        defineArrayMember({ type: "image", title: "Photo", fields: [alt] }),
        defineArrayMember({
          name: "video", title: "YouTube video", type: "object",
          fields: [
            defineField({ name: "url", title: "Address of the video", type: "url", validation: (r) => r.required().custom((url) => /^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//.test(String(url ?? "")) || "Paste a link from YouTube.") }),
            defineField({ name: "title", title: "Title of the video", type: "string", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "title", subtitle: "url" } },
        }),
        defineArrayMember({
          name: "table", title: "Table", type: "object", description: "The first row is the heading.",
          fields: [defineField({
            name: "rows", title: "Rows", type: "array",
            of: [defineArrayMember({ name: "row", title: "Row", type: "object", fields: [defineField({ name: "cells", title: "Cells", type: "array", of: [defineArrayMember({ type: "string" })] })], preview: { select: { cells: "cells" }, prepare: ({ cells }) => ({ title: cells?.join(" | ") }) } })],
          })],
          preview: { prepare: () => ({ title: "Table" }) },
        }),
      ],
    }),
    defineField({ name: "show", title: "Show on the website", type: "boolean", initialValue: true, description: "Turn off to hide the article without deleting it." }),
  ],
  orderings: [{ name: "newest", title: "Newest first", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "coverImage" } },
});
