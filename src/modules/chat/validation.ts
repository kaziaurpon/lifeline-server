import { z } from "zod";
export const guideSchema = z.object({
  message: z.string().trim().min(1).max(1000),
});
