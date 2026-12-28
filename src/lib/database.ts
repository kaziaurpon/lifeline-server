import { MongoClient, type Db } from "mongodb";
let connection: Promise<Db> | undefined;
export function database(): Promise<Db> {
  if (!process.env.MONGODB_URI)
    throw new Error("MONGODB_URI is not configured");
  if (!connection) {
    const client = new MongoClient(process.env.MONGODB_URI);
    connection = client
      .connect()
      .then((c) => c.db(process.env.MONGODB_DB || "lifeline"))
      .catch((e) => {
        connection = undefined;
        throw e;
      });
  }
  return connection;
}

export async function closeDatabase() {
  if (!connection) return;
  const current = connection;
  connection = undefined;
  await (await current).client.close();
}
