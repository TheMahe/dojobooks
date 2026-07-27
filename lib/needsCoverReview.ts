// Books in the dataset for which no real cover image could be sourced
// (Forward Chess, Open Library, publisher, or a verified retailer CDN). These are
// hidden from the library and homepage until a real cover is added. To fix one,
// add a cover URL to MANUAL_COVERS in scripts/fetch-covers.ts (or an FC_OVERRIDE
// slug), re-run the script, and re-seed.

export type NeedsCoverReview = { title: string; author: string; reason: string };

// All current books have a real cover — nothing pending review.
export const needsCoverReview: NeedsCoverReview[] = [];
