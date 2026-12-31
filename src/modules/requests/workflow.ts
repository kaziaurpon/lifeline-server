import { randomUUID } from "node:crypto";
import { database } from "../../lib/database.js";
import type { DonationRequest, RequestParticipant } from "./model.js";
import { requestInputSchema } from "./validation.js";

async function requestsCollection() {
  return (await database()).collection<DonationRequest>("donationRequests");
}

export async function createRequest(input: unknown, requester: RequestParticipant) {
  const fields = requestInputSchema.parse(input);
  const now = new Date();
  const request: DonationRequest = {
    ...fields, id: "LL-" + randomUUID(),
    requesterName: requester.name, requesterEmail: requester.email,
    status: "pending", createdAt: now, updatedAt: now,
  };
  await (await requestsCollection()).insertOne(request);
  return request;
}

export async function updateRequest(id: string, input: unknown) {
  const fields = requestInputSchema.parse(input);
  return (await requestsCollection()).findOneAndUpdate(
    { id }, { $set: { ...fields, updatedAt: new Date() } }, { returnDocument: "after", projection: { _id: 0 } },
  );
}

// A single conditional update lets only one concurrent acceptance succeed.
export async function acceptRequest(id: string, donor: RequestParticipant) {
  return (await requestsCollection()).findOneAndUpdate(
    { id, status: "pending", requesterEmail: { $ne: donor.email } },
    { $set: { status: "inprogress", donorName: donor.name, donorEmail: donor.email, updatedAt: new Date() } },
    { returnDocument: "after", projection: { _id: 0 } },
  );
}

export async function finishRequest(id: string, status: "done" | "canceled") {
  return (await requestsCollection()).findOneAndUpdate(
    { id, status: "inprogress" },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after", projection: { _id: 0 } },
  );
}

export async function updateVolunteerStatus(id: string, status: DonationRequest["status"]) {
  const update = {
    $set: { status, updatedAt: new Date() },
    ...(status === "pending" ? { $unset: { donorName: "", donorEmail: "" } as const } : {}),
  };
  return (await requestsCollection()).findOneAndUpdate(
    { id }, update, { returnDocument: "after", projection: { _id: 0 } },
  );
}

export async function deleteRequest(id: string) {
  return (await requestsCollection()).deleteOne({ id });
}

export async function listRequests(page = 1, limit = 10, status?: DonationRequest["status"], email?: string) {
  const collection = await requestsCollection();
  const filter = { ...(status ? { status } : {}), ...(email ? { requesterEmail: email } : {}) };
  const [items, total] = await Promise.all([
    collection.find(filter, { projection: { _id: 0 } }).sort({ createdAt: -1, date: -1 })
      .skip(Math.max(0, page - 1) * limit).limit(limit).toArray(),
    collection.countDocuments(filter),
  ]);
  return { items, total };
}
