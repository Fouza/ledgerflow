export type TranscriptResult = {
  transcriptText: string;
  meta: {
    occurredAt: string;
    direction: string;
    durationSec: number;
    agentName?: string;
    contact?: string;
    phone?: string;
  };
};
