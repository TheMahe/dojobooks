// The ChessDojo "Book Reviews" playlist videos that are NOT a review of one
// specific book — roundups, method discussions, interviews, and vlogs. They are
// displayed in the "More from the playlist" section on /videos so every
// available playlist video is visible on the site.
//
// Status (2026-07-11): the playlist lists 68 videos; 9 are private/unavailable
// on YouTube (hidden by YouTube itself), so 59 are watchable. 51 are attached
// to books; these are the remaining 8.
//
// If one of these later becomes attachable to a single book, add the book to
// prisma/booksData.ts with the video and remove it here.

export type PlaylistExtraVideo = {
  title: string;
  url: string;
  thumbnailUrl: string;
  /** What kind of video this is — shown as the card's descriptor. */
  note: string;
  /** Slug of a closely related book already in the library, if any. */
  relatedSlug?: string;
  relatedTitle?: string;
};

const yt = (
  id: string,
  title: string,
  note: string,
  related?: { slug: string; title: string }
): PlaylistExtraVideo => ({
  title,
  url: `https://www.youtube.com/watch?v=${id}`,
  thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  note,
  relatedSlug: related?.slug,
  relatedTitle: related?.title,
});

export const playlistExtraVideos: PlaylistExtraVideo[] = [
  yt(
    "SNSN_Kr8aW4",
    "The Best Chess Books Ever Written | Dojo Talks ft. Ben Johnson",
    "Roundup — the Dojo ranks the best chess books of all time."
  ),
  yt(
    "drcDNIKIYv4",
    "Every Endgame Book You Need to Master Chess",
    "Roundup — the Dojo's endgame-book ladder, from first book to Dvoretsky."
  ),
  yt(
    "Gq3zlhgiXP8",
    "The Aagaard Puzzle Method",
    "Method — deep tactical work on hard, human positions away from the engine."
  ),
  yt(
    "XArnAVy36xw",
    "Deep Work in Chess",
    "Discussion — applying Cal Newport's Deep Work to chess training."
  ),
  yt(
    "obKJM5ru7us",
    "Kostya Shows His Favorite Chess Books & Stream Setup",
    "Tour — IM Kostya Kavutskiy's bookshelf and study recommendations."
  ),
  yt(
    "AEm8unB18EI",
    "John Donaldson discusses his new book on Fischer",
    "Interview — IM John Donaldson on writing his Fischer biography.",
    { slug: "bobby-fischer-and-his-world", title: "Bobby Fischer and His World" }
  ),
  yt(
    "z0r04qwD54g",
    "My Woodpecker Experience | Dojo Book Reviews",
    "Training diary — Kostya's results after a full Woodpecker cycle.",
    { slug: "the-woodpecker-method", title: "The Woodpecker Method" }
  ),
  yt(
    "DmpSfjxCsNE",
    "Dojo Book Club: Technical Decision Making | Week 1",
    "Book club — Jesse & Kostya open Gelfand's Technical Decision Making.",
    {
      slug: "technical-decision-making-in-chess",
      title: "Technical Decision Making in Chess",
    }
  ),
];

/** Playlist entries YouTube reports as unavailable (private or deleted). */
export const UNAVAILABLE_PLAYLIST_VIDEO_COUNT = 9;
