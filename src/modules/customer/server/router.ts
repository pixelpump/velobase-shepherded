import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import * as service from "./service";
import {
  createCustomerSchema,
  updateCustomerSchema,
  createPropertySchema,
  updatePropertySchema,
  getCustomerByIdSchema,
  deleteCustomerSchema,
  deletePropertySchema,
} from "./schema";

export const customerRouter = createTRPCRouter({
  list: protectedProcedure.query(async ({ ctx }) => {
    return service.getCustomers(ctx.session.user.id);
  }),

  getById: protectedProcedure
    .input(getCustomerByIdSchema)
    .query(async ({ ctx, input }) => {
      return service.getCustomerById(input.id, ctx.session.user.id);
    }),

  create: protectedProcedure
    .input(createCustomerSchema)
    .mutation(async ({ ctx, input }) => {
      return service.createCustomer(input, ctx.session.user.id);
    }),

  update: protectedProcedure
    .input(updateCustomerSchema)
    .mutation(async ({ ctx, input }) => {
      return service.updateCustomer(input, ctx.session.user.id);
    }),

  delete: protectedProcedure
    .input(deleteCustomerSchema)
    .mutation(async ({ ctx, input }) => {
      return service.deleteCustomer(input.id, ctx.session.user.id);
    }),

  createProperty: protectedProcedure
    .input(createPropertySchema)
    .mutation(async ({ ctx, input }) => {
      return service.createProperty(input, ctx.session.user.id);
    }),

  updateProperty: protectedProcedure
    .input(updatePropertySchema)
    .mutation(async ({ ctx, input }) => {
      return service.updateProperty(input, ctx.session.user.id);
    }),

  deleteProperty: protectedProcedure
    .input(deletePropertySchema)
    .mutation(async ({ ctx, input }) => {
      return service.deleteProperty(input.id, ctx.session.user.id);
    }),
});
