import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import type { UserDoc } from "@/types";
import { getContainer, CONTAINERS } from "@/lib/cosmos";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user, account, profile }) {
      // Only process Google sign-ins
      if (account?.provider !== "google") return true;

      const googleSub = profile?.sub as string | undefined;
      if (!googleSub || !user.email) return false;

      try {
        const container = getContainer(CONTAINERS.USERS);
        const { resource: existing } = await container
          .item(googleSub, user.email)
          .read<UserDoc>();

        if (!existing) {
          // First login — create user document
          const newUser: UserDoc = {
            id: googleSub,
            email: user.email,
            name: user.name ?? "",
            image: user.image ?? "",
            pledgeTaken: false,
            pledgeDate: null,
            createdAt: new Date().toISOString(),
          };
          await container.items.create(newUser);
        }
      } catch {
        // Don't block login if Cosmos is unavailable during dev
        console.error("[Auth] Failed to upsert user in Cosmos DB");
      }

      return true;
    },

    async jwt({ token, account, profile }) {
      if (account?.provider === "google" && profile?.sub) {
        token.sub = profile.sub as string;
      }
      return token;
    },

    async session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});

// Extend the Session type to include user.id
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}
