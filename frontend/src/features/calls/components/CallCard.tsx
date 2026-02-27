import { useState } from "react";
import { PhoneIncoming, PhoneOutgoing, Sparkles, FileText } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { AnalysisModal } from "./AnalysisModal";
import { ANALYSIS_SECTION_ORDER } from "@/features/analysis/constants";
import { stripHtmlAndTruncate } from "@/features/analysis/utils";
import type { Call } from "../api/calls.schemas";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

interface CallCardProps {
  call: Call;
  companyId: string;
  loadingSectionsOverride?: string[] | null;
  onAnalyze: (sections: string[]) => void;
  isAnalyzing: boolean;
}

export function CallCard({
  call,
  companyId,
  loadingSectionsOverride,
  onAnalyze,
  isAnalyzing,
}: CallCardProps) {
  const [sectionPopoverOpen, setSectionPopoverOpen] = useState(false);
  const [selectedSections, setSelectedSections] = useState<string[]>(
    ANALYSIS_SECTION_ORDER.slice(0, 3)
  );
  const [analysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [focusSection, setFocusSection] = useState<string | undefined>();

  const isOutbound = call.direction === "outbound";
  const Icon = isOutbound ? PhoneOutgoing : PhoneIncoming;

  const effectiveLoadingSections =
    call.analysis?.loadingSections?.length
      ? call.analysis.loadingSections
      : loadingSectionsOverride ?? null;
  const hasSections = call.analysis?.sections && Object.keys(call.analysis.sections).length > 0;
  const showLoading = Boolean(effectiveLoadingSections?.length);

  const handleAnalyzeClick = () => {
    if (selectedSections.length === 0) return;
    onAnalyze(selectedSections);
    setSectionPopoverOpen(false);
  };

  const toggleSection = (name: string) => {
    setSelectedSections((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  };

  const orderedSectionsWithContent = ANALYSIS_SECTION_ORDER.filter(
    (key) => call.analysis?.sections?.[key]
  );

  return (
    <div className="space-y-2">
      <div className="ledger-card p-4 flex gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-muted">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium text-foreground leading-snug">
              {call.contactName || call.phone}
            </p>
            <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
              {formatTime(call.occurredAt)}
            </span>
          </div>
          {call.contactName && (
            <p className="text-xs text-muted-foreground">{call.phone}</p>
          )}
          <div className="flex flex-wrap gap-2 pt-0.5 items-center">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                call.status === "completed"
                  ? "bg-success/10 text-success"
                  : call.status === "missed"
                  ? "bg-destructive/10 text-destructive"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {call.status}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {formatDuration(call.durationSec)}
            </span>
            {call.hasRecording && (
              <span className="text-[11px] text-muted-foreground">Recording</span>
            )}
            {call.hasRecording && (
              <Popover open={sectionPopoverOpen} onOpenChange={setSectionPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 gap-1 text-xs"
                    disabled={isAnalyzing}
                    aria-label="Analyze call"
                  >
                    <Sparkles className="h-3 w-3" />
                    Analyze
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
                          checked={selectedSections.includes(name)}
                          onCheckedChange={() => toggleSection(name)}
                        />
                        {name}
                      </label>
                    ))}
                  </div>
                  <Button
                    size="sm"
                    className="w-full mt-3"
                    onClick={handleAnalyzeClick}
                    disabled={selectedSections.length === 0}
                  >
                    Analyze
                  </Button>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>
      </div>

      {/* Inline analysis: loading skeleton or section previews */}
      {showLoading && (
        <div className="pl-4 space-y-2 border-l-2 border-muted">
          {(effectiveLoadingSections ?? []).map((name) => (
            <div key={name} className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">{name}</p>
              <Skeleton className="h-12 w-full rounded" />
            </div>
          ))}
        </div>
      )}

      {hasSections && !showLoading && (
        <div className="pl-4 space-y-3 border-l-2 border-primary/30">
          {orderedSectionsWithContent.map((name) => (
            <div key={name} className="space-y-0.5">
              <p className="text-xs font-medium text-foreground">{name}</p>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {stripHtmlAndTruncate(call.analysis!.sections![name], 100)}
              </p>
            </div>
          ))}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs text-primary"
            onClick={() => {
              setFocusSection(orderedSectionsWithContent[0]);
              setAnalysisModalOpen(true);
            }}
            aria-label="Read full analysis"
          >
            <FileText className="h-3.5 w-3.5" />
            Read full analysis
          </Button>
        </div>
      )}

      <AnalysisModal
        open={analysisModalOpen}
        onOpenChange={setAnalysisModalOpen}
        call={call}
        focusSection={focusSection}
      />
    </div>
  );
}
