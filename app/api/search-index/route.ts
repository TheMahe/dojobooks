import { getAllBooks } from "@/lib/books";
import { buildSearchIndex } from "@/lib/searchIndex";

export async function GET() {
  const index = buildSearchIndex(await getAllBooks());

  return Response.json(index, {
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    },
  });
}
