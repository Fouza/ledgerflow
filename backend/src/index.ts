import "dotenv/config";
import http from "http";
import { config } from "./config/env";
import app from "./app";
import { setupSocket } from "./realtime/socket";
import { setSocketServer } from "./realtime/socketServer";
import { connectMongo } from "./db/mongo";
import { seed } from "./db/seed";

async function bootstrap(): Promise<void> {
  await connectMongo();
  if (config.nodeEnv !== "production") {
    await seed();
  }
  const httpServer = http.createServer(app);
  const io = setupSocket(httpServer);
  setSocketServer(io);
  const port = Number(process.env.PORT) || 4000;
  httpServer.listen(port, () => console.log(`Server running on ${port}`));
}

bootstrap().catch((err) => {
  console.error("Bootstrap failed:", err);
  process.exit(1);
});
