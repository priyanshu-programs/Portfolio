/**
 * Google Calendar appointment schedule, embedded as a plain iframe. Each booking
 * gets a Google Meet link when the schedule's conferencing option is set to
 * Meet — that is configured in Google Calendar, not here.
 *
 * Appointment schedules take no name/email prefill, so the visitor types both
 * again on Google's side.
 */

/** Google serves two kinds of share link, and only the long one can be framed. */
function parseBookingUrl(value: string | undefined) {
  if (!value) return null;

  try {
    const url = new URL(value);
    const embeddable =
      url.hostname === "calendar.google.com" &&
      url.pathname.includes("/appointments/");
    // gv=true selects the embeddable layout, as in Google's own embed snippet.
    if (embeddable) url.searchParams.set("gv", "true");
    return { href: url.toString(), embeddable };
  } catch {
    // A malformed env value shouldn't take the page down.
    return null;
  }
}

export default function BookingEmbed() {
  const booking = parseBookingUrl(process.env.NEXT_PUBLIC_GOOGLE_BOOKING_URL);

  if (!booking) return null;

  // A short calendar.app.google link would render as a broken frame, so offer it
  // as a link instead.
  if (!booking.embeddable) {
    return (
      <a
        href={booking.href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 inline-block text-ink underline underline-offset-4"
      >
        Book a Google Meet call
      </a>
    );
  }

  return (
    // data-lenis-prevent stops Lenis from stealing the wheel events that belong
    // to the scheduler's own scroll area (see globals.css).
    // The height is fixed so the box lays out at final size on the first frame:
    // the success state swaps in while the page is holding a scroll pin (see
    // ContactStage), and a later layout shift would land outside its protection.
    // It is tall because the iframe is cross-origin, so any scrollbar inside it
    // can't be hidden by the site's styles.
    <div
      data-lenis-prevent
      className="mt-10 w-full overflow-hidden rounded-2xl border border-divider/60 bg-white"
      style={{ height: "clamp(820px, 86vh, 1040px)" }}
    >
      <iframe
        src={booking.href}
        title="Book a Google Meet call"
        // Eager, not lazy: the success block often mounts below the fold, and
        // lazy would park the visitor in front of an empty bordered rectangle.
        loading="eager"
        className="h-full w-full border-0"
      />
    </div>
  );
}
