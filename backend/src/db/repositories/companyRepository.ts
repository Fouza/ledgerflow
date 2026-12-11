import { randomBytes } from "crypto";
import { Call } from "../models/Call";
import { Company } from "../models/Company";
import { ownedBy, visibleTo } from "../ownership";

export interface CompanyResponse {
  id: string;
  name: string;
}

export interface CompanyListItem extends CompanyResponse {
  callCount: number;
  lastCallAt?: string;
}

function toResponse(doc: { publicId: string; name: string }): CompanyResponse {
  return { id: doc.publicId, name: doc.name };
}

export async function listCompanies(userId: string): Promise<CompanyListItem[]> {
  const companies = await Company.find(visibleTo(userId)).sort({ name: 1 }).lean();
  const callStats = await Call.aggregate<{ _id: string; callCount: number; lastCallAt: Date }>([
    { $match: { companyPublicId: { $in: companies.map((c) => c.publicId) } } },
    {
      $group: {
        _id: "$companyPublicId",
        callCount: { $sum: 1 },
        lastCallAt: { $max: "$occurredAt" },
      },
    },
  ]);
  const statsById = new Map(callStats.map((s) => [s._id, s]));
  return companies.map((company) => {
    const stats = statsById.get(company.publicId);
    return {
      ...toResponse(company),
      callCount: stats?.callCount ?? 0,
      lastCallAt: stats?.lastCallAt.toISOString(),
    };
  });
}

export async function getCompany(
  publicId: string,
  userId: string
): Promise<CompanyResponse | null> {
  const doc = await Company.findOne({ publicId, ...visibleTo(userId) }).lean();
  return doc ? toResponse(doc) : null;
}

/** Returns null when the user already has a company with this name, ignoring case. */
export async function createCompany(
  name: string,
  userId: string
): Promise<CompanyResponse | null> {
  const existing = await Company.exists({ name, ...visibleTo(userId) }).collation({
    locale: "en",
    strength: 2,
  });
  if (existing) return null;
  const doc = await Company.create({
    publicId: `company-${randomBytes(8).toString("hex")}`,
    name,
    ...ownedBy(userId),
  });
  return toResponse(doc);
}
