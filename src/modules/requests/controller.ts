import type { Request, Response } from "express";
import { pendingRequests, findDonors } from "./service.js";
import { searchSchema } from "./validation.js";
export async function list(_req: Request, res: Response) {
  res.json({ items: await pendingRequests(), demo: !process.env.MONGODB_URI });
}
export async function search(req: Request, res: Response) {
  res.json({
    items: await findDonors(searchSchema.parse(req.body)),
    demo: !process.env.MONGODB_URI,
  });
}
