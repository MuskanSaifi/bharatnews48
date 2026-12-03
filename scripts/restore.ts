import fs from "node:fs";
import mongoose from "mongoose";
import { db } from "../src/lib/db";
import { loadEnv } from "./env";

loadEnv();

async function main() {
  const file = process.argv[2];
  if (!file || !process.argv.includes("--yes")) {
    console.error("Usage: npm run restore -- data/backups/file.json --yes");
    process.exit(1);
  }
  if (!fs.existsSync(file)) throw new Error("Backup file not found.");
  const dump = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, Record<string, unknown>[]>;
  await db();
  const connection = mongoose.connection.db;
  if (!connection) throw new Error("Database is not connected.");
  for (const [name, docs] of Object.entries(dump)) {
    const collection = connection.collection(name);
    await collection.deleteMany({});
    if (docs.length) await collection.insertMany(docs);
    console.log(`${name}: ${docs.length}`);
  }
  console.log("Restore finished.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
