import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import * as service from "./service";
import {
  createCrewSchema,
  updateCrewSchema,
  createCrewMemberSchema,
  updateCrewMemberSchema,
  getCrewByIdSchema,
  deleteCrewSchema,
  deleteCrewMemberSchema,
} from "./schema";

export const crewRouter = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx }) => {
    return service.getCrews(ctx.session.user.id);
  }),

  getById: protectedProcedure
    .input(getCrewByIdSchema)
    .query(async ({ ctx, input }) => {
      return service.getCrewById(input.id, ctx.session.user.id);
    }),

  create: protectedProcedure
    .input(createCrewSchema)
    .mutation(async ({ ctx, input }) => {
      return service.createCrew(input, ctx.session.user.id);
    }),

  update: protectedProcedure
    .input(updateCrewSchema)
    .mutation(async ({ ctx, input }) => {
      return service.updateCrew(input, ctx.session.user.id);
    }),

  delete: protectedProcedure
    .input(deleteCrewSchema)
    .mutation(async ({ ctx, input }) => {
      return service.deleteCrew(input.id, ctx.session.user.id);
    }),

  createMember: protectedProcedure
    .input(createCrewMemberSchema)
    .mutation(async ({ ctx, input }) => {
      return service.createCrewMember(input, ctx.session.user.id);
    }),

  updateMember: protectedProcedure
    .input(updateCrewMemberSchema)
    .mutation(async ({ ctx, input }) => {
      return service.updateCrewMember(input, ctx.session.user.id);
    }),

  deleteMember: protectedProcedure
    .input(deleteCrewMemberSchema)
    .mutation(async ({ ctx, input }) => {
      return service.deleteCrewMember(input.id, ctx.session.user.id);
    }),
});
