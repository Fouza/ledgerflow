import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { LoadError } from "@/components/LoadError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AddCompanyDialog } from "@/features/companies/components/AddCompanyDialog";
import { useCompanies } from "@/features/companies/hooks/useCompanies";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatDate } from "@/shared/dates";

const Entities = () => {
  usePageTitle("Companies");
  const { data: companies, isPending, error, refetch } = useCompanies();
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const query = search.trim().toLowerCase();
  const matches = (companies ?? []).filter((c) => c.name.toLowerCase().includes(query));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Companies</h1>
          <p className="text-sm text-muted-foreground">
            Open a company to see its calls and timeline
          </p>
        </div>
        <Button onClick={() => setIsAdding(true)}>
          <Plus aria-hidden />
          Add company
        </Button>
      </div>

      <div role="search" className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search companies"
          aria-label="Search companies"
          autoComplete="off"
          className="pl-9"
        />
        <p role="status" className="sr-only">
          {query && companies && `${matches.length} of ${companies.length} companies`}
        </p>
      </div>

      {isPending && (
        <p role="status" className="py-8 text-center text-sm text-muted-foreground">
          Loading companies…
        </p>
      )}
      {!companies && error && <LoadError error={error} onRetry={refetch} />}
      {companies && matches.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {query ? `No company matches “${search.trim()}”` : "No companies yet"}
        </p>
      )}
      {matches.length > 0 && (
        <div className="ledger-card overflow-hidden">
          <table className="w-full text-sm">
            <caption className="sr-only">Companies</caption>
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-medium">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Calls
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Last call
                </th>
              </tr>
            </thead>
            <tbody>
              {matches.map((company) => (
                <tr
                  key={company.id}
                  className="relative border-b border-border transition-colors last:border-0 focus-within:bg-muted/50 hover:bg-muted/50"
                >
                  <th scope="row" className="break-words px-4 py-3 text-left font-medium text-foreground">
                    {/* The link covers the whole row. */}
                    <Link to={`/entities/${company.id}`} className="after:absolute after:inset-0">
                      {company.name}
                    </Link>
                  </th>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                    {company.callCount}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-muted-foreground">
                    {company.lastCallAt ? formatDate(company.lastCallAt) : "None yet"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isAdding && <AddCompanyDialog onClose={() => setIsAdding(false)} />}
    </div>
  );
};

export default Entities;
