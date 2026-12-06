import { defineType, defineField, defineArrayMember } from "sanity";
import type { StringRule } from "sanity";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";

/** Accepts #rgb or #rrggbb, case-insensitive. */
const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** A URL-safe slug: lowercase alphanumerics separated by single hyphens. */
const URL_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Normalise anything typed or generated into a URL-safe slug. Applied by the
 * slug input itself, so a title like "Inoya Rouge" becomes "inoya-rouge" rather
 * than a value with a space that would encode as %20 in the route.
 */
function toUrlSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

/**
 * Warns rather than errors: a typo shouldn't block publishing, and every colour
 * read on the frontend already falls back when the value isn't a usable hex.
 */
const hexRule = (Rule: StringRule) =>
  Rule.regex(HEX, { name: "hex colour" }).warning(
    'Use a hex value such as "#1E1C28".'
  );

export const workProject = defineType({
  name: "workProject",
  title: "Work Project",
  type: "document",
  groups: [
    { name: "index", title: "Work Index", default: true },
    { name: "hover", title: "Hover Card" },
    { name: "caseStudy", title: "Case Study" },
    { name: "theme", title: "Theme" },
  ],
  fields: [
    // Drag-to-reorder rank, managed by the "Work Projects" list in the Studio.
    // New projects land at the top; drag them where they belong.
    orderRankField({ type: "workProject", newItemPosition: "before", group: "index" }),
    // Legacy manual order. Hidden: kept only as a tie-break and as the seed
    // for scripts/seed-work-order.mjs.
    defineField({
      name: "order",
      title: "Order (legacy)",
      type: "number",
      hidden: true,
      group: "index",
    }),
    defineField({
      name: "visible",
      title: "Visible on site",
      type: "boolean",
      description:
        "Turn off to hide this project everywhere — the home page, the work index, and its own /work/<slug> URL, which will return a 404.",
      group: "index",
      initialValue: true,
    }),
    defineField({
      name: "comingSoon",
      title: "Coming soon",
      type: "boolean",
      description:
        "Keeps the project on the home page and the work index but wraps its card in a COMING SOON tape. The card stops being clickable and its /work/<slug> URL returns a 404 — for work that is underway but not ready to open.",
      group: "index",
      initialValue: false,
    }),
    defineField({
      name: "comingSoonLabel",
      title: "Tape label",
      type: "string",
      description:
        'Text repeated along the tape, e.g. "IN PROGRESS" or "LAUNCHING Q1". Defaults to "COMING SOON" when empty.',
      group: "index",
      // Only meaningful while the tape is showing, and the index group is the
      // one editors open first — keep it out of the way until it applies.
      hidden: ({ document }) => !document?.comingSoon,
    }),

    /*
     * The coming-soon note is drawn as an admission ticket: two small caps
     * lines, a script title, a stamped date, and a strip of hours with one or
     * two ringed. Every part is optional — the note drops any block left empty
     * and still reads, so an editor can fill in as much or as little as the
     * project warrants. All five hide until "Coming soon" is on, matching
     * comingSoonLabel above.
     */
    defineField({
      name: "noteHeader",
      title: "Note header lines",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      description:
        'The small caps lines across the top of the note, e.g. "DORIAN\'S" then "THROUGH THE RECORD SHOP". Leave empty to omit them.',
      group: "index",
      // Two is what the layout holds; a third would crowd the script title.
      validation: (Rule) => Rule.max(2),
      hidden: ({ document }) => !document?.comingSoon,
    }),
    defineField({
      name: "noteTitle",
      title: "Note title",
      type: "string",
      description:
        'The large handwritten line in the middle of the note, e.g. "Proximity". Falls back to the tape label, then to "Coming soon".',
      group: "index",
      hidden: ({ document }) => !document?.comingSoon,
    }),
    defineField({
      name: "noteDate",
      title: "Note date",
      type: "string",
      description:
        'The red stamped line, e.g. "MAY 11 2024". Free text rather than a date field on purpose — it reads as hand-stamped, and it need not be a real calendar date. Leave empty to omit it.',
      group: "index",
      hidden: ({ document }) => !document?.comingSoon,
    }),
    defineField({
      name: "noteHours",
      title: "Circled hours",
      type: "array",
      of: [defineArrayMember({ type: "number" })],
      description:
        "Which hours on the note's clock strip get ringed, 1–12. Up to two. Leave empty to print the strip with nothing circled.",
      group: "index",
      validation: (Rule) =>
        Rule.max(2).custom((value) => {
          if (!value) return true;
          const bad = value.filter(
            (n) => typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 12
          );
          return bad.length === 0 ? true : "Hours must be whole numbers from 1 to 12.";
        }),
      hidden: ({ document }) => !document?.comingSoon,
    }),
    defineField({
      name: "noteMeridiem",
      title: "Circled hours row",
      type: "string",
      description: "Which row the circled hours sit on.",
      group: "index",
      options: {
        list: [
          { title: "AM", value: "am" },
          { title: "PM", value: "pm" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "pm",
      hidden: ({ document }) => !document?.comingSoon,
    }),

    defineField({
      name: "pinnedHome",
      title: "Show in Recent Work (Home page)",
      type: "boolean",
      description:
        'Pin this project to the home page\'s Recent Work section. Pin as many as you like; "order" controls their sequence there. The project must also be Visible on site to appear.',
      group: "index",
      initialValue: false,
    }),
    defineField({
      name: "id",
      title: "Display ID",
      type: "string",
      description: 'e.g. "01"',
      group: "index",
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "index",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "Auto-generated from the title. Becomes the case-study URL: /work/<slug>. Without it the project won't be clickable on /work. Lowercase letters, numbers and hyphens only — a space would produce a broken URL like /work/my%20project.",
      options: { source: "title", maxLength: 96, slugify: toUrlSlug },
      group: "index",
      validation: (Rule) =>
        Rule.required().custom((value) => {
          const current = value?.current;
          if (!current) return "A slug is required — the page is unreachable without one.";
          return URL_SLUG.test(current)
            ? true
            : `Use lowercase letters, numbers and hyphens only (e.g. "${toUrlSlug(current)}").`;
        }),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      group: "index",
    }),
    defineField({
      name: "services",
      title: "Services",
      type: "string",
      description:
        'Shown in the /work list column and as the case-study SERVICE label, e.g. "Design + Development".',
      group: "index",
    }),
    defineField({ name: "year", title: "Year", type: "string", group: "index" }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "reference", to: [{ type: "tag" }] }],
      description:
        "Drives the All / <Tag> filter pills on /work. Reference existing tags or create new ones inline.",
      group: "index",
    }),
    defineField({
      name: "thumbnail",
      title: "Thumbnail",
      type: "image",
      description:
        "Square image used in grid view. Also stands in for the Hover Image when that field is empty, and for the next-project preview shown at the foot of other case studies (falls back to Cover Image if left empty).",
      options: { hotspot: true },
      group: "index",
    }),

    // ── Hover card ────────────────────────────────────────────────
    // The card that follows the cursor on the /work list and the home page's
    // Recent Work rows: a 400×360 colour box framing a 352×220 image window.
    defineField({
      name: "hoverImage",
      title: "Hover Image",
      type: "image",
      description:
        "Landscape shot shown inside the hover card, on top of the background colour. The window is 352×220 (16:10) — upload around 1600×1000 for a crisp result. Falls back to the Thumbnail when empty.",
      options: { hotspot: true },
      group: "hover",
    }),
    defineField({
      name: "hoverBg",
      title: "Hover Card Background Colour",
      type: "color",
      description:
        "Colour of the 400×360 card framing the hover image. Falls back to the Thumbnail Background Colour, then #F0F0F0.",
      options: { disableAlpha: true },
      group: "hover",
    }),

    // ── Case study ────────────────────────────────────────────────
    defineField({
      name: "cover",
      title: "Cover Image",
      type: "image",
      description:
        "Wide hero shot under the project title on the case-study page. When Cover Slides below has anything in it, the slider replaces this box on the page, but this image is still used for the next-project card and link previews.",
      options: { hotspot: true },
      group: "caseStudy",
    }),
    defineField({
      name: "coverSlides",
      title: "Cover Slides",
      type: "array",
      description:
        "Images and videos for the big box under the title. Two or more add arrows on both sides to move between them. Drag to reorder. Leave empty to show the single Cover Image instead.",
      group: "caseStudy",
      of: [
        defineArrayMember({
          type: "object",
          name: "coverImageSlide",
          title: "Image",
          fields: [
            defineField({
              name: "image",
              title: "Image",
              type: "image",
              description: "Shown at 16:10. Upload around 2400×1500.",
              options: { hotspot: true },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "alt",
              title: "Alt text",
              type: "string",
              description: "A few words on what the image is.",
            }),
          ],
          preview: {
            select: { title: "alt", media: "image" },
            prepare: ({ title, media }) => ({
              title: title || "Image",
              subtitle: "Image",
              media,
            }),
          },
        }),
        defineArrayMember({
          type: "object",
          name: "coverVideoSlide",
          title: "Video",
          fields: [
            defineField({
              name: "file",
              title: "Upload video",
              type: "file",
              description:
                "An MP4 or WebM file. Plays with controls in the box. Leave empty if you use a link instead.",
              options: { accept: "video/mp4,video/webm,video/quicktime" },
            }),
            defineField({
              name: "url",
              title: "Or video link",
              type: "url",
              description:
                "A YouTube or Vimeo link, or a direct link to an .mp4 file. Used only when no video is uploaded.",
              validation: (Rule) => Rule.uri({ scheme: ["http", "https"] }),
            }),
            defineField({
              name: "poster",
              title: "Poster image",
              type: "image",
              description:
                "Optional still shown before an uploaded video plays. YouTube and Vimeo use their own.",
              options: { hotspot: true },
            }),
            defineField({
              name: "alt",
              title: "Label",
              type: "string",
              description: "A few words on what the video shows.",
            }),
          ],
          validation: (Rule) =>
            Rule.custom((value: { file?: { asset?: unknown }; url?: string } | undefined) =>
              value?.file?.asset || value?.url?.trim()
                ? true
                : "Upload a video or paste a link."
            ),
          preview: {
            select: { title: "alt", url: "url", media: "poster", file: "file.asset.originalFilename" },
            prepare: ({ title, url, media, file }) => ({
              title: title || file || url || "Video",
              subtitle: file ? "Video (uploaded)" : "Video (link)",
              media,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 3,
      description:
        'The lead line in the overview, e.g. "Trackify — personal finance tracking built for clarity."',
      group: "caseStudy",
    }),
    defineField({
      name: "liveUrl",
      title: "Live URL",
      type: "url",
      description:
        'Shows the "View live" pill in the overview. Leave empty to hide it.',
      group: "caseStudy",
    }),
    defineField({
      name: "challenge",
      title: "Challenge",
      type: "array",
      of: [defineArrayMember({ type: "text", rows: 4 })],
      description: "One entry per paragraph.",
      group: "caseStudy",
    }),
    defineField({
      name: "approach",
      title: "Approach",
      type: "array",
      of: [defineArrayMember({ type: "text", rows: 4 })],
      description: "One entry per paragraph.",
      group: "caseStudy",
    }),
    defineField({
      name: "galleryHeading",
      title: "Gallery Heading",
      type: "string",
      description: 'Defaults to "Pixels with Purpose" when empty.',
      group: "caseStudy",
    }),
    defineField({
      name: "gallerySubheading",
      title: "Gallery Subheading",
      type: "string",
      group: "caseStudy",
    }),
    defineField({
      name: "gallery",
      title: "Gallery",
      type: "array",
      description:
        "Screens shown in the horizontally-dragged carousel. Two or more make the drag meaningful.",
      of: [
        defineArrayMember({
          type: "object",
          name: "gallerySlide",
          fields: [
            defineField({
              name: "image",
              title: "Image",
              type: "image",
              options: { hotspot: true },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
              description:
                "Optional label printed under the slide. Not a substitute for Alt text — this is editorial, that is a description.",
            }),
            defineField({
              name: "alt",
              title: "Alt text",
              type: "string",
              description:
                'What the screen shows, for Google Images, screen readers and AI crawlers — e.g. "Checkout flow on mobile, card step" rather than "screenshot". Describe the content, not the file.',
              // A warning, not an error: a missing description should not block
              // publishing a project. But it must be visible, because the
              // alternative is silently shipping alt="" — which tells every
              // crawler the screen is decorative, on the page whose entire
              // purpose is showing the work.
              validation: (Rule) =>
                Rule.custom((value) =>
                  value?.trim()
                    ? true
                    : "No alt text: this slide will be invisible to Google Images, screen readers and AI crawlers."
                ).warning(),
            }),
          ],
          preview: { select: { title: "caption", subtitle: "alt", media: "image" } },
        }),
      ],
      group: "caseStudy",
    }),

    // ── Theme ─────────────────────────────────────────────────────
    defineField({
      name: "bgColor",
      title: "Thumbnail Background Colour",
      type: "string",
      description:
        'Hex colour behind the thumbnail in grid view and on the "next project" card, e.g. "#E0D9D1". Also the fallback for the Hover Card Background Colour.',
      group: "theme",
      validation: hexRule,
    }),
    defineField({
      name: "pageBg",
      title: "Case Study Background Colour",
      type: "string",
      description:
        'Hex background for this project\'s case-study page, e.g. "#1E1C28" for dark or "#F4EFEA" for warm light. Text, rules and the arrow badge switch between dark and light automatically based on this colour. Leave empty to use the default cream (#FFFCFA).',
      group: "theme",
      validation: hexRule,
    }),
    defineField({
      name: "galleryBg",
      title: "Gallery Section Background Colour",
      type: "string",
      description:
        'Hex background for just the "Pixels with Purpose" image gallery section, e.g. "#1E1C28". Leave empty to match the page background.',
      group: "theme",
      validation: hexRule,
    }),
    defineField({
      name: "accent",
      title: "Case Study Accent Colour",
      type: "string",
      description:
        'Hex accent for the small-caps labels and the "View live" pill, e.g. "#7BE0AD". Leave empty to derive it from the text colour.',
      group: "theme",
      validation: hexRule,
    }),
    defineField({
      name: "textColor",
      title: "Case Study Text Colour",
      type: "string",
      description:
        'Hex colour for the body copy on this project\'s case-study page, e.g. "#F5F5F5". Hairline rules and secondary copy are derived from it. Leave empty to pick it automatically from the background colour above.',
      group: "theme",
      validation: hexRule,
    }),
    defineField({
      name: "navColor",
      title: "Case Study Navigation Text Colour",
      type: "string",
      description:
        "Hex colour for the top navigation on this project's case-study page. Leave empty to follow the text colour.",
      group: "theme",
      validation: hexRule,
    }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: {
      title: "title",
      category: "category",
      media: "thumbnail",
      visible: "visible",
      comingSoon: "comingSoon",
    },
    // Documents created before the `visible` field existed have it undefined,
    // which reads as visible everywhere else — mirror that here. Hidden wins
    // over coming soon: it is the stronger statement about the document.
    prepare: ({ title, category, media, visible, comingSoon }) => ({
      title:
        visible === false
          ? `${title} — hidden`
          : comingSoon
            ? `${title} — coming soon`
            : title,
      subtitle: category,
      media,
    }),
  },
});
