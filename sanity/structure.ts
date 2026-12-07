import type { StructureResolver } from "sanity/structure";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";

const SINGLETONS: { id: string; title: string }[] = [
  { id: "siteSettings", title: "Site Settings" },
  { id: "hero", title: "Hero" },
  { id: "aboutWork", title: "About / Work Section" },
  { id: "about", title: "About Page" },
  { id: "contact", title: "Contact Page" },
  { id: "services", title: "Services Section" },
  { id: "testimonials", title: "Testimonials Section" },
  { id: "ctaCollage", title: "CTA / Collage Section" },
  { id: "floatingMenu", title: "Floating Menu" },
];

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      ...SINGLETONS.map((s) =>
        S.listItem()
          .title(s.title)
          .id(s.id)
          .child(S.document().schemaType(s.id).documentId(s.id))
      ),
      S.divider(),
      S.documentTypeListItem("tag").title("Tags"),
      // Drag to reorder; the site follows this order.
      orderableDocumentListDeskItem({
        type: "workProject",
        title: "Work Projects",
        S,
        context,
      }),
      // Cards on the unlisted /free page. Never delete one; mark it Replaced.
      S.documentTypeListItem("freebie").title("Free stuff"),
    ]);
