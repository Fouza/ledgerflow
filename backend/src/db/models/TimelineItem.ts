import mongoose, { Schema, Model } from "mongoose";
import { ownershipFields, type Ownership } from "../ownership";

const typeEnum = [
  "call",
  "note",
  "email",
  "sms",
  "task",
  "call_analysis",
] as const;
const refKindEnum = ["call", "job"] as const;

export interface ITimelineItemRef {
  kind: (typeof refKindEnum)[number];
  id: string;
}

export interface ITimelineItem extends Ownership {
  _id: mongoose.Types.ObjectId;
  publicId: string;
  companyPublicId: string;
  type: (typeof typeEnum)[number];
  occurredAt: Date;
  title: string;
  subtitle?: string;
  meta?: Record<string, unknown>;
  ref?: ITimelineItemRef;
  /** Tasks only. Per user, because every visitor shares the sample tasks. */
  doneBy?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const timelineItemRefSchema = new Schema<ITimelineItemRef>(
  { kind: { type: String, enum: refKindEnum }, id: String },
  { _id: false }
);

const timelineItemSchema = new Schema<ITimelineItem>(
  {
    publicId: { type: String, required: true, unique: true },
    companyPublicId: { type: String, required: true, index: true },
    type: { type: String, required: true, enum: typeEnum },
    occurredAt: { type: Date, required: true, index: true },
    title: { type: String, required: true },
    subtitle: String,
    meta: Schema.Types.Mixed,
    ref: timelineItemRefSchema,
    doneBy: { type: [String], default: undefined },
    ...ownershipFields,
  },
  { timestamps: true }
);

timelineItemSchema.index({ companyPublicId: 1, occurredAt: -1 });

export const TimelineItem: Model<ITimelineItem> =
  mongoose.models.TimelineItem ??
  mongoose.model<ITimelineItem>("TimelineItem", timelineItemSchema);
