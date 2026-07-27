import { NavbarClient } from "./NavbarClient";
import { getCachedSession } from "@/lib/session";

export async function Navbar() {
  const session = await getCachedSession();
  const user = session?.user
    ? { name: session.user.name, image: session.user.image }
    : null;

  return <NavbarClient user={user} />;
}
