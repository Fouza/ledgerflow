import { beforeAll, afterAll } from "vitest";
import { connectMongo, mongoose } from "../src/db/mongo";
import { seed } from "../src/db/seed";

beforeAll(async () => {
  await connectMongo();
  await mongoose.connection.dropDatabase();
  await seed();
});

afterAll(async () => {
  await mongoose.disconnect();
});
