import { fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockApi, renderPage } from "@/test/renderPage";
import EntityDetail from "./EntityDetail";

const base = { companyId: "company-1", occurredAt: "2025-02-24T10:00:00.000Z" };
let items: Record<string, unknown>[];
let fetchMock: ReturnType<typeof mockApi>;

beforeEach(() => {
  items = [
    { ...base, id: "call-1", type: "call", title: "Inbound call", ref: { kind: "call", id: "call-1" } },
    { ...base, id: "ti-1", type: "note", title: "First review" },
    { ...base, id: "ti-2", type: "task", title: "File Q3", meta: { due: "2025-03-01" }, done: false },
  ];
  fetchMock = mockApi({
    "GET /companies/company-1": () => ({ body: { id: "company-1", name: "Acme Corp" } }),
    "GET /companies/company-1/timeline": () => ({ body: items }),
    "POST /companies/company-1/timeline": (body) => {
      const item = { ...base, id: "ti-new", done: false, ...(body as object) };
      items = [item, ...items];
      return { status: 201, body: item };
    },
    "PATCH /companies/company-1/timeline/ti-2": (body) => {
      items = items.map((item) => (item.id === "ti-2" ? { ...item, ...(body as object) } : item));
      return { body: items.find((item) => item.id === "ti-2") };
    },
    "GET /companies/missing": () => ({ status: 404, body: { error: "Company not found" } }),
  });
});
afterEach(() => vi.unstubAllGlobals());

const renderCompany = (url: string) => renderPage(<EntityDetail />, "/entities/:id", url);

describe("Company page", () => {
  it("shows the whole timeline and links calls to the Calls tab", async () => {
    renderCompany("/entities/company-1");
    expect(await screen.findByText("First review")).toBeInTheDocument();
    expect(screen.getByText("Due Mar 1, 2025")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inbound call" })).toHaveAttribute(
      "href",
      "/entities/company-1?tab=calls&callId=call-1"
    );
  });

  it("limits a tab to its own kind of item", async () => {
    renderCompany("/entities/company-1?tab=notes");
    expect(await screen.findByText("First review")).toBeInTheDocument();
    expect(screen.queryByText("File Q3")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Notes" })).toHaveAttribute("aria-selected", "true");
  });

  it("adds a task with a due date from the Tasks tab", async () => {
    renderCompany("/entities/company-1?tab=tasks");
    fireEvent.click(await screen.findByRole("button", { name: "Add activity" }));

    expect(screen.getByRole("radio", { name: "Task" })).toBeChecked();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Call the bank" } });
    fireEvent.change(screen.getByLabelText("Due date (optional)"), {
      target: { value: "2025-04-02" },
    });
    fireEvent.submit(screen.getByLabelText("Title").closest("form")!);

    expect(await screen.findByText("Call the bank")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    const sent = fetchMock.mock.calls.find(([, init]) => init?.method === "POST")?.[1];
    expect(JSON.parse(String(sent?.body))).toEqual({
      type: "task",
      title: "Call the bank",
      due: "2025-04-02",
    });
  });

  it("ticks a task off", async () => {
    renderCompany("/entities/company-1?tab=tasks");
    const checkbox = await screen.findByRole("checkbox", { name: "Done: File Q3" });
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    await waitFor(() => expect(items.find((item) => item.id === "ti-2")?.done).toBe(true));
    await waitFor(() => expect(checkbox).toBeChecked());
  });

  it("says so when the company does not exist", async () => {
    renderCompany("/entities/missing");
    expect(await screen.findByRole("heading", { name: "Company not found" })).toBeInTheDocument();
  });
});
