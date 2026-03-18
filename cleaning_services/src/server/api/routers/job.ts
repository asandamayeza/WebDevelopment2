import { z }         from "zod";
import { TRPCError } from "@trpc/server";
import {
  createTRPCRouter,
  publicProcedure,
  protectedProcedure,
  clientProcedure,
  cleanerProcedure,
} from "~/server/api/trpc";

// Zod enums replace Prisma enums — not supported with MongoDB provider
const CategoryEnum  = z.enum(["RESIDENTIAL", "COMMERCIAL", "DEEP_CLEAN", "MOVE_OUT"]);
const FrequencyEnum = z.enum(["ONCE_OFF", "WEEKLY", "BI_WEEKLY", "MONTHLY"]);
const StatusEnum    = z.enum(["OPEN", "IN_PROGRESS", "COMPLETED"]);

export const jobRouter = createTRPCRouter({

  // GET all jobs — public, supports search and filter
  getAll: publicProcedure
    .input(
      z.object({
        search:    z.string().optional(),
        category:  CategoryEnum.optional(),
        status:    StatusEnum.optional(),
        maxBudget: z.number().optional(),
      }).optional()
    )
    .query(async ({ ctx, input }) => {
      return ctx.db.job.findMany({
        where: {
          ...(input?.category  && { category: input.category }),
          ...(input?.status    && { status:   input.status }),
          ...(input?.maxBudget && { budget:   { lte: input.maxBudget } }),
          ...(input?.search && {
            OR: [
              { title:       { contains: input.search, mode: "insensitive" } },
              { location:    { contains: input.search, mode: "insensitive" } },
              { description: { contains: input.search, mode: "insensitive" } },
            ],
          }),
        },
        include: {
          postedBy: { select: { id: true, name: true, image: true, location: true } },
        },
        orderBy: { createdAt: "desc" },
      });
    }),

  // GET single job by id — public
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const job = await ctx.db.job.findUnique({
        where:   { id: input.id },
        include: {
          postedBy: { select: { id: true, name: true, image: true, location: true } },
        },
      });
      if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });
      return job;
    }),

  // POST create a job — clients only
  create: clientProcedure
    .input(
      z.object({
        title:       z.string().min(5).max(120),
        description: z.string().min(10),
        location:    z.string().min(2),
        category:    CategoryEnum,
        budget:      z.number().positive(),
        frequency:   FrequencyEnum.optional().default("ONCE_OFF"),
        dateNeeded:  z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.job.create({
        data: {
          ...input,
          postedById:   ctx.session.user.id,
          applicantIds: [],
        },
      });
    }),

  // POST apply to a job — cleaners only
  // Uses MongoDB array push operator
  applyToJob: cleanerProcedure
    .input(z.object({ jobId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const job = await ctx.db.job.findUnique({ where: { id: input.jobId } });
      if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });
      if (job.applicantIds.includes(ctx.session.user.id))
        throw new TRPCError({ code: "BAD_REQUEST", message: "You have already applied." });

      return ctx.db.job.update({
        where: { id: input.jobId },
        data:  { applicantIds: { push: ctx.session.user.id } },
      });
    }),

  // PATCH update job status — poster only
  updateStatus: protectedProcedure
    .input(z.object({ id: z.string(), status: StatusEnum }))
    .mutation(async ({ ctx, input }) => {
      const job = await ctx.db.job.findUnique({ where: { id: input.id } });
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.postedById !== ctx.session.user.id)
        throw new TRPCError({ code: "FORBIDDEN", message: "You can only update your own jobs." });

      return ctx.db.job.update({
        where: { id: input.id },
        data:  { status: input.status },
      });
    }),

  // DELETE a job — poster only
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const job = await ctx.db.job.findUnique({ where: { id: input.id } });
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.postedById !== ctx.session.user.id)
        throw new TRPCError({ code: "FORBIDDEN", message: "You can only delete your own jobs." });

      return ctx.db.job.delete({ where: { id: input.id } });
    }),
});