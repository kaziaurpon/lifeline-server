import type { Request, Response } from "express";
import { contactSchema } from "./validation.js";
import { saveContact } from "./service.js";
export async function contact(req: Request, res: Response) {
  const data = contactSchema.parse(req.body);
  await saveContact({ ...data, createdAt: new Date() });
  res.status(201).json({ message: "Your message has been received." });
}
