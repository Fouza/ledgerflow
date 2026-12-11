import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCalendarDate, formatDay, formatTime } from "@/shared/dates";
import type { TimelineItem } from "../api/timeline.schemas";
import { timelineItemUrl, timelineTypes } from "../types";
import { TaskCheckbox } from "./TaskCheckbox";

function TimelineCard({ item }: { item: TimelineItem }) {
  const { icon: Icon, label } = timelineTypes[item.type];
  const isCall = item.ref?.kind === "call";
  const due = item.meta?.due;

  return (
    <li
      className={cn(
        "ledger-card relative flex gap-3 p-4",
        isCall && "transition-colors focus-within:bg-muted/50 hover:bg-muted/50"
      )}
    >
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-muted"
        aria-hidden
      >
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "break-words text-sm font-medium leading-snug text-foreground",
              item.done && "text-muted-foreground line-through"
            )}
          >
            <span className="sr-only">{label}: </span>
            {isCall ? (
              <Link to={timelineItemUrl(item)} className="after:absolute after:inset-0">
                {item.title}
              </Link>
            ) : (
              item.title
            )}
          </p>
          <time
            dateTime={item.occurredAt}
            className="shrink-0 whitespace-nowrap text-xs text-muted-foreground"
          >
            {formatTime(item.occurredAt)}
          </time>
        </div>
        {item.subtitle && (
          <p className="whitespace-pre-line break-words text-xs leading-relaxed text-muted-foreground">
            {item.subtitle}
          </p>
        )}
        {typeof due === "string" && (
          <p className="text-xs text-muted-foreground">Due {formatCalendarDate(due)}</p>
        )}
      </div>
      {item.type === "task" && <TaskCheckbox task={item} />}
    </li>
  );
}

interface TimelineProps {
  /** Newest first, as the API returns them. */
  items: TimelineItem[];
  emptyMessage: string;
}

export function Timeline({ items, emptyMessage }: TimelineProps) {
  const days = useMemo(() => {
    const groups = new Map<string, TimelineItem[]>();
    for (const item of items) {
      const day = formatDay(item.occurredAt);
      groups.set(day, [...(groups.get(day) ?? []), item]);
    }
    return [...groups];
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Inbox className="mb-3 h-8 w-8 text-muted-foreground/50" aria-hidden />
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {days.map(([day, dayItems]) => (
        <section key={day} aria-label={day} className="space-y-2">
          <h2 className="px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {day}
          </h2>
          <ul className="space-y-2">
            {dayItems.map((item) => (
              <TimelineCard key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
