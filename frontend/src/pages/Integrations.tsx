import { AdminLayout } from "@/components/AdminLayout";
import { CheckCircle2, AlertCircle, Plus } from "lucide-react";

const integrations = [
  { name: "Stripe", description: "Payment processing", connected: true },
  { name: "QuickBooks", description: "Accounting software", connected: true },
  { name: "Slack", description: "Team notifications", connected: false },
  { name: "Xero", description: "Cloud accounting", connected: false },
];

const Integrations = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Integrations</h1>
            <p className="text-sm text-muted-foreground">Connect your tools and services</p>
          </div>
          <button className="flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity">
            <Plus className="h-4 w-4" />
            Add Integration
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {integrations.map((integration) => (
            <div key={integration.name} className="ledger-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-foreground">{integration.name}</h3>
                {integration.connected ? (
                  <CheckCircle2 className="h-4 w-4 text-success" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">{integration.description}</p>
              <button className={`w-full rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                integration.connected
                  ? "border border-border text-foreground hover:bg-accent"
                  : "bg-primary text-primary-foreground hover:opacity-90"
              }`}>
                {integration.connected ? "Configure" : "Connect"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default Integrations;
