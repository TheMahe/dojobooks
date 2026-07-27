# DojoBooks docs

Every file in this directory is **generated**. Do not edit them by hand — change the
source data and regenerate:

```bash
npx tsx scripts/generate-reports.ts
```

All four are derived from the same static data the database seed uses
(`prisma/booksData.ts`, `prisma/programBooksData.ts`, `prisma/programAssignments.ts`,
`prisma/bookmeta.json`, `prisma/videometa.json`, `prisma/coveraudit.json`), so they
always describe the catalog as it will be seeded.

| File | What it tracks |
| --- | --- |
| [`all-books.md`](all-books.md) | Every book in the catalog with its program / video / affiliate status, plus a ready-made Amazon search link for sourcing missing links. |
| [`affiliate-links-needed.md`](affiliate-links-needed.md) | Only the books with no verified affiliate link. Rows flag videos whose description held several Amazon links, so the right one must be picked by hand. |
| [`metadata-needed.md`](metadata-needed.md) | Per-book metadata gaps (publisher, cover, author image, affiliate link) plus cover-quality findings from `scripts/audit-covers.ts` and the list of authors with no licensed portrait. |
| [`program-books-needed-review.md`](program-books-needed-review.md) | Program-list items needing a human check — unverified edition/material type, missing cover, or missing affiliate link. |

The cover-quality section of `metadata-needed.md` reads `prisma/coveraudit.json`, so
re-run `npx tsx scripts/audit-covers.ts` before regenerating if covers changed.

**Never invent affiliate links, covers, or author photos** to close a gap in these
reports. A gap left open is correct; a fabricated link is not. The rules for each are in
[`../DOJOBOOKS_HANDOFF.md`](../DOJOBOOKS_HANDOFF.md) §7 (affiliate) and §10 (images).
