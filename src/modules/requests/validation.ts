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
