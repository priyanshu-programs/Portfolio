import { defineType, defineField, defineArrayMember } from "sanity";

/** Same rule as workProject's slug: lowercase alphanumerics and single hyphens. */
const URL_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toUrlSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

/**
 * One card on the unlisted /free page (linked from the newsletter welcome
 * email). A freebie points at its existing case study; it never copies it.
 *
 * Freebies are never deleted: old social posts promise specific ones, so they
 * must stay findable. To retire one, set its status to "Replaced" and pick the
 * newer freebie; the card stays on the page with a "Replaced by" note.
 */
export const freebie = defineType({
  name: "freebie",
  title: "Freebie",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "Auto-generated from the title. Used as the card's anchor on /free (/free#<slug>), so a \"Replaced by\" note can jump to it.",
      options: { source: "title", maxLength: 96, slugify: toUrlSlug },
      validation: (Rule) =>
        Rule.required().custom((value) => {
          const current = value?.current;
          if (!current) return "A slug is required.";
          return URL_SLUG.test(current)
            ? true
            : `Use lowercase letters, numbers and hyphens only (e.g. "${toUrlSlug(current)}").`;
        }),
    }),
    defineField({
      name: "oneLiner",
      title: "One-liner",
      type: "string",
      description: "One sentence, about 140 characters at most.",
      validation: (Rule) => Rule.required().max(140),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      description: "Optional. Shown at 16:10 on the card.",
      options: { hotspot: true },
    }),
    defineField({
      name: "caseStudy",
      title: "Case study",
      type: "reference",
      to: [{ type: "workProject" }],
      description: 'The card\'s main button, "Read the case study", links here.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "secondaryLinks",
      title: "Secondary links",
      type: "array",
      description: 'Optional small links under the button, e.g. "Live page", "GitHub". They open in a new tab.',
      of: [
        defineArrayMember({
          type: "object",
          name: "freebieLink",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "url",
              title: "URL",
              type: "url",
              validation: (Rule) =>
                Rule.required().uri({ scheme: ["http", "https"] }),
            }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "dateAdded",
      title: "Date added",
      type: "date",
      description: "Newest first on /free. The newest one gets the \"New\" tag.",
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "Available", value: "available" },
          { title: "Replaced", value: "replaced" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "available",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "replacedBy",
      title: "Replaced by",
      type: "reference",
      to: [{ type: "freebie" }],
      description: "The newer freebie. The old card stays on /free with a link to this one.",
      hidden: ({ parent }) => parent?.status !== "replaced",
      options: {
        // Not itself. `^._id` may be the draft id, so both forms are excluded.
        filter: ({ document }) => {
          const id = (document._id ?? "").replace(/^drafts\./, "");
          return {
            filter: "!(_id in [$id, $draftId])",
            params: { id, draftId: `drafts.${id}` },
          };
        },
      },
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const status = (context.parent as { status?: string } | undefined)?.status;
          if (status === "replaced" && !value) {
            return "Pick the freebie that replaces this one.";
          }
          return true;
        }),
    }),
    defineField({
      name: "order",
      title: "Order (optional)",
      type: "number",
      description:
        "Leave empty to sort by date. Freebies with a number come first, lowest number at the top.",
    }),
  ],
  orderings: [
    {
      title: "Date added, newest first",
      name: "dateAddedDesc",
      by: [{ field: "dateAdded", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      status: "status",
      date: "dateAdded",
      media: "image",
    },
    prepare({ title, status, date, media }) {
      return {
        title,
        subtitle: [status === "replaced" ? "Replaced" : "Available", date]
          .filter(Boolean)
          .join(" · "),
        media,
      };
    },
  },
});
