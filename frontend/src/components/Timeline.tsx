import { useMemo } from "react";
import {
  FileText,
  CheckSquare,
  Phone,
  MessageSquare,
  Mail,
  Inbox,
  Sparkles,
} from "lucide-react";

export type TimelineDisplayType =
  | "note"
  | "task"
  | "call"
  | "sms"
  | "email"
  | "call_analysis";

export interface TimelineDisplayItem {
  id: string;
  type: TimelineDisplayType;
  title: string;
  description?: string;
  timestamp: string;
  meta?: Record<string, unknown>;
  ref?: { kind: "call" | "job"; id: string };
}

const typeConfig: Record<
  TimelineDisplayType,
  { icon: typeof FileText; label: string }
> = {
  note: { icon: FileText, label: "Note" },
  task: { icon: CheckSquare, label: "Task" },
  call: { icon: Phone, label: "Call" },
  sms: { icon: MessageSquare, label: "SMS" },
  email: { icon: Mail, label: "Email" },
  call_analysis: { icon: Sparkles, label: "Call analysis" },
};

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

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatMetaValue(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string" || typeof val === "number") return String(val);
  return JSON.stringify(val);
}

interface TimelineProps {
  items: TimelineDisplayItem[];
  emptyMessage?: string;
  onItemClick?: (item: TimelineDisplayItem) => void;
}

export function Timeline({
  items,
  emptyMessage = "No items yet",
  onItemClick,
}: TimelineProps) {
  const grouped = useMemo(() => {
    const sorted = [...items].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    const groups: { day: string; items: TimelineDisplayItem[] }[] = [];

    for (const item of sorted) {
      const day = formatDay(item.timestamp);
      const last = groups[groups.length - 1];
      if (last && last.day === day) {
        last.items.push(item);
      } else {
        groups.push({ day, items: [item] });
      }
    }
    return groups;
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Inbox className="h-8 w-8 text-muted-foreground/50 mb-3" />
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {grouped.map((group) => (
        <div key={group.day} className="space-y-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-1">
            {group.day}
          </h3>
          <div className="space-y-2">
            {group.items.map((item) => {
              const cfg = typeConfig[item.type];
              const Icon = cfg.icon;
              const isClickable =
                Boolean(item.ref && onItemClick) &&
                (item.type === "call" || item.type === "call_analysis") &&
                item.ref?.kind === "call";

              const content = (
                <>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-muted">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-foreground leading-snug">
                        {item.title}
                      </p>
                      <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                        {formatTime(item.timestamp)}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    )}
                    {item.meta && Object.keys(item.meta).length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {Object.entries(item.meta).map(([key, val]) => (
                          <span
                            key={key}
                            className="inline-flex items-center rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
                          >
                            {key}: {formatMetaValue(val)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              );

              if (isClickable && onItemClick) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onItemClick(item)}
                    className="ledger-card p-4 flex gap-3 w-full text-left hover:bg-muted/50 transition-colors rounded-lg border border-transparent hover:border-border cursor-pointer"
                    aria-label={`${item.title}, go to Calls tab`}
                  >
                    {content}
                  </button>
                );
              }

              return (
                <div key={item.id} className="ledger-card p-4 flex gap-3">
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
