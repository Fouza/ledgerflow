import mongoose from "mongoose";
import { config } from "../config/env";

export async function connectMongo(): Promise<typeof mongoose> {
  try {
    const conn = await mongoose.connect(config.mongoUri, {
      dbName: config.mongoDbName,
    });
    console.log(`MongoDB connected: ${config.mongoDbName}`);
    return conn;
  } catch (err) {
    console.error("MongoDB connection failed:", err);
    throw err;
  }
}

export { mongoose };
