import { AdminLayout } from "@/components/AdminLayout";
import { FileText, Download } from "lucide-react";

const reports = [
  { name: "Q4 2024 Financial Summary", date: "2025-01-15", type: "Financial" },
  { name: "Entity Compliance Report", date: "2025-01-10", type: "Compliance" },
  { name: "Annual Tax Overview", date: "2025-01-05", type: "Tax" },
  { name: "Monthly Reconciliation", date: "2024-12-31", type: "Financial" },
];

const Reports = () => {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground">View and generate reports</p>
        </div>

        <div className="grid gap-3">
          {reports.map((report) => (
            <div key={report.name} className="ledger-card flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-muted">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{report.name}</p>
                  <p className="text-xs text-muted-foreground">{report.type} · {report.date}</p>
                </div>
              </div>
              <button className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors">
                <Download className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default Reports;
