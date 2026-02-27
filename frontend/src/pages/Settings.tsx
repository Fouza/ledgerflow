import { AdminLayout } from "@/components/AdminLayout";

const SettingsPage = () => {
  return (
    <AdminLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your workspace preferences</p>
        </div>

        <div className="space-y-6">
          <div className="ledger-card p-5 space-y-4">
            <h2 className="text-sm font-medium text-foreground">Workspace</h2>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">Workspace Name</label>
                <input
                  defaultValue="Acme Corp Workspace"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm text-muted-foreground">Default Currency</label>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1">
                  <option>USD — US Dollar</option>
                  <option>EUR — Euro</option>
                  <option>GBP — British Pound</option>
                </select>
              </div>
            </div>
          </div>

          <div className="ledger-card p-5 space-y-4">
            <h2 className="text-sm font-medium text-foreground">Notifications</h2>
            <div className="space-y-3">
              {["Email notifications", "Report generation alerts", "Integration sync alerts"].map((item) => (
                <label key={item} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item}</span>
                  <div className="relative h-5 w-9 cursor-pointer rounded-full bg-muted transition-colors">
                    <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-foreground/30 transition-transform" />
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity">
            Save Changes
          </button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default SettingsPage;
