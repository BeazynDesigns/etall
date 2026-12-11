import type { StructureResolver } from "sanity/structure";

/** Studio navigation, grouped the way the site is (brief §3). */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Beazyn")
    .items([
      S.listItem()
        .title("Needs content")
        .id("todo")
        .child(
          S.documentList()
            .title("Placeholders (hidden from the site)")
            .apiVersion("2026-12-01")
            .filter("placeholder == true")
            .defaultOrdering([{ field: "_type", direction: "asc" }]),
        ),
      S.divider(),
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings").title("Site settings")),
      S.divider(),
      S.documentTypeListItem("caseStudy").title("Work"),
      S.documentTypeListItem("client").title("Clients"),
      S.documentTypeListItem("testimonial").title("Testimonials"),
      S.divider(),
      S.documentTypeListItem("service").title("Services"),
      S.documentTypeListItem("faq").title("FAQs"),
      S.divider(),
      S.documentTypeListItem("teamMember").title("Team"),
      S.documentTypeListItem("jobRole").title("Open roles"),
      S.documentTypeListItem("article").title("Insights"),
      S.divider(),
      S.documentTypeListItem("beazifyProduct").title("Beazify products"),
    ]);
