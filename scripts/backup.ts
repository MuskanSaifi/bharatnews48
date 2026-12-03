import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { db } from "../src/lib/db";
import { loadEnv } from "./env";

loadEnv();

async function main() {
  await db();
  const connection = mongoose.connection.db;
  if (!connection) throw new Error("Database is not connected.");
  const dump: Record<string, unknown[]> = {};
  const collections = await connection.listCollections().toArray();
  for (const collection of collections) {
    if (collection.name.startsWith("system.")) continue;
    dump[collection.name] = await connection.collection(collection.name).find({}).toArray();
  }
  const dir = path.join(process.cwd(), "data", "backups");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `bharat-news-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(file, JSON.stringify(dump));
  console.log(`Backup written to ${file}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
