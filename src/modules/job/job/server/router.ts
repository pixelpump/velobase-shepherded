import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import * as service from "./service";
import {
  createJobSchema,
  updateJobSchema,
  getJobByIdSchema,
  deleteJobSchema,
  listJobsSchema,
} from "./schema";

export const jobRouter = createTRPCRouter({
  list: protectedProcedure
    .input(listJobsSchema.optional())
    .query(async ({ ctx, input }) => {
      return service.getJobs(input ?? {}, ctx.session.user.id);
    }),

  getById: protectedProcedure
    .input(getJobByIdSchema)
    .query(async ({ ctx, input }) => {
      return service.getJobById(input.id, ctx.session.user.id);
    }),

  create: protectedProcedure
    .input(createJobSchema)
    .mutation(async ({ ctx, input }) => {
      return service.createJob(input, ctx.session.user.id);
    }),

  update: protectedProcedure
    .input(updateJobSchema)
    .mutation(async ({ ctx, input }) => {
      return service.updateJob(input, ctx.session.user.id);
    }),

  delete: protectedProcedure
    .input(deleteJobSchema)
    .mutation(async ({ ctx, input }) => {
      return service.deleteJob(input.id, ctx.session.user.id);
    }),
});
