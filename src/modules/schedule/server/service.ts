import { db } from "@/server/db";
import { TRPCError } from "@trpc/server";
import { JobStatus } from "@prisma/client";
import type { CreateScheduleInput, UpdateScheduleInput, ListSchedulesInput } from "./schema";

export async function getSchedules(input: ListSchedulesInput, userId: string) {
  return db.schedule.findMany({
    where: {
      crew: { userId },
      crewId: input.crewId,
      jobId: input.jobId,
      date: input.fromDate || input.toDate ? {
        gte: input.fromDate,
        lte: input.toDate,
      } : undefined,
    },
    include: {
      crew: true,
      job: { include: { customer: true, property: true } },
    },
    orderBy: { startTime: "asc" },
  });
}

export async function getScheduleById(id: string, userId: string) {
  const schedule = await db.schedule.findFirst({
    where: { id, crew: { userId } },
    include: {
      crew: { include: { members: true } },
      job: { include: { customer: true, property: true, photos: true } },
    },
  });

  if (!schedule) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Schedule not found" });
  }

  return schedule;
}

export async function createSchedule(input: CreateScheduleInput, userId: string, createdBy: string) {
  // Verify crew belongs to user
  const crew = await db.crew.findFirst({
    where: { id: input.crewId, userId },
  });

  if (!crew) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Crew not found" });
  }

  // Verify job belongs to user
  const job = await db.job.findFirst({
    where: { id: input.jobId, userId },
  });

  if (!job) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
  }

  // Check for scheduling conflicts
  const existingSchedule = await db.schedule.findFirst({
    where: {
      crewId: input.crewId,
      date: input.date,
      OR: [
        {
          startTime: { lte: input.startTime },
          endTime: { gt: input.startTime },
        },
        {
          startTime: { lt: input.endTime || input.startTime },
          endTime: { gte: input.endTime || input.startTime },
        },
      ],
    },
  });

  if (existingSchedule) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "Crew is already scheduled for this time",
    });
  }

  const schedule = await db.schedule.create({
    data: {
      crewId: input.crewId,
      jobId: input.jobId,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      notes: input.notes,
      createdBy,
    },
    include: {
      crew: true,
      job: { include: { customer: true, property: true } },
    },
  });

  // Update job status to scheduled
  await db.job.update({
    where: { id: input.jobId },
    data: { status: JobStatus.SCHEDULED, scheduledDate: input.date, crewId: input.crewId },
  });

  return schedule;
}

export async function updateSchedule(input: UpdateScheduleInput, userId: string) {
  const schedule = await db.schedule.findFirst({
    where: { id: input.id, crew: { userId } },
    include: { job: true },
  });

  if (!schedule) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Schedule not found" });
  }

  return db.schedule.update({
    where: { id: input.id },
    data: {
      crewId: input.crewId,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      notes: input.notes,
    },
    include: {
      crew: true,
      job: { include: { customer: true, property: true } },
    },
  });
}

export async function deleteSchedule(id: string, userId: string) {
  const schedule = await db.schedule.findFirst({
    where: { id, crew: { userId } },
    include: { job: true },
  });

  if (!schedule) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Schedule not found" });
  }

  // If deleting the only schedule for a job, revert status to pending
  const otherSchedules = await db.schedule.count({
    where: { jobId: schedule.jobId, id: { not: id } },
  });

  if (otherSchedules === 0) {
    await db.job.update({
      where: { id: schedule.jobId },
      data: { status: JobStatus.PENDING, crewId: null },
    });
  }

  return db.schedule.delete({ where: { id } });
}

export async function getWeeklySchedule(userId: string, weekStart: Date) {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  return db.schedule.findMany({
    where: {
      crew: { userId },
      date: {
        gte: weekStart,
        lt: weekEnd,
      },
    },
    include: {
      crew: true,
      job: { include: { customer: true, property: true } },
    },
    orderBy: { startTime: "asc" },
  });
}
