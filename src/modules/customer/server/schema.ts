import { z } from "zod";

export const createCustomerSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  notes: z.string().optional(),
});

export const updateCustomerSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const createPropertySchema = z.object({
  customerId: z.string(),
  name: z.string().min(1, "Property name is required").max(100),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip: z.string().min(1, "ZIP code is required"),
  lat: z.number().optional(),
  lng: z.number().optional(),
  notes: z.string().optional(),
  specialReqs: z.string().optional(),
});

export const updatePropertySchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  notes: z.string().optional(),
  specialReqs: z.string().optional(),
});

export const getCustomerByIdSchema = z.object({
  id: z.string(),
});

export const deleteCustomerSchema = z.object({
  id: z.string(),
});

export const deletePropertySchema = z.object({
  id: z.string(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
