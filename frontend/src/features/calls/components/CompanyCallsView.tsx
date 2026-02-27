import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useCompanyCalls } from "../api/useCompanyCalls";
import { useAnalyzeCall } from "@/features/analysis/api/useAnalyzeCall";
import { useAnalyzeDay } from "@/features/analysis/api/useAnalyzeDay";
import { ANALYSIS_SECTION_ORDER } from "@/features/analysis/constants";
import { useAnalysisJobProgress } from "@/shared/realtime/AnalysisJobProgressContext";
import { CallCard } from "./CallCard";
import type { Call } from "../api/calls.schemas";
import { ChevronDown, Inbox, RefreshCw, Sparkles } from "lucide-react";

function formatDay(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type SectionFilter = "all" | "outbound" | "inbound";

function getDateStr(occurredAt: string): string {
  return new Date(occurredAt).toISOString().slice(0, 10);
}

function groupCallsByDay(
  calls: Call[]
): { day: string; dateStr: string; outbound: Call[]; inbound: Call[] }[] {
  const sorted = [...calls].sort(
    (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  );
  const byDay = new Map<
    string,
    { dateStr: string; outbound: Call[]; inbound: Call[] }
  >();

  for (const call of sorted) {
    const day = formatDay(call.occurredAt);
    const dateStr = getDateStr(call.occurredAt);
    let entry = byDay.get(day);
    if (!entry) {
      entry = { dateStr, outbound: [], inbound: [] };
      byDay.set(day, entry);
    }
    if (call.direction === "outbound") {
      entry.outbound.push(call);
    } else {
      entry.inbound.push(call);
    }
  }

  return Array.from(byDay.entries()).map(([day, { dateStr, outbound, inbound }]) => ({
    day,
    dateStr,
    outbound,
    inbound,
  }));
}

const sectionLabels: Record<SectionFilter, string> = {
  all: "All",
  outbound: "Outbound",
  inbound: "Inbound",
};

interface CompanyCallsViewProps {
  companyId: string;
}

export function CompanyCallsView({ companyId }: CompanyCallsViewProps) {
  const [section, setSection] = useState<SectionFilter>("all");
  const [analyzingSections, setAnalyzingSections] = useState<
    Record<string, string[]>
  >({});
  const [batchAnalyzeOpenForDate, setBatchAnalyzeOpenForDate] = useState<
    string | null
  >(null);
  const [batchSelectedSections, setBatchSelectedSections] = useState<string[]>(
    ANALYSIS_SECTION_ORDER.slice(0, 3)
  );
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const {
    data: calls,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useCompanyCalls(companyId);
  const analyzeMutation = useAnalyzeCall(companyId);
  const analyzeDayMutation = useAnalyzeDay(companyId);
  const { currentJob } = useAnalysisJobProgress();

  useEffect(() => {
    if (
      activeJobId &&
      currentJob?.jobId === activeJobId &&
      currentJob?.status === "completed"
    ) {
      setAnalyzingSections((prev) => {
        const next = { ...prev };
        for (const id of currentJob.callIds) delete next[id];
        return next;
      });
      setActiveJobId(null);
    }
  }, [activeJobId, currentJob?.jobId, currentJob?.status, currentJob?.callIds]);

  const handleAnalyze = useCallback(
    (callId: string, sections: string[]) => {
      setAnalyzingSections((prev) => ({ ...prev, [callId]: sections }));
      analyzeMutation.mutate(
        { companyId, callIds: [callId], sections },
        {
          onSettled: () => {
            setAnalyzingSections((prev) => {
              const next = { ...prev };
              delete next[callId];
              return next;
            });
          },
        }
      );
    },
    [companyId, analyzeMutation]
  );

  const handleBatchAnalyze = useCallback(
    (dateStr: string) => {
      if (batchSelectedSections.length === 0) return;
      setBatchAnalyzeOpenForDate(null);
      analyzeDayMutation.mutate(
        { date: dateStr, sections: batchSelectedSections },
        {
          onSuccess: (res) => {
            const sectionsList = res.sections ?? batchSelectedSections;
            setAnalyzingSections((prev) => {
              const next = { ...prev };
              for (const id of res.callIds) next[id] = sectionsList;
              return next;
            });
            setActiveJobId(res.jobId);
          },
        }
      );
    },
    [batchSelectedSections, analyzeDayMutation]
  );

  const toggleBatchSection = useCallback((name: string) => {
    setBatchSelectedSections((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  }, []);

  const filteredCalls = useMemo(() => {
    if (!calls) return [];
    if (section === "all") return calls;
    return calls.filter((c) => c.direction === section);
  }, [calls, section]);

  const grouped = useMemo(
    () => groupCallsByDay(filteredCalls),
    [filteredCalls]
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-end">
          <Skeleton className="h-9 w-28" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <Skeleton className="h-4 w-20" />
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-4 w-20" />
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
        <p className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Failed to load calls"}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isRefetching}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
          Retry
        </Button>
      </div>
    );
  }

  if (!calls || calls.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Inbox className="h-8 w-8 text-muted-foreground/50 mb-3" />
        <p className="text-sm text-muted-foreground">No calls yet</p>
      </div>
    );
  }

  const showJobProgress =
    activeJobId &&
    currentJob?.jobId === activeJobId &&
    currentJob?.status !== "completed";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex justify-end">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2" aria-label="Filter by section">
                {sectionLabels[section]}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-40 p-1">
              {(Object.keys(sectionLabels) as SectionFilter[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSection(key)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                    section === key
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  {sectionLabels[key]}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        </div>
        {showJobProgress && (
          <div className="flex items-center gap-2 px-1">
            <Progress value={currentJob?.progress ?? 0} className="h-1.5 flex-1" />
            <span className="text-xs text-muted-foreground tabular-nums">
              {currentJob?.progress ?? 0}%
            </span>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {grouped.map(({ day, dateStr, outbound, inbound }) => {
          const callIdsWithRecording = [
            ...outbound,
            ...inbound,
          ]
            .filter((c) => c.hasRecording)
            .map((c) => c.id);
          const hasRecordedCalls = callIdsWithRecording.length > 0;

          return (
          <div key={day} className="space-y-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {day}
              </h3>
              {hasRecordedCalls && (
                <Popover
                  open={batchAnalyzeOpenForDate === dateStr}
                  onOpenChange={(open) =>
                    setBatchAnalyzeOpenForDate(open ? dateStr : null)
                  }
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground"
                      disabled={analyzeDayMutation.isPending}
                      aria-label="Analyze recorded calls for this day"
                    >
                      <Sparkles className="h-3 w-3" />
                      Analyze recorded calls
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-56 p-3">
                    <p className="text-xs font-medium text-foreground mb-2">
                      Select sections
                    </p>
                    <div className="space-y-2">
                      {ANALYSIS_SECTION_ORDER.map((name) => (
                        <label
                          key={name}
                          className="flex items-center gap-2 text-sm cursor-pointer"
                        >
                          <Checkbox
                            checked={batchSelectedSections.includes(name)}
                            onCheckedChange={() => toggleBatchSection(name)}
                          />
                          {name}
                        </label>
                      ))}
                    </div>
                    <Button
                      size="sm"
                      className="w-full mt-3"
                      onClick={() => handleBatchAnalyze(dateStr)}
                      disabled={
                        batchSelectedSections.length === 0 ||
                        analyzeDayMutation.isPending
                      }
                    >
                      Analyze
                    </Button>
                  </PopoverContent>
                </Popover>
              )}
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground px-1">
                  Outbound
                </p>
                <div className="space-y-2">
                  {outbound.length === 0 ? (
                    <p className="text-xs text-muted-foreground px-1">—</p>
                  ) : (
                    outbound.map((call) => (
                      <div key={call.id} data-call-id={call.id}>
                        <CallCard
                          call={call}
                          companyId={companyId}
                          loadingSectionsOverride={analyzingSections[call.id]}
                          onAnalyze={(sections) => handleAnalyze(call.id, sections)}
                          isAnalyzing={analyzeMutation.isPending || analyzeDayMutation.isPending}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground px-1">
                  Inbound
                </p>
                <div className="space-y-2">
                  {inbound.length === 0 ? (
                    <p className="text-xs text-muted-foreground px-1">—</p>
                  ) : (
                    inbound.map((call) => (
                      <div key={call.id} data-call-id={call.id}>
                        <CallCard
                          call={call}
                          companyId={companyId}
                          loadingSectionsOverride={analyzingSections[call.id]}
                          onAnalyze={(sections) => handleAnalyze(call.id, sections)}
                          isAnalyzing={analyzeMutation.isPending || analyzeDayMutation.isPending}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}
