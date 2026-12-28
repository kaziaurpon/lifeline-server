import { z } from "zod";
export const groups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;
export const searchSchema = z.object({
  bloodGroup: z.enum(groups),
  district: z.string().min(1),
  upazila: z.string().min(1),
});

export const requestInputSchema = z.object({
  recipientName: z.string().trim().min(2).max(120),
  district: z.string().trim().min(1).max(100),
  upazila: z.string().trim().min(1).max(100),
  hospital: z.string().trim().min(2).max(200),
  address: z.string().trim().min(3).max(500),
  bloodGroup: z.enum(groups),
  date: z.iso.date(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  message: z.string().trim().min(5).max(3000),
});
