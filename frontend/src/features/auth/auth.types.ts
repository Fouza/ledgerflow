export type Role = "admin" | "accountant" | "staff";

export interface User {
  id: string;
  email: string;
  role?: Role;
}
