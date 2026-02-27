import { Company } from "../models/Company";

export interface CompanyResponse {
  id: string;
  name: string;
}

function toResponse(doc: { publicId: string; name: string }): CompanyResponse {
  return { id: doc.publicId, name: doc.name };
}

export async function listCompanies(): Promise<CompanyResponse[]> {
  const docs = await Company.find().sort({ name: 1 }).lean();
  return docs.map(toResponse);
}

export async function getCompany(
  publicId: string
): Promise<CompanyResponse | null> {
  const doc = await Company.findOne({ publicId }).lean();
  return doc ? toResponse(doc) : null;
}
