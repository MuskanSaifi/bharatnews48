import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { User } from "@/models";
import { writeAudit } from "@/server/audit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email || "").toLowerCase().trim();
        const password = String(credentials?.password || "");
        if (!email || !password || password.length > 80) return null;
        const limit = rateLimit(`login:${email}`, 8, 10 * 60 * 1000);
        if (!limit.ok) return null;
        await db();
        const user = await User.findOne({ email, deletedAt: null }).select("+passwordHash");
        if (!user || !user.active) return null;
        const match = await bcrypt.compare(password, user.passwordHash);
        if (!match) return null;
        user.lastLoginAt = new Date();
        await user.save();
        await writeAudit({
          userId: String(user._id),
          actor: user.name,
          action: "login",
          entity: "user",
          entityId: String(user._id),
        });
        return { id: String(user._id), email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
});
