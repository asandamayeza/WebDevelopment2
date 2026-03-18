import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { type DefaultSession } from "next-auth";
import Discord from "next-auth/providers/discord";
import Credentials from "next-auth/providers/credentials";
import { db } from "~/server/db";
import { env } from "~/env";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: string } & DefaultSession["user"];
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  pages:   { signIn: "/signin" },
  providers: [
    Discord({
      clientId:     env.AUTH_DISCORD_ID,
      clientSecret: env.AUTH_DISCORD_SECRET,
    }),
    Credentials({
      name: "Email",
      credentials: {
        email:    { label: "Email",    type: "email"    },
        password: { label: "Password", type: "password" },
        name:     { label: "Name",     type: "text"     },
        action:   { label: "Action",   type: "text"     },
      },
      // eslint-disable-next-line @typescript-eslint/require-await
      authorize: async (credentials) => {
        const email    = String(credentials?.email    ?? "");
        const password = String(credentials?.password ?? "");
        const name     = String(credentials?.name     ?? "");
        const action   = String(credentials?.action   ?? "login");

        if (!email || !password) return null;

        /* ── REGISTER ─────────────────────────────────────────────── */
        if (action === "register") {
          const existing = await db.user.findUnique({ where: { email } });
          if (existing) throw new Error("Email already registered.");

          const created = await db.user.create({
            data: { email, name: name || email.split("@")[0]!, password, role: "CLIENT" },
          });
          return { id: created.id, email: created.email!, name: created.name!, role: created.role };
        }

        /* ── LOGIN ────────────────────────────────────────────────── */
        const record = await db.user.findUnique({ where: { email } });
        if (!record)           throw new Error("No account found. Please register.");
        if (!record.password)  throw new Error("This account uses Discord to sign in.");
        if (record.password !== password) throw new Error("Incorrect password.");

        return { id: record.id, email: record.email!, name: record.name!, role: record.role };
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user?.id) {
        token.id   = user.id;
        token.role = (user as { role?: string }).role ?? "CLIENT";
      }
      if (typeof token.id === "string") {
        const u = await db.user.findUnique({ where: { id: token.id }, select: { role: true } });
        if (u) token.role = u.role;
      }
      return token;
    },
    session: ({ session, token }) => ({
      ...session,
      user: {
        ...session.user,
        id:   String(token.id   ?? ""),
        role: String(token.role ?? "CLIENT"),
      },
    }),
  },
});
