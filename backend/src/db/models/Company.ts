import mongoose, { Schema, Model } from "mongoose";
import { ownershipFields, type Ownership } from "../ownership";

export interface ICompany extends Ownership {
  _id: mongoose.Types.ObjectId;
  publicId: string;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const companySchema = new Schema<ICompany>(
  {
    publicId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    ...ownershipFields,
  },
  { timestamps: true }
);

export const Company: Model<ICompany> =
  mongoose.models.Company ?? mongoose.model<ICompany>("Company", companySchema);
