import { Router } from "express";
import { z } from "zod";
import { database } from "../../lib/database.js";
import { createFundingCheckout, listFunding, recordFundingCheckout } from "./service.js";

export const fundingRouter = Router();

// Sandbox preview uses a fictional contributor until account integration is available.
const contributor = { id: "lifeline-demo", name: "Lifeline demo contributor", email: "demo@example.com" };

fundingRouter.post("/preview", async (req, res, next) => {
  try {
    const { amountMinor } = z.object({ amountMinor: z.number().int().min(100).max(1000000) }).parse(req.body);
    const url = await createFundingCheckout(contributor, amountMinor, true);
    res.json({ url });
  } catch (error) {
    next(error);
  }
});

fundingRouter.get("/", async (req, res, next) => {
  try {
    const page = z.coerce.number().int().min(1).parse(req.query.page ?? 1);
    const { items, total } = await listFunding(page, 5);
    res.json({ total, items: items.map(item => ({ name: item.contributorName, amount: item.amountMinor / 100, date: item.date })) });
  } catch (error) {
    next(error);
  }
});

fundingRouter.post("/checkout", async (req, res, next) => {
  try {
    const { amountMinor } = z.object({ amountMinor: z.number().int().min(100).max(1000000) }).parse(req.body);
    await database();
    const url = await createFundingCheckout(contributor, amountMinor);
    res.json({ url });
  } catch (error) {
    next(error);
  }
});

fundingRouter.post("/complete", async (req, res, next) => {
  try {
    const { sessionId } = z.object({ sessionId: z.string().min(1).max(255) }).parse(req.body);
    await recordFundingCheckout(sessionId);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});
