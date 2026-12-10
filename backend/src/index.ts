import "dotenv/config";
import http from "http";
import { config } from "./config/env";
import app from "./app";
import { setupSocket } from "./realtime/socket";
import { setSocketServer } from "./realtime/socketServer";
import { connectMongoWithRetry } from "./db/mongo";
import { seed } from "./db/seed";

async function bootstrap(): Promise<void> {
  const httpServer = http.createServer(app);
  setSocketServer(setupSocket(httpServer));
  httpServer.listen(config.port, () =>
    console.log(`Server running on ${config.port}`)
  );

  await connectMongoWithRetry();
  if (config.seedOnStart) await seed();
}

bootstrap().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});
