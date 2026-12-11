"use client";

import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/AdminLayout";
import { useCompanies } from "@/features/companies/hooks/useCompanies";
import { Plus, Search } from "lucide-react";

const Entities = () => {
  const router = useRouter();
  const { data: companies, isLoading, isError, error } = useCompanies();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Companies</h1>
            <p className="text-sm text-muted-foreground">Manage your companies</p>
          </div>
          <button
            className="flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
            aria-label="Add company"
          >
            <Plus className="h-4 w-4" />
            Add Company
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder="Search companies..."
              className="w-full rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
              aria-label="Search companies"
            />
          </div>
        </div>

        <div className="ledger-card overflow-hidden">
          {isLoading && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              Loading companies…
            </div>
          )}
          {isError && (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-destructive">
                {error instanceof Error ? error.message : "Failed to load companies"}
              </p>
            </div>
          )}
          {!isLoading && !isError && (!companies || companies.length === 0) && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No companies yet
            </div>
          )}
          {!isLoading && !isError && companies && companies.length > 0 && (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">
                    ID
                  </th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company) => (
                  <tr
                    key={company.id}
                    onClick={() => router.push(`/entities/${company.id}`)}
                    className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/entities/${company.id}`);
                      }
                    }}
                    aria-label={`View ${company.name}`}
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {company.name}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                      {company.id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default Entities;
