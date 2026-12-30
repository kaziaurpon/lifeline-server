import Stripe from "stripe";
import { database } from "../../lib/database.js";
import type { CheckoutContributor, FundingRecord } from "./model.js";

function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key?.startsWith("sk_test_")) throw new Error("Stripe test mode is not configured.");
  return new Stripe(key);
}

export async function createFundingCheckout(contributor: CheckoutContributor, amountMinor: number, returnPage: "dashboard" | "public" = "public") {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 100 || amountMinor > 1000000)
    throw new Error("Amount must be between 1 and 10,000 BDT.");
  const origin = process.env.CLIENT_URL;
  if (!origin) throw new Error("Client URL is not configured.");
  const stripe = stripeClient();
  const fundingPath = returnPage === "dashboard" ? "/dashboard/funding" : "/funding";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: contributor.email,
    client_reference_id: contributor.id,
    metadata: { contributorName: contributor.name },
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "bdt",
        unit_amount: amountMinor,
        product_data: { name: "Lifeline community contribution" },
      },
    }],
    success_url: origin.replace(/\/$/, "") + fundingPath + "?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: origin.replace(/\/$/, "") + fundingPath,
  });
  if (!session.url) throw new Error("Checkout URL is unavailable.");
  return session.url;
}

type CompletedSession = Pick<Stripe.Checkout.Session,
  "id" | "livemode" | "payment_status" | "mode" | "amount_total" |
  "currency" | "client_reference_id" | "metadata" | "created">;

export function fundingFromSession(session: CompletedSession): FundingRecord | null {
  if (session.livemode || session.mode !== "payment" || session.payment_status !== "paid" ||
      !session.amount_total || session.currency !== "bdt" ||
      !session.client_reference_id || !session.metadata?.contributorName) return null;
  return {
    _id: session.id,
    contributorId: session.client_reference_id,
    contributorName: session.metadata.contributorName,
    amountMinor: session.amount_total,
    currency: session.currency,
    date: new Date(session.created * 1000),
  };
}

export async function recordFundingCheckout(sessionId: string) {
  const session = await stripeClient().checkout.sessions.retrieve(sessionId);
  const record = fundingFromSession(session);
  if (!record) throw new Error("A completed test payment is required.");
  const collection = (await database()).collection<FundingRecord>("funding");
  await collection.updateOne({ _id: record._id }, { $setOnInsert: record }, { upsert: true });
  return collection.findOne({ _id: record._id });
}

export async function listFunding(page: number, limit = 10) {
  const collection = (await database()).collection<FundingRecord>("funding");
  const offset = Math.max(0, page - 1) * limit;
  const [items, total] = await Promise.all([
    collection.find({}, { projection: { contributorId: 0 } }).sort({ date: -1 }).skip(offset).limit(limit).toArray(),
    collection.countDocuments(),
  ]);
  const sums = await collection.aggregate<{ amount: number }>([
    { $group: { _id: null, amount: { $sum: "$amountMinor" } } },
  ]).toArray();
  return { items, total, totalAmount: (sums[0]?.amount ?? 0) / 100 };
}
