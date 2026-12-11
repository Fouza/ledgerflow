import { fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockApi, renderPage } from "@/test/renderPage";
import Entities from "./Entities";

const companies = [
  { id: "company-1", name: "Acme Corp", callCount: 12, lastCallAt: "2025-02-24T11:30:00.000Z" },
  { id: "company-2", name: "Beta Inc", callCount: 0 },
];

afterEach(() => vi.unstubAllGlobals());

describe("Companies page", () => {
  it("links each company to its page and filters by name", async () => {
    mockApi({ "GET /companies": () => ({ body: companies }) });
    renderPage(<Entities />, "/entities");

    expect(await screen.findByRole("link", { name: "Acme Corp" })).toHaveAttribute(
      "href",
      "/entities/company-1"
    );
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "BETA" } });
    expect(screen.queryByRole("link", { name: "Acme Corp" })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 of 2 companies");

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.getByText("No company matches “zzz”")).toBeInTheDocument();
  });

  it("adds a company and opens it", async () => {
    const create = vi.fn(() => ({ status: 201, body: { id: "company-new", name: "Gamma" } }));
    mockApi({ "GET /companies": () => ({ body: companies }), "POST /companies": create });
    renderPage(<Entities />, "/entities");

    fireEvent.click(screen.getByRole("button", { name: "Add company" }));
    const name = screen.getByLabelText("Company name");
    expect(name).toHaveFocus();
    fireEvent.change(name, { target: { value: "Gamma" } });
    fireEvent.submit(name.closest("form")!);

    await waitFor(() =>
      expect(screen.getByTestId("url")).toHaveTextContent("/entities/company-new")
    );
    expect(create).toHaveBeenCalledWith({ name: "Gamma" });
  });

  it("keeps the form open and shows why the server refused a name", async () => {
    mockApi({
      "GET /companies": () => ({ body: companies }),
      "POST /companies": () => ({ status: 409, body: { error: "Name already used" } }),
    });
    renderPage(<Entities />, "/entities");

    fireEvent.click(screen.getByRole("button", { name: "Add company" }));
    const name = screen.getByLabelText("Company name");
    fireEvent.change(name, { target: { value: "Acme Corp" } });
    fireEvent.submit(name.closest("form")!);

    expect(await screen.findByRole("alert")).toHaveTextContent("Name already used");
    expect(name).toHaveValue("Acme Corp");
  });

  it("offers a retry when the list can't be loaded", async () => {
    const list = vi.fn(() => ({ status: 503, body: { error: "Database is not available" } }));
    mockApi({ "GET /companies": list });
    renderPage(<Entities />, "/entities");

    expect(await screen.findByRole("alert")).toHaveTextContent("Database is not available");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
  });
});
