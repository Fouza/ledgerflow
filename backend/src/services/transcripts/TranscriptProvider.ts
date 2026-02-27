import type { TranscriptResult } from "./types";

export interface TranscriptProvider {
  getTranscript(callDoc: {
    hasRecording?: boolean;
    transcriptText?: string | null;
    occurredAt: Date | string;
    direction: string;
    durationSec: number;
    contactName?: string;
    phone?: string;
  }): Promise<TranscriptResult>;
}
