export interface TimelineItem {
  id: string;
  type: "note" | "task" | "call" | "sms" | "email";
  title: string;
  description?: string;
  timestamp: string; // ISO string
  meta?: Record<string, string>;
}

export const entityMockData: Record<string, { name: string; type: string; status: string }> = {
  "acme-llc": { name: "Acme LLC", type: "Corporation", status: "Active" },
  "beta-inc": { name: "Beta Inc", type: "Corporation", status: "Active" },
  "gamma-holdings": { name: "Gamma Holdings", type: "Partnership", status: "Pending" },
  "delta-trust": { name: "Delta Trust", type: "Trust", status: "Active" },
  "epsilon-fund": { name: "Epsilon Fund", type: "Fund", status: "Inactive" },
};

export const mockTimelineItems: TimelineItem[] = [
  // Notes
  { id: "n1", type: "note", title: "Initial assessment completed", description: "Reviewed all financial documents. Entity structure looks solid, minor compliance gaps noted in Q3 filings.", timestamp: "2025-02-24T14:30:00Z" },
  { id: "n2", type: "note", title: "Board meeting follow-up", description: "Discussed restructuring timeline. Board approved Phase 1 budget allocation.", timestamp: "2025-02-23T10:15:00Z" },
  { id: "n3", type: "note", title: "Tax filing reminder sent", description: "Notified the client about upcoming Q1 tax deadline.", timestamp: "2025-02-21T09:00:00Z" },

  // Tasks (Next Steps)
  { id: "t1", type: "task", title: "Submit amended Q3 filing", description: "Correct line items 14–17 on the state return.", timestamp: "2025-02-24T11:00:00Z", meta: { due: "2025-03-01" } },
  { id: "t2", type: "task", title: "Schedule compliance review", description: "Annual compliance check with external auditor.", timestamp: "2025-02-22T16:00:00Z", meta: { due: "2025-03-15" } },
  { id: "t3", type: "task", title: "Prepare Q1 estimated payments", timestamp: "2025-02-20T08:30:00Z", meta: { due: "2025-04-15" } },

  // Calls
  { id: "c1", type: "call", title: "Call with John (CFO)", description: "Discussed cash flow projections for next quarter. Agreed to revisit after March close.", timestamp: "2025-02-24T09:45:00Z", meta: { duration: "18 min" } },
  { id: "c2", type: "call", title: "Voicemail left for external auditor", timestamp: "2025-02-22T14:20:00Z", meta: { duration: "1 min" } },

  // SMS
  { id: "s1", type: "sms", title: "Reminder: document upload", description: "Hi John, please upload the signed K-1s to the portal by Friday.", timestamp: "2025-02-23T15:00:00Z" },
  { id: "s2", type: "sms", title: "Meeting confirmation", description: "Confirmed — see you Thursday at 2pm.", timestamp: "2025-02-21T11:30:00Z" },

  // Emails
  { id: "e1", type: "email", title: "Q4 Financial Summary — Review Required", description: "Attached the final Q4 summary for your review. Please flag any discrepancies before Friday EOD.", timestamp: "2025-02-24T08:00:00Z", meta: { to: "john@acme.com" } },
  { id: "e2", type: "email", title: "Updated engagement letter", description: "Please find the revised engagement letter reflecting the new scope discussed last week.", timestamp: "2025-02-22T10:00:00Z", meta: { to: "legal@acme.com" } },
  { id: "e3", type: "email", title: "Welcome to LedgerFlow", description: "Your workspace is set up and ready to go.", timestamp: "2025-02-18T09:00:00Z", meta: { to: "john@acme.com" } },
];
