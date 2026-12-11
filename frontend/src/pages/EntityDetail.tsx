import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import { LoadError } from "@/components/LoadError";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanyCallsView } from "@/features/calls/components/CompanyCallsView";
import { useCompany } from "@/features/companies/hooks/useCompany";
import type { ActivityType } from "@/features/timeline/api/timeline.schemas";
import { useCompanyTimeline } from "@/features/timeline/api/useCompanyTimeline";
import { AddActivityDialog } from "@/features/timeline/components/AddActivityDialog";
import { Timeline } from "@/features/timeline/components/Timeline";
import { usePageTitle } from "@/hooks/usePageTitle";
import { ApiError } from "@/shared/api/errors";

/** `type` limits a tab to one kind of item. The calls tab has its own view. */
const tabs: { value: string; label: string; type?: ActivityType; empty?: string }[] = [
  { value: "summary", label: "Summary", empty: "Nothing on the timeline yet" },
  { value: "calls", label: "Calls" },
  { value: "notes", label: "Notes", type: "note", empty: "No notes yet" },
  { value: "tasks", label: "Tasks", type: "task", empty: "No tasks yet" },
  { value: "emails", label: "Emails", type: "email", empty: "No emails yet" },
  { value: "sms", label: "SMS", type: "sms", empty: "No SMS yet" },
];

function CompanyTimeline({
  companyId,
  type,
  emptyMessage,
}: {
  companyId: string;
  type?: ActivityType;
  emptyMessage: string;
}) {
  const { data, isPending, error, refetch } = useCompanyTimeline(companyId);

  if (isPending) {
    return (
      <div role="status" className="space-y-4">
        <span className="sr-only">Loading the timeline</span>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }
  if (!data) return <LoadError error={error} onRetry={refetch} />;
  return (
    <Timeline
      items={type ? data.filter((item) => item.type === type) : data}
      emptyMessage={emptyMessage}
    />
  );
}

const BackLink = () => (
  <Link
    to="/entities"
    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
  >
    <ArrowLeft className="h-4 w-4" aria-hidden />
    Companies
  </Link>
);

const EntityDetail = () => {
  const { id: companyId = "" } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isAdding, setIsAdding] = useState(false);
  const { data: company, isPending, error, refetch } = useCompany(companyId);
  const isMissing = error instanceof ApiError && error.status === 404;
  usePageTitle(company?.name ?? (isMissing ? "Company not found" : "Company"));

  const activeTab = tabs.find((tab) => tab.value === searchParams.get("tab")) ?? tabs[0];

  if (!company) {
    return (
      <div className="space-y-4">
        <BackLink />
        {isPending && (
          <p role="status" className="py-16 text-center text-sm text-muted-foreground">
            Loading company…
          </p>
        )}
        {isMissing && (
          <h1 className="py-16 text-center text-sm text-muted-foreground">Company not found</h1>
        )}
        {error && !isMissing && <LoadError error={error} onRetry={refetch} />}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <BackLink />
        <div className="flex items-center justify-between gap-4">
          <h1 className="min-w-0 break-words text-xl font-semibold text-foreground">
            {company.name}
          </h1>
          <Button onClick={() => setIsAdding(true)} className="shrink-0">
            <Plus aria-hidden />
            Add activity
          </Button>
        </div>
      </div>

      {/* Manual activation: choosing a tab changes the URL, so arrow keys only move focus. */}
      <Tabs
        value={activeTab.value}
        onValueChange={(tab) => setSearchParams({ tab }, { replace: true })}
        activationMode="manual"
      >
        <TabsList
          aria-label={`${company.name} records`}
          className="flex h-auto justify-start overflow-x-auto rounded-none border-b border-border bg-transparent p-0"
        >
          {tabs.map(({ value, label }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="rounded-none border-b-2 border-transparent px-2 py-2.5 sm:px-3 focus-visible:ring-inset focus-visible:ring-offset-0 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map(({ value, type, empty = "" }) => (
          <TabsContent key={value} value={value} className="mt-6">
            {value === "calls" ? (
              <CompanyCallsView companyId={companyId} focusCallId={searchParams.get("callId")} />
            ) : (
              <CompanyTimeline companyId={companyId} type={type} emptyMessage={empty} />
            )}
          </TabsContent>
        ))}
      </Tabs>

      {isAdding && (
        <AddActivityDialog
          companyId={companyId}
          initialType={activeTab.type ?? "note"}
          onClose={() => setIsAdding(false)}
        />
      )}
    </div>
  );
};

export default EntityDetail;
