import { z }           from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const messageRouter = createTRPCRouter({

  // GET all messages in a thread between two users
  getThread: protectedProcedure
    .input(z.object({ otherUserId: z.string() }))
    .query(async ({ ctx, input }) => {
      const messages = await ctx.db.message.findMany({
        where: {
          OR: [
            { senderId: ctx.session.user.id, receiverId: input.otherUserId },
            { senderId: input.otherUserId,   receiverId: ctx.session.user.id },
          ],
        },
        include: {
          sender:   { select: { id: true, name: true, image: true } },
          receiver: { select: { id: true, name: true, image: true } },
        },
        orderBy: { createdAt: "asc" },
      });

      // Mark all received messages in this thread as read
      await ctx.db.message.updateMany({
        where: {
          senderId:   input.otherUserId,
          receiverId: ctx.session.user.id,
          read:       false,
        },
        data: { read: true },
      });

      return messages;
    }),

  // GET inbox — all conversations the user is part of
  getInbox: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.message.findMany({
      where: {
        OR: [
          { senderId:   ctx.session.user.id },
          { receiverId: ctx.session.user.id },
        ],
      },
      include: {
        sender:   { select: { id: true, name: true, image: true } },
        receiver: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }),

  // POST send a message
  send: protectedProcedure
    .input(
      z.object({
        receiverId: z.string(),
        content:    z.string().min(1).max(1000),
        jobId:      z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return ctx.db.message.create({
        data: {
          content:    input.content,
          senderId:   ctx.session.user.id,
          receiverId: input.receiverId,
          jobId:      input.jobId ?? null,
        },
        include: {
          sender:   { select: { id: true, name: true, image: true } },
          receiver: { select: { id: true, name: true, image: true } },
        },
      });
    }),
});