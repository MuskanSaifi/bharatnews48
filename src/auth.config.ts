import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/permissions";

export const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      if (path.startsWith("/admin/login")) return true;
      if (!path.startsWith("/admin")) return true;
      const role = auth?.user?.role;
      return !!role && role !== "user";
    },
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: Role }).role;
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as Role;
        session.user.id = (token.id as string) || token.sub || "";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
