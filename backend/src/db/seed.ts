import "dotenv/config";
import { connectMongo } from "./mongo";
import { Company } from "./models/Company";
import { Call } from "./models/Call";
import { TimelineItem } from "./models/TimelineItem";
import { ensureDemoUser } from "../services/authService";
import {
  TRANSCRIPT_1,
  TRANSCRIPT_2,
  TRANSCRIPT_3,
  TRANSCRIPT_4,
  TRANSCRIPT_5,
  TRANSCRIPT_6,
  TRANSCRIPT_9,
  TRANSCRIPT_10,
  TRANSCRIPT_11,
  TRANSCRIPT_12,
  TRANSCRIPT_13,
  TRANSCRIPT_14,
  TRANSCRIPT_15,
} from "./seedTranscripts";

const companies = [
  { publicId: "company-1", name: "Acme Corp" },
  { publicId: "company-2", name: "Beta Inc" },
];

type CallSeed = {
  publicId: string;
  companyPublicId: string;
  direction: "inbound" | "outbound";
  status: "completed" | "missed" | "voicemail";
  occurredAt: Date;
  durationSec: number;
  contactName: string;
  phone: string;
  hasRecording: boolean;
  transcriptText?: string;
  transcriptSource?: "seed" | "manual" | "vendor";
  provider?: "aircall" | "manual";
};

const callsSeed: CallSeed[] = [
  {
    publicId: "call-1",
    companyPublicId: "company-1",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-24T10:00:00Z"),
    durationSec: 120,
    contactName: "Jane Doe",
    phone: "+15551234567",
    hasRecording: true,
    transcriptText: TRANSCRIPT_1,
    transcriptSource: "seed",
  },
  {
    publicId: "call-2",
    companyPublicId: "company-1",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-24T11:30:00Z"),
    durationSec: 45,
    contactName: "John Smith",
    phone: "+15559876543",
    hasRecording: false,
  },
  {
    publicId: "call-3",
    companyPublicId: "company-1",
    direction: "inbound",
    status: "missed",
    occurredAt: new Date("2025-02-24T09:15:00Z"),
    durationSec: 0,
    contactName: "Alice Brown",
    phone: "+15555555555",
    hasRecording: false,
  },
  {
    publicId: "call-4",
    companyPublicId: "company-1",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-23T14:00:00Z"),
    durationSec: 180,
    contactName: "Bob Wilson",
    phone: "+15551112222",
    hasRecording: true,
    transcriptText: TRANSCRIPT_4,
    transcriptSource: "seed",
  },
  {
    publicId: "call-5",
    companyPublicId: "company-1",
    direction: "inbound",
    status: "voicemail",
    occurredAt: new Date("2025-02-23T09:00:00Z"),
    durationSec: 30,
    contactName: "Carol Lee",
    phone: "+15553334444",
    hasRecording: true,
    transcriptText: TRANSCRIPT_3,
    transcriptSource: "seed",
  },
  {
    publicId: "call-6",
    companyPublicId: "company-1",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-22T16:45:00Z"),
    durationSec: 90,
    contactName: "Dave Jones",
    phone: "+15556667777",
    hasRecording: false,
  },
  {
    publicId: "call-7",
    companyPublicId: "company-2",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-24T08:00:00Z"),
    durationSec: 60,
    contactName: "Eve Davis",
    phone: "+15557778888",
    hasRecording: false,
  },
  {
    publicId: "call-8",
    companyPublicId: "company-2",
    direction: "outbound",
    status: "missed",
    occurredAt: new Date("2025-02-23T11:20:00Z"),
    durationSec: 0,
    contactName: "Frank Miller",
    phone: "+15558889999",
    hasRecording: false,
  },
  {
    publicId: "call-9",
    companyPublicId: "company-2",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-22T13:10:00Z"),
    durationSec: 200,
    contactName: "Grace Hill",
    phone: "+15559990000",
    hasRecording: true,
    transcriptText: TRANSCRIPT_6,
    transcriptSource: "seed",
  },
  {
    publicId: "call-10",
    companyPublicId: "company-2",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-21T10:30:00Z"),
    durationSec: 45,
    contactName: "Henry Ford",
    phone: "+15551234567",
    hasRecording: false,
  },
  {
    publicId: "call-11",
    companyPublicId: "company-2",
    direction: "inbound",
    status: "voicemail",
    occurredAt: new Date("2025-02-20T15:00:00Z"),
    durationSec: 20,
    contactName: "Ivy Park",
    phone: "+15559876543",
    hasRecording: true,
    transcriptText: TRANSCRIPT_11,
    transcriptSource: "seed",
  },
  // company-1: more calls with transcripts (8 total with transcript)
  {
    publicId: "call-12",
    companyPublicId: "company-1",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-22T10:00:00Z"),
    durationSec: 95,
    contactName: "Carol Lee",
    phone: "+15553334444",
    hasRecording: true,
    transcriptText: TRANSCRIPT_5,
    transcriptSource: "seed",
  },
  {
    publicId: "call-13",
    companyPublicId: "company-1",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-21T14:30:00Z"),
    durationSec: 180,
    contactName: "John Smith",
    phone: "+15559876543",
    hasRecording: true,
    transcriptText: TRANSCRIPT_2,
    transcriptSource: "seed",
  },
  {
    publicId: "call-14",
    companyPublicId: "company-1",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-20T11:00:00Z"),
    durationSec: 120,
    contactName: "Eve Davis",
    phone: "+15557778888",
    hasRecording: true,
    transcriptText: TRANSCRIPT_9,
    transcriptSource: "seed",
  },
  {
    publicId: "call-15",
    companyPublicId: "company-1",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-19T09:45:00Z"),
    durationSec: 200,
    contactName: "Grace Hill",
    phone: "+15559990000",
    hasRecording: true,
    transcriptText: TRANSCRIPT_10,
    transcriptSource: "seed",
  },
  {
    publicId: "call-16",
    companyPublicId: "company-1",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-18T15:20:00Z"),
    durationSec: 90,
    contactName: "Bob Wilson",
    phone: "+15551112222",
    hasRecording: true,
    transcriptText: TRANSCRIPT_12,
    transcriptSource: "seed",
  },
  // company-1: hasRecording but no transcript (test "transcript unavailable")
  {
    publicId: "call-17",
    companyPublicId: "company-1",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-17T13:00:00Z"),
    durationSec: 60,
    contactName: "Unavailable Transcript",
    phone: "+15550001111",
    hasRecording: true,
    // no transcriptText
  },
  // company-2: more calls with transcripts (8 total with transcript)
  {
    publicId: "call-18",
    companyPublicId: "company-2",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-24T09:00:00Z"),
    durationSec: 85,
    contactName: "Jane Doe",
    phone: "+15551234567",
    hasRecording: true,
    transcriptText: TRANSCRIPT_9,
    transcriptSource: "seed",
  },
  {
    publicId: "call-19",
    companyPublicId: "company-2",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-23T10:15:00Z"),
    durationSec: 110,
    contactName: "John Smith",
    phone: "+15559876543",
    hasRecording: true,
    transcriptText: TRANSCRIPT_10,
    transcriptSource: "seed",
  },
  {
    publicId: "call-20",
    companyPublicId: "company-2",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-22T11:30:00Z"),
    durationSec: 75,
    contactName: "Bob Wilson",
    phone: "+15551112222",
    hasRecording: true,
    transcriptText: TRANSCRIPT_12,
    transcriptSource: "seed",
  },
  {
    publicId: "call-21",
    companyPublicId: "company-2",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-21T14:00:00Z"),
    durationSec: 180,
    contactName: "Carol Lee",
    phone: "+15553334444",
    hasRecording: true,
    transcriptText: TRANSCRIPT_13,
    transcriptSource: "seed",
  },
  {
    publicId: "call-22",
    companyPublicId: "company-2",
    direction: "inbound",
    status: "completed",
    occurredAt: new Date("2025-02-20T09:30:00Z"),
    durationSec: 45,
    contactName: "Dave Jones",
    phone: "+15556667777",
    hasRecording: true,
    transcriptText: TRANSCRIPT_14,
    transcriptSource: "seed",
  },
  {
    publicId: "call-23",
    companyPublicId: "company-2",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-19T16:00:00Z"),
    durationSec: 95,
    contactName: "Grace Hill",
    phone: "+15559990000",
    hasRecording: true,
    transcriptText: TRANSCRIPT_15,
    transcriptSource: "seed",
  },
  // company-2: hasRecording but no transcript
  {
    publicId: "call-24",
    companyPublicId: "company-2",
    direction: "outbound",
    status: "completed",
    occurredAt: new Date("2025-02-18T10:00:00Z"),
    durationSec: 50,
    contactName: "No Transcript Call",
    phone: "+15550002222",
    hasRecording: true,
    // no transcriptText
  },
];

const timelineSeed = [
  { publicId: "ti-1", companyPublicId: "company-1", type: "note" as const, occurredAt: new Date("2025-02-24T14:30:00Z"), title: "Initial assessment completed", subtitle: "Reviewed the financial documents. Small compliance gaps in the Q3 filings." },
  { publicId: "ti-2", companyPublicId: "company-1", type: "task" as const, occurredAt: new Date("2025-02-24T11:00:00Z"), title: "Submit amended Q3 filing", subtitle: "Correct line items 14 to 17 on the state return.", meta: { due: "2025-03-01" } },
  { publicId: "ti-3", companyPublicId: "company-1", type: "email" as const, occurredAt: new Date("2025-02-24T08:00:00Z"), title: "Q4 financial summary: review required", subtitle: "Sent the final Q4 summary to john@acme.example for review." },
  { publicId: "ti-4", companyPublicId: "company-1", type: "sms" as const, occurredAt: new Date("2025-02-23T15:00:00Z"), title: "Reminder: document upload", subtitle: "Asked John to upload the signed forms by Friday." },
  { publicId: "ti-8", companyPublicId: "company-1", type: "task" as const, occurredAt: new Date("2025-02-20T08:30:00Z"), title: "Prepare Q1 estimated payments", meta: { due: "2025-04-15" } },
  { publicId: "ti-5", companyPublicId: "company-2", type: "note" as const, occurredAt: new Date("2025-02-23T10:15:00Z"), title: "Board meeting follow-up", subtitle: "The board approved the phase 1 budget." },
  { publicId: "ti-6", companyPublicId: "company-2", type: "task" as const, occurredAt: new Date("2025-02-22T16:00:00Z"), title: "Schedule compliance review", subtitle: "Yearly check with the external auditor.", meta: { due: "2025-03-15" } },
  { publicId: "ti-7", companyPublicId: "company-2", type: "email" as const, occurredAt: new Date("2025-02-22T10:00:00Z"), title: "Updated engagement letter", subtitle: "Sent the revised letter with the new scope." },
  { publicId: "ti-9", companyPublicId: "company-2", type: "sms" as const, occurredAt: new Date("2025-02-21T11:30:00Z"), title: "Meeting confirmed", subtitle: "Thursday at 2 pm." },
];

export async function seed(): Promise<void> {
  await ensureDemoUser();
  for (const c of companies) {
    await Company.findOneAndUpdate(
      { publicId: c.publicId },
      { $set: { name: c.name } },
      { upsert: true }
    );
  }
  for (const call of callsSeed) {
    await Call.findOneAndUpdate(
      { publicId: call.publicId },
      { $set: call },
      { upsert: true }
    );
  }
  for (const item of timelineSeed) {
    await TimelineItem.findOneAndUpdate(
      { publicId: item.publicId },
      { $set: item },
      { upsert: true }
    );
  }
  console.log("Seed completed: demo user, companies, calls, and timeline items upserted.");
}

async function run(): Promise<void> {
  await connectMongo();
  await seed();
  process.exit(0);
}

if (require.main === module) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
