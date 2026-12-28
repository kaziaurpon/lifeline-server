import { readFile } from "node:fs/promises";
import { MongoClient } from "mongodb";
const read = async (name) =>
  JSON.parse(
    await readFile(new URL("../data/" + name, import.meta.url), "utf8"),
  );
const users = await read("demo-users.json"),
  requests = await read("demo-requests.json");
if (process.argv.includes("--dry-run")) {
  console.log(
    JSON.stringify({
      users: users.length,
      requests: requests.length,
      note: "Fictional profiles only. No login credentials are created.",
    }),
  );
} else {
  if (!process.env.MONGODB_URI)
    throw new Error("Set MONGODB_URI before seeding.");
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || "lifeline");
    for (const u of users)
      await db
        .collection("users")
        .updateOne({ email: u.email }, { $setOnInsert: u }, { upsert: true });
    for (const r of requests)
      await db
        .collection("donationRequests")
        .updateOne({ id: r.id }, { $setOnInsert: r }, { upsert: true });
    console.log(
      "Fictional profiles and requests seeded. Login credentials were not created.",
    );
  } finally {
    await client.close();
  }
}
