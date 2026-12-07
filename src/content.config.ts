import { defineCollection, z } from 'astro:content';

const practiceAreas = defineCollection({
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number(),
  }),
});

const faq = defineCollection({
  schema: z.object({
    question: z.string(),
    answer: z.string(),
    category: z.string(),
    order: z.number(),
  }),
});

const articles = defineCollection({
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    // Sorting compares these as strings, so the format has to be exact; the
    // CMS date widget is configured to write YYYY-MM-DD.
    publishDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'publishDate must be YYYY-MM-DD')
      .refine((value) => !Number.isNaN(Date.parse(value)), 'publishDate is not a real date'),
    // Set only when the content is materially revised; feeds dateModified in
    // the BlogPosting JSON-LD and the visible "updated" line.
    updatedDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'updatedDate must be YYYY-MM-DD')
      .refine((value) => !Number.isNaN(Date.parse(value)), 'updatedDate is not a real date')
      .optional(),
    draft: z.boolean().default(false),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    tags: z.array(z.string()).default([]),
    // Slugs of the articles to suggest under this one, in order.
    related: z.array(z.string()).default([]),
    coverImage: z.string().optional(),
    // Statutes and rulings the article relies on, shown as a "sources" list
    // under the text. Plain names only: the law's official title is the
    // citation, and a dead deep link would undercut it.
    sources: z.array(z.string()).default([]),
    // Visible FAQ and the FAQPage JSON-LD. Keep the two in this one list so
    // the markup cannot drift from the text.
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    // Descriptive anchors into the city pages. Defaults live on AreaLinks.
    areaLinkLead: z.string().optional(),
    areaLinkPrefix: z.string().optional(),
  }),
});

export const collections = { practiceAreas, faq, articles };
