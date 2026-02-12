import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017";
const dbName = "ski-watch";

let client: MongoClient | null = null;
let db: Db | null = null;

export async function getDb(): Promise<Db> {
  if (db) {
    return db;
  }

  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  return db;
}

export async function getResortsCollection() {
  const database = await getDb();
  return database.collection("resorts");
}

export async function getRatingsCollection() {
  const database = await getDb();
  return database.collection("ratings");
}
