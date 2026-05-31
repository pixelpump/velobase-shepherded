import { db } from "@/server/db";
import { TRPCError } from "@trpc/server";
import type {
  CreateCrewInput,
  UpdateCrewInput,
  CreateCrewMemberInput,
  UpdateCrewMemberInput,
} from "./schema";

export async function getCrews(userId: string) {
  return db.crew.findMany({
    where: { userId, isActive: true },
    include: {
      members: true,
      _count: {
        select: { jobs: true, schedules: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getCrewById(id: string, userId: string) {
  const crew = await db.crew.findFirst({
    where: { id, userId },
    include: {
      members: true,
      jobs: {
        where: { status: { in: ["PENDING", "SCHEDULED", "IN_PROGRESS"] } },
        select: { id: true, title: true, status: true },
      },
    },
  });

  if (!crew) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Crew not found" });
  }

  return crew;
}

export async function createCrew(input: CreateCrewInput, userId: string) {
  return db.crew.create({
    data: {
      name: input.name,
      color: input.color,
      userId,
    },
    include: { members: true },
  });
}

export async function updateCrew(input: UpdateCrewInput, userId: string) {
  const crew = await db.crew.findFirst({
    where: { id: input.id, userId },
  });

  if (!crew) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Crew not found" });
  }

  return db.crew.update({
    where: { id: input.id },
    data: {
      name: input.name,
      color: input.color,
      isActive: input.isActive,
    },
    include: { members: true },
  });
}

export async function deleteCrew(id: string, userId: string) {
  const crew = await db.crew.findFirst({
    where: { id, userId },
    include: { jobs: { where: { status: { in: ["SCHEDULED", "IN_PROGRESS"] } } } },
  });

  if (!crew) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Crew not found" });
  }

  if (crew.jobs.length > 0) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "Cannot delete crew with active jobs",
    });
  }

  return db.crew.update({
    where: { id },
    data: { isActive: false },
  });
}

export async function createCrewMember(input: CreateCrewMemberInput, userId: string) {
  const crew = await db.crew.findFirst({
    where: { id: input.crewId, userId },
  });

  if (!crew) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Crew not found" });
  }

  return db.crewMember.create({
    data: {
      crewId: input.crewId,
      name: input.name,
      email: input.email,
      phone: input.phone,
      skills: input.skills,
      isLead: input.isLead,
    },
  });
}

export async function updateCrewMember(input: UpdateCrewMemberInput, userId: string) {
  const member = await db.crewMember.findFirst({
    where: { id: input.id },
    include: { crew: true },
  });

  if (!member || member.crew.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Crew member not found" });
  }

  return db.crewMember.update({
    where: { id: input.id },
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      skills: input.skills,
      isLead: input.isLead,
    },
  });
}

export async function deleteCrewMember(id: string, userId: string) {
  const member = await db.crewMember.findFirst({
    where: { id },
    include: { crew: true },
  });

  if (!member || member.crew.userId !== userId) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Crew member not found" });
  }

  return db.crewMember.delete({ where: { id } });
}
