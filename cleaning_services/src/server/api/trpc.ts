import { initTRPC, TRPCError } from "@trpc/server";
import superjson               from "superjson";
import { ZodError }            from "zod";
import { auth }               from "~/server/auth";
import { db }                 from "~/server/db";

export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth();
  return { db, session, ...opts };
};

type Context = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter: ({ shape, error }) => ({
    ...shape,
    data: {
      ...shape.data,
      zodError:
        error.cause instanceof ZodError ? error.cause.flatten() : null,
    },
  }),
});

export const createTRPCRouter    = t.router;
export const createCallerFactory = t.createCallerFactory;

// Public — no sign-in required
export const publicProcedure = t.procedure;

// Protected — must be signed in
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session?.user)
    throw new TRPCError({ code: "UNAUTHORIZED", message: "You must be signed in." });
  return next({ ctx: { ...ctx, session: ctx.session } });
});

// Client only — role must be CLIENT
export const clientProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.session.user.role !== "CLIENT")
    throw new TRPCError({ code: "FORBIDDEN", message: "Only clients can do this." });
  return next({ ctx });
});

// Cleaner only — role must be CLEANER
export const cleanerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.session.user.role !== "CLEANER")
    throw new TRPCError({ code: "FORBIDDEN", message: "Only cleaners can do this." });
  return next({ ctx });
});