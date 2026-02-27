export interface Company {
  id: string;
  name: string;
}

export interface Call {
  id: string;
  companyId: string;
  direction: "inbound" | "outbound";
  status: string;
  occurredAt: string;
  durationSec: number;
  contactName: string;
  phone: string;
  hasRecording: boolean;
}

const companies: Company[] = [
  { id: "company-1", name: "Acme Corp" },
  { id: "company-2", name: "Beta Inc" },
];

const calls: Call[] = [
  {
    id: "call-1",
    companyId: "company-1",
    direction: "inbound",
    status: "completed",
    occurredAt: "2025-02-24T10:00:00Z",
    durationSec: 120,
    contactName: "Jane Doe",
    phone: "+15551234567",
    hasRecording: true,
  },
  {
    id: "call-2",
    companyId: "company-1",
    direction: "outbound",
    status: "completed",
    occurredAt: "2025-02-24T11:30:00Z",
    durationSec: 45,
    contactName: "John Smith",
    phone: "+15559876543",
    hasRecording: false,
  },
  {
    id: "call-3",
    companyId: "company-2",
    direction: "inbound",
    status: "missed",
    occurredAt: "2025-02-24T09:15:00Z",
    durationSec: 0,
    contactName: "Alice Brown",
    phone: "+15555555555",
    hasRecording: false,
  },
];

export const db = {
  companies: {
    getAll(): Company[] {
      return [...companies];
    },
    getById(id: string): Company | undefined {
      return companies.find((c) => c.id === id);
    },
  },
  calls: {
    getByCompanyId(companyId: string): Call[] {
      return calls.filter((c) => c.companyId === companyId);
    },
    getById(id: string): Call | undefined {
      return calls.find((c) => c.id === id);
    },
  },
};
