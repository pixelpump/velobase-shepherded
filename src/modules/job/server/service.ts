import { db } from "@/server/db";
import { TRPCError } from "@trpc/server";
import type { JobStatus } from "@prisma/client";
import type { CreateJobInput, UpdateJobInput, ListJobsInput } from "./schema";

export async function getJobs(input: ListJobsInput, userId: string) {
  return db.job.findMany({
    where: {
      userId,
      status: input.status,
      crewId: input.crewId,
      customerId: input.customerId,
      scheduledDate: input.fromDate || input.toDate ? {
        gte: input.fromDate,
        lte: input.toDate,
      } : undefined,
    },
    include: {
      customer: true,
      property: true,
      crew: true,
      _count: { select: { photos: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getJobById(id: string, userId: string) {
  const job = await db.job.findFirst({
    where: { id, userId },
    include: {
      customer: true,
      property: true,
      crew: { include: { members: true } },
      photos: true,
      quotes: true,
      invoices: true,
    },
  });

  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  return job;
}

export async function createJob(input: CreateJobInput, userId: string) {
  // Verify customer and property belong to user
  const property = await db.property.findFirst({
    where: { id: input.propertyId },
    include: { customer: true },
  });

  if (!property || property.customer.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Property not found" });
  }

  if (property.customerId !== input.customerId) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Property does not belong to customer" });
  }

  // Verify crew if provided
  if (input.crewId) {
    const crew = await db.crew.findFirst({
      where: { id: input.crewId, userId },
    });
    if (!crew) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Crew not found" });
    }
  }

  return db.job.create({
    data: {
      userId,
      customerId: input.customerId,
      propertyId: input.propertyId,
      crewId: input.crewId,
      title: input.title,
      description: input.description,
      estimatedHours: input.estimatedHours,
      scheduledDate: input.scheduledDate,
      status: input.crewId && input.scheduledDate ? JobStatus.SCHEDULED : JobStatus.PENDING,
    },
    include: {
      customer: true,
      property: true,
      crew: true,
    },
  });
}

export async function updateJob(input: UpdateJobInput, userId: string) {
  const job = await db.job.findFirst({
    where: { id: input.id, userId },
  });

  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  // Auto-update status based on crew assignment and scheduling
  let status = input.status;
  if (!status) {
    if (input.crewId === null) {
      status = JobStatus.PENDING;
    } else if (input.crewId && (input.scheduledDate || job.scheduledDate)) {
      status = JobStatus.SCHEDULED;
    }
  }

  return db.job.update({
    where: { id: input.id },
    data: {
      title: input.title,
      description: input.description,
      status,
      crewId: input.crewId,
      scheduledDate: input.scheduledDate,
      startTime: input.startTime,
      endTime: input.endTime,
      estimatedHours: input.estimatedHours,
      actualHours: input.actualHours,
    },
    include: {
      customer: true,
      property: true,
      crew: true,
    },
  });
}

export async function deleteJob(id: string, userId: string) {
  const job = await db.job.findFirst({
    where: { id, userId },
  });

  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  if (job.status === JobStatus.IN_PROGRESS) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "Cannot delete job that is in progress",
    });
  }

  return db.job.delete({ where: { id } });
}
