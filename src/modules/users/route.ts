import { Router } from "express";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireUser } from "../../lib/auth.js";
import { database } from "../../lib/database.js";

export const usersRouter = Router();
usersRouter.use(requireUser, (_req, res, next) => {
  if (res.locals.user.role !== "admin") return void res.status(403).json({ error: "Admins only." });
  next();
});
const users = async () => (await database()).collection("users");

usersRouter.get("/", async (req, res) => {
  const q = z.object({
    page: z.coerce.number().int().min(1).default(1),
    status: z.enum(["active", "blocked"]).optional(),
  }).parse(req.query);
  const filter = q.status ? { status: q.status } : {};
  const collection = await users();
  const [rows, total] = await Promise.all([
    collection.find(filter, { projection: { name: 1, email: 1, image: 1, role: 1, status: 1, bloodGroup: 1 } })
      .sort({ createdAt: -1 }).skip((q.page - 1) * 10).limit(10).toArray(),
    collection.countDocuments(filter),
  ]);
  res.json({ items: rows.map(({ _id, ...user }) => ({ id: String(_id), ...user })), total });
});

const changes = {
  block: { status: "blocked" },
  unblock: { status: "active" },
  volunteer: { role: "volunteer" },
  admin: { role: "admin" },
};
usersRouter.patch("/:id", async (req, res) => {
  const { action } = z.object({ action: z.enum(["block", "unblock", "volunteer", "admin"]) }).parse(req.body);
  const id = String(req.params.id);
  if (!ObjectId.isValid(id)) return void res.status(404).json({ error: "User not found." });
  const collection = await users();
  const user = await collection.findOne({ _id: new ObjectId(id) });
  if (!user) return void res.status(404).json({ error: "User not found." });
  if (user.email === res.locals.user.email)
    return void res.status(400).json({ error: "You cannot change your own account here." });
  await collection.updateOne({ _id: user._id }, { $set: changes[action] });
  res.json({ ok: true });
});
