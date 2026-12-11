"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useNextSearchParams } from "@/lib/useNextSearchParams";
import { AdminLayout } from "@/components/AdminLayout";
import { Timeline, type TimelineDisplayItem } from "@/components/Timeline";
import { useCompany } from "@/features/companies/hooks/useCompany";
import { useCompanyTimeline } from "@/features/timeline/api/useCompanyTimeline";
import type { TimelineItem as ApiTimelineItem } from "@/features/timeline/api/timeline.schemas";
import { CompanyCallsView } from "@/features/calls/components/CompanyCallsView";
import { mockTimelineItems, type TimelineItem } from "@/data/entityMockData";
import { ArrowLeft, MoreHorizontal, AlertCircle, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const tabs = ["Summary", "Notes", "Next Steps", "Calls", "SMS", "Emails"] as const;
type Tab = (typeof tabs)[number];

const tabToParam: Record<Tab, string> = {
  Summary: "summary",
  Notes: "notes",
  "Next Steps": "next-steps",
  Calls: "calls",
  SMS: "sms",
  Emails: "emails",
};

const paramToTab: Record<string, Tab> = Object.fromEntries(
  (Object.entries(tabToParam) as [Tab, string][]).map(([tab, param]) => [param, tab])
) as Record<string, Tab>;

const tabFilter: Record<Tab, TimelineItem["type"][] | null> = {
  Summary: null,
  Notes: ["note"],
  "Next Steps": ["task"],
  Calls: ["call"],
  SMS: ["sms"],
  Emails: ["email"],
};

function mapApiTimelineToDisplay(items: ApiTimelineItem[]): TimelineDisplayItem[] {
  return items.map((item) => ({
    id: item.id,
    type: item.type as TimelineDisplayItem["type"],
    title: item.title,
    description: item.subtitle,
    timestamp: item.occurredAt,
    meta: item.meta,
    ref:
      item.ref && item.ref.kind && item.ref.id
        ? { kind: item.ref.kind, id: item.ref.id }
        : undefined,
  }));
}

const EntityDetail = () => {
  const params = useParams<{ id: string }>();
  const companyId = typeof params.id === "string" ? params.id : undefined;
  const router = useRouter();
  const [searchParams, setSearchParams] = useNextSearchParams();
  const tabParam = searchParams.get("tab") ?? "summary";
  const callIdFromUrl = searchParams.get("callId") ?? null;
  const activeTab = paramToTab[tabParam] ?? "Summary";
  const { data: company, isLoading, isError } = useCompany(companyId);
  const {
    data: timelineData,
    isLoading: timelineLoading,
    isError: timelineError,
    error: timelineErrorDetail,
    refetch: refetchTimeline,
  } = useCompanyTimeline(companyId ?? "");

  const setActiveTab = useCallback(
    (tab: Tab) => {
      const param = tabToParam[tab];
      const next = new URLSearchParams(searchParams);
      next.set("tab", param);
      if (tab !== "Calls") next.delete("callId");
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const summaryTimelineItems = useMemo(() => {
    if (!timelineData) return [];
    return mapApiTimelineToDisplay(timelineData);
  }, [timelineData]);

  const filteredItems = useMemo(() => {
    if (activeTab === "Calls") return [];
    if (activeTab === "Summary") return []; // Summary uses API data
    const types = tabFilter[activeTab];
    if (!types) return mockTimelineItems;
    return mockTimelineItems.filter((item) => types.includes(item.type));
  }, [activeTab]);

  const handleTimelineItemClick = useCallback(
    (item: TimelineDisplayItem) => {
      const callId =
        (item.type === "call" || item.type === "call_analysis") &&
        item.ref?.kind === "call"
          ? item.ref.id
          : null;
      if (callId) {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            next.set("tab", "calls");
            next.set("callId", callId);
            return next;
          },
          { replace: true }
        );
      }
    },
    [setSearchParams]
  );

  useEffect(() => {
    if (activeTab !== "Calls" || !callIdFromUrl) return;
    const scrollToCall = () => {
      const el = document.querySelector(`[data-call-id="${callIdFromUrl}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    scrollToCall();
    const t1 = setTimeout(scrollToCall, 300);
    const t2 = setTimeout(scrollToCall, 700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [activeTab, callIdFromUrl]);
  if (!companyId) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <p className="text-sm text-muted-foreground">Company not found</p>
          <button
            onClick={() => router.push("/entities")}
            className="text-sm text-primary hover:underline"
          >
            Back to Companies
          </button>
        </div>
      </AdminLayout>
    );
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-sm text-muted-foreground">Loading company…</p>
        </div>
      </AdminLayout>
    );
  }

  if (isError || !company) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <p className="text-sm text-muted-foreground">Company not found</p>
          <button
            onClick={() => router.push("/entities")}
            className="text-sm text-primary hover:underline"
          >
            Back to Companies
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="space-y-4">
          <button
            onClick={() => router.push("/entities")}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Companies
          </button>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold text-foreground">
                {company.name}
              </h1>
            </div>
            <button
              className="rounded-md border border-border p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              aria-label="More options"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-border -mx-1 px-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap px-3 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "Calls" ? (
          <CompanyCallsView companyId={companyId} />
        ) : activeTab === "Summary" ? (
          <>
            {timelineLoading && (
              <div className="space-y-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            )}
            {!timelineLoading && timelineError && (
              <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                <AlertCircle className="h-8 w-8 text-destructive" />
                <p className="text-sm text-muted-foreground">
                  {timelineErrorDetail instanceof Error
                    ? timelineErrorDetail.message
                    : "Failed to load timeline"}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetchTimeline()}
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </Button>
              </div>
            )}
            {!timelineLoading && !timelineError && summaryTimelineItems.length === 0 && (
              <Timeline
                items={[]}
                emptyMessage="No timeline items yet"
                onItemClick={handleTimelineItemClick}
              />
            )}
            {!timelineLoading && !timelineError && summaryTimelineItems.length > 0 && (
              <Timeline
                items={summaryTimelineItems}
                emptyMessage="No timeline items yet"
                onItemClick={handleTimelineItemClick}
              />
            )}
          </>
        ) : (
          <Timeline
            items={filteredItems.map((item) => ({
              id: item.id,
              type: item.type as TimelineDisplayItem["type"],
              title: item.title,
              description: item.description,
              timestamp: item.timestamp,
              meta: item.meta,
            }))}
            emptyMessage={`No ${activeTab.toLowerCase()} yet`}
          />
        )}
      </div>
    </AdminLayout>
  );
};

export default EntityDetail;
