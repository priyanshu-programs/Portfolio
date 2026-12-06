import type { ReactNode } from "react";
import QuilCover from "./quil/QuilCover";

/**
 * Animated stand-ins for a project's still thumbnail on the /work grid card,
 * keyed by Sanity slug. Kept apart from ./index.tsx so /work only loads the
 * cover itself, not every custom case-study section.
 *
 * The node fills the card's 16:10 image window, so it should be 16:10 too.
 * A project not listed here shows its Sanity image as before.
 */
const CARD_COVERS: Record<string, ReactNode> = {
  quil: <QuilCover />,
};

export function cardCoverFor(slug?: string): ReactNode | undefined {
  return slug ? CARD_COVERS[slug] : undefined;
}
