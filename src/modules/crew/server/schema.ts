import { z } from "zod";

export const crewColorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color");

export const createCrewSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  color: crewColorSchema.default("#22c55e"),
});

export const updateCrewSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100).optional(),
  color: crewColorSchema.optional(),
  isActive: z.boolean().optional(),
});

export const createCrewMemberSchema = z.object({
  crewId: z.string(),
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  skills: z.array(z.string()).default([]),
  isLead: z.boolean().default(false),
});

export const updateCrewMemberSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  skills: z.array(z.string()).optional(),
  isLead: z.boolean().optional(),
});

export const getCrewByIdSchema = z.object({
  id: z.string(),
});

export const deleteCrewSchema = z.object({
  id: z.string(),
});

export const deleteCrewMemberSchema = z.object({
  id: z.string(),
});

export type CreateCrewInput = z.infer<typeof createCrewSchema>;
export type UpdateCrewInput = z.infer<typeof updateCrewSchema>;
export type CreateCrewMemberInput = z.infer<typeof createCrewMemberSchema>;
export type UpdateCrewMemberInput = z.infer<typeof updateCrewMemberSchema>;
