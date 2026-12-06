/**
 * Turns a YouTube or Vimeo page link into its embeddable player URL. Returns
 * undefined for anything else, which the cover slider then treats as a direct
 * video file and plays in a <video> element.
 */
export function videoEmbedUrl(input: string): string | undefined {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return undefined;
  }

  const host = url.hostname.replace(/^www\.|^m\./, "");

  if (host === "youtu.be" || host.endsWith("youtube.com") || host === "youtube-nocookie.com") {
    let id: string | null | undefined;
    if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
    else if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const match = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?#]+)/);
      id = match?.[1];
    }
    if (!id || !/^[\w-]{6,}$/.test(id)) return undefined;
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&modestbranding=1`;
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    // vimeo.com/123, vimeo.com/123/abcdef (unlisted hash), player.vimeo.com/video/123
    const match = url.pathname.match(/(?:^|\/)(\d+)(?:\/([\da-f]+))?/);
    if (!match) return undefined;
    const hash = match[2] ?? url.searchParams.get("h");
    return `https://player.vimeo.com/video/${match[1]}?dnt=1${hash ? `&h=${hash}` : ""}`;
  }

  return undefined;
}
