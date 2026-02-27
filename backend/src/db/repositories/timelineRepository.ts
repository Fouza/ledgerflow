import { Call } from "../models/Call";

export interface TimelineItemResponse {
  id: string;
  companyId: string;
  type: "call" | "call_analysis" | "note" | "email" | "sms" | "task";
  occurredAt: string;
  title: string;
  subtitle?: string;
  meta?: Record<string, unknown>;
  ref?: { kind: "call" | "job"; id: string };
}

function formatOccurredAt(d: Date): string {
  return d instanceof Date ? d.toISOString() : String(d);
}

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

/** Simple deterministic hash from string for pseudo-item timestamps */
function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/** Generate deterministic pseudo timeline items (notes, emails, sms, tasks) in memory. Not stored in DB. */
function generatePseudoItems(companyId: string): TimelineItemResponse[] {
  const seed = hashString(companyId);
  const baseMs = 1700000000000 + (seed % 80000000000); // stable base in 2023–2025 range
  const day = 86400000;

  const items: TimelineItemResponse[] = [
    {
      id: `${companyId}-note-1`,
      companyId,
      type: "note",
      occurredAt: new Date(baseMs).toISOString(),
      title: "Note",
      subtitle: "General note",
    },
    {
      id: `${companyId}-note-2`,
      companyId,
      type: "note",
      occurredAt: new Date(baseMs - day * 2).toISOString(),
      title: "Follow-up note",
      subtitle: "Meeting follow-up",
    },
    {
      id: `${companyId}-email-1`,
      companyId,
      type: "email",
      occurredAt: new Date(baseMs - day).toISOString(),
      title: "Email",
      subtitle: "Correspondence",
    },
    {
      id: `${companyId}-sms-1`,
      companyId,
      type: "sms",
      occurredAt: new Date(baseMs - day * 3).toISOString(),
      title: "SMS",
      subtitle: "Text message",
    },
    {
      id: `${companyId}-task-1`,
      companyId,
      type: "task",
      occurredAt: new Date(baseMs - day * 5).toISOString(),
      title: "Task",
      subtitle: "To-do",
      meta: { due: "pending" },
    },
  ];
  return items;
}

export async function getCompanyTimeline(
  companyPublicId: string
): Promise<TimelineItemResponse[]> {
  const calls = await Call.find({ companyPublicId })
    .sort({ occurredAt: -1 })
    .lean();

  const callItems: TimelineItemResponse[] = calls.map((c) => {
    const isInbound = c.direction === "inbound";
    const title = isInbound
      ? `Inbound call with ${c.contactName}`
      : `Outbound call to ${c.contactName}`;
    const subtitle = `${c.status} • ${formatDuration(c.durationSec)}`;
    return {
      id: c.publicId,
      companyId: c.companyPublicId,
      type: "call" as const,
      occurredAt: formatOccurredAt(c.occurredAt),
      title,
      subtitle,
      meta: {
        durationSec: c.durationSec,
        status: c.status,
        contactName: c.contactName,
        phone: c.phone,
      },
      ref: { kind: "call" as const, id: c.publicId },
    };
  });

  const callAnalysisItems: TimelineItemResponse[] = [];
  for (const c of calls) {
    const analyzedAt = c.analysis?.analyzedAt;
    if (!analyzedAt || !c.analysis?.sections) continue;
    const sectionKeys = Object.keys(c.analysis.sections);
    const sectionCount = sectionKeys.length;
    callAnalysisItems.push({
      id: `ti-analysis-${c.publicId}`,
      companyId: c.companyPublicId,
      type: "call_analysis",
      occurredAt: formatOccurredAt(analyzedAt),
      title: "Call analysis completed",
      subtitle: `${c.contactName} • ${sectionCount} section${sectionCount !== 1 ? "s" : ""}`,
      meta: { sections: sectionKeys },
      ref: { kind: "call", id: c.publicId },
    });
  }

  const pseudoItems = generatePseudoItems(companyPublicId);

  const merged = [...callItems, ...callAnalysisItems, ...pseudoItems].sort(
    (a, b) =>
      new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  );
  return merged;
}
