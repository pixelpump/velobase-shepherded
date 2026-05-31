import { z } from "zod";

export const JobStatus = {
  PENDING: "PENDING",
  SCHEDULED: "SCHEDULED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
} as const;

export const createJobSchema = z.object({
  customerId: z.string(),
  propertyId: z.string(),
  crewId: z.string().optional(),
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().optional(),
  estimatedHours: z.number().positive().optional(),
  scheduledDate: z.date().optional(),
});

export const updateJobSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  status: z.enum(["PENDING", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  crewId: z.string().optional().nullable(),
  scheduledDate: z.date().optional().nullable(),
  startTime: z.date().optional().nullable(),
  endTime: z.date().optional().nullable(),
  estimatedHours: z.number().positive().optional().nullable(),
  actualHours: z.number().positive().optional().nullable(),
});

export const getJobByIdSchema = z.object({
  id: z.string(),
});

export const deleteJobSchema = z.object({
  id: z.string(),
});

export const listJobsSchema = z.object({
  status: z.enum(["PENDING", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  crewId: z.string().optional(),
  customerId: z.string().optional(),
  fromDate: z.date().optional(),
  toDate: z.date().optional(),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type ListJobsInput = z.infer<typeof listJobsSchema>;
