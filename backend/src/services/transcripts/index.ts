import type { TranscriptProvider } from "./TranscriptProvider";
import { DbTranscriptProvider } from "./DbTranscriptProvider";

export type { TranscriptResult } from "./types";
export type { TranscriptProvider } from "./TranscriptProvider";
export { DbTranscriptProvider } from "./DbTranscriptProvider";

export function getTranscriptProvider(): TranscriptProvider {
  return new DbTranscriptProvider();
}
