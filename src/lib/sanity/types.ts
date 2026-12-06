/**
 * Shape of the site content consumed by the frontend. Every field is optional:
 * components fall back to their original hardcoded value when a field is empty
 * or when Sanity isn't configured. Images are resolved to URL strings on the
 * server (see getSiteContent) so client components just receive plain strings.
 */

export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface SiteSettings {
  name?: string;
  email?: string;
  phone?: string;
  timezone?: string;
  socials?: SocialLink[];
  navLinks?: NavLink[];
  /** Nav ink on the home page and work index, used when `navBlend` is off. */
  navColor?: string;
  /**
   * When true (the default), the nav inverts its backdrop via difference blend
   * rather than using `navColor`. Case studies always set their own colour.
   */
  navBlend?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface HeroContent {
  pillLabel?: string;
  heading?: string;
  paragraph?: string;
  marqueeText?: string;
  loaderText?: string;
  portrait?: string;
}

export interface AboutWorkContent {
  quote?: string;
  subParagraph?: string;
}

export interface AboutParagraph {
  text?: string;
  /**
   * Substrings of `text` rendered in italic script. Matched literally, so they
   * have to reproduce the source casing exactly.
   */
  accents?: string[];
}

/**
 * One framed photo and the blurb set beside it. Kept as a single unit so the
 * image and its caption cannot drift apart in the Studio; positions and sizes
 * stay in the component.
 */
export interface AboutSlot {
  image?: string;
  alt?: string;
  blurb?: AboutParagraph;
}

export interface AchievementItem {
  title?: string;
  description?: string;
  badge?: string;
  image?: string;
  alt?: string;
  hidden?: boolean;
}

/** The /about route. Distinct from `aboutWork`, which is the home page section. */
export interface AboutContent {
  title?: string;
  paragraphs?: AboutParagraph[];
  /** Ordered photo slots; the layout renders at most three. */
  slots?: AboutSlot[];
  achievements?: AchievementItem[];
  socials?: SocialLink[];
  /** Falls back to `settings.email`. */
  email?: string;
  seoTitle?: string;
  seoDescription?: string;
}

/** The /contact route. */
export interface ContactContent {
  heading?: string;
  successHeading?: string;
  successBody?: string;
  submitLabel?: string;
  submitPendingLabel?: string;
  profileImage?: string;
  /** Toggles the animated Bloom Field mesh-gradient backdrop. Defaults to off. */
  showBackgroundGradient?: boolean;
  socials?: SocialLink[];
  /** Falls back to `settings.email`. */
  email?: string;
  /** Falls back to `settings.phone`. */
  phone?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface ServiceCardContent {
  title?: string;
  copy?: string;
  iconKey?: string;
}

export interface ServicesContent {
  heading?: string;
  ornament?: string;
  landscape?: string;
  cards?: ServiceCardContent[];
}

export interface CtaContent {
  headline?: string;
  revealHeadline?: string;
  linkText?: string;
  /** Ordered list of collage images; positions/sizes stay in the component. */
  collage?: string[];
  handLeft?: string;
  handRight?: string;
  twoHands?: string;
}

/** One home-page testimonial card. `photo` is a resolved CDN URL. */
export interface TestimonialItem {
  key: string;
  name: string;
  role?: string;
  company?: string;
  quote: string;
  photo: string;
  /** Uploaded video file URL; when set, the card's "Watch video" plays it. */
  video?: string;
}

export interface FloatingMenuContent {
  tags?: string[];
  image?: string;
}

export interface Tag {
  _id?: string;
  title?: string;
  slug?: string;
}

export interface WorkProject {
  /** Sanity document id — the only field guaranteed unique. Use it as the React key. */
  _id?: string;
  /** Editor-entered display number ("01"). Shown in the UI; duplicates are possible. */
  id?: string;
  title?: string;
  /** Route key: links to /work/<slug>. Rows without one aren't clickable. */
  slug?: string;
  category?: string;
  services?: string;
  year?: string;
  /** Dereferenced tag documents; drives the filter pills. */
  tags?: Tag[];
  thumbnail?: string;
  /** Hex placeholder behind the thumbnail in grid view and on the next-project card. */
  bgColor?: string;
  /** Hover-card image. Falls back to `thumbnail` when unset. */
  hoverImage?: string;
  /** Hover-card colour, projected from the colour picker's hex. Falls back to `bgColor`. */
  hoverBg?: string;
  /**
   * Work that is underway but not openable: the card keeps its place in the
   * grid, wears the COMING SOON tape and stops being a link. Unlike `visible`
   * and `pinnedHome` — which never leave GROQ — this one is read by components.
   */
  comingSoon?: boolean;
  /** Text repeated along the tape; empty falls back to "COMING SOON". */
  comingSoonLabel?: string;
  /**
   * The coming-soon note's contents. It is drawn as an admission ticket, and
   * each of these is one line of it — all optional, because the note drops any
   * block left empty rather than reserving space for it.
   */
  /** Small caps lines across the top. At most two. */
  noteHeader?: string[];
  /** The large script line; falls back to `comingSoonLabel`, then "Coming soon". */
  noteTitle?: string;
  /** The red stamped line, e.g. "MAY 11 2024". Free text, not a real date. */
  noteDate?: string;
  /** Which hours on the clock strip are ringed, 1–12. At most two. */
  noteHours?: number[];
  /** Which row those ringed hours sit on. Defaults to "pm". */
  noteMeridiem?: "am" | "pm";
}

/**
 * One slide in the case-study cover box. Videos come either as an uploaded
 * file (`src`) or as a link: `embed` for YouTube/Vimeo, `src` for a direct
 * video file URL.
 */
export type CoverSlide =
  | { kind: "image"; key: string; image: string; alt?: string }
  | {
      kind: "video";
      key: string;
      /** Plays in a <video> element: an uploaded file or a direct .mp4 link. */
      src?: string;
      /** Player URL for a YouTube or Vimeo link. */
      embed?: string;
      poster?: string;
      alt?: string;
    };

export interface GalleryItem {
  image?: string;
  caption?: string;
  /**
   * Alt text, separate from `caption` on purpose.
   *
   * A caption is editorial and often absent; alt describes what the screen
   * shows and is what Google Images, screen readers and AI crawlers read. While
   * the gallery derived alt from caption alone, every uncaptioned slide shipped
   * `alt=""` — which claims the image is decorative. On a case study, where the
   * screens *are* the content, that is the wrong claim.
   */
  alt?: string;
}

/** Minimal shape needed for the next-project link at the foot of a case study. */
export interface ProjectRef {
  title?: string;
  slug?: string;
  category?: string;
  /** Service line shown on the reveal panel; falls back to `category`. */
  services?: string;
  year?: string;
  thumbnail?: string;
  /**
   * The project's own hero cover, at hero resolution. The foot-of-page peek
   * mirrors the destination page's top composition, so it shows the same image
   * that page will show — not the smaller card thumbnail.
   */
  cover?: string;
  bgColor?: string;
  /**
   * The project's own page background and accent. Unlike `bgColor` (which
   * frames the card thumbnail), these are the colours the page will actually
   * wear — the foot-of-page overscroll blends the current page toward them.
   */
  pageBg?: string;
  accent?: string;
  /** Explicit ink override; empty derives from `pageBg`. */
  textColor?: string;
  /** Explicit nav ink override; empty follows the resolved text colour. */
  navColor?: string;
}

/**
 * A single case study. Fetched per-route (not via siteContentQuery) so project
 * bodies don't ride along on every page render.
 */
export interface CaseStudyContent {
  /** Image URL → blurred preview, for images on this page. See createImageResolver. */
  blur?: Record<string, string>;
  title?: string;
  slug?: string;
  category?: string;
  services?: string;
  year?: string;
  /** Sanity's document timestamps (ISO 8601), used for JSON-LD recency signals. */
  createdAt?: string;
  updatedAt?: string;
  summary?: string;
  liveUrl?: string;
  cover?: string;
  /** Slides for the cover box; when non-empty they replace `cover` there. */
  coverSlides?: CoverSlide[];
  challenge?: string[];
  approach?: string[];
  galleryHeading?: string;
  gallerySubheading?: string;
  gallery?: GalleryItem[];
  /** Editor-chosen page background hex; empty falls back to the cream. */
  pageBg?: string;
  /** Editor-chosen accent hex; empty is derived from the text colour. */
  accent?: string;
  /**
   * Editor-chosen ink hex. Empty derives it from `pageBg` by luminance, which
   * is the right answer for most backgrounds but not all — this is the escape
   * hatch. Hairlines and muted copy follow whichever wins.
   */
  textColor?: string;
  /** Editor-chosen nav ink hex; empty follows the resolved text colour. */
  navColor?: string;
  /** Editor-chosen hex for just the gallery section; empty matches `pageBg`. */
  galleryBg?: string;
  /** The following project in `order`, wrapping to the first. */
  next?: ProjectRef;
}

export interface SiteContent {
  /** Image URL → blurred preview, for every site-wide image. See createImageResolver. */
  blur?: Record<string, string>;
  settings?: SiteSettings;
  hero?: HeroContent;
  aboutWork?: AboutWorkContent;
  about?: AboutContent;
  contact?: ContactContent;
  services?: ServicesContent;
  cta?: CtaContent;
  /** Visible testimonials, in Studio order. Empty or missing hides the section. */
  testimonials?: TestimonialItem[];
  floatingMenu?: FloatingMenuContent;
  workProjects?: WorkProject[];
  /** Every visible project pinned for the home page's Recent Work section. */
  homeWork?: WorkProject[];
  tags?: Tag[];
}
