import { z } from "zod";

export const createScheduleSchema = z.object({
  crewId: z.string(),
  jobId: z.string(),
  date: z.date(),
  startTime: z.date(),
  endTime: z.date().optional(),
  notes: z.string().optional(),
});

export const updateScheduleSchema = z.object({
  id: z.string(),
  crewId: z.string().optional(),
  date: z.date().optional(),
  startTime: z.date().optional(),
  endTime: z.date().optional().nullable(),
  notes: z.string().optional(),
});

export const getScheduleByIdSchema = z.object({
  id: z.string(),
});

export const deleteScheduleSchema = z.object({
  id: z.string(),
});

export const listSchedulesSchema = z.object({
  crewId: z.string().optional(),
  jobId: z.string().optional(),
  fromDate: z.date().optional(),
  toDate: z.date().optional(),
});

export type CreateScheduleInput = z.infer<typeof createScheduleSchema>;
export type UpdateScheduleInput = z.infer<typeof updateScheduleSchema>;
export type ListSchedulesInput = z.infer<typeof listSchedulesSchema>;
