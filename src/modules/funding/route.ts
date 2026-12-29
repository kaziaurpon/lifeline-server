import { Router } from "express";
import { z } from "zod";
import { listFunding } from "./service.js";

export const fundingRouter = Router();

fundingRouter.get("/", async (req, res, next) => {
  try {
    const page = z.coerce.number().int().min(1).parse(req.query.page ?? 1);
    const { items, total } = await listFunding(page, 5);
    res.json({ total, items: items.map(item => ({ name: item.contributorName, amount: item.amountMinor / 100, date: item.date })) });
  } catch (error) {
    next(error);
  }
});
