import { RequireAuth } from "@/features/auth/RequireAuth";

// All LedgerFlow app routes (except /login) match the Vite `RequireAuth` wrapper from `App.tsx`.
export default function LedgerflowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RequireAuth>{children}</RequireAuth>;
}
