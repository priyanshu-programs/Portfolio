/**
 * Blur previews for every opaque image asset, keyed by asset id. Sanity writes
 * `metadata.lqip` (a ~20px blurred JPEG as a data URL) on upload, so this costs
 * no extra request. It is read on the server only: getSiteContent and
 * getCaseStudy keep just the previews for images the page actually renders.
 * Transparent cut-outs are left out on purpose; see createImageResolver.
 */
const IMAGE_ASSETS = /* groq */ `*[_type == "sanity.imageAsset" && metadata.isOpaque == true && defined(metadata.lqip)]{
    _id, "lqip": metadata.lqip
  }`;

/**
 * One GROQ query fetching every site-wide content document in a single request.
 * Image fields are returned as raw Sanity image objects and resolved to URL
 * strings in getSiteContent.
 */
export const siteContentQuery = /* groq */ `{
  "settings": *[_type == "siteSettings"][0]{
    name, email, phone, timezone, seoTitle, seoDescription,
    navColor, navBlend,
    socials[]{ label, href },
    navLinks[]{ label, href }
  },
  "hero": *[_type == "hero"][0]{
    pillLabel, heading, paragraph, marqueeText, loaderText, portrait
  },
  "aboutWork": *[_type == "aboutWork"][0]{
    quote, subParagraph
  },
  "about": *[_type == "about"][0]{
    title,
    paragraphs[]{ text, accents },
    slots[]{ image, alt, blurb{ text, accents } },
    achievements[]{ title, description, badge, image, alt, hidden },
    socials[]{ label, href },
    email, seoTitle, seoDescription
  },
  "contact": *[_type == "contact"][0]{
    heading, successHeading, successBody, submitLabel, submitPendingLabel,
    profileImage, showBackgroundGradient,
    socials[]{ label, href },
    email, phone, seoTitle, seoDescription
  },
  "services": *[_type == "services"][0]{
    heading, ornament, landscape,
    cards[]{ title, copy, iconKey }
  },
  "testimonials": *[_type == "testimonials"][0]{
    showSection,
    items[hidden != true]{
      _key, name, role, company, quote, photo,
      "video": video.asset->url
    }
  },
  "cta": *[_type == "ctaCollage"][0]{
    headline, revealHeadline, linkText,
    collage, handLeft, handRight, twoHands
  },
  "floatingMenu": *[_type == "floatingMenu"][0]{
    tags, image
  },
  "workProjects": *[_type == "workProject" && visible != false] | order(orderRank asc, order asc, id asc){
    _id, id, title, "slug": slug.current, category, services, year,
    tags[]->{ _id, title, "slug": slug.current },
    thumbnail, bgColor,
    hoverImage, "hoverBg": hoverBg.hex,
    comingSoon, comingSoonLabel,
    noteHeader, noteTitle, noteDate, noteHours, noteMeridiem
  },
  "homeWork": *[_type == "workProject" && pinnedHome == true && visible != false] | order(orderRank asc, order asc, id asc){
    _id, id, title, "slug": slug.current, category, services, year, thumbnail, bgColor,
    hoverImage, "hoverBg": hoverBg.hex,
    comingSoon, comingSoonLabel,
    noteHeader, noteTitle, noteDate, noteHours, noteMeridiem
  },
  "tags": *[_type == "tag"] | order(order asc){
    _id, title, "slug": slug.current
  },
  "imageAssets": ${IMAGE_ASSETS}
}`;

/**
 * Every publishable case-study slug, for generateStaticParams. A coming-soon
 * project has no readable page, so it must not be prebuilt.
 *
 * `!= true` rather than `!comingSoon` throughout: documents written before the
 * field existed have it undefined, which has to read as *not* coming soon —
 * the same reasoning as `visible != false`.
 */
export const workSlugsQuery = /* groq */ `
  *[_type == "workProject" && defined(slug.current) && visible != false && comingSoon != true].slug.current
`;

/**
 * The same publishable set as workSlugsQuery, plus Sanity's own `_updatedAt`,
 * for the sitemap's `lastmod`.
 *
 * Kept separate rather than widening workSlugsQuery: that one feeds
 * generateStaticParams, which wants a bare string[] and runs on every build.
 *
 * The date has to come from the document, not from the build. Stamping
 * `new Date()` on every entry — which is what the sitemap did — moves every
 * `lastmod` on every deploy, and Google responds to a `lastmod` that is always
 * "now" by ignoring the field. `_updatedAt` changes only when the project
 * actually changes, which is the whole point of the signal.
 */
export const workSitemapQuery = /* groq */ `
  *[_type == "workProject" && defined(slug.current) && visible != false && comingSoon != true]{
    "slug": slug.current, _updatedAt
  }
`;

/**
 * One case study plus the ordered list of all projects. The list is slim (no
 * bodies) and lets getCaseStudy resolve the "next project" link in TypeScript,
 * including the wrap from the last project back to the first — cheaper and
 * clearer than expressing the wrap in GROQ.
 */
export const caseStudyBySlugQuery = /* groq */ `{
  "project": *[_type == "workProject" && slug.current == $slug && visible != false && comingSoon != true][0]{
    title, "slug": slug.current, category, services, year,
    // Sanity stamps these on every document, so they need no schema field and
    // cannot drift from reality the way a hand-entered date would. They feed
    // datePublished/dateModified in the case study's JSON-LD; recency is a
    // strong ranking and AI-citation signal, and nothing else in the content
    // model records when a project was actually published or last edited.
    _createdAt, _updatedAt,
    summary, liveUrl, cover,
    coverSlides[]{ _type, _key, image, alt, url, poster, "videoFile": file.asset->url },
    challenge, approach,
    galleryHeading, gallerySubheading,
    gallery[]{ image, caption, alt },
    pageBg, accent, textColor, navColor, galleryBg
  },
  "ordered": *[_type == "workProject" && defined(slug.current) && visible != false && comingSoon != true]
    | order(orderRank asc, order asc, id asc){
      title, "slug": slug.current, category, services, year, thumbnail,
      // A project may fill only Cover Slides; its first image stands in.
      "cover": coalesce(cover, coverSlides[_type == "coverImageSlide"][0].image), bgColor,
      pageBg, accent, textColor, navColor
    },
  "imageAssets": ${IMAGE_ASSETS}
}`;
