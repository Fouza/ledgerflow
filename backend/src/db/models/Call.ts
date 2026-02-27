import mongoose, { Schema, Model } from "mongoose";

const directionEnum = ["inbound", "outbound"] as const;
const statusEnum = ["completed", "missed", "voicemail"] as const;

export interface ICallAnalysis {
  analyzedAt?: Date;
  loadingSections?: string[];
  sections?: Record<string, string>;
}

const transcriptSourceEnum = ["seed", "manual", "vendor"] as const;
const providerEnum = ["aircall", "manual"] as const;

export interface ICall {
  _id: mongoose.Types.ObjectId;
  publicId: string;
  companyPublicId: string;
  direction: (typeof directionEnum)[number];
  status: (typeof statusEnum)[number];
  occurredAt: Date;
  durationSec: number;
  contactName: string;
  phone: string;
  hasRecording: boolean;
  analysis?: ICallAnalysis;
  transcriptText?: string;
  transcriptSource?: (typeof transcriptSourceEnum)[number];
  provider?: (typeof providerEnum)[number];
  providerCallId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const callAnalysisSchema = new Schema<ICallAnalysis>(
  {
    analyzedAt: Date,
    loadingSections: [String],
    sections: Schema.Types.Mixed,
  },
  { _id: false }
);

const callSchema = new Schema<ICall>(
  {
    publicId: { type: String, required: true, unique: true },
    companyPublicId: { type: String, required: true, index: true },
    direction: { type: String, required: true, enum: directionEnum },
    status: { type: String, required: true, enum: statusEnum },
    occurredAt: { type: Date, required: true, index: true },
    durationSec: { type: Number, required: true },
    contactName: { type: String, required: true },
    phone: { type: String, required: true },
    hasRecording: { type: Boolean, required: true },
    analysis: callAnalysisSchema,
    transcriptText: String,
    transcriptSource: { type: String, enum: transcriptSourceEnum },
    provider: { type: String, enum: providerEnum },
    providerCallId: String,
  },
  { timestamps: true }
);

export const Call: Model<ICall> =
  mongoose.models.Call ?? mongoose.model<ICall>("Call", callSchema);
