import { Router, type Response } from "express";
import { z } from "zod";
import { requireUser } from "../../lib/auth.js";
import { database } from "../../lib/database.js";
import type { DonationRequest } from "./model.js";
import { acceptRequest, createRequest, deleteRequest, finishRequest, listRequests, updateRequest, updateVolunteerStatus } from "./workflow.js";

export const privateRequestsRouter = Router();
const r = privateRequestsRouter;

const find = async (id: string) =>
  (await database()).collection<DonationRequest>("donationRequests").findOne({ id }, { projection: { _id: 0 } });
const owns = (res: Response, row: DonationRequest) =>
  row.requesterEmail === res.locals.user.email || res.locals.user.role === "admin";
export const canEditOrDeleteRequest = (user: { email: string; role: string }, row: DonationRequest) =>
  user.role !== "volunteer" && (row.requesterEmail === user.email || user.role === "admin");
const fail = (res: Response, code: number, error: string) => void res.status(code).json({ error });

r.post("/", requireUser, async (req, res) => {
  if (res.locals.user.status !== "active") return fail(res, 403, "Blocked users cannot create requests.");
  res.status(201).json(await createRequest(req.body, res.locals.user));
});
const query = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(["pending", "inprogress", "done", "canceled"]).optional(),
});
r.get("/mine", requireUser, async (req, res) => {
  const q = query.parse(req.query);
  res.json(await listRequests(q.page, q.limit, q.status, res.locals.user.email));
});
r.get("/all", requireUser, async (req, res) => {
  if (!["admin", "volunteer"].includes(res.locals.user.role)) return fail(res, 403, "Not allowed.");
  const q = query.parse(req.query);
  res.json(await listRequests(q.page, q.limit, q.status));
});
r.get("/:id", requireUser, async (req, res) => {
  const row = await find(String(req.params.id));
  if (!row) return fail(res, 404, "Request not found.");
  const manage = owns(res, row);
  const seesDonor = manage || res.locals.user.role === "volunteer" || row.donorEmail === res.locals.user.email;
  if (!seesDonor) { delete row.donorName; delete row.donorEmail; }
  res.json({ ...row, canManage: manage });
});
r.put("/:id", requireUser, async (req, res) => {
  const row = await find(String(req.params.id));
  if (!row) return fail(res, 404, "Request not found.");
  if (!canEditOrDeleteRequest(res.locals.user, row)) return fail(res, 403, "You cannot edit this request.");
  res.json(await updateRequest(row.id, req.body));
});
r.delete("/:id", requireUser, async (req, res) => {
  const row = await find(String(req.params.id));
  if (!row) return fail(res, 404, "Request not found.");
  if (!canEditOrDeleteRequest(res.locals.user, row)) return fail(res, 403, "You cannot delete this request.");
  await deleteRequest(row.id);
  res.json({ ok: true });
});
r.post("/:id/donate", requireUser, async (req, res) => {
  if (res.locals.user.status !== "active") return fail(res, 403, "Blocked users cannot donate.");
  const existing = await find(String(req.params.id));
  if (!existing) return fail(res, 404, "Request not found.");
  if (existing.requesterEmail === res.locals.user.email) return fail(res, 400, "You cannot donate to your own request.");
  const row = await acceptRequest(existing.id, res.locals.user);
  if (!row) return fail(res, 409, "This request is no longer pending.");
  res.json(row);
});
r.patch("/:id/status", requireUser, async (req, res) => {
  const { status } = z.object({ status: z.enum(["pending", "inprogress", "done", "canceled"]) }).parse(req.body);
  const row = await find(String(req.params.id));
  if (!row) return fail(res, 404, "Request not found.");
  if (res.locals.user.role === "volunteer") {
    const updated = await updateVolunteerStatus(row.id, status);
    if (!updated) return fail(res, 404, "Request not found.");
    return res.json(updated);
  }
  if (!owns(res, row)) return fail(res, 403, "Not allowed.");
  if (status !== "done" && status !== "canceled") return fail(res, 400, "Only in-progress requests can be marked done or canceled.");
  const updated = await finishRequest(row.id, status);
  if (!updated) return fail(res, 409, "Only in-progress requests can be updated.");
  res.json(updated);
});
