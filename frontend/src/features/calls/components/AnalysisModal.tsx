import { useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ANALYSIS_SECTION_ORDER } from "@/features/analysis/constants";
import type { Call } from "../api/calls.schemas";

interface AnalysisModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  call: Call;
  focusSection?: string;
}

export function AnalysisModal({
  open,
  onOpenChange,
  call,
  focusSection,
}: AnalysisModalProps) {
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!open || !focusSection) return;
    const el = sectionRefs.current[focusSection];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [open, focusSection]);

  const sections = call.analysis?.sections;
  if (!sections || Object.keys(sections).length === 0) return null;

  const orderedSections = ANALYSIS_SECTION_ORDER.filter((key) => sections[key]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>
            Analysis — {call.contactName || call.phone}
          </DialogTitle>
          <DialogDescription>
            Demo output: filled in from a template. No AI model is called yet.
          </DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto flex-1 pr-2 space-y-6 -mr-2">
          {orderedSections.map((name) => (
            <div
              key={name}
              ref={(el) => {
                sectionRefs.current[name] = el;
              }}
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: sections[name] ?? "" }}
            />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
