import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv(file) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) return;
  for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function portOpen(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: "127.0.0.1" });
    const done = (open) => {
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(800);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
}

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { cwd: root, stdio: "inherit", env: process.env });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(args.join(" ") + " exited " + code))));
  });
}

loadEnv(".env");
loadEnv(".env.local");

let memory;
const uri = process.env.MONGODB_URI || "";
const remote = uri && !/127\.0\.0\.1|localhost/.test(uri);

if (!remote) {
  const open = await portOpen(27017);
  if (!open) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    fs.mkdirSync(path.join(root, "data", "db"), { recursive: true });
    memory = await MongoMemoryServer.create({
      instance: {
        port: 27017,
        dbName: "bharatnews48",
        dbPath: path.join(root, "data", "db"),
        storageEngine: "wiredTiger",
      },
    });
    process.env.MONGODB_URI = memory.getUri("bharatnews48");
    console.log("Started a local MongoDB for development.");
  } else if (!process.env.MONGODB_URI) {
    process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/bharatnews48";
  }
  const tsx = path.join(root, "node_modules", "tsx", "dist", "cli.mjs");
  try {
    await run([tsx, path.join(root, "scripts", "seed.ts")]);
  } catch (error) {
    console.error(error);
    if (memory) await memory.stop({ doCleanup: false });
    process.exit(1);
  }
}

const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const next = spawn(process.execPath, [nextBin, "dev"], { cwd: root, stdio: "inherit", env: process.env });

async function stop(code = 0) {
  if (!next.killed) next.kill();
  if (memory) await memory.stop({ doCleanup: false });
  process.exit(code);
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
next.on("exit", (code) => stop(code ?? 0));
