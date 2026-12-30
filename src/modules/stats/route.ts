import { Router } from "express";
import { requireUser } from "../../lib/auth.js";
import { database } from "../../lib/database.js";

export const statsRouter = Router();

statsRouter.get("/", requireUser, async (_req, res) => {
  if (!["admin", "volunteer"].includes(res.locals.user.role))
    return void res.status(403).json({ error: "Not allowed." });
  const db = await database();
  const requests = db.collection("donationRequests");
  const series = (unit: "day" | "week" | "month", count: number) =>
    requests.aggregate<{ _id: Date; count: number }>([
      { $group: { _id: { $dateTrunc: { date: "$createdAt", unit, timezone: "Asia/Dhaka" } }, count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
      { $limit: count },
    ]).toArray().then((rows) => rows.reverse().map((r) => ({
      label: r._id.toLocaleDateString("en-GB", {
        timeZone: "Asia/Dhaka", month: "short", ...(unit === "month" ? { year: "2-digit" } : { day: "numeric" }),
      }),
      count: r.count,
    })));
  const [donors, totalRequests, funds, daily, weekly, monthly] = await Promise.all([
    db.collection("users").countDocuments({ role: "donor" }),
    requests.countDocuments(),
    db.collection("funding").aggregate<{ total: number }>([{ $group: { _id: null, total: { $sum: "$amountMinor" } } }]).toArray(),
    series("day", 14), series("week", 8), series("month", 6),
  ]);
  res.json({ donors, totalRequests, funding: (funds[0]?.total ?? 0) / 100, daily, weekly, monthly });
});
