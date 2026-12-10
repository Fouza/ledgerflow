import mongoose from "mongoose";
import { config } from "../config/env";

const RETRY_DELAY_MS = 5000;

export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}

export async function connectMongo(): Promise<typeof mongoose> {
  const conn = await mongoose.connect(config.mongoUri, {
    dbName: config.mongoDbName,
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`MongoDB connected: ${config.mongoDbName}`);
  return conn;
}

/** Keeps trying, so the API stays up and /api/health can report that the database is down. */
export async function connectMongoWithRetry(): Promise<void> {
  for (;;) {
    try {
      await connectMongo();
      return;
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      console.error(`MongoDB connection failed, retrying in ${RETRY_DELAY_MS / 1000}s: ${reason}`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

export { mongoose };
