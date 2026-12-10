const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production";
const isTest = nodeEnv === "test";

const defaultMongoUri = isTest
  ? "mongodb://localhost:27017/ledgerflow_test"
  : "mongodb://localhost:27017/ledgerflow";

if (isProduction) {
  for (const name of ["MONGO_URI", "JWT_SECRET"]) {
    if (!process.env[name]) throw new Error(`${name} is required in production`);
  }
}

/** Comma-separated list. Any origin is allowed when unset: auth uses bearer tokens, not cookies. */
const corsOrigin = process.env.CORS_ORIGIN?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const config = {
  port: parseInt(process.env.PORT ?? "4000", 10),
  nodeEnv,
  mongoUri: process.env.MONGO_URI ?? defaultMongoUri,
  mongoDbName: process.env.MONGO_DB_NAME ?? (isTest ? "ledgerflow_test" : "ledgerflow"),
  jwtSecret: process.env.JWT_SECRET ?? "local-development-secret",
  corsOrigin: corsOrigin?.length ? corsOrigin : "*",
  seedOnStart: isProduction ? process.env.SEED_ON_START === "true" : true,
} as const;
