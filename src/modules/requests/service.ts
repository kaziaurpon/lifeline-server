import { database } from "../../lib/database.js";
import type { Db } from "mongodb";
import type { DonationRequest } from "./model.js";
export async function pendingRequests(db?: Db) {
  const rows = await (db ?? await database())
    .collection<DonationRequest>("donationRequests")
    .find(
      { status: "pending" },
      { projection: { _id: 0, id: 1, recipientName: 1, district: 1, upazila: 1, bloodGroup: 1, date: 1, time: 1 } },
    )
    .toArray();
  return rows.map(
    ({ id, recipientName, district, upazila, bloodGroup, date, time }) => ({
      id,
      recipientName,
      district,
      upazila,
      bloodGroup,
      date,
      time,
    }),
  );
}
export async function findDonors(filter: {
  bloodGroup: string;
  district: string;
  upazila: string;
}, db?: Db) {
  return (db ?? await database())
    .collection("users")
    .find(
      { ...filter, status: "active", role: "donor" },
      {
        projection: { _id: 0, name: 1, bloodGroup: 1, district: 1, upazila: 1 },
      },
    )
    .toArray();
}
