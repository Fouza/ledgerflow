import type { TranscriptProvider } from "./TranscriptProvider";
import type { TranscriptResult } from "./types";

export class DbTranscriptProvider implements TranscriptProvider {
  async getTranscript(callDoc: {
    hasRecording?: boolean;
    transcriptText?: string | null;
    occurredAt: Date | string;
    direction: string;
    durationSec: number;
    contactName?: string;
    phone?: string;
  }): Promise<TranscriptResult> {
    if (!callDoc.hasRecording) {
      throw new Error("Call has no recording");
    }
    const text =
      typeof callDoc.transcriptText === "string"
        ? callDoc.transcriptText.trim()
        : "";
    if (!text) {
      throw new Error("Transcript unavailable");
    }
    const occurredAt =
      callDoc.occurredAt instanceof Date
        ? callDoc.occurredAt.toISOString()
        : String(callDoc.occurredAt);
    const meta = {
      occurredAt,
      direction: callDoc.direction,
      durationSec: callDoc.durationSec,
      contact: callDoc.contactName,
      phone: callDoc.phone,
    };
    return { transcriptText: text, meta };
  }
}
