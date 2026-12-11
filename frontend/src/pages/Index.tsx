import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Building2, CheckSquare, Phone, Sparkles } from "lucide-react";
import { LoadError } from "@/components/LoadError";
import { Skeleton } from "@/components/ui/skeleton";
import { useOverview } from "@/features/overview/useOverview";
import { TaskCheckbox } from "@/features/timeline/components/TaskCheckbox";
import { timelineItemUrl, timelineTypes } from "@/features/timeline/types";
import { usePageTitle } from "@/hooks/usePageTitle";
import { formatCalendarDate, formatDate } from "@/shared/dates";

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="ledger-card space-y-3 p-5">
      <h2 className="text-sm font-medium text-foreground">{title}</h2>
      {children}
    </section>
  );
}

const linkClass = "block break-words text-sm font-medium text-foreground hover:underline";

const Dashboard = () => {
  usePageTitle("Dashboard");
  const { data, error, isPending, refetch } = useOverview();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Calls and tasks across your companies</p>
      </div>

      {isPending && (
        <div role="status" className="space-y-4">
          <span className="sr-only">Loading the dashboard</span>
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}
      {!data && error && <LoadError error={error} onRetry={refetch} />}

      {data && (
        <>
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Companies", value: data.totals.companies, icon: Building2 },
              { label: "Calls", value: data.totals.calls, icon: Phone },
              {
                label: "Recordings analyzed",
                value: `${data.totals.analysedCalls} of ${data.totals.recordedCalls}`,
                icon: Sparkles,
              },
              { label: "Open tasks", value: data.totals.openTasks, icon: CheckSquare },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="ledger-card space-y-2 p-4">
                <dt className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                  {label}
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                </dt>
                <dd className="text-2xl font-semibold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="grid items-start gap-4 lg:grid-cols-2">
            <Panel title="Open tasks">
              {data.openTasks.length === 0 && (
                <p className="text-sm text-muted-foreground">Nothing left to do</p>
              )}
              <ul className="space-y-4">
                {data.openTasks.map((task) => (
                  <li key={task.id} className="flex items-start gap-3">
                    <TaskCheckbox task={task} />
                    <div className="min-w-0">
                      <Link to={timelineItemUrl(task)} className={linkClass}>
                        {task.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {task.companyName}
                        {typeof task.meta?.due === "string" &&
                          ` · Due ${formatCalendarDate(task.meta.due)}`}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel title="Recent activity">
              {data.recentActivity.length === 0 && (
                <p className="text-sm text-muted-foreground">No activity yet</p>
              )}
              <ul className="space-y-4">
                {data.recentActivity.map((item) => {
                  const { icon: Icon, label } = timelineTypes[item.type];
                  return (
                    <li key={item.id} className="flex items-start gap-3">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      <div className="min-w-0">
                        <Link to={timelineItemUrl(item)} className={linkClass}>
                          <span className="sr-only">{label}: </span>
                          {item.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {item.companyName} · {formatDate(item.occurredAt)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
