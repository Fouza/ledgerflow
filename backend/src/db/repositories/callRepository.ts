import { Call } from "../models/Call";

export interface CallAnalysisResponse {
  analyzedAt?: string;
  loadingSections?: string[];
  sections?: Record<string, string>;
}

export interface CallResponse {
  id: string;
  companyId: string;
  direction: "inbound" | "outbound";
  status: string;
  occurredAt: string;
  durationSec: number;
  contactName: string;
  phone: string;
  hasRecording: boolean;
  analysis?: CallAnalysisResponse;
}

function toResponse(doc: {
  publicId: string;
  companyPublicId: string;
  direction: string;
  status: string;
  occurredAt: Date;
  durationSec: number;
  contactName: string;
  phone: string;
  hasRecording: boolean;
  analysis?: {
    analyzedAt?: Date;
    loadingSections?: string[];
    sections?: Record<string, string>;
  };
}): CallResponse {
  const res: CallResponse = {
    id: doc.publicId,
    companyId: doc.companyPublicId,
    direction: doc.direction as "inbound" | "outbound",
    status: doc.status,
    occurredAt:
      doc.occurredAt instanceof Date
        ? doc.occurredAt.toISOString()
        : String(doc.occurredAt),
    durationSec: doc.durationSec,
    contactName: doc.contactName,
    phone: doc.phone,
    hasRecording: doc.hasRecording,
  };
  if (
    doc.analysis &&
    (doc.analysis.analyzedAt ||
      doc.analysis.loadingSections?.length ||
      (doc.analysis.sections && Object.keys(doc.analysis.sections).length > 0))
  ) {
    res.analysis = {};
    if (doc.analysis.analyzedAt) {
      res.analysis.analyzedAt =
        doc.analysis.analyzedAt instanceof Date
          ? doc.analysis.analyzedAt.toISOString()
          : String(doc.analysis.analyzedAt);
    }
    if (doc.analysis.loadingSections?.length) {
      res.analysis.loadingSections = doc.analysis.loadingSections;
    }
    if (doc.analysis.sections && Object.keys(doc.analysis.sections).length > 0) {
      res.analysis.sections = doc.analysis.sections;
    }
  }
  return res;
}

export async function listCallsByCompany(
  companyPublicId: string
): Promise<CallResponse[]> {
  const docs = await Call.find({ companyPublicId })
    .sort({ occurredAt: -1 })
    .select("-transcriptText")
    .lean();
  return docs.map(toResponse);
}

/** Returns publicIds of calls with hasRecording true on the given UTC day (YYYY-MM-DD). */
export async function getCallIdsByCompanyAndDay(
  companyPublicId: string,
  dateStr: string
): Promise<string[]> {
  const start = new Date(`${dateStr}T00:00:00.000Z`);
  const end = new Date(`${dateStr}T23:59:59.999Z`);
  const docs = await Call.find({
    companyPublicId,
    hasRecording: true,
    occurredAt: { $gte: start, $lte: end },
  })
    .select("publicId")
    .lean();
  return docs.map((d) => d.publicId);
}
