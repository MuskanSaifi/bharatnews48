import mongoose from "mongoose";

const globalCache = globalThis as unknown as {
  mongooseConn?: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
};

export async function db() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set.");
  if (!globalCache.mongooseConn) globalCache.mongooseConn = { conn: null, promise: null };
  if (globalCache.mongooseConn.conn) return globalCache.mongooseConn.conn;
  if (!globalCache.mongooseConn.promise) {
    globalCache.mongooseConn.promise = mongoose.connect(uri, { bufferCommands: false });
  }
  globalCache.mongooseConn.conn = await globalCache.mongooseConn.promise;
  return globalCache.mongooseConn.conn;
}
