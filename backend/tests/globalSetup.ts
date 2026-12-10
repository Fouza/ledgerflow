import { MongoMemoryServer } from "mongodb-memory-server";

/** Starts a throwaway MongoDB, so the tests never touch a real database. */
export default async function globalSetup(): Promise<() => Promise<void>> {
  const server = await MongoMemoryServer.create();
  process.env.MONGO_URI = server.getUri();
  process.env.MONGO_DB_NAME = "ledgerflow_test";
  return async () => {
    await server.stop();
  };
}
