import { Request, Response, NextFunction } from "express";
import * as companyRepo from "../db/repositories/companyRepository";

declare module "express-serve-static-core" {
  interface Request {
    company?: companyRepo.CompanyResponse;
  }
}

/** Answers 404 for a company that does not exist or belongs to another user. */
export async function requireCompany(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  const company = await companyRepo.getCompany(req.params.id, req.auth!.userId);
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  req.company = company;
  next();
}
