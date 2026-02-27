import { connectMongo } from "../src/db/mongo";
import { seed } from "../src/db/seed";

export default async function setup(): Promise<void> {
  await connectMongo();
  await seed();
}
