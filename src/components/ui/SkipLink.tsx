"use client";

/**
 * Keyboard "skip to content" link, invisible until focused.
 *
 * Every page renders its nav inside <main>, so jumping to <main> would skip
 * nothing. This focuses the page heading instead; the next Tab then continues
 * from the content. The href is the no-JS fallback.
 */
export default function SkipLink() {
  return (
    <a
      href="#scroll-root"
      onClick={(event) => {
        const target = document.querySelector<HTMLElement>("main h1, main");
        if (!target) return;
        event.preventDefault();
        target.setAttribute("tabindex", "-1");
        target.focus();
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
    >
      Skip to content
    </a>
  );
}
