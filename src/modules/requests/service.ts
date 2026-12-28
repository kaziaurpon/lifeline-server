import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { database } from "../../lib/database.js";
import type { DonationRequest } from "./model.js";
export async function pendingRequests() {
  const rows: DonationRequest[] = process.env.MONGODB_URI
    ? await (
        await database()
      )
        .collection<DonationRequest>("donationRequests")
        .find(
          { status: "pending" },
          { projection: { _id: 0, requesterEmail: 0, requesterName: 0 } },
        )
        .toArray()
    : JSON.parse(
        await readFile(
          resolve(process.cwd(), "data/demo-requests.json"),
          "utf8",
        ),
      );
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
}) {
  if (!process.env.MONGODB_URI) {
    const users: {
      name: string;
      bloodGroup: string;
      district: string;
      upazila: string;
      role: string;
      status: string;
    }[] = JSON.parse(
      await readFile(resolve(process.cwd(), "data/demo-users.json"), "utf8"),
    );
    return users
      .filter(
        (u) =>
          u.status === "active" &&
          u.role === "donor" &&
          u.bloodGroup === filter.bloodGroup &&
          u.district === filter.district &&
          u.upazila === filter.upazila,
      )
      .map(({ name, bloodGroup, district, upazila }) => ({
        name,
        bloodGroup,
        district,
        upazila,
      }));
  }
  return (await database())
    .collection("users")
    .find(
      { ...filter, status: "active", role: "donor" },
      {
        projection: { _id: 0, name: 1, bloodGroup: 1, district: 1, upazila: 1 },
      },
    )
    .toArray();
}
