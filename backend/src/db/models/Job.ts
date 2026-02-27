import mongoose, { Schema, Model } from "mongoose";

const jobTypeEnum = ["CALL_ANALYSIS"] as const;
const jobStatusEnum = ["queued", "processing", "completed", "failed"] as const;

export interface IJob {
  _id: mongoose.Types.ObjectId;
  publicId: string;
  type: (typeof jobTypeEnum)[number];
  companyPublicId: string;
  callPublicIds: string[];
  sections: string[];
  status: (typeof jobStatusEnum)[number];
  progress: number;
  error?: string;
  createdByUserId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const jobSchema = new Schema<IJob>(
  {
    publicId: { type: String, required: true, unique: true },
    type: { type: String, required: true, enum: jobTypeEnum },
    companyPublicId: { type: String, required: true, index: true },
    callPublicIds: [String],
    sections: [String],
    status: { type: String, required: true, enum: jobStatusEnum },
    progress: { type: Number, required: true, default: 0 },
    error: String,
    createdByUserId: { type: String, required: true },
  },
  { timestamps: true }
);

jobSchema.index({ companyPublicId: 1, createdAt: -1 });

export const Job: Model<IJob> =
  mongoose.models.Job ?? mongoose.model<IJob>("Job", jobSchema);
