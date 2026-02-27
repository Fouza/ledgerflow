import { AdminLayout } from "@/components/AdminLayout";
import { TrendingUp, TrendingDown, DollarSign, Users, FileText, Activity } from "lucide-react";

const stats = [
  { label: "Revenue", value: "$48,290", change: "+12.5%", up: true, icon: DollarSign },
  { label: "Active Entities", value: "142", change: "+3", up: true, icon: Users },
  { label: "Reports Generated", value: "38", change: "+7", up: true, icon: FileText },
  { label: "Sync Status", value: "Healthy", change: "All connected", up: true, icon: Activity },
];

const Dashboard = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your workspace</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="ledger-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="text-2xl font-semibold text-foreground">{stat.value}</div>
              <div className="flex items-center gap-1 text-xs">
                {stat.up ? (
                  <TrendingUp className="h-3 w-3 text-success" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-destructive" />
                )}
                <span className="text-muted-foreground">{stat.change}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="ledger-card p-5 space-y-3">
            <h2 className="text-sm font-medium text-foreground">Recent Activity</h2>
            <div className="space-y-3">
              {["Entity 'Acme LLC' updated", "Q4 Report generated", "Stripe integration synced", "New entity 'Beta Inc' added"].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="ledger-card p-5 space-y-3">
            <h2 className="text-sm font-medium text-foreground">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              {["Add Entity", "Generate Report", "View Integrations", "Workspace Settings"].map((action) => (
                <button
                  key={action}
                  className="rounded-md border border-border px-3 py-2 text-sm text-foreground hover:bg-accent transition-colors text-left"
                >
                  {action}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
