import { db } from "@/server/db";
import { TRPCError } from "@trpc/server";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
  CreatePropertyInput,
  UpdatePropertyInput,
} from "./schema";

export async function getCustomers(userId: string) {
  return db.customer.findMany({
    where: { userId, isActive: true },
    include: {
      properties: true,
      _count: {
        select: { jobs: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getCustomerById(id: string, userId: string) {
  const customer = await db.customer.findFirst({
    where: { id, userId },
    include: {
      properties: true,
      jobs: {
        take: 10,
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true, status: true, createdAt: true },
      },
    },
  });

  if (!customer) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
  }

  return customer;
}

export async function createCustomer(input: CreateCustomerInput, userId: string) {
  return db.customer.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      notes: input.notes,
      userId,
    },
    include: { properties: true },
  });
}

export async function updateCustomer(input: UpdateCustomerInput, userId: string) {
  const customer = await db.customer.findFirst({
    where: { id: input.id, userId },
  });

  if (!customer) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
  }

  return db.customer.update({
    where: { id: input.id },
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      notes: input.notes,
      isActive: input.isActive,
    },
    include: { properties: true },
  });
}

export async function deleteCustomer(id: string, userId: string) {
  const customer = await db.customer.findFirst({
    where: { id, userId },
    include: { jobs: { where: { status: { in: ["PENDING", "SCHEDULED", "IN_PROGRESS"] } } } },
  });

  if (!customer) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
  }

  if (customer.jobs.length > 0) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "Cannot delete customer with active jobs",
    });
  }

  return db.customer.update({
    where: { id },
    data: { isActive: false },
  });
}

export async function createProperty(input: CreatePropertyInput, userId: string) {
  const customer = await db.customer.findFirst({
    where: { id: input.customerId, userId },
  });

  if (!customer) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found" });
  }

  return db.property.create({
    data: {
      customerId: input.customerId,
      name: input.name,
      address: input.address,
      city: input.city,
      state: input.state,
      zip: input.zip,
      lat: input.lat,
      lng: input.lng,
      notes: input.notes,
      specialReqs: input.specialReqs,
    },
  });
}

export async function updateProperty(input: UpdatePropertyInput, userId: string) {
  const property = await db.property.findFirst({
    where: { id: input.id },
    include: { customer: true },
  });

  if (!property || property.customer.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Property not found" });
  }

  return db.property.update({
    where: { id: input.id },
    data: {
      name: input.name,
      address: input.address,
      city: input.city,
      state: input.state,
      zip: input.zip,
      lat: input.lat,
      lng: input.lng,
      notes: input.notes,
      specialReqs: input.specialReqs,
    },
  });
}

export async function deleteProperty(id: string, userId: string) {
  const property = await db.property.findFirst({
    where: { id },
    include: {
      customer: true,
      jobs: { where: { status: { in: ["PENDING", "SCHEDULED", "IN_PROGRESS"] } } },
    },
  });

  if (!property || property.customer.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Property not found" });
  }

  if (property.jobs.length > 0) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "Cannot delete property with active jobs",
    });
  }

  return db.property.delete({ where: { id } });
}
