import { database } from "../../lib/database.js";
import type { ContactMessage } from "./model.js";
export async function saveContact(message: ContactMessage) {
  await (await database())
    .collection<ContactMessage>("contacts")
    .insertOne(message);
}
