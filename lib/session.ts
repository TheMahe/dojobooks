import { cache } from "react";
import { auth } from "@/auth";

// Navbar and book detail can render in the same request. Auth.js does not
// memoize that server-component lookup, so deduplicate it at the React level.
export const getCachedSession = cache(async () => auth());
