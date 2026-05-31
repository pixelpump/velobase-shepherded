import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import * as service from "./service";
import {
  createScheduleSchema,
  updateScheduleSchema,
  getScheduleByIdSchema,
  deleteScheduleSchema,
  listSchedulesSchema,
} from "./schema";

export const scheduleRouter = createTRPCRouter({
  list: protectedProcedure
    .input(listSchedulesSchema.optional())
    .query(async ({ ctx, input }) => {
      return service.getSchedules(input ?? {}, ctx.session.user.id);
    }),

  getWeekly: protectedProcedure
    .input(z.object({ weekStart: z.date() }))
    .query(async ({ ctx, input }) => {
      return service.getWeeklySchedule(ctx.session.user.id, input.weekStart);
    }),

  getById: protectedProcedure
    .input(getScheduleByIdSchema)
    .query(async ({ ctx, input }) => {
      return service.getScheduleById(input.id, ctx.session.user.id);
    }),

  create: protectedProcedure
    .input(createScheduleSchema)
    .mutation(async ({ ctx, input }) => {
      return service.createSchedule(input, ctx.session.user.id, ctx.session.user.id);
    }),

  update: protectedProcedure
    .input(updateScheduleSchema)
    .mutation(async ({ ctx, input }) => {
      return service.updateSchedule(input, ctx.session.user.id);
    }),

  delete: protectedProcedure
    .input(deleteScheduleSchema)
    .mutation(async ({ ctx, input }) => {
      return service.deleteSchedule(input.id, ctx.session.user.id);
    }),
});
