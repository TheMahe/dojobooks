import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // The generated Prisma client (custom output) is structurally compatible with
  // the adapter; cast to the exact type the adapter expects.
  adapter: PrismaAdapter(prisma as unknown as Parameters<typeof PrismaAdapter>[0]),
  providers: [Discord],
  // Database sessions (Session rows) via the Prisma adapter.
  session: { strategy: "database" },
  trustHost: true,
  callbacks: {
    // Expose the user id on the session (database strategy passes the DB user).
    session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
});
