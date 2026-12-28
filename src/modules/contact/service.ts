import { database } from "../../lib/database.js";
import type { ContactMessage } from "./model.js";
import { appendFile, mkdir } from "node:fs/promises";
export async function saveContact(message: ContactMessage) {
  if (process.env.MONGODB_URI) {
    await (await database())
      .collection<ContactMessage>("contacts")
      .insertOne(message);
    return;
  }
  if (process.env.VERCEL) throw new Error("Contact storage is not configured");
  await mkdir("local-data", { recursive: true });
  await appendFile("local-data/contacts.jsonl", JSON.stringify(message) + "\n");
}
