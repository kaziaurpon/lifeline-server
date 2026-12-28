import type { Request, Response } from "express";
import { guideSchema } from "./validation.js";
import { answerGuide, GuideUnavailable } from "./service.js";
export async function chat(req: Request, res: Response) {
  const { message } = guideSchema.parse(req.body);
  try {
    res.json(await answerGuide(message));
  } catch (error) {
    if (error instanceof GuideUnavailable) {
      res.status(503).json({ error: "Guide is temporarily unavailable." });
      return;
    }
    throw error;
  }
}
