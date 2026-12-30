import { Router } from "express";
import { z } from "zod";
import { requireUser } from "../../lib/auth.js";
import { createFundingCheckout, listFunding, recordFundingCheckout } from "./service.js";

export const fundingRouter = Router();
fundingRouter.use(requireUser);

fundingRouter.get("/", async (req, res) => {
  const page = z.coerce.number().int().min(1).parse(req.query.page ?? 1);
  const { items, total, totalAmount } = await listFunding(page, 10);
  res.json({ total, totalAmount, items: items.map((i) => ({ id: i._id, name: i.contributorName, amount: i.amountMinor / 100, date: i.date })) });
});
fundingRouter.post("/checkout", async (req, res) => {
  const { amount, returnPage } = z.object({
    amount: z.coerce.number().int().min(100).max(10000),
    returnPage: z.enum(["dashboard", "public"]).default("public"),
  }).parse(req.body);
  const { name, email } = res.locals.user;
  res.json({ url: await createFundingCheckout({ id: email, name, email }, amount * 100, returnPage) });
});
// The server asks Stripe whether the session was really paid; it is saved only once.
fundingRouter.post("/confirm", async (req, res) => {
  const { sessionId } = z.object({ sessionId: z.string().startsWith("cs_test_") }).parse(req.body);
  await recordFundingCheckout(sessionId);
  res.json({ ok: true });
});
