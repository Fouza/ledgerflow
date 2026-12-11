import { screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { mockApi, renderPage } from "@/test/renderPage";
import Dashboard from "./Index";

afterEach(() => vi.unstubAllGlobals());

it("shows the totals, open tasks and recent activity from the API", async () => {
  const task = {
    id: "ti-2",
    companyId: "company-1",
    companyName: "Acme Corp",
    type: "task",
    occurredAt: "2025-02-24T11:00:00.000Z",
    title: "File Q3",
    meta: { due: "2025-03-01" },
    done: false,
  };
  mockApi({
    "GET /overview": () => ({
      body: {
        totals: { companies: 2, calls: 24, recordedCalls: 18, analysedCalls: 5, openTasks: 1 },
        openTasks: [task],
        recentActivity: [{ ...task, id: "ti-1", type: "note", title: "First review" }],
      },
    }),
  });
  renderPage(<Dashboard />, "/");

  expect(await screen.findByText("5 of 18")).toBeInTheDocument();
  expect(screen.getByText("Acme Corp · Due Mar 1, 2025")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "File Q3" })).toHaveAttribute(
    "href",
    "/entities/company-1?tab=tasks"
  );
  expect(screen.getByRole("link", { name: "Note: First review" })).toHaveAttribute(
    "href",
    "/entities/company-1"
  );
});
