const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";
const isTest = nodeEnv === "test";

const defaultMongoUri = isTest
  ? "mongodb://localhost:27017/ledgerflow_test"
  : "mongodb://localhost:27017/ledgerflow";
const mongoUri = process.env.MONGO_URI ?? defaultMongoUri;

if (isProduction && !process.env.MONGO_URI) {
  throw new Error("MONGO_URI is required in production");
}

export const config = {
  port: parseInt(process.env.PORT ?? "4000", 10),
  nodeEnv,
  mongoUri,
  mongoDbName: process.env.MONGO_DB_NAME ?? (isTest ? "ledgerflow_test" : "ledgerflow"),
} as const;
